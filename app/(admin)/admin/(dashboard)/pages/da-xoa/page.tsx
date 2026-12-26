import { DeletedRex } from "@/modules/change/presentation/components/DeletedRex";

export const metadata = { title: "Trang tĩnh đã xoá" };

export default function DeletedPagesPage() {
  return <DeletedRex kind="page" />;
}
