
import { BrandEditRex,brandEditTitle } from "@/modules/brand/presentation/components/BrandEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await brandEditTitle((await params).id) };
}

export default async function EditBrandPage({ params }: { params: Promise<{ id: string }> }) {
  return <BrandEditRex id={(await params).id} />;
}
