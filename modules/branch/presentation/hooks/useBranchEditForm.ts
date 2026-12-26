import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useMutation } from "@tanstack/react-query";
import { type Resolver, useForm } from "react-hook-form";
import { toast } from "sonner";

import { savedMessage } from "@/modules/change/application/doneMessage";
import { resend, type Resubmit } from "@/modules/change/presentation/resubmit";

import {
  type Branch,
  type CreateBranchInput,
  createBranchSchema,
  type Json,
  type UpdateBranchInput,
} from "../../domain";
import { createBranchAction, updateBranchAction } from "../actions";
import type { BranchFormValues } from "./useBranchForm";

/** Giá trị đầu của form: theo trang đang sửa, rỗng khi thêm mới. */
function branchFormValues(p: Branch | null): BranchFormValues {
  return {
    name: p?.name ?? "",
    nameAlign: p?.nameAlign ?? "center",
    slug: p?.slug ?? "",
    address: p?.address ?? "",
    phone: p?.phone ?? "",
    email: p?.email ?? "",
    mapsUrl: p?.mapsUrl ?? "",
    mapsEmbed: p?.mapsEmbed ?? "",
    provinceName: p?.provinceName ?? "",
    wardName: p?.wardName ?? "",
    postalCode: p?.postalCode ?? "",
    images: p?.images ?? [],
    description: p?.description ?? null,
    isPublished: p?.isPublished ?? true,
    metaTitle: p?.metaTitle ?? "",
    metaDescription: p?.metaDescription ?? "",
    orderIndex: p?.orderIndex ?? 0,
  };
}

const NULLABLE = ["provinceName", "wardName", "postalCode", "metaTitle", "metaDescription"] as const;

function keptNulls(values: BranchFormValues, p: Branch | null) {
  return Object.fromEntries(
    NULLABLE.filter((key) => values[key] === "" && p?.[key] == null).map((key) => [key, null]),
  );
}

/** Form trang sửa chi nhánh (giao diện mới): cùng schema và cùng action với hộp thoại cũ. */
export function useBranchEditForm(p: Branch | null, onSaved: () => void, resubmit?: Resubmit) {
  const form = useForm<BranchFormValues>({
    resolver: standardSchemaResolver(createBranchSchema) as unknown as Resolver<BranchFormValues>,
    defaultValues: branchFormValues(p),
  });

  const saveMutation = useMutation({
    mutationFn: async (values: BranchFormValues) => {
      const payload = {
        ...values,
        ...keptNulls(values, p),
        // Nội dung Tiptap phải qua JSON một vòng, không thì thuộc tính lồng (href của liên kết) rơi mất
        // khi gửi Server Action (xem useBranchForm.ts).
        description: JSON.parse(JSON.stringify(values.description ?? {})) as Json,
      };
      if (resubmit) return resend(resubmit, payload);
      return p
        ? updateBranchAction({ ...payload, id: p.id } as UpdateBranchInput)
        : createBranchAction(payload as CreateBranchInput);
    },
    onSuccess: (res) => {
      if (res.error) return void toast.error(res.error);
      toast.success(savedMessage(res, p ? "Đã cập nhật chi nhánh." : "Đã thêm chi nhánh."));
      onSaved();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Đã xảy ra lỗi"),
  });

  return { form, saveMutation };
}
