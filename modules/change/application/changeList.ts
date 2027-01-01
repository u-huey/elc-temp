import type { ChangeAction, ChangeStatus } from "../domain/types";

export const PAGE_SIZE = 20;

export const ENTITY_LABEL: Record<string, string> = {
  product_line: "Dòng sản phẩm",
  product: "Sản phẩm",
  brand: "Thương hiệu",
  category: "Danh mục",
  category_group: "Nhóm danh mục",
  attribute_definition: "Thuộc tính",
  news: "Tin tức",
  page: "Trang",
  catalog_page: "Trang Tất cả sản phẩm",
  service: "Dịch vụ",
  project: "Dự án",
  project_type: "Loại công trình",
  hp_page: "Trang công suất",
  faq: "Câu hỏi",
  faq_order: "Thứ tự câu hỏi",
  branch: "Chi nhánh",
  contact: "Kênh liên hệ",
  redirect_release: "Chuyển hướng",
  url_decision: "Đường dẫn",
};

export const CONTENT_ENTITIES = new Set(["news", "page", "catalog_page", "service", "project", "project_type", "hp_page", "faq", "branch", "contact"]);

export const CATALOG_ENTITIES = new Set(["brand", "category", "category_group", "attribute_definition"]);

export const ACTION_LABEL: Record<ChangeAction, string> = {
  create: "Thêm",
  update: "Sửa",
  delete: "Xoá",
  restore: "Khôi phục",
  archive: "Ngừng bán",
  unarchive: "Mở bán",
};

export const STATUS_LABEL: Record<ChangeStatus, string> = {
  pending: "Chờ duyệt",
  rejected: "Bị trả về",
  applied: "Đã duyệt",
  withdrawn: "Đã rút",
};

export const EVENT_LABEL: Record<string, string> = {
  submitted: "Gửi",
  edited: "Sửa",
  rejected: "Trả về",
  applied: "Duyệt",
  withdrawn: "Rút",
};

export const VIA_AI_LABEL = "Qua AI";

export type StatusFilter = ChangeStatus | "all";

export interface ChangeListParams {
  status: StatusFilter;
  page: number;
}

export function parseChangeListParams(
  raw: Record<string, string | string[] | undefined>,
  fallback: StatusFilter = "pending",
): ChangeListParams {
  const status = String(raw.status);
  return {
    status: status in STATUS_LABEL || status === "all" ? (status as StatusFilter) : fallback,
    page: Math.max(1, Math.floor(Number(raw.page)) || 1),
  };
}

export function changeListHref(base: string, { status, page }: ChangeListParams): string {
  const query = new URLSearchParams({ status });
  if (page > 1) query.set("page", String(page));
  return query.size ? `${base}?${query}` : base;
}
