import { PRODUCT_STATUS, type ProductStatus } from "../domain/constants";
import type { ProductFormValues } from "./productFormValues";

export interface Revision {
  id: string;
  status: "pending" | "rejected";
  version: number;
  payload: Record<string, unknown>;
  reason: string | null;
}

export interface RevisionChange {
  label: string;
  before: string[];
  after: string[];
  note?: string;
  images?: { before: string[]; after: string[] };
}

export type RevisionNames = Partial<
  Record<"categoryId" | "brandId" | "productLineId" | "attributes", Record<string, string>>
>;

type Key = keyof ProductFormValues;
type Row = Record<string, unknown>;

const LABELS: Record<Key, string> = {
  name: "Tên",
  nameAlign: "Căn lề tên",
  slug: "Đường dẫn",
  categoryId: "Danh mục",
  brandId: "Thương hiệu",
  productLineId: "Dòng sản phẩm",
  images: "Ảnh",
  highlights: "Điểm nổi bật",
  description: "Mô tả",
  options: "Tuỳ chọn",
  variants: "Biến thể",
  attributeValues: "Thông số",
  isFeatured: "Nổi bật",
  orderIndex: "Thứ tự",
  metaTitle: "Tiêu đề SEO",
  metaDescription: "Mô tả SEO",
};

export const needsReview = (status: ProductStatus, role: string) =>
  role === "user" && (status === PRODUCT_STATUS.PUBLISHED || status === PRODUCT_STATUS.ARCHIVED);

const camel = (row: Row) =>
  Object.fromEntries(
    Object.entries(row).map(([k, v]) => [k.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase()), v]),
  );
const rows = (value: unknown) => (Array.isArray(value) ? (value as Row[]).map(camel) : []);

const VARIANT_DEFAULTS = {
  sku: "",
  gtin: "",
  isDefault: false,
  isComponentOnly: false,
  salePrice: 0,
  discountPercent: 0,
  weight: null,
  isActive: true,
  orderIndex: 0,
};

export function withRevision(base: ProductFormValues, payload: Row): ProductFormValues {
  const next = camel(payload);
  if ("variants" in next) {
    next.variants = rows(next.variants).map((v) => ({
      ...VARIANT_DEFAULTS,
      ...v,
      optionSelections: rows(v.optionSelections),
      components: rows(v.components).map((c) => ({ role: "", ...c })),
    }));
  }
  if ("attributeValues" in next) next.attributeValues = rows(next.attributeValues);
  const known = Object.entries(next).filter(([k]) => k in LABELS);
  return { ...base, ...Object.fromEntries(known) } as ProductFormValues;
}

const blank = (v: unknown) => v === null || v === undefined || v === "" || (Array.isArray(v) && v.length === 0);

function canon(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(canon).join()}]`;
  if (value && typeof value === "object") {
    return `{${Object.entries(value)
      .filter(([, v]) => !blank(v))
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${k}:${canon(v)}`)
      .join()}}`;
  }
  return blank(value) ? "" : JSON.stringify(value);
}

const money = new Intl.NumberFormat("vi-VN");
const STOCK: Record<string, string> = {
  in_stock: "còn hàng",
  order_from_supplier: "đặt từ nhà cung cấp",
  discontinued: "ngừng sản xuất",
};

function variantLine(v: ProductFormValues["variants"][number]): string {
  return [
    v.mpn,
    v.sku && `SKU ${v.sku}`,
    v.gtin && `GTIN ${v.gtin}`,
    `giá ${money.format(v.originalPrice ?? 0)} ₫`,
    v.salePrice ? `giá bán ${money.format(v.salePrice)} ₫` : "",
    v.discountPercent ? `giảm ${v.discountPercent}%` : "",
    STOCK[v.stockStatus ?? "in_stock"],
    v.weight ? `${money.format(v.weight)} kg` : "",
    v.isDefault && "mặc định",
    v.isComponentOnly && "chỉ bán kèm",
    v.isActive === false && "đang tắt",
    v.orderIndex ? `thứ tự ${v.orderIndex}` : "",
    ...(v.optionSelections ?? []).map((s) => `${s.optionName}: ${s.value}`),
    ...(v.components ?? []).map(
      (c) => `gồm biến thể ${c.componentIndex + 1} × ${c.quantity}${c.role ? ` (${c.role})` : ""}`,
    ),
  ]
    .filter(Boolean)
    .join(" · ");
}

function textOf(node: unknown): string {
  if (typeof node === "string") return node;
  const { text, content } = (node ?? {}) as { text?: string; content?: unknown[] };
  if (text) return text;
  const inline = content?.every((c) => typeof (c as { text?: string }).text === "string");
  return (content ?? []).map(textOf).filter(Boolean).join(inline ? "" : "\n");
}

function linesOf(key: Key, value: unknown, names: RevisionNames): string[] {
  if (blank(value)) return [];
  if (key === "description") return textOf(value).split("\n").filter(Boolean);
  if (key === "variants") return (value as ProductFormValues["variants"]).map(variantLine);
  if (key === "options") {
    return (value as ProductFormValues["options"] & object).map((o) => `${o.name}: ${o.values.join(", ")}`);
  }
  if (key === "attributeValues") {
    return (value as Row[]).map((a) => {
      const id = String(a.attributeDefinitionId);
      const held = [a.valueText, a.valueNumber, a.valueBoolean, a.valueOptions].find((v) => !blank(v));
      const shown = typeof held === "boolean" ? (held ? "có" : "không") : String(held);
      return `${names.attributes?.[id] ?? id}: ${shown}`;
    });
  }
  if (typeof value === "boolean") return [value ? "Có" : "Không"];
  if (Array.isArray(value)) return value.map(String);
  const table = key === "categoryId" || key === "brandId" || key === "productLineId" ? names[key] : undefined;
  return [table?.[String(value)] ?? String(value)];
}

const comparable = (key: Key, value: unknown) =>
  key === "attributeValues"
    ? [...((value as Row[] | undefined) ?? [])].sort((a, b) =>
        String(a.attributeDefinitionId).localeCompare(String(b.attributeDefinitionId)),
      )
    : value;

export function revisionChanges(base: ProductFormValues, payload: Row, names: RevisionNames): RevisionChange[] {
  const next = withRevision(base, payload);
  return (Object.keys(LABELS) as Key[]).flatMap((key) => {
    const before = comparable(key, base[key]);
    const after = comparable(key, next[key]);
    if (canon(before) === canon(after)) return [];
    const change: RevisionChange = { label: LABELS[key], before: [], after: [] };
    if (key === "images") {
      const urls = (v: unknown) => ((v as { url: string }[] | undefined) ?? []).map((i) => i.url);
      change.images = { before: urls(before), after: urls(after) };
      if (change.images.before.join() === change.images.after.join()) change.note = "Chỉ đổi chú thích hoặc cách cắt ảnh.";
      return [change];
    }
    change.before = linesOf(key, before, names);
    change.after = linesOf(key, after, names);
    if (change.before.join("\n") === change.after.join("\n")) change.note = "Chỉ đổi định dạng hoặc liên kết.";
    return [change];
  });
}
