import { DeletedRex } from "@/modules/change/presentation/components/DeletedRex";

export const metadata = { title: "Tin tức đã xoá" };

export default function DeletedNewsPage() {
  return <DeletedRex kind="news" />;
}
