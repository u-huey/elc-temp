import type { ReactNode } from "react";

import { STOCK_STATUS, STOCK_STATUS_MAP, resolveDefaultVariant, resolveProductDisplayPrice, toLegacyStockStatusForBadge, type ProductWithRelations } from "@/modules/catalog/domain";
import { vnd } from "@/modules/catalog/presentation/components/public/rex/money";
import { MediaCard } from "@/shared/components/rex/patterns/media-card";
import { Badge } from "@/shared/components/rex/ui/badge";
import { primaryImageUrl } from "@/shared/lib/image-asset";

export type ProductCardData = Pick<ProductWithRelations, "id" | "slug" | "name" | "images"> &
  Partial<Pick<ProductWithRelations, "displayPrice" | "displayStockStatus" | "brand" | "variants" | "defaultVariantId">>;

export function ProductCardRex({ product, priority = false, action, fullTitle }: { product: ProductCardData; priority?: boolean; action?: ReactNode; fullTitle?: boolean }) {
  const price = resolveProductDisplayPrice(product);
  const variant = resolveDefaultVariant(product);
  const discount = variant?.discountPercent ?? 0;
  const image = primaryImageUrl(product.images);
  const stock = toLegacyStockStatusForBadge(product.displayStockStatus);
  return (
    <MediaCard
      heading
      product
      fullTitle={fullTitle}
      href={`/san-pham/${product.slug}`}
      title={product.name}
      image={image ? { src: image, alt: product.images[0]?.alt || `${product.name} chính hãng tại Điện máy ELC` } : null}
      sizes="(min-width: 80rem) 16rem, (min-width: 48rem) 33vw, 50vw"
      priority={priority}
      meta={product.brand?.name}
      action={action}
    >
      <p className="mt-auto flex flex-wrap items-baseline gap-x-2 font-mono text-sm">
        <span>{price > 0 ? vnd(price) : "Liên hệ báo giá"}</span>
        {price > 0 && discount > 0 && variant && (
          <>
            <s className="text-xs text-muted-foreground">{vnd(variant.originalPrice ?? 0)}</s>
            <span className="text-xs text-destructive">-{discount}%</span>
          </>
        )}
      </p>
      {stock && stock !== STOCK_STATUS.IN_STOCK && STOCK_STATUS_MAP[stock] && (
        <Badge variant="secondary" className="mt-1">{STOCK_STATUS_MAP[stock]}</Badge>
      )}
    </MediaCard>
  );
}
