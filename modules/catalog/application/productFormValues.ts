import type { z } from "zod";

import type { createProductSchema, ProductWithRelations } from "../domain";

export type ProductFormValues = Omit<
  z.infer<typeof createProductSchema>,
  "description"
> & {
  description: unknown;
};

export function mapProductToFormValues(p: ProductWithRelations): ProductFormValues {
  const options = (p.options || []).map((o) => ({ name: o.name, values: o.values.map((v) => v.value) }));

  const optionValueLookup = new Map<string, { optionName: string; value: string }>();
  (p.options || []).forEach((o) => {
    o.values.forEach((v) => optionValueLookup.set(v.id, { optionName: o.name, value: v.value }));
  });

  const variantIdToIndex = new Map<string, number>();
  (p.variants || []).forEach((v, i) => variantIdToIndex.set(v.id, i));

  const variants = (p.variants || []).map((v) => ({
    mpn: v.mpn,
    sku: v.sku,
    gtin: v.gtin || "",
    isDefault: v.isDefault,
    isComponentOnly: !v.isStandalone,
    stockStatus: v.stockStatus,
    originalPrice: v.originalPrice,
    salePrice: v.salePrice ?? 0,
    discountPercent: v.discountPercent,
    weight: v.weight ?? null,
    isActive: v.isActive,
    orderIndex: v.orderIndex,
    optionSelections: v.optionValueIds
      .map((id) => optionValueLookup.get(id))
      .filter((s): s is { optionName: string; value: string } => !!s),
    components: v.components
      .map((c) => ({
        componentIndex: variantIdToIndex.get(c.componentId) ?? -1,
        quantity: c.quantity,
        role: c.role || "",
      }))
      .filter((c) => c.componentIndex >= 0),
  }));

  return {
    name: p.name,
    nameAlign: p.nameAlign,
    slug: p.slug,
    description: p.description || "",
    images: p.images || [],
    isFeatured: p.isFeatured,
    orderIndex: p.orderIndex,
    categoryId: p.categoryId,
    brandId: p.brandId,
    metaTitle: p.metaTitle || "",
    metaDescription: p.metaDescription || "",
    productLineId: p.productLineId || null,
    highlights: p.highlights || [],
    topicLabels: p.topicLabels ?? [],
    options,
    variants,
    attributeValues: (p.attributeValues || []).map((av) => ({
      attributeDefinitionId: av.attributeDefinitionId,
      valueText: av.valueText,
      valueNumber: av.valueNumber,
      valueBoolean: av.valueBoolean,
      valueOptions: av.valueOptions,
    })),
  };
}
