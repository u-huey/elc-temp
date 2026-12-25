
import { DeletedProductsRex } from "@/modules/catalog/presentation/components/DeletedProductsRex";

export const metadata = { title: "Sản phẩm đã xoá" };

/** Chỉ có ở giao diện mới (#181); chưa bật thì về danh sách. */
export default async function DeletedProductsPage() {
  return <DeletedProductsRex />;
}
