import { describe, expect, it } from "vitest";
import { createBranchSchema } from "@/modules/branch/domain/validators";
import { brandSchema } from "@/modules/brand/domain/validators";
import { productSchema } from "@/modules/catalog/domain/validators";
import { createHpPageSchema } from "@/modules/hp-page/domain/validators";
import { newsSchema } from "@/modules/news/domain/validators";
import { createPageSchema } from "@/modules/page/domain/validators";
import { projectSchema } from "@/modules/project/domain/validators";

const SCHEMAS = { createBranchSchema, brandSchema, productSchema, createHpPageSchema, newsSchema, createPageSchema, projectSchema };

describe("giới hạn SEO do API kiểm, trình duyệt không chặn bản ghi cũ", () => {
  it.each(Object.entries(SCHEMAS))("%s nhận tiêu đề và mô tả SEO dài sẵn có", (_name, schema) => {
    const { shape } = "shape" in schema ? schema : (schema as unknown as { _def: { schema: typeof brandSchema } })._def.schema;
    expect(shape.metaTitle.safeParse("a".repeat(75)).success).toBe(true);
    expect(shape.metaDescription.safeParse("b".repeat(176)).success).toBe(true);
  });
});
