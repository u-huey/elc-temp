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
  removed?: string[];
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
  topicLabels: "Nhãn gợi ý",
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
  isActive: false,
  orderIndex: 0,
};

export function withRevision(base: ProductFormValues, payload: Row): ProductFormValues {
  const sent = Object.entries(payload).filter(([k, v]) => v !== null || k === "description" || k === "product_line_id");
  const next = camel(Object.fromEntries(sent));
  if ("variants" in next) {
    next.options ??= [];
    next.variants = rows(next.variants).map((v) => ({
      ...VARIANT_DEFAULTS,
      ...Object.fromEntries(Object.entries(v).filter(([, value]) => value !== null)),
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
  return blank(value) ? "" : JSON.stringify(typeof value === "string" ? value.trim() : value);
}

const money = new Intl.NumberFormat("vi-VN");
const STOCK: Record<string, string> = {
  in_stock: "còn hàng",
  order_from_supplier: "đặt từ nhà cung cấp",
  discontinued: "ngừng sản xuất",
};

type Variants = ProductFormValues["variants"];

const removedMpns = (before: Variants, after: Variants) => {
  const kept = new Set(after.map((v) => v.mpn));
  return before.map((v) => v.mpn).filter((mpn) => !kept.has(mpn));
};

function variantLine(v: Variants[number], _: number, all: Variants): string {
  return [
    v.mpn,
    v.sku && `SKU ${v.sku}`,
    "costPrice" in v && v.costPrice != null ? `giá vốn ${money.format(Number(v.costPrice))} ₫` : "",
    v.gtin && `GTIN ${v.gtin}`,
    `giá ${money.format(v.originalPrice ?? 0)} ₫`,
    v.salePrice ? `giá bán ${money.format(v.salePrice)} ₫` : "",
    v.discountPercent ? `giảm ${v.discountPercent}%` : "",
    STOCK[v.stockStatus ?? "in_stock"],
    v.weight ? `${money.format(v.weight)} kg` : "",
    v.isDefault && "mặc định",
    v.isComponentOnly && "chỉ bán kèm",
    v.isActive === false && "đang tắt",
    ...(v.optionSelections ?? []).map((s) => `${s.optionName}: ${s.value}`),
    ...(v.components ?? []).map(
      (c) => `gồm ${all[c.componentIndex]?.mpn || `biến thể ${c.componentIndex + 1}`} × ${c.quantity}${c.role ? ` (${c.role})` : ""}`,
    ),
  ]
    .filter(Boolean)
    .join(" · ");
}

interface DocNode {
  type?: string;
  text?: string;
  attrs?: Row;
  marks?: { attrs?: Row }[];
  content?: DocNode[];
}

const NAMED: Record<string, string> = { contentVariable: "Số liệu tự động" };
const shownAttrs = (attrs: Row | undefined, keys?: string[]) =>
  Object.entries(attrs ?? {})
    .filter(([k, v]) => (!keys || keys.includes(k)) && k !== "resolvedText" && !blank(v))
    .map(([, v]) => String(v))
    .join(" ");

const INLINE = new Set(["text", "hardBreak", "contentVariable"]);

function textOf(node: DocNode | string | null | undefined): string {
  if (typeof node === "string") return node;
  if (!node) return "";
  const link = (node.marks ?? []).map((m) => shownAttrs(m.attrs, ["href"])).join("");
  if (node.text) return link ? `${node.text} (${link})` : node.text;
  if (node.content) {
    const inline = node.content.every((c) => INLINE.has(c.type ?? ""));
    return node.content.map(textOf).filter(Boolean).join(inline ? "" : "\n");
  }
  if (node.type === "image") return `[Ảnh: ${shownAttrs(node.attrs, ["alt", "title", "caption", "href"]) || "không chú thích"}]`;
  const named = NAMED[node.type ?? ""];
  const attrs = shownAttrs(node.attrs, named ? undefined : ["src", "href", "url"]);
  return attrs ? `[${named ?? node.type}: ${attrs}]` : "";
}

const imagesIn = (node: unknown): string[] => {
  const { type, attrs, content } = (node ?? {}) as DocNode;
  return [...(type === "image" && attrs?.src ? [String(attrs.src)] : []), ...(content ?? []).flatMap(imagesIn)];
};

type Image = { url: string; alt?: string; caption?: string; cropVariants?: Record<string, string> };

const imageList = (value: unknown) => (value ?? []) as Image[];
const thumbnails = (value: unknown) =>
  imageList(value).flatMap((i) => [...new Set([i.url, ...Object.values(i.cropVariants ?? {})])]);
const captions = (value: unknown) =>
  imageList(value).flatMap((i, n) => {
    const words = [i.alt, i.caption].filter(Boolean).join(" · ");
    return words ? [`Ảnh ${n + 1}: ${words}`] : [];
  });

function linesOf(key: Key, value: unknown, names: RevisionNames): string[] {
  if (blank(value)) return [];
  if (key === "description") return textOf(value as DocNode).split("\n").filter(Boolean);
  if (key === "variants") return (value as Variants).map(variantLine);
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

const comparable = (key: Key, value: unknown) => {
  if (key === "variants") return (value as Row[] | undefined)?.map(({ orderIndex: _, ...v }) => v);
  return key === "attributeValues"
    ? [...((value as Row[] | undefined) ?? [])].sort((a, b) =>
        String(a.attributeDefinitionId).localeCompare(String(b.attributeDefinitionId)),
      )
    : value;
};

export function revisionChanges(base: ProductFormValues, payload: Row, names: RevisionNames): RevisionChange[] {
  const next = withRevision(base, payload);
  return (Object.keys(LABELS) as Key[]).flatMap((key) => {
    const before = comparable(key, base[key]);
    const after = comparable(key, next[key]);
    if (canon(before) === canon(after)) return [];
    const change: RevisionChange = { label: LABELS[key], before: [], after: [] };
    if (key === "images") {
      change.before = captions(before);
      change.after = captions(after);
      change.images = { before: thumbnails(before), after: thumbnails(after) };
    } else {
      change.before = linesOf(key, before, names);
      change.after = linesOf(key, after, names);
      if (key === "description") change.images = { before: imagesIn(before), after: imagesIn(after) };
    }
    if (key === "variants") {
      const removed = removedMpns(base.variants, next.variants);
      if (removed.length) change.removed = removed;
    }
    const same =
      change.before.join("\n") === change.after.join("\n") &&
      change.images?.before.join() === change.images?.after.join();
    if (same) change.note = "Chỉ đổi định dạng, thứ tự hoặc chi tiết không hiện ở đây.";
    return [change];
  });
}
