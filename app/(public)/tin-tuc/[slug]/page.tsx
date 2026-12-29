import { DetailCover } from "@/shared/components/rex/patterns/detail-cover";
import type { Metadata } from "next";
import { renderProse } from "@/shared/components/rex/blocks/prose";
import { resolveContentVariablesInDoc } from "@/shared/lib/content-variables";
import { resolveContentVariablesAction } from "@/shared/lib/content-variables-actions";
import { DetailShell } from "@/shared/components/rex/patterns/detail-shell";
import { DocBody } from "@/shared/components/rex/patterns/doc-toc";
import { getSiteDirectory } from "@/modules/settings/application/getSiteDirectory";
import { ShareButton } from "@/shared/components/rex/blocks/share-button";
import { ProductCardRex } from "@/shared/components/rex/product-list/product-card-rex";
import { BuyNowButton } from "@/shared/components/organisms/layout/user/buy-now-button";
import { getNewsBySlugAction } from "@/modules/news/presentation/actions";
import { getRelatedNews } from "@/modules/news/application/getRelatedNews";
import { getNewsProducts } from "@/modules/news/application/getNewsProducts";
import { primaryImageUrl } from "@/shared/lib/image-asset";
import { unwrapActionResult } from "@/shared/lib/action-result";
import { getExcerptFromContent } from "@/shared/lib/rich-text";
import { BASE_URL,SEOSchema,toJsonLdHtml } from "@/shared/lib/seo-schema";
import { getFAQsAction } from "@/modules/faq";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { DetailSection } from "@/shared/components/rex/patterns/detail-section";
import { FaqPane } from "@/shared/components/rex/article/faq-pane";
import { formatArticleDate } from "@/shared/components/rex/article/format";
import { RelatedNews } from "@/shared/components/rex/article/related-news";

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

// Lighter than the page (which also fetches related
// news/products) — generateMetadata only needs the news item itself.
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const newsItem = await getNewsBySlugAction(slug).then(unwrapActionResult);
  if (!newsItem || !newsItem.isPublished) return {};

  const title = newsItem.metaTitle || `${newsItem.title} | Điện máy ELC`;
  const description =
    newsItem.metaDescription || getExcerptFromContent(await resolveContentVariablesInDoc(newsItem.content, resolveContentVariablesAction), undefined);
  const image = primaryImageUrl(newsItem.images);
  const pageUrl = `${BASE_URL}/tin-tuc/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      type: "article",
      title,
      description,
      url: pageUrl,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export default async function NewsDetailPage({ params }: PageProps) {
  const { slug } = await params;

  const newsItem = await getNewsBySlugAction(slug).then(unwrapActionResult);

  if (!newsItem || !newsItem.isPublished) {
    notFound();
  }

  const [relatedNews, suggested] = await Promise.all([getRelatedNews(newsItem), getNewsProducts(newsItem)]);
  const { products: relatedProducts, topic, total } = suggested;

  // FAQ rows for this article. Each answer is the paragraph already shown under
  // the matching question heading, so the FAQPage markup mirrors visible text.
  const title = newsItem.title || "Tin tức";
  const path = `/tin-tuc/${slug}`;
  const [{ data: faqs }, directory] = await Promise.all([
    getFAQsAction("news", newsItem.id),
    getSiteDirectory({ group: "news", href: path, title, shortTitle: newsItem.shortTitle }),
  ]);
  const faqSchema = faqs.length > 0 ? SEOSchema.getFAQPage(faqs) : null;

  const createdAt = newsItem.createdAt || "";

  const content = await resolveContentVariablesInDoc(newsItem.content, resolveContentVariablesAction);
  const body = renderProse(content, title);

  const cover = newsItem.images?.[0];

  const articleSchema = SEOSchema.getArticle({
    title,
    slug,
    description:
      newsItem.metaDescription || newsItem.excerpt || getExcerptFromContent(content, undefined),
    images: newsItem.images,
    datePublished: newsItem.createdAt,
    dateModified: newsItem.updatedAt,
  });

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdHtml({ "@context": "https://schema.org", ...articleSchema }) }}
      />
      {faqSchema && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: toJsonLdHtml({ "@context": "https://schema.org", ...faqSchema }) }}
        />
      )}
      <DetailShell
        crumbs={[{ label: "Tin tức", href: "/tin-tuc" }, { label: title }]}
        title={title}
        updatedAt={newsItem.updatedAt || createdAt}
        actions={<ShareButton url={`${BASE_URL}${path}`} title={title} label="Chia sẻ bài viết này" />}
        toc={body.toc}
        cover={
          cover && !body.html.includes(cover.url) && (
            <DetailCover src={cover.url} alt={cover.alt || title} caption={cover.caption?.trim()} />
          )
        }
        directory={directory}
        current={path}
        after={
          <>
            <FaqPane faqs={faqs} flat />
            {relatedProducts.length > 0 && (
              <DetailSection
                className="@container"
                title="Sản phẩm liên quan"
                action={
                  topic && total > relatedProducts.length ? (
                    <Link
                      href={`/san-pham/${topic.slug}`}
                      prefetch={false}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      Xem tất cả {total} sản phẩm
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  ) : undefined
                }
              >
                <ul className="grid grid-cols-2 gap-4 @xl:grid-cols-3">
                  {relatedProducts.map((p) => (
                    <li key={p.id} className="min-w-0">
                      <ProductCardRex product={p} action={<BuyNowButton productId={p.id} productName={p.name} className="w-full" />} />
                    </li>
                  ))}
                </ul>
              </DetailSection>
            )}
            <RelatedNews
              items={relatedNews.map((n) => {
                const image = primaryImageUrl(n.images);
                return {
                  id: n.id,
                  href: `/tin-tuc/${n.slug}`,
                  title: n.title,
                  dateISO: n.createdAt,
                  dateLabel: formatArticleDate(n.createdAt),
                  image: image ? { src: image, alt: n.title } : undefined,
                };
              })}
            />
          </>
        }
      >
        <DocBody title={title} html={body.html} toc={body.toc} />
      </DetailShell>
    </>
  );
}
