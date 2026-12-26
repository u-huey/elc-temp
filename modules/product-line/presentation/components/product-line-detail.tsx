"use client";

import { ClockIcon } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { FilterSelect } from "@/shared/components/rex/patterns/filter-select";
import { RowDetail } from "@/shared/components/rex/patterns/row-detail";
import { Alert, AlertDescription, AlertTitle } from "@/shared/components/rex/ui/alert";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/rex/ui/alert-dialog";
import { Button } from "@/shared/components/rex/ui/button";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/shared/components/rex/ui/field";
import { Input } from "@/shared/components/rex/ui/input";
import { Textarea } from "@/shared/components/rex/ui/textarea";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { cn } from "@/shared/lib/utils";

import type { OpenChange } from "@/modules/change/domain/types";

import { parsePrefixes } from "../../application/productLineList";
import type { ProductLine } from "../../domain/types";
import { createProductLineSchema } from "../../domain/validators";
import {
  createProductLineAction,
  deleteProductLineAction,
  updateProductLineAction,
} from "../actions";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";
const LABEL = "font-normal text-muted-foreground";
const NO_CATEGORY = "none";
const REQUEST_LABEL = { create: "thêm", update: "sửa", delete: "xoá", restore: "khôi phục" };

/**
 * Xem và sửa một dòng sản phẩm (thêm mới khi `line` rỗng) trong khung `RowDetail`.
 * Thương hiệu và mã dòng chỉ nhập lúc thêm (API không cho đổi).
 */
export function ProductLineDetail({
  line,
  brands,
  categories,
  closeHref,
  canDelete,
  openChange = null,
  resubmit,
  changeHref,
}: {
  line: ProductLine | null;
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
  closeHref: string;
  canDelete: boolean;
  openChange?: OpenChange | null;
  resubmit?: { isCreate: boolean; send: (input: object) => Promise<{ error: string | null }> };
  changeHref?: string;
}) {
  const router = useRouter();
  const mobile = useIsMobile();
  const [saving, startSaving] = useTransition();
  const initial = {
    brandId: line?.brandId ?? "",
    categoryId: line?.categoryId ?? NO_CATEGORY,
    code: line?.code ?? "",
    name: line?.name ?? "",
    tierRank: String(line?.tierRank ?? 0),
    prefixes: line?.mpnPrefixes.join(", ") ?? "",
    description: line?.description ?? "",
  };
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [confirmDelete, setConfirmDelete] = useState(false);

  const isNew = resubmit ? resubmit.isCreate : !line;
  const keys = Object.keys(initial) as (keyof typeof initial)[];
  const dirty = isNew || !!resubmit || keys.some((k) => values[k] !== initial[k]);
  const set = (key: keyof typeof initial) => (v: string) => {
    setValues((cur) => ({ ...cur, [key]: v }));
    setErrors((cur) => ({ ...cur, [key]: "" }));
  };

  const brandItems = brands.map((b) => ({ value: b.id, label: b.name }));
  const categoryItems = [
    { value: NO_CATEGORY, label: "Mọi danh mục" },
    ...categories.map((c) => ({ value: c.id, label: c.name })),
  ];

  function save(close: () => void) {
    const parsed = createProductLineSchema.safeParse({
      brandId: values.brandId,
      categoryId: values.categoryId === NO_CATEGORY ? null : values.categoryId,
      code: values.code.trim(),
      name: values.name.trim(),
      tierRank: Number(values.tierRank) || 0,
      description: values.description.trim(),
      mpnPrefixes: parsePrefixes(values.prefixes),
    });
    if (!parsed.success) {
      const next: Record<string, string> = {};
      for (const issue of parsed.error.issues) next[String(issue.path[0])] ??= issue.message;
      if (next.brandId) next.brandId = "Chọn thương hiệu.";
      setErrors(next);
      toast.error(`Chưa lưu được: ${Object.values(next)[0]}`);
      return;
    }
    startSaving(async () => {
      const { brandId, code, ...editable } = parsed.data;
      if (resubmit) {
        const sent = await resubmit.send(isNew ? parsed.data : editable);
        if (sent.error) return void toast.error(sent.error);
        toast.success("Đã gửi lại, chờ duyệt.");
        return close();
      }
      const res = line
        ? await updateProductLineAction({ id: line.id, ...editable })
        : await createProductLineAction({ brandId, code, ...editable });
      if (res.error) return void toast.error(res.error);
      if (res.pending) toast.success("Đã gửi, chờ duyệt.");
      else toast.success(isNew ? "Đã thêm dòng sản phẩm." : "Đã lưu dòng sản phẩm.");
      if (isNew || res.pending) close();
      else router.refresh();
    });
  }

  function remove() {
    if (!line) return;
    startSaving(async () => {
      const res = await deleteProductLineAction(line.id);
      if (res.error) return void toast.error(res.error);
      setConfirmDelete(false);
      toast.success(res.pending ? "Đã gửi yêu cầu xoá, chờ duyệt." : "Đã xoá dòng sản phẩm.");
      // Danh sách tải lại làm khung này bị gỡ trước khi kịp đóng, nên tự bỏ `?id=`.
      router.replace(closeHref, { scroll: false });
    });
  }

  const actions = (close: () => void) => (
    <>
      {line && canDelete && (
        <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
          <Button
            variant="ghost"
            onClick={() => setConfirmDelete(true)}
            disabled={saving || !!openChange}
            className={cn("mr-auto text-destructive hover:text-destructive", FOCUS)}
          >
            Xoá dòng
          </Button>
          <AlertDialogContent size="sm">
            <AlertDialogHeader>
              <AlertDialogTitle>Xoá dòng “{line.name}”?</AlertDialogTitle>
              <AlertDialogDescription>
                Sản phẩm không bị xoá. Dòng này biến khỏi danh sách và ô chọn dòng.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel variant="secondary" className={FOCUS}>
                Giữ lại
              </AlertDialogCancel>
              <Button variant="destructive" onClick={remove} disabled={saving} className={FOCUS}>
                {saving ? "Đang xoá…" : "Xoá dòng"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
      <Button
        variant="secondary"
        onClick={close}
        className={cn(!isNew && canDelete ? "hidden sm:inline-flex" : "flex-1 sm:flex-none", FOCUS)}
      >
        Đóng
      </Button>
      <Button
        onClick={() => save(close)}
        disabled={!dirty || saving || !!openChange}
        className={cn("flex-1 sm:flex-none", FOCUS)}
      >
        {saving ? "Đang lưu…" : resubmit ? "Gửi lại" : isNew ? "Thêm dòng" : "Lưu thay đổi"}
      </Button>
    </>
  );

  const textField = (
    key: "code" | "name",
    label: string,
    props: React.ComponentProps<typeof Input>,
    hint?: string,
  ) => (
    <Field data-invalid={errors[key] ? true : undefined}>
      <FieldLabel htmlFor={key} className={LABEL}>
        {label}
      </FieldLabel>
      <Input
        id={key}
        value={values[key]}
        onChange={(e) => set(key)(e.target.value)}
        aria-invalid={errors[key] ? true : undefined}
        {...props}
      />
      {errors[key] ? (
        <FieldError>{errors[key]}</FieldError>
      ) : (
        hint && <FieldDescription>{hint}</FieldDescription>
      )}
    </Field>
  );

  return (
    <RowDetail
      title={resubmit ? "Sửa yêu cầu" : (line?.name ?? "Thêm dòng sản phẩm")}
      description={line?.code}
      actions={actions}
      closeHref={closeHref}
    >
      {openChange && (
        <Alert className="shrink-0">
          <ClockIcon aria-hidden />
          <AlertTitle>
            {openChange.status === "rejected" ? "Yêu cầu bị trả về" : "Dòng này đang chờ duyệt"}
          </AlertTitle>
          <AlertDescription>
            {openChange.reason && <span className="block break-words">Lý do: {openChange.reason}</span>}
            {openChange.requestedByName} đã gửi yêu cầu {REQUEST_LABEL[openChange.action]}. Yêu cầu còn
            mở nên chưa sửa hay xoá được dòng này. Người soạn sửa tiếp ở “Yêu cầu của tôi”.
            {changeHref && (
              <Link href={changeHref} className="block">
                Xem yêu cầu
              </Link>
            )}
          </AlertDescription>
        </Alert>
      )}
      <FieldGroup className="gap-5">
        <Field data-invalid={errors.brandId ? true : undefined}>
          <FieldLabel htmlFor="hang" className={LABEL}>
            Thương hiệu
          </FieldLabel>
          {isNew ? (
            <FilterSelect
              id="hang"
              label="Thương hiệu"
              items={brandItems}
              value={values.brandId}
              onChange={set("brandId")}
              mobile={mobile}
              placeholder="Chọn thương hiệu"
              invalid={!!errors.brandId}
              className="@xl:w-full"
            />
          ) : (
            <Input
              id="hang"
              readOnly
              value={brands.find((b) => b.id === values.brandId)?.name ?? "—"}
            />
          )}
          {errors.brandId ? (
            <FieldError>{errors.brandId}</FieldError>
          ) : (
            !isNew && <FieldDescription>Không đổi được sau khi tạo.</FieldDescription>
          )}
        </Field>
        {textField("name", "Tên dòng", { maxLength: 150, placeholder: "Ví dụ Inverter cao cấp" })}
        {textField(
          "code",
          "Mã dòng (nội bộ)",
          { maxLength: 50, readOnly: !isNew, placeholder: "Ví dụ FTKZ", className: "font-mono" },
          isNew ? "Không đổi được sau khi tạo." : "Không đổi được.",
        )}
        <Field>
          <FieldLabel htmlFor="tien-to" className={LABEL}>
            Tiền tố MPN
          </FieldLabel>
          <Input
            id="tien-to"
            value={values.prefixes}
            onChange={(e) => set("prefixes")(e.target.value)}
            placeholder="Ví dụ FTF, FTC"
            className="font-mono"
          />
          <FieldDescription>
            Cách nhau bằng dấu phẩy. Phần đầu mã model của các máy thuộc dòng này.
          </FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="danh-muc" className={LABEL}>
            Danh mục
          </FieldLabel>
          <FilterSelect
            id="danh-muc"
            label="Danh mục"
            items={categoryItems}
            value={values.categoryId}
            onChange={set("categoryId")}
            mobile={mobile}
            className="@xl:w-full"
          />
        </Field>
        <Field>
          <FieldLabel htmlFor="thu-hang" className={LABEL}>
            Thứ hạng
          </FieldLabel>
          <Input
            id="thu-hang"
            inputMode="numeric"
            value={values.tierRank}
            onChange={(e) => set("tierRank")(e.target.value.replace(/[^\d]/g, ""))}
            className="w-24 font-mono"
          />
          <FieldDescription>Số nhỏ là phân khúc thấp, đứng trước.</FieldDescription>
        </Field>
        <Field>
          <FieldLabel htmlFor="mo-ta" className={LABEL}>
            Mô tả
          </FieldLabel>
          <Textarea
            id="mo-ta"
            value={values.description}
            onChange={(e) => set("description")(e.target.value)}
          />
        </Field>
      </FieldGroup>
    </RowDetail>
  );
}
