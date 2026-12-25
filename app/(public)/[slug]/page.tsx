import type { Metadata } from "next";
import { getPageBySlugAction } from "@/modules/page/presentation/actions";
import { Prose } from "@/shared/components/rex/blocks/prose";
import { notFound } from "next/navigation";
import { unwrapActionResult } from "@/shared/lib/action-result";
import { BASE_URL } from "@/shared/lib/seo-schema";
import { ArticlePage } from "@/shared/components/rex/article/article-page";
import { formatArticleDate } from "@/shared/components/rex/article/format";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getCachedPageData(slug: string) {
  return getPageBySlugAction(slug).then(unwrapActionResult);
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const page = await getCachedPageData(slug);
  if (!page || !page.isPublished) return {};

  const title = page.metaTitle || page.title;
  const description = page.metaDescription || undefined;
  return {
    title: `${title} | Điện máy ELC`,
    description,
    alternates: { canonical: `${BASE_URL}/${slug}` },
    openGraph: { type: "website", title, description, url: `${BASE_URL}/${slug}` },
  };
}

export default async function StaticPage({ params }: PageProps) {
  const { slug } = await params;

  // Fetch current page content using the application layer
  const page = await getCachedPageData(slug);

  if (!page || !page.isPublished) {
    notFound();
  }

  const publishedAt = new Date(page.createdAt || "2026-06-10T00:00:00.000Z");

return (
    <main className="p-1.5">
      <ArticlePage
        back={{ href: "/thong-tin", label: "Thông tin" }}
        crumbs={[{ label: "Thông tin", href: "/thong-tin" }, { label: page.title }]}
        title={page.title}
        titleAlign={page.titleAlign}
        dateISO={publishedAt.toISOString()}
        dateLabel={formatArticleDate(publishedAt.toISOString())}
        body={<Prose content={page.content} fallbackAlt={page.title} />}
      />
    </main>
  );
}
