import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useMutation } from "@tanstack/react-query";
import { type Resolver, useForm } from "react-hook-form";
import { toast } from "sonner";

import { savedMessage } from "@/modules/change/application/doneMessage";
import { createNewsSchema, type Json, type News } from "../../domain";
import { createNewsAction, updateNewsAction } from "../actions";
import type { NewsFormValues } from "./useNewsForm";

/** Giá trị đầu của form: theo bài đang sửa, rỗng khi thêm mới. */
function newsFormValues(n: News | null): NewsFormValues {
  return {
    title: n?.title ?? "",
    shortTitle: n?.shortTitle ?? "",
    titleAlign: n?.titleAlign ?? "center",
    slug: n?.slug ?? "",
    images: n?.images ?? [],
    content: n?.content ?? null,
    excerpt: n?.excerpt ?? "",
    categoryId: n?.categoryId ?? "",
    topicLabels: n?.topicLabels ?? [],
    isPublished: n?.isPublished ?? true,
    metaTitle: n?.metaTitle ?? "",
    metaDescription: n?.metaDescription ?? "",
    orderIndex: n?.orderIndex ?? 0,
  };
}

/** Form trang sửa tin tức (giao diện mới): cùng schema và cùng action với hộp thoại cũ. */
export function useNewsEditForm(n: News | null, onSaved: () => void, send?: (input: object) => Promise<{ error: string | null }>) {
  const form = useForm<NewsFormValues>({
    resolver: standardSchemaResolver(createNewsSchema) as unknown as Resolver<NewsFormValues>,
    defaultValues: newsFormValues(n),
  });

  const saveMutation = useMutation({
    mutationFn: async (values: NewsFormValues) => {
      const payload = {
        ...values,
        categoryId: values.categoryId || null,
        // Nội dung Tiptap phải qua JSON một vòng, không thì thuộc tính lồng (href của liên kết) rơi mất
        // khi gửi Server Action (xem useNewsForm.ts).
        content: JSON.parse(JSON.stringify(values.content ?? {})) as Json,
      };
      if (send) return { ...(await send(payload)), resent: true };
      return n ? updateNewsAction({ ...payload, id: n.id }) : createNewsAction(payload);
    },
    onSuccess: (res) => {
      if (res.error) return void toast.error(res.error);
      toast.success(savedMessage(res, n ? "Đã cập nhật tin tức." : "Đã thêm tin tức."));
      onSaved();
    },
    onError: (e) => toast.error(e instanceof Error ? e.message : "Đã xảy ra lỗi"),
  });

  return { form, saveMutation };
}
