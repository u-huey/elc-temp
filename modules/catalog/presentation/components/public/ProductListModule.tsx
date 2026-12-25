import { notFound } from "next/navigation";
import { resolveContentVariablesInDoc } from "@/shared/lib/content-variables";
import { resolveContentVariablesAction } from "@/shared/lib/content-variables-actions";

import { resolveProductDisplayPrice } from "@/modules/catalog/domain/price";
import { BuyNowButton } from "@/shared/components/organisms/layout/user/buy-now-button";

import { ProductFilterDialogButton } from "@/modules/catalog/presentation/components/public/ProductFilterDialogButton";
import { ProductSearchBox } from "@/modules/catalog/presentation/components/public/ProductSearchBox";
import { trackableSearch } from "@/modules/event/domain/search";
import { TrackSearch } from "@/modules/event/presentation/components/TrackSearch";
import { ProductSortSelect } from "@/modules/catalog/presentation/components/public/ProductSortSelect";
import { ResolvedEntity } from "@/modules/catalog/presentation/resolveProductPath";
import type { SearchEntity } from "@/modules/catalog/presentation/search-entity";
import { boundedProducts,buildCollectionPageSchema,loadProductListData,type SearchParams } from "@/modules/catalog/presentation/product-list-data";
import { Prose } from "@/shared/components/rex/blocks/prose";
import { ProductListView } from "@/shared/components/rex/product-list/product-list-view";
import { BASE_URL,SEOSchema,toJsonLdHtml } from "@/shared/lib/seo-schema";

interface ProductListModuleProps {
  entity: ResolvedEntity | SearchEntity;
  searchParams?: SearchParams;
}

export async function ProductListModule({
  entity,
  searchParams = {},
}: ProductListModuleProps) {
  if (!entity || entity.type === "product") return notFound();

  const pageTitle = entity.data.name;
  const isSearch = entity.type === "search";
  const heroImageUrl = entity.type === "brand" ? entity.data.logoUrl : entity.data.imageUrl;
  // Resolves any contentVariable nodes (product count / price range for
  // this group/category/brand) against the live catalog before render —
  // see content-variables.ts's doc comment for why this can't happen
  // inside PreviewContent itself.
  const heroContent = await resolveContentVariablesInDoc(entity.data.content, resolveContentVariablesAction);
  const warrantyPolicy = entity.type === "brand" ? entity.data.warrantyPolicy : null;

  const {
    products,
    totalCount,
    listFailed,
    facets,
    quickNavGroups,
    faqs,
    showBrandFacet,
    currentBrandIds,
    currentMinPrice,
    currentMaxPrice,
    currentAttrTokens,
    currentAttrRanges,
    breadcrumbParent,
    priceValidUntil,
  } = await loadProductListData(entity, searchParams);
  const searchedFor = trackableSearch(searchParams);

  // See PREVIEW_LIMIT's own comment — only group/brand pages get bounded,
  // and only when they actually exceed it (most brands/all categories
  // never do). `products` (full, unbounded) stays the source for facets/
  // childCategories/totalCount above; `displayProducts` is what actually
  // renders as cards and goes into this page's own JSON-LD.
  const displayProducts = boundedProducts(entity.type, products);

  // Hide the facet the page itself is already locked to — same reasoning
  // as showBrandFacet=false for brand pages, just for one attribute code
  // instead of the whole brand block.
  const visibleAttributeFacets =
    entity.type === "hp_page"
      ? facets.attributes.filter((a) => a.code !== entity.data.attributeCode)
      : facets.attributes;

  // Trang kết quả tìm kiếm là noindex: không dựng CollectionPage. BreadcrumbList do phần đường dẫn của từng bản tự phát.
  const jsonLd = isSearch ? null : (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: toJsonLdHtml(
            buildCollectionPageSchema({ pageTitle, pageUrl: `${BASE_URL}/san-pham/${entity.data.slug}`, displayProducts, totalCount, priceValidUntil }),
          ),
        }}
      />
      {faqs.length > 0 && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: toJsonLdHtml({ "@context": "https://schema.org", ...SEOSchema.getFAQPage(faqs) }),
          }}
        />
      )}
    </>
  );
  // A failed load also counts 0; that is not what the term found.
  const track = searchedFor && !listFailed ? <TrackSearch term={searchedFor} results={totalCount} /> : null;

  return (
    <ProductListView
      crumbs={[
        { label: "Sản phẩm", href: "/san-pham" },
        ...(breadcrumbParent ? [breadcrumbParent] : []),
        { label: pageTitle },
      ]}
      title={pageTitle}
      image={heroImageUrl ? { src: heroImageUrl, alt: pageTitle } : null}
      warranty={warrantyPolicy}
      quickNavGroups={quickNavGroups}
      controls={
        <>
          <ProductSearchBox />
          <ProductFilterDialogButton
            brands={facets.brands}
            showBrandFacet={showBrandFacet}
            currentBrandIds={currentBrandIds}
            price={facets.price}
            currentMinPrice={currentMinPrice}
            currentMaxPrice={currentMaxPrice}
            attributes={visibleAttributeFacets}
            currentAttrTokens={currentAttrTokens}
            currentAttrRanges={currentAttrRanges}
          />
          <ProductSortSelect />
        </>
      }
      products={displayProducts}
      renderAction={(p) => (
        <BuyNowButton productId={p.id} productName={p.name} productSlug={p.slug} salePrice={resolveProductDisplayPrice(p)} className="w-full" />
      )}
      totalCount={totalCount}
      emptyText={
        entity.type === "search"
          ? `Không có sản phẩm khớp “${entity.data.term}”. Thử mã model hoặc từ ngắn hơn.`
          : "Không tìm thấy sản phẩm nào."
      }
      description={heroContent ? <Prose content={heroContent} fallbackAlt={pageTitle} /> : null}
      faqs={faqs}
      extra={
        <>
          {track}
          {jsonLd}
        </>
      }
    />
  );

}
