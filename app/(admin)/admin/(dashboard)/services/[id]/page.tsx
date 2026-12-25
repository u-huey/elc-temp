
import { ServiceEditRex,serviceEditTitle } from "@/modules/service/presentation/components/ServiceEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await serviceEditTitle((await params).id) };
}

export default async function EditServicePage({ params }: { params: Promise<{ id: string }> }) {
  return <ServiceEditRex id={(await params).id} />;
}
