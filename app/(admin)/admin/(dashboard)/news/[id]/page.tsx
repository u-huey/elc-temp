
import {
  NewsEditRex,
  newsEditTitle,
} from "@/modules/news/presentation/components/NewsEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await newsEditTitle((await params).id) };
}

export default async function EditNewsPage({ params }: { params: Promise<{ id: string }> }) {
  return <NewsEditRex id={(await params).id} />;
}
