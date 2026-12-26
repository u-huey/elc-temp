import { DeletedRex } from "@/modules/change/presentation/components/DeletedRex";

export const metadata = { title: "Dòng sản phẩm đã xoá" };

export default function DeletedProductLinesPage() {
  return <DeletedRex kind="product_line" />;
}
