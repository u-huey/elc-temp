import { DATA_TYPE_LABELS } from "@/modules/attribute-definition/application/attributeList";
import { CONTACT_TYPES } from "@/modules/contact/domain";
import { BRIEF_KIND_LABEL, type BriefField } from "@/modules/service/domain/brief-fields";
import { SERVICE_LINES } from "@/modules/service/domain/line";

import type { ChangeAction, ChangeData } from "../domain/types";
import type { FieldDiff, FieldNames } from "./diff";

const LABELS: Record<string, string> = {
  title: "Tiêu đề",
  short_title: "Tên ngắn",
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
  title_align: "Căn tiêu đề",
  excerpt: "Tóm tắt",
  category_id: "Danh mục",
  brand_ids: "Hãng",
  service_ids: "Dịch vụ",
  project_type_id: "Loại công trình",
  line: "Mảng",
  labels: "Nhãn",
  topic_labels: "Nhãn gợi ý",
  description: "Mô tả",
  images: "Ảnh",
  image: "Ảnh",
  brief_fields: "Thông tin cần khách gửi",
  attribute_code: "Thuộc tính lọc",
  attribute_values: "Giá trị lọc",
  is_published: "Hiển thị trên website",
  client_name: "Tên khách hàng",
  location: "Địa điểm công trình",
  completed_at: "Ngày hoàn thành",
  testimonial_quote: "Lời khách",
  testimonial_author: "Người nói",
  facts: "Số liệu công trình",
  project_ids: "Dự án bị gỡ loại",
  owner_id: "Thuộc trang",
  question: "Câu hỏi",
  answer: "Câu trả lời",
};

const ENUMS: Record<string, Record<string, string>> = {
  title_align: { left: "Trái", center: "Giữa", right: "Phải" },
  line: Object.fromEntries(Object.entries(SERVICE_LINES).map(([key, info]) => [key, info.label])),
};
const ENTITY_LABELS: Record<string, Record<string, string>> = {
  branch: {
    name: "Tên chi nhánh",
    name_align: "Căn tên trên trang",
    slug: "Đường dẫn",
    address: "Số nhà, tên đường",
    province_name: "Tỉnh/thành",
    ward_name: "Phường/xã",
    postal_code: "Mã bưu chính",
    phone: "Số điện thoại",
    email: "Email",
    maps_url: "Link Google Maps",
    maps_embed: "Mã nhúng bản đồ",
    images: "Ảnh",
    is_published: "Hiển thị trên website",
    order_index: "Thứ tự",
    meta_title: "Tiêu đề SEO",
    meta_description: "Mô tả SEO",
    description: "Giới thiệu",
  },
  contact: {
    type: "Loại kênh",
    label: "Nhãn hiện cho khách",
    value: "Số, địa chỉ",
    is_active: "Hiện trên website",
    order_index: "Thứ tự",
  },
};
ENUMS.name_align = ENUMS.title_align;
ENUMS.type = Object.fromEntries(CONTACT_TYPES.map((t) => [t.value, t.label]));
const FACT_LABELS: Record<string, string> = {
  province: "Tỉnh / thành phố",
  ward: "Phường / xã",
  indoor_units: "Số dàn lạnh / cửa gió",
  capacity_hp: "Tổng công suất (HP)",
  airflow_m3h: "Lưu lượng gió (m³/h)",
  area_m2: "Diện tích (m²)",
  floors: "Số tầng",
  duration_days: "Thời gian thi công (ngày)",
  warranty_months: "Bảo hành (tháng)",
  brands: "Hãng thiết bị",
  client_kind: "Loại khách hàng",
  client_consent_at: "Khách đồng ý công khai tên",
  client_consent_note: "Ghi chú đồng ý",
  completed_precision: "Độ chính xác của ngày hoàn thành",
};
const FACT_VALUES: Record<string, string> = {
  person: "Cá nhân",
  business: "Doanh nghiệp",
  day: "Biết ngày cụ thể",
  month: "Chỉ biết tháng/năm",
  year: "Chỉ biết năm",
};
export const fieldLabel = (entity: string, key: string) => (ENTITY_LABELS[entity] ?? LABELS)[key] ?? key;
const ID_LISTS = new Set(["category_ids", "brand_ids", "service_ids", "project_ids"]);
const IMAGE_KEYS = new Set(["images", "image", "image_url", "logo_url"]);
const DOC_KEYS = new Set(["content", "description"]);
const EMPTY = "—";
const KEPT_ON_REVIVE: Record<string, string[]> = {
  category: ["project_type_ids"],
  category_group: ["categories"],
  project_type: ["categories", "project_ids"],
};

type Node = { type?: string; text?: string; content?: Node[] };
type Child = { name: string; project_type_ids?: string[] | null };
type Image = { url: string; alt?: string; caption?: string; role?: string };
type Condition = { category_id: string; condition: string };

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

const isDoc = (value: unknown) => (value as Node | null)?.type === "doc";
function briefField({ label, unit, kind, options }: BriefField): string {
  const name = unit ? `${label} (${unit})` : label;
  const type = kind ? ` · ${BRIEF_KIND_LABEL[kind] ?? kind}` : "";
  return `${name}${type}${options?.length ? `: ${options.join(", ")}` : ""}`;
}
const date = (value: string) => new Date(value).toLocaleDateString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
const urls = (value: unknown): string[] =>
  typeof value === "string" ? (value ? [value] : []) : ((value ?? []) as Image[]).map((i) => i.url);

function facts(value: Record<string, unknown>): string {
  return Object.entries(FACT_LABELS)
    .flatMap(([key, label]) => {
      const v = value[key];
      if (v === null || v === undefined || v === "" || v === "unknown" || (Array.isArray(v) && !v.length)) return [];
      const text = Array.isArray(v) ? v.join(", ") : key === "client_consent_at" ? date(String(v)) : (FACT_VALUES[String(v)] ?? String(v));
      return [`${label}: ${text}`];
    })
    .join("\n");
}

function show(key: string, value: unknown, names: FieldNames, entity: string): string {
  const list = Array.isArray(value) ? value : null;
  if (key === "category_ids" && list?.length === 0 && entity === "attribute_definition") return "Mọi danh mục";
  const blank = typeof value === "object" && value !== null && !list && Object.keys(value).length === 0;
  if (value === null || value === undefined || value === "" || list?.length === 0 || blank) return EMPTY;
  const named = (field: string, id: string) => names[field]?.[id] ?? id;
  if (key === "images") {
    return (value as Image[]).map((i, n) => [`Ảnh ${n + 1}`, i.alt, i.caption, i.role].filter(Boolean).join(" · ")).join("\n");
  }
  if (key === "brief_fields") return (value as BriefField[]).map(briefField).join("\n");
  if (key === "facts") return facts(value as Record<string, unknown>) || EMPTY;
  if (key === "completed_at") return date(String(value));
  if (key === "categories" && entity === "project") {
    return (value as Condition[])
      .map((c) => `${named("category_ids", c.category_id)} (${c.condition === "used" ? "đã qua sử dụng" : "mới"})`)
      .sort((a, b) => a.localeCompare(b, "vi"))
      .join("\n");
  }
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
    return (ID_LISTS.has(key) ? shown.sort((a, b) => a.localeCompare(b, "vi")) : shown).join(", ");
  }
  if (typeof value === "boolean") return value ? "Có" : "Không";
  if (isDoc(value)) return plainText(value as Node) || EMPTY;
  if (DOC_KEYS.has(key)) return typeof value === "string" ? value : JSON.stringify(value);
  if (key === "data_type") return DATA_TYPE_LABELS[value as keyof typeof DATA_TYPE_LABELS] ?? String(value);
  return ENUMS[key]?.[String(value)] ?? named(key, String(value));
}

function moved(before: unknown, after: unknown, names: FieldNames): string {
  const from = (before ?? []) as string[];
  const to = (after ?? []) as string[];
  if (!from.length || !to.length) return "";
  const line = (label: string, ids: string[]) => (ids.length ? `\n${label}: ${show("category_ids", ids, names, "attribute_definition")}` : "");
  return line("Thêm", to.filter((id) => !from.includes(id))) + line("Bớt", from.filter((id) => !to.includes(id)));
}

function rich(key: string, before: unknown, after: unknown): Pick<FieldDiff, "docs" | "images"> {
  const doc = (value: unknown) => (isDoc(value) ? value : null);
  if (DOC_KEYS.has(key) && (isDoc(before) || isDoc(after))) return { docs: { before: doc(before), after: doc(after) } };
  if (IMAGE_KEYS.has(key)) return { images: { before: urls(before), after: urls(after) } };
  return {};
}

export function catalogRows(
  action: ChangeAction,
  before: ChangeData,
  payload: ChangeData,
  names: FieldNames,
  entity = "attribute_definition",
): FieldDiff[] {
  const removing = action === "delete" || action === "restore";
  const revives = action === "create" && !!before?.deleted_at;
  const kept = revives ? (KEPT_ON_REVIVE[entity] ?? []) : [];
  const source = (removing ? before : revives ? { ...before, ...payload } : payload) ?? {};
  const labels = ENTITY_LABELS[entity] ?? LABELS;
  const rows = Object.keys(labels)
    .filter((key) => key in source && !kept.includes(key))
    .flatMap((key): FieldDiff[] => {
      const cascades = key === "categories" && entity === "category_group" && action === "delete";
      const label = cascades ? "Danh mục bị xoá theo" : entity !== "attribute_definition" && (key === "category_ids" || (key === "categories" && entity === "project")) ? "Danh mục" : labels[key];
      const row = { key, label, before: show(key, before?.[key], names, entity) };
      if (removing) return row.before === EMPTY ? [] : [{ ...row, after: null, ...rich(key, before?.[key], null) }];
      const after = show(key, payload?.[key], names, entity);
      const changed = { ...row, after, ...rich(key, before?.[key], payload?.[key]) };
      if (row.before !== after) {
        const delta = key === "category_ids" && action === "update" && entity === "attribute_definition" ? moved(before?.[key], payload?.[key], names) : "";
        return [{ ...changed, after: after + delta }];
      }
      if ((action !== "update" && !revives) || after === EMPTY) return [];
      if (IMAGE_KEYS.has(key)) return sorted(before?.[key]) !== sorted(payload?.[key]) ? [changed] : [];
      const reformatted = DOC_KEYS.has(key) && sorted(before?.[key]) !== sorted(payload?.[key]);
      return reformatted ? [{ ...changed, after: `${after} (đổi định dạng)` }] : [];
    });
  return rows.sort((a, b) => Number(!!a.docs) - Number(!!b.docs));
}
