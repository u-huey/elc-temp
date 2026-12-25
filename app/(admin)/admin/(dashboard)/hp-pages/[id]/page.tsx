
import {
  HpPageEditRex,
  hpPageEditTitle,
} from "@/modules/hp-page/presentation/components/HpPageEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await hpPageEditTitle((await params).id) };
}

export default async function EditHpPagePage({ params }: { params: Promise<{ id: string }> }) {
  return <HpPageEditRex id={(await params).id} />;
}
