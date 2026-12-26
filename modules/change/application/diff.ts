import type { ChangeAction, ChangeData } from "../domain/types";

export type FieldNames = Record<string, Record<string, string>>;
export type FieldDiff = {
  key: string;
  label: string;
  before: string;
  after: string | null;
  docs?: { before: unknown; after: unknown };
  images?: { before: string[]; after: string[] };
};

const LABELS: Record<string, string> = {
  brand_id: "Thương hiệu",
  category_id: "Danh mục",
  code: "Mã dòng",
  name: "Tên dòng",
  tier_rank: "Thứ hạng",
  description: "Mô tả",
  mpn_prefixes: "Tiền tố MPN",
};
const SYSTEM = new Set(["updated_at", "deleted_at"]);
const EMPTY = "—";

function show(key: string, value: unknown, names: FieldNames): string {
  if (value === null || value === undefined || value === "") return EMPTY;
  if (Array.isArray(value)) return value.length ? value.join(", ") : EMPTY;
  if (typeof value === "object") return JSON.stringify(value);
  return names[key]?.[String(value)] ?? String(value);
}

export function diffFields(
  action: ChangeAction,
  before: ChangeData,
  payload: ChangeData,
  names: FieldNames,
): FieldDiff[] {
  const removing = action === "delete" || action === "restore";
  return Object.keys((removing ? before : payload) ?? {})
    .filter((key) => !SYSTEM.has(key))
    .map((key) => ({
      key,
      label: LABELS[key] ?? key,
      before: show(key, before?.[key], names),
      after: removing ? null : show(key, payload?.[key], names),
    }))
    .filter((row) => (removing ? row.before !== EMPTY : row.before !== row.after));
}
