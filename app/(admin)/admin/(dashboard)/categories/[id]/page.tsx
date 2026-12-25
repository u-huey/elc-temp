
import { CategoryEditRex,categoryEditTitle } from "@/modules/category/presentation/components/CategoryEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await categoryEditTitle((await params).id) };
}

export default async function EditCategoryPage({ params }: { params: Promise<{ id: string }> }) {
  return <CategoryEditRex id={(await params).id} />;
}
