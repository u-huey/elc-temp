"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { toast } from "sonner";

import type { Branch } from "@/modules/branch/domain/types";
import { BranchEditor } from "@/modules/branch/presentation/components/branch-editor";
import { CatalogPageEditor } from "@/modules/catalog/presentation/components/catalog-page-editor";
import type { CatalogPage } from "@/modules/catalog/domain";
import type { CategoryWithGroup } from "@/modules/category/domain/types";
import type { Contact } from "@/modules/contact/domain";
import { ContactDetail } from "@/modules/contact/presentation/components/contact-detail";
import { FaqRow } from "@/modules/faq/presentation/components/product-faq-pane";
import type { HpPage } from "@/modules/hp-page/domain";
import { HpPageEditor } from "@/modules/hp-page/presentation/components/hp-page-editor";
import type { News } from "@/modules/news/domain/types";
import { NewsEditor } from "@/modules/news/presentation/components/news-editor";
import type { Page } from "@/modules/page/domain";
import { PageEditor } from "@/modules/page/presentation/components/page-editor";
import type { ProjectTypeWithCategories } from "@/modules/project-type/domain/types";
import { ProjectTypeEditor } from "@/modules/project-type/presentation/components/project-type-editor";
import { mapGoFacts, type GoFactsResponse } from "@/modules/project/application/projectFacts";
import type { ProjectWithCategory } from "@/modules/project/domain";
import { ProjectEditor } from "@/modules/project/presentation/components/project-editor";
import { effectiveBriefFields, parseBriefFields } from "@/modules/service/domain/brief-fields";
import type { ServiceWithRelations } from "@/modules/service/domain/types";
import { ServiceEditor } from "@/modules/service/presentation/components/service-editor";
import { Pane } from "@/shared/components/rex/patterns/pane";

import { keepBlanks } from "../../application/draft";
import { editChangeAction } from "../actions";
import { resubmitProjectAction } from "../resubmitProject";

export type ContentOptions = {
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  attributes: { code: string; name: string; options: string[] }[];
  categoryRows: CategoryWithGroup[];
  projectTypes: ProjectTypeWithCategories[];
  services: ServiceWithRelations[];
};

function FaqResubmit({ changeId, version, isCreate, draft }: {
  changeId: string;
  version: number;
  isCreate: boolean;
  draft: Record<string, unknown>;
}) {
  const router = useRouter();
  const [busy, startBusy] = useTransition();
  return (
    <Pane title="Sửa yêu cầu" description="Sửa xong gửi lại để người duyệt xem.">
      <ul>
        <FaqRow
          index={0}
          count={1}
          busy={busy}
          initial={draft as { question: string; answer: string; isPublished: boolean }}
          submitLabel="Gửi lại"
          onSave={({ question, answer, isPublished }) =>
            startBusy(async () => {
              const next = { question: question.trim(), answer: answer.trim(), isPublished };
              const input = isCreate ? { ownerType: draft.ownerType, ownerId: draft.ownerId, orderIndex: draft.orderIndex, ...next } : next;
              const { error } = await editChangeAction(changeId, version, input);
              if (error) return void toast.error(error);
              toast.success("Đã gửi lại, chờ duyệt.");
              router.push(`/admin/changes/${changeId}`);
            })
          }
        />
      </ul>
    </Pane>
  );
}

export function ContentResubmit({
  entityType,
  changeId,
  version,
  isCreate,
  draft,
  options,
}: {
  entityType: string;
  changeId: string;
  version: number;
  isCreate: boolean;
  draft: Record<string, unknown> & { id: string };
  options: ContentOptions;
}) {
  const send = (input: object) =>
    editChangeAction(changeId, version, entityType === "news" ? input : keepBlanks(draft, input));
  const resubmit = { changeId, isCreate, send };

  if (entityType === "news") {
    const news = { ...draft, images: draft.images ?? [] } as unknown as News;
    return <NewsEditor news={news} categories={options.categories} canDelete={false} resubmit={resubmit} />;
  }
  if (entityType === "branch") {
    const branch = { ...draft, images: draft.images ?? [] } as unknown as Branch;
    return <BranchEditor branch={branch} canDelete={false} resubmit={resubmit} />;
  }
  if (entityType === "contact") {
    return (
      <ContactDetail
        contact={draft as unknown as Contact}
        closeHref={`/admin/changes/${changeId}`}
        canDelete={false}
        resubmit={resubmit}
      />
    );
  }
  if (entityType === "page") {
    return <PageEditor page={draft as unknown as Page} canDelete={false} resubmit={resubmit} />;
  }
  if (entityType === "catalog_page") {
    return <CatalogPageEditor page={draft as unknown as CatalogPage} resubmit={resubmit} />;
  }
  if (entityType === "service") {
    const briefFields = effectiveBriefFields(parseBriefFields(draft.briefFields), (draft.briefPrompts as string[] | null) ?? []);
    const service = { ...draft, briefFields, images: draft.images ?? [], categoryIds: draft.categoryIds ?? [] };
    return (
      <ServiceEditor
        service={service as unknown as ServiceWithRelations}
        categories={options.categoryRows}
        canDelete={false}
        resubmit={resubmit}
      />
    );
  }
  if (entityType === "project_type") {
    const categories = ((draft.categoryIds as string[] | null) ?? []).map((id) => ({ id }));
    return (
      <ProjectTypeEditor
        projectType={{ ...draft, categories } as unknown as ProjectTypeWithCategories}
        categories={options.categoryRows}
        projectCount={0}
        canDelete={false}
        resubmit={resubmit}
      />
    );
  }
  if (entityType === "project") {
    const serviceIds = (draft.serviceIds as string[] | null) ?? [];
    const project = {
      ...draft,
      images: draft.images ?? [],
      facts: mapGoFacts(draft.facts as GoFactsResponse | undefined),
      services: serviceIds.map((id) => options.services.find((s) => s.id === id) ?? { id }),
      categories: ((draft.categories as { category_id: string; condition: "new" | "used" }[] | null) ?? []).map(
        (c) => ({ id: c.category_id, condition: c.condition }),
      ),
    };
    return (
      <ProjectEditor
        project={project as unknown as ProjectWithCategory}
        projectTypes={options.projectTypes}
        categories={options.categoryRows}
        services={options.services}
        canDelete={false}
        resubmit={{ ...resubmit, send: (input) => resubmitProjectAction(changeId, version, input) }}
      />
    );
  }
  if (entityType === "faq") {
    return <FaqResubmit changeId={changeId} version={version} isCreate={isCreate} draft={draft} />;
  }
  const page = {
    ...draft,
    attributeCode: draft.attributeCode ?? null,
    attributeValues: draft.attributeValues ?? [],
    categoryIds: draft.categoryIds ?? [],
    brandIds: draft.brandIds ?? [],
  } as unknown as HpPage;
  return <HpPageEditor page={page} options={options} canDelete={false} resubmit={resubmit} />;
}
