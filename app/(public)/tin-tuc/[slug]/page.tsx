import type { Metadata } from "next";
import { getProductsAction } from "@/modules/catalog/presentation/actions";
import { PRODUCT_STATUS,resolveProductDisplayPrice } from "@/modules/catalog/domain";
import { renderProse } from "@/shared/components/rex/blocks/prose";
import { resolveContentVariablesInDoc } from "@/shared/lib/content-variables";
import { resolveContentVariablesAction } from "@/shared/lib/content-variables-actions";
import { DetailShell } from "@/shared/components/rex/patterns/detail-shell";
import { DocBody } from "@/shared/components/rex/patterns/doc-toc";
import { getSiteDirectory } from "@/modules/settings/application/getSiteDirectory";
import { ShareButton as ShareButtonRex } from "@/shared/components/rex/blocks/share-button";
import { ProductCardRex } from "@/shared/components/rex/product-list/product-card-rex";
import { BuyNowButton } from "@/shared/components/organisms/layout/user/buy-now-button";
import { getCategoriesAction } from "@/modules/category/presentation/actions";
import { getGroupsAction } from "@/modules/group/presentation/actions";
import { getNewsAction,getNewsBySlugAction } from "@/modules/news/presentation/actions";
import { primaryImageUrl } from "@/shared/lib/image-asset";
import {
matchLinksByName,
type NamedLink,
} from "@/shared/lib/content-relevance";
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

// Lighter than getCachedNewsDetailData below (which also fetches related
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

async function getCachedNewsDetailData(slug: string) {
  const allNews = await getNewsAction({ isPublished: true }).then(unwrapActionResult);
  const newsItemIndex = (allNews ?? []).findIndex((n) => n.slug === slug);

  if (newsItemIndex === -1) {
    const newsItem = await getNewsBySlugAction(slug).then(unwrapActionResult);
    return {
      newsItem,
      relatedNews: [],
      relatedProducts: [],
      relatedProductsEntity: null,
      relatedProductsTotal: 0,
    };
  }

  const newsItem = allNews[newsItemIndex];

  // Lấy tin tức liên quan theo category_id (nếu có), loại trừ bài hiện tại.
  // Bổ sung các bài viết khác nếu không đủ 3 bài.
  const sameCategoryNews = newsItem.categoryId
    ? allNews.filter(
        (n) => n.categoryId === newsItem.categoryId && n.slug !== slug,
      )
    : [];
  // Khi newsItem không có categoryId (hiện tại 0/117 bài có), so sánh
  // "n.categoryId !== newsItem.categoryId" là null !== null -> luôn false,
  // nên fallback từng bị loại sạch, relatedNews luôn rỗng cho MỌI bài. Chỉ
  // loại theo category khi bài hiện tại THẬT SỰ có category để tránh trùng
  // với sameCategoryNews ở trên; không có category thì lấy mọi bài khác.
  const fallbackNews = allNews.filter(
    (n) => n.slug !== slug && (!newsItem.categoryId || n.categoryId !== newsItem.categoryId),
  );
  const relatedNews = [...sameCategoryNews, ...fallbackNews].slice(0, 3);

  // "Sản phẩm liên quan": ưu tiên category_id nếu admin đã gán trực tiếp (chính
  // xác tuyệt đối); nếu chưa gán (hiện tại 0/94 bài có category_id — chưa ai gắn
  // tay), rơi về khớp theo tên category/group xuất hiện nguyên văn trong tiêu đề.
  // Lấy MỘT category/group khớp tốt nhất rồi hiển thị đầy đủ sản phẩm của nó
  // (không chặn ở vài sản phẩm) — nếu nhiều hơn ngưỡng preview thì kèm link
  // "Xem tất cả" sang trang category/group đó, giống hệt cách trang chủ đã làm.
  const RELATED_PRODUCTS_PREVIEW = 15;

  const [allCategories, groupsRes] = await Promise.all([
    getCategoriesAction().then(unwrapActionResult),
    getGroupsAction(),
  ]);
  const allGroups = groupsRes.data || [];
  type EntityCandidate = NamedLink & { id: string; type: "category" | "group" };
  const entityCandidates: EntityCandidate[] = [
    ...allCategories.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      type: "category" as const,
    })),
    ...allGroups.map((g) => ({
      id: g.id,
      name: g.name,
      slug: g.slug,
      type: "group" as const,
    })),
  ];
  const matchedEntity = newsItem.categoryId
    ? entityCandidates.find(
        (c) => c.type === "category" && c.id === newsItem.categoryId,
      )
    : matchLinksByName(newsItem.title, entityCandidates, 1)[0];

  let relatedProducts: Awaited<ReturnType<typeof getProductsAction>>["data"] =
    [];
  let relatedProductsEntity: EntityCandidate | null = null;
  let relatedProductsTotal = 0;

  if (matchedEntity) {
    const categoryIds =
      matchedEntity.type === "category"
        ? [matchedEntity.id]
        : allCategories
            .filter(
              (c) =>
                c.groupId === matchedEntity.id &&
                !c.isHidden,
            )
            .map((c) => c.id);

    if (categoryIds.length > 0) {
      const { data: products, totalCount } = await getProductsAction({
        categoryIds,
        status: PRODUCT_STATUS.PUBLISHED,
        limit: RELATED_PRODUCTS_PREVIEW,
        offset: 0,
      });
      relatedProducts = products;
      relatedProductsTotal = totalCount;
      relatedProductsEntity = matchedEntity;
    }
  }

  return {
    newsItem,
    relatedNews,
    relatedProducts,
    relatedProductsEntity,
    relatedProductsTotal,
  };
}

export default async function NewsDetailPage({ params }: PageProps) {
  const { slug } = await params;

  // Fetch current news detail using the cached helper
  const {
    newsItem,
    relatedNews,
    relatedProducts,
    relatedProductsEntity,
    relatedProductsTotal,
  } = await getCachedNewsDetailData(slug);

  if (!newsItem || !newsItem.isPublished) {
    notFound();
  }

  // FAQ rows for this article. Each answer is the paragraph already shown under
  // the matching question heading, so the FAQPage markup mirrors visible text.
  const title = newsItem.title || "Tin tức";
  const path = `/tin-tuc/${slug}`;
  const [{ data: faqs }, directory] = await Promise.all([
    getFAQsAction("news", newsItem.id),
    getSiteDirectory({ group: "news", href: path, title }),
  ]);
  const faqSchema = faqs.length > 0 ? SEOSchema.getFAQPage(faqs) : null;

  const createdAt = newsItem.createdAt || "";

  const formattedDate = formatArticleDate(createdAt);
  const content = await resolveContentVariablesInDoc(newsItem.content, resolveContentVariablesAction);
  const body = renderProse(content, title);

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
        meta={
          formattedDate ? (
            <time dateTime={createdAt} className="font-mono text-xs text-muted-foreground uppercase">
              {formattedDate}
            </time>
          ) : undefined
        }
        actions={<ShareButtonRex url={`${BASE_URL}${path}`} title={title} className="border-transparent bg-transparent" />}
        toc={body.toc}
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
                  relatedProductsEntity && relatedProductsTotal > relatedProducts.length ? (
                    <Link
                      href={`/san-pham/${relatedProductsEntity.slug}`}
                      prefetch={false}
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-lg text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      Xem tất cả {relatedProductsTotal} sản phẩm
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  ) : undefined
                }
              >
                <ul className="grid grid-cols-2 gap-4 @xl:grid-cols-3 @4xl:grid-cols-5">
                  {relatedProducts.map((p) => (
                    <li key={p.id} className="min-w-0">
                      <ProductCardRex product={p} action={<BuyNowButton productId={p.id} productName={p.name} productSlug={p.slug} salePrice={resolveProductDisplayPrice(p)} className="w-full" />} />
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
