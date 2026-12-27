import type { Metadata } from "next";
import { getPageBySlugAction } from "@/modules/page/presentation/actions";
import { renderProse } from "@/shared/components/rex/blocks/prose";
import { resolveContentVariablesInDoc } from "@/shared/lib/content-variables";
import { resolveContentVariablesAction } from "@/shared/lib/content-variables-actions";
import { DetailShell } from "@/shared/components/rex/patterns/detail-shell";
import { DocBody } from "@/shared/components/rex/patterns/doc-toc";
import { getSiteDirectory } from "@/modules/settings/application/getSiteDirectory";
import { notFound } from "next/navigation";
import { unwrapActionResult } from "@/shared/lib/action-result";
import { BASE_URL } from "@/shared/lib/seo-schema";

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

  const path = `/${slug}`;
  const directory = await getSiteDirectory({ group: "pages", href: path, title: page.title, shortTitle: page.shortTitle });
  const body = renderProse(await resolveContentVariablesInDoc(page.content, resolveContentVariablesAction), page.title);

  return (
    <DetailShell
      crumbs={[{ label: "Thông tin", href: "/thong-tin" }, { label: page.title }]}
      title={page.title}
      updatedAt={page.updatedAt || page.createdAt}
      toc={body.toc}
      directory={directory}
      current={path}
    >
      <DocBody title={page.title} html={body.html} toc={body.toc} />
    </DetailShell>
  );
}
