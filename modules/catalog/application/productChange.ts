import type { ProductFormValues } from "./productFormValues";
import { revisionChanges, type RevisionChange, type RevisionNames, withRevision } from "./productRevision";

const EMPTY_PRODUCT: ProductFormValues = {
  name: "",
  nameAlign: "left",
  slug: "",
  description: "",
  images: [],
  isFeatured: false,
  orderIndex: 0,
  categoryId: "",
  brandId: "",
  metaTitle: "",
  metaDescription: "",
  productLineId: null,
  highlights: [],
  options: [],
  attributeValues: [],
  variants: [],
};

type Data = Record<string, unknown> | null;

export function productChangeRows(action: string, before: Data, payload: Data, names: RevisionNames): RevisionChange[] {
  if (action === "create") return revisionChanges(EMPTY_PRODUCT, payload ?? {}, names);
  if (action === "update") return revisionChanges(withRevision(EMPTY_PRODUCT, before ?? {}), payload ?? {}, names);
  return revisionChanges(EMPTY_PRODUCT, before ?? {}, names);
}
