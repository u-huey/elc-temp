import { DeletedRex } from "@/modules/change/presentation/components/DeletedRex";

export const metadata = { title: "Thuộc tính đã xoá" };

export default function DeletedAttributesPage() {
  return <DeletedRex kind="attribute_definition" />;
}
