import * as z from "zod";
import { BRIEF_FIELD_KINDS } from "../../domain/brief-fields";
import { shortTitleSchema } from "@/shared/lib/short-title";

const imageAssetSchema = z.object({
  url: z.string(),
  alt: z.string().optional(),
  caption: z.string().optional(),
});

export const serviceSchema = z.object({
  shortTitle: shortTitleSchema,
  title: z.string().min(1, "Vui lòng nhập tên dịch vụ"),
  titleAlign: z.enum(["left", "center", "right"]),
  slug: z.string().min(1, "Vui lòng nhập slug"),
  line: z.enum(["thi-cong", "dich-vu"]),
  labels: z.array(z.string()).optional(),
  topicLabels: z.array(z.string()).optional(),
  // What the customer should send in the Zalo chat so staff can quote; one per line.
  briefFields: z
    .array(
      z.object({
        key: z.string(),
        label: z.string(),
        kind: z.enum(BRIEF_FIELD_KINDS),
        unit: z.string().optional(),
        options: z.array(z.string()).optional(),
      }),
    )
    .optional(),
  // Product categories this service applies to (shows the service on those product pages).
  categoryIds: z.array(z.string()).optional(),
  description: z.string().nullable().optional(),
  content: z.any().nullable().optional(),
  images: z.array(imageAssetSchema).optional(),
  metaTitle: z.string().nullable().optional(),
  metaDescription: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
  orderIndex: z.number().int().optional(),
}).superRefine((values, ctx) => {
  // SEO/GEO rule: an image on a public service page needs an alt (screen
  // readers, image search) and a caption (shown under the image and read by
  // answer engines). Drafts may stay incomplete; publishing may not.
  if (!values.isPublished) return;
  const incomplete = (values.images ?? []).some(
    (img) => !img.alt?.trim() || !img.caption?.trim(),
  );
  if (incomplete) {
    ctx.addIssue({
      code: "custom",
      path: ["images"],
      message: "Ảnh đại diện cần có alt và caption trước khi công khai dịch vụ.",
    });
  }
});

export type ServiceFormValues = z.infer<typeof serviceSchema>;
