import { PRODUCT_STATUS, type ProductStatus } from "../domain/constants";
import { needsReview } from "./productRevision";

export function saveNote(dirty: boolean, status: ProductStatus, role = "admin", pool = false): string {
  if (pool) {
    return dirty
      ? "Có thay đổi chưa gửi. Gửi xong phải chờ duyệt, khách chưa thấy gì."
      : "Mọi thay đổi ở đây phải qua người duyệt.";
  }
  if (needsReview(status, role)) {
    return dirty
      ? "Có thay đổi chưa gửi. Gửi xong phải chờ quản trị viên duyệt, khách vẫn thấy bản cũ."
      : "Sửa sản phẩm này phải qua quản trị viên duyệt.";
  }
  const live = status === PRODUCT_STATUS.PUBLISHED;
  if (dirty) {
    return live
      ? "Có thay đổi chưa lưu. Sản phẩm đang hiện: lưu là khách thấy ngay trên website."
      : "Có thay đổi chưa lưu. Lưu xong mới đổi trạng thái được.";
  }
  return live ? "Mọi thay đổi đã lưu. Sản phẩm đang hiện trên website." : "Mọi thay đổi đã lưu.";
}
