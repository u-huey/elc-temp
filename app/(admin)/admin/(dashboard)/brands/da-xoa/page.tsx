import { DeletedRex } from "@/modules/change/presentation/components/DeletedRex";

export const metadata = { title: "Thương hiệu đã xoá" };

export default function DeletedBrandsPage() {
  return <DeletedRex kind="brand" />;
}
