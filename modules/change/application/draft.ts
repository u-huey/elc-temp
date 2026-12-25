import type { ProductLine } from "@/modules/product-line/domain/types";

import type { ChangeData } from "../domain/types";

export function productLineDraft(before: ChangeData, payload: ChangeData): ProductLine {
  const data = { ...before, ...payload } as Record<string, unknown>;
  const text = (key: string) => (typeof data[key] === "string" ? (data[key] as string) : "");
  return {
    id: "",
    brandId: text("brand_id"),
    categoryId: (data.category_id as string | null) ?? null,
    code: text("code"),
    name: text("name"),
    tierRank: Number(data.tier_rank ?? 0),
    description: text("description"),
    mpnPrefixes: (data.mpn_prefixes as string[] | null) ?? [],
    createdAt: "",
    updatedAt: "",
    deletedAt: null,
  };
}
