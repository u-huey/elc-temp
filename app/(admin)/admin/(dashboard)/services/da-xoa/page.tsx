import { DeletedRex } from "@/modules/change/presentation/components/DeletedRex";

export const metadata = { title: "Dịch vụ đã xoá" };

export default function DeletedServicesPage() {
  return <DeletedRex kind="service" />;
}
