import { ArchiveRestoreIcon, TriangleAlertIcon } from "lucide-react";
import { notFound, redirect } from "next/navigation";

import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { getAttributeDefinitionsAction } from "@/modules/attribute-definition/presentation/actions";
import { getBrandsAction } from "@/modules/brand/presentation/actions";
import { pruneAttributeValues } from "@/modules/catalog/application/productAttributes";
import { pendingProductValues, productChangeRows } from "@/modules/catalog/application/productChange";
import { FormLoadError } from "@/modules/catalog/presentation/components/form-load-error";
import { ProductChangeList } from "@/modules/catalog/presentation/components/product-change-list";
import { ProductEditor } from "@/modules/catalog/presentation/components/product-editor";
import { getProductLinesAction } from "@/modules/product-line/presentation/actions";
import { getCategoriesAction } from "@/modules/category/presentation/actions";
import { previewDraftAction } from "@/modules/redirect/presentation/actions";
import { ChangeList } from "@/modules/redirect/presentation/components/change-list";
import { getGroupsAction } from "@/modules/group/presentation/actions";
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/rex/ui/alert";
import { Badge } from "@/shared/components/rex/ui/badge";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/shared/components/rex/ui/breadcrumb";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/rex/ui/card";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/shared/components/rex/ui/empty";
import { Skeleton } from "@/shared/components/rex/ui/skeleton";
import { formatDateTime } from "@/shared/lib/format";
import { cn } from "@/shared/lib/utils";

import { assetChanges } from "../../application/assetDiff";
import { catalogRows } from "../../application/catalogDiff";
import { ACTION_LABEL, CATALOG_ENTITIES, CONTENT_ENTITIES, ENTITY_LABEL, EVENT_LABEL, STATUS_LABEL, VIA_AI_LABEL } from "../../application/changeList";
import { diffFields } from "../../application/diff";
import { catalogDraft, productLineDraft } from "../../application/draft";
import { faqOrderRows } from "../../application/faqOrderDiff";
import { releaseRows, ROUTING_ENTITIES, urlDecisionRows } from "../../application/redirectDiff";
import { getChangeAction } from "../actions";
import { catalogNames } from "../catalogNames";
import { contentNames } from "../contentNames";
import { contentResubmitForm } from "../contentResubmitForm";
import { AssetChanges } from "./asset-changes";
import { CatalogResubmit } from "./catalog-resubmit";
import { ChangeAuthorActions } from "./change-author-actions";
import { ChangeDecision } from "./change-decision";
import { ChangeValue } from "./change-value";
import { NoteResubmit } from "./note-resubmit";
import { ProductLineResubmit } from "./product-line-resubmit";
import { ReleaseTable } from "./release-table";

const byId = (rows: { id: string; name: string }[]) => Object.fromEntries(rows.map((r) => [r.id, r.name]));

export async function ChangeDetailRex({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sua?: string }>;
}) {
  const [{ id }, { sua }] = await Promise.all([params, searchParams]);
  const user = await getCurrentUser(authRepo);
  if (!user) redirect("/login");
  const { data: change, error, status } = await getChangeAction(id);
  if (status === 403) redirect("/admin");
  if (status === 404) notFound();
  if (!change) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Không tải được yêu cầu</EmptyTitle>
          <EmptyDescription>{error}. Tải lại trang; nếu vẫn lỗi, báo kỹ thuật.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }

  const isProduct = change.entityType === "product";
  const [brands, categories, lines, definitions] = await Promise.all([
    getBrandsAction(),
    getCategoriesAction(),
    isProduct ? getProductLinesAction() : { data: [], error: null },
    isProduct ? getAttributeDefinitionsAction({ includeGlobal: true, includeDeleted: true }) : { data: [], error: null },
  ]);
  const productRows = isProduct
    ? productChangeRows(change.action, change.before, change.payload, {
        categoryId: byId(categories.data),
        brandId: byId(brands.data),
        productLineId: byId(lines.data),
        attributes: byId(definitions.data.map((d) => ({ id: d.id, name: [d.groupLabel, d.name].filter(Boolean).join(" · ") }))),
      })
    : [];
  const revives = change.action === "create" && !!change.before?.deleted_at;
  const shownAs = revives ? "update" : change.action;
  const lostOnDelete = (entity: string, key: string) => {
    const list = change.entityType === entity && change.action === "delete" ? change.before?.[key] : null;
    return Array.isArray(list) ? list.length : 0;
  };
  const lostCategories = lostOnDelete("category_group", "categories");
  const untypedProjects = lostOnDelete("project_type", "project_ids");
  const isRelease = change.entityType === "redirect_release";
  const rows = change.entityType === "url_decision"
    ? urlDecisionRows(change.before, change.payload)
    : change.entityType === "faq_order"
    ? faqOrderRows(change.before, change.payload)
    : CATALOG_ENTITIES.has(change.entityType)
    ? catalogRows(change.action, change.before, change.payload, await catalogNames(), change.entityType)
    : CONTENT_ENTITIES.has(change.entityType)
      ? catalogRows(change.action, change.before, change.payload, await contentNames({ ...change.before, ...change.payload }), change.entityType)
      : diffFields(change.action, change.before, change.payload, {
        brand_id: byId(brands.data),
        category_id: byId(categories.data),
      });
  const isAuthor = change.authors.includes(user.id);
  const open = change.status === "pending" || change.status === "rejected";
  const isCatalog = CATALOG_ENTITIES.has(change.entityType);
  const isRouting = ROUTING_ENTITIES.has(change.entityType);
  const preview = isRelease && open ? await previewDraftAction() : null;
  const editable =
    (isProduct || isCatalog || isRouting || CONTENT_ENTITIES.has(change.entityType) || change.entityType === "product_line") &&
    (change.action === "create" || change.action === "update");

  if (isProduct && isAuthor && open && editable && sua) {
    const listError = categories.error ?? brands.error ?? lines.error ?? definitions.error;
    if (listError) return <FormLoadError error={listError} />;
    const options = (rows: { id: string; name: string }[]) => rows.map((r) => ({ value: r.id, label: r.name }));
    const live = definitions.data.filter((d) => !d.deletedAt);
    const values = pendingProductValues(change.action, change.before, change.payload);
    return (
      <ProductEditor
        key={change.version}
        resubmit={{
          changeId: change.id,
          version: change.version,
          isCreate: change.action === "create",
          values: {
            ...values,
            attributeValues: pruneAttributeValues(live, values.categoryId, values.attributeValues ?? []),
          },
        }}
        product={null}
        role={user.role}
        canDelete={false}
        categories={options(categories.data)}
        brands={options(brands.data)}
        lines={lines.data}
        definitions={live}
        revision={null}
        rejectionReason={null}
      />
    );
  }

  if (CONTENT_ENTITIES.has(change.entityType) && isAuthor && open && editable && sua) return contentResubmitForm(change);

  let catalogForm = null;
  if (isCatalog && isAuthor && open && editable && sua) {
    const groups = change.entityType === "category" ? await getGroupsAction() : { data: [], error: null };
    const listError =
      groups.error ?? (change.entityType === "attribute_definition" ? categories.error : null);
    catalogForm = listError ? (
      <FormLoadError error={listError} />
    ) : (
      <CatalogResubmit
        key={change.version}
        entityType={change.entityType}
        changeId={change.id}
        version={change.version}
        isCreate={change.action === "create"}
        draft={catalogDraft(change.entityId, change.before, change.payload)}
        groups={groups.data.map((g) => ({ value: g.id, label: g.name }))}
        categories={categories.data.map(({ id, name }) => ({ id, name }))}
      />
    );
    if (change.entityType !== "attribute_definition") return catalogForm;
  }

  return (
    <article className="@container flex min-w-0 flex-col gap-3">
      <div className="flex flex-col gap-3 px-3 pt-2">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink href={user.canApprove ? "/admin/changes" : "/admin/my-changes"}>
                {user.canApprove ? "Chờ duyệt" : "Yêu cầu của tôi"}
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem className="min-w-0">
              <BreadcrumbPage className="break-words">{change.title}</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-3xl font-normal tracking-tight break-words">
          {isRelease
            ? change.title
            : `${ACTION_LABEL[change.action]} ${(ENTITY_LABEL[change.entityType] ?? change.entityType).toLowerCase()} “${change.title}”`}
        </h1>
        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Badge variant="secondary" className="font-normal">{STATUS_LABEL[change.status]}</Badge>
          {change.viaAi && <Badge variant="outline" className="font-normal">{VIA_AI_LABEL}</Badge>}
          <span>{change.requestedByName} gửi lúc {formatDateTime(change.createdAt)}</span>
        </div>
      </div>

      {revives && (
        <Alert>
          <ArchiveRestoreIcon aria-hidden />
          <AlertTitle>Khôi phục mục đã xoá</AlertTitle>
          <AlertDescription>
            Đường dẫn này thuộc một mục đã xoá. Duyệt là khôi phục mục đó và ghi đè các trường bên dưới.
          </AlertDescription>
        </Alert>
      )}

      {lostCategories > 0 && (
        <Alert>
          <TriangleAlertIcon aria-hidden />
          <AlertTitle>Xoá nhóm là xoá luôn {lostCategories} danh mục</AlertTitle>
          <AlertDescription>
            Xem tên ở dòng “Danh mục bị xoá theo”. Khôi phục nhóm không đưa các danh mục này về.
          </AlertDescription>
        </Alert>
      )}

      {untypedProjects > 0 && (
        <Alert>
          <TriangleAlertIcon aria-hidden />
          <AlertTitle>Xoá loại công trình là {untypedProjects} dự án mất loại</AlertTitle>
          <AlertDescription>
            Xem tên ở dòng “Dự án bị gỡ loại”. Tạo lại loại công trình không gắn lại các dự án này.
          </AlertDescription>
        </Alert>
      )}

      {change.status === "rejected" && change.reason && (
        <Card>
          <CardHeader>
            <CardTitle>Lý do trả về</CardTitle>
          </CardHeader>
          <CardContent className="break-words whitespace-pre-line">{change.reason}</CardContent>
        </Card>
      )}

      <AssetChanges changes={assetChanges(change.entityType, change.action, change.before, change.payload)} />

      <Card>
        <CardHeader>
          <CardTitle>{isRelease ? "Dòng nháp đã gửi" : revives ? "Trường bị ghi đè" : change.action === "update" ? "Trường thay đổi" : "Nội dung"}</CardTitle>
        </CardHeader>
        <CardContent>
          {isRelease ? (
            <div className="flex flex-col gap-4">
              {!!change.payload?.note && <p className="text-sm break-words">Ghi chú phiên bản: {String(change.payload.note)}</p>}
              <ReleaseTable rows={releaseRows(change.before)} />
            </div>
          ) : (isProduct ? productRows : rows).length === 0 ? (
            <p className="text-sm text-muted-foreground">{revives ? "Không trường nào bị ghi đè." : "Không có trường nào đổi."}</p>
          ) : isProduct ? (
            <ProductChangeList changes={productRows} labels={change.action === "update" ? ["Trước", "Sau"] : undefined} />
          ) : (
            <dl className="flex flex-col gap-4">
              {rows.map((row) => (
                <div key={row.key} className="grid min-w-0 gap-1 @xl:grid-cols-4 @xl:gap-4">
                  <dt className="text-sm text-muted-foreground">{row.label}</dt>
                  {shownAs === "update" ? (
                    <>
                      <dd className={cn("min-w-0 break-words whitespace-pre-line @xl:col-span-3", !row.docs && "@3xl:col-span-1")}>
                        <span className="block text-xs text-muted-foreground">Trước</span>
                        <ChangeValue row={row} side="before" />
                      </dd>
                      <dd className={cn("min-w-0 break-words whitespace-pre-line @xl:col-span-3 @xl:col-start-2", !row.docs && "@3xl:col-span-2 @3xl:col-start-auto")}>
                        <span className="block text-xs text-muted-foreground">Sau</span>
                        <ChangeValue row={row} side="after" />
                      </dd>
                    </>
                  ) : (
                    <dd className="min-w-0 break-words whitespace-pre-line @xl:col-span-3"><ChangeValue row={row} side={row.after === null ? "before" : "after"} /></dd>
                  )}
                </div>
              ))}
            </dl>
          )}
        </CardContent>
      </Card>

      {preview && (
        <Card>
          <CardHeader>
            <CardTitle>Hệ quả khi đưa lên</CardTitle>
          </CardHeader>
          <CardContent>
            {preview.data ? (
              <ChangeList changes={preview.data.changes} showActor={false} />
            ) : (
              <p role="alert" className="text-sm text-destructive">
                Không xem trước được nên chưa duyệt được: {preview.error}
              </p>
            )}
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle>Lịch sử</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="flex flex-col gap-3 text-sm">
            {change.events.map((e) => (
              <li key={`${e.at}-${e.event}`} className="flex min-w-0 flex-col gap-0.5">
                <span>
                  {EVENT_LABEL[e.event] ?? e.event} · {e.actorName} ·{" "}
                  <time dateTime={e.at} className="font-mono text-xs text-muted-foreground">{formatDateTime(e.at)}</time>
                  {e.viaAi && ` · ${VIA_AI_LABEL}`}
                </span>
                {e.reason && <span className="break-words text-muted-foreground">{e.reason}</span>}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {change.status === "pending" && user.canApprove && (
        isAuthor ? (
          <p className="px-3 text-sm text-muted-foreground">
            Bạn đã viết hoặc sửa yêu cầu này. Cần người duyệt khác.
          </p>
        ) : change.canDecide ? (
          <ChangeDecision id={change.id} version={change.version} action={change.action} title={change.title} blocked={!!preview && !preview.data} />
        ) : null
      )}

      {isAuthor && open && (
        <ChangeAuthorActions id={change.id} version={change.version} action={change.action} editable={editable} />
      )}
      {catalogForm}
      {isAuthor && open && isRouting && editable && sua && (
        <NoteResubmit key={change.version} changeId={change.id} version={change.version} payload={change.payload} />
      )}
      {isAuthor && open && change.entityType === "product_line" && editable && sua && (
        <ProductLineResubmit
          id={change.id}
          version={change.version}
          isCreate={change.action === "create"}
          draft={productLineDraft(change.before, change.payload)}
          brands={brands.data.map(({ id, name }) => ({ id, name }))}
          categories={categories.data.map(({ id, name }) => ({ id, name }))}
        />
      )}
    </article>
  );
}

export function ChangeDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải yêu cầu" className="flex flex-col gap-3 p-3">
      <Skeleton className="h-9 w-72 max-w-full" />
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-24 w-full" />
    </div>
  );
}
