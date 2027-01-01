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

const UNCHANGED = "Các mục còn lại giữ nguyên.";
const LISTS = new Set(["Biến thể", "Thông số"]);

function onlyDifferentLines(change: RevisionChange): RevisionChange {
  if (!LISTS.has(change.label) || change.note) return change;
  const only = (lines: string[], other: string[]) => {
    const different = lines.filter((line) => !other.includes(line));
    return lines.length && !different.length ? [UNCHANGED] : different;
  };
  return { ...change, before: only(change.before, change.after), after: only(change.after, change.before) };
}

export function pendingProductValues(action: string, before: Data, payload: Data): ProductFormValues {
  const base = action === "create" ? EMPTY_PRODUCT : withRevision(EMPTY_PRODUCT, before ?? {});
  return withRevision(base, payload ?? {});
}

export function productChangeRows(action: string, before: Data, payload: Data, names: RevisionNames): RevisionChange[] {
  if (action === "create") return revisionChanges(EMPTY_PRODUCT, payload ?? {}, names);
  if (action === "update") {
    return revisionChanges(withRevision(EMPTY_PRODUCT, before ?? {}), payload ?? {}, names).map(onlyDifferentLines);
  }
  return revisionChanges(EMPTY_PRODUCT, before ?? {}, names);
}
