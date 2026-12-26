import { DATA_TYPE_LABELS } from "@/modules/attribute-definition/application/attributeList";

import type { ChangeAction, ChangeData } from "../domain/types";
import type { FieldDiff, FieldNames } from "./diff";

const LABELS: Record<string, string> = {
  name: "Tên",
  code: "Mã thuộc tính",
  data_type: "Kiểu dữ liệu",
  unit: "Đơn vị",
  options: "Giá trị được chọn",
  group_label: "Nhóm hiển thị",
  is_required: "Bắt buộc nhập",
  category_ids: "Danh mục áp dụng",
  slug: "Đường dẫn",
  group_id: "Nhóm danh mục",
  image_url: "Ảnh",
  logo_url: "Logo",
  is_featured: "Nổi bật",
  is_hidden: "Ẩn khỏi website",
  order_index: "Thứ tự",
  meta_title: "Tiêu đề SEO",
  meta_description: "Mô tả SEO",
  warranty_policy: "Bảo hành",
  content: "Bài viết",
  categories: "Danh mục trong nhóm",
  project_type_ids: "Loại dự án",
};
const EMPTY = "—";

type Node = { type?: string; text?: string; content?: Node[] };
type Child = { name: string; project_type_ids?: string[] | null };

function plainText(node: Node): string {
  if (node.text) return node.text;
  if (node.type === "image") return "[ảnh]";
  const inline = node.content?.some((c) => c.text);
  return (node.content ?? []).map(plainText).filter(Boolean).join(inline ? "" : "\n");
}

const sorted = (value: unknown) =>
  JSON.stringify(value ?? null, (_, v) =>
    v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v,
  );

function show(key: string, value: unknown, names: FieldNames): string {
  const list = Array.isArray(value) ? value : null;
  if (key === "category_ids" && list?.length === 0) return "Mọi danh mục";
  if (value === null || value === undefined || value === "" || list?.length === 0) return EMPTY;
  const named = (field: string, id: string) => names[field]?.[id] ?? id;
  if (key === "categories") {
    return (value as Child[])
      .map((c) => {
        const types = (c.project_type_ids ?? []).map((id) => named("project_type_ids", id));
        return types.length ? `${c.name} (loại dự án: ${types.join(", ")})` : c.name;
      })
      .join("\n");
  }
  if (list) {
    const shown = list.map((v) => named(key, String(v)));
    return (key === "category_ids" ? shown.sort((a, b) => a.localeCompare(b, "vi")) : shown).join(", ");
  }
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (key === "content") return plainText(value as Node) || EMPTY;
  if (key === "data_type") return DATA_TYPE_LABELS[value as keyof typeof DATA_TYPE_LABELS] ?? String(value);
  return named(key, String(value));
}

function moved(before: unknown, after: unknown, names: FieldNames): string {
  const from = (before ?? []) as string[];
  const to = (after ?? []) as string[];
  if (!from.length || !to.length) return "";
  const line = (label: string, ids: string[]) => (ids.length ? `\n${label}: ${show("category_ids", ids, names)}` : "");
  return line("Thêm", to.filter((id) => !from.includes(id))) + line("Bớt", from.filter((id) => !to.includes(id)));
}

export function catalogRows(action: ChangeAction, before: ChangeData, payload: ChangeData, names: FieldNames): FieldDiff[] {
  const removing = action === "delete" || action === "restore";
  const source = (removing ? before : payload) ?? {};
  return Object.keys(LABELS)
    .filter((key) => key in source)
    .flatMap((key): FieldDiff[] => {
      const row = { key, label: LABELS[key], before: show(key, before?.[key], names) };
      if (removing) return row.before === EMPTY ? [] : [{ ...row, after: null }];
      const after = show(key, payload?.[key], names);
      if (row.before !== after) {
        const delta = key === "category_ids" && action === "update" ? moved(before?.[key], payload?.[key], names) : "";
        return [{ ...row, after: after + delta }];
      }
      const reformatted = action === "update" && key === "content" && after !== EMPTY && sorted(before?.[key]) !== sorted(payload?.[key]);
      return reformatted ? [{ ...row, after: `${after} (đổi định dạng)` }] : [];
    });
}
