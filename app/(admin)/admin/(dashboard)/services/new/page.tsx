
import { ServiceEditRex } from "@/modules/service/presentation/components/ServiceEditRex";

export const metadata = { title: "Thêm dịch vụ" };

export default async function NewServicePage() {
  return <ServiceEditRex id={null} />;
}
