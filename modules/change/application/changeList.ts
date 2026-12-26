import type { ChangeAction, ChangeStatus } from "../domain/types";

export const PAGE_SIZE = 20;

export const ENTITY_LABEL: Record<string, string> = {
  product_line: "Dòng sản phẩm",
  product: "Sản phẩm",
  brand: "Thương hiệu",
  category: "Danh mục",
  category_group: "Nhóm danh mục",
  attribute_definition: "Thuộc tính",
};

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
