
import {
  PageEditRex,
  pageEditTitle,
} from "@/modules/page/presentation/components/PageEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await pageEditTitle((await params).id) };
}

export default async function EditPagePage({ params }: { params: Promise<{ id: string }> }) {
  return <PageEditRex id={(await params).id} />;
}
