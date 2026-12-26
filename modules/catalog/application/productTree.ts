import { createProductSchema } from "../domain/validators";
import type { ProductFormValues } from "./productFormValues";
import { applyDerivedDiscount, normalizeDefault } from "./productVariants";

const { options, variants } = createProductSchema.shape;

function treeOf(values: ProductFormValues): string {
  const flags = normalizeDefault(values.variants);
  const derived = applyDerivedDiscount(values.variants).map((v, i) => ({ ...v, isDefault: flags[i] }));
  return JSON.stringify([options.safeParse(values.options ?? []).data, variants.safeParse(derived).data ?? derived]);
}

export function withoutUnchangedTree(saved: ProductFormValues, next: ProductFormValues): Partial<ProductFormValues> {
  if (treeOf(saved) !== treeOf(next)) return next;
  const rest: Partial<ProductFormValues> = { ...next };
  delete rest.options;
  delete rest.variants;
  return rest;
}
