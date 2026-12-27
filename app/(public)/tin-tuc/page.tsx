import { ListingPager } from "@/shared/components/rex/patterns/listing-pager";
import type { Metadata } from "next";
import { getNewsAction } from "@/modules/news/presentation/actions";
import { primaryImageUrl } from "@/shared/lib/image-asset";
import { unwrapActionResult } from "@/shared/lib/action-result";
import { getExcerptFromContent } from "@/shared/lib/rich-text";
import { BASE_URL,toJsonLdHtml } from "@/shared/lib/seo-schema";
import { formatArticleDate } from "@/shared/components/rex/article/format";
import { NewsHubRex } from "@/shared/components/rex/article/news-hub-rex";

const metadata: Metadata = {
  title: "Tin tức & kiến thức điện lạnh | Điện máy ELC",
  description:
    "Cập nhật kiến thức kỹ thuật, hướng dẫn sử dụng và bảo trì máy lạnh, điều hòa, hệ thống khí tươi từ đội ngũ kỹ sư Điện máy ELC.",
  alternates: { canonical: `${BASE_URL}/tin-tuc` },
};

type NewsHubProps = { searchParams?: Promise<{ trang?: string }> };

export async function generateMetadata({ searchParams }: NewsHubProps = {}): Promise<Metadata> {
  const page = Math.floor(Number((await searchParams)?.trang)) || 1;
  if (page <= 1) return metadata;
  return { ...metadata, title: `Tin tức, trang ${page} | Điện máy ELC`, alternates: { canonical: `${BASE_URL}/tin-tuc?trang=${page}` } };
}

async function getCachedNewsHubData() {
  const allNews = await getNewsAction({
    isPublished: true,
    sortBy: "created_at",
    sortOrder: "desc",
  }).then(unwrapActionResult);
  return { allNews: allNews ?? [] };
}

function buildItemListSchema(allNews: Awaited<ReturnType<typeof getCachedNewsHubData>>["allNews"]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Tin tức",
    description:
      "Cập nhật những giải pháp kỹ thuật mới nhất và các tin tức chuyên sâu từ đội ngũ kỹ sư ELC",
    url: `${BASE_URL}/tin-tuc`,
    numberOfItems: allNews.length,
    itemListElement: allNews.map((news, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${BASE_URL}/tin-tuc/${news.slug}`,
      name: news.title,
      image: primaryImageUrl(news.images) || undefined,
    })),
  };
}

export default async function NewsHub({ searchParams }: NewsHubProps = {}) {
  const pageSize = 20;
  const wanted = Math.floor(Number((await searchParams)?.trang)) || 1;
  const { allNews } = await getCachedNewsHubData();
  const pages = Math.max(1, Math.ceil(allNews.length / pageSize));
  const current = Math.min(Math.max(1, wanted), pages);

return (
    <>
      {allNews.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdHtml(buildItemListSchema(allNews)) }} />
      )}
      <NewsHubRex
        pager={<ListingPager current={current} total={pages} href={(page) => `/tin-tuc?trang=${page}`} />}
        items={allNews.slice((current - 1) * pageSize, current * pageSize).map((n) => {
          const image = primaryImageUrl(n.images);
          return {
            id: n.id,
            href: `/tin-tuc/${n.slug}`,
            title: n.title,
            dateISO: n.createdAt,
            dateLabel: formatArticleDate(n.createdAt),
            excerpt: getExcerptFromContent(n.content, n.metaDescription),
            image: image ? { src: image, alt: n.images[0]?.alt || n.title } : undefined,
          };
        })}
      />
    </>
  );
}
