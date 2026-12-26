import { DeletedRex } from "@/modules/change/presentation/components/DeletedRex";

export const metadata = { title: "Dự án đã xoá" };

export default function DeletedProjectsPage() {
  return <DeletedRex kind="project" />;
}
