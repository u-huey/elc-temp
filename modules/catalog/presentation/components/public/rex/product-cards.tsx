import { BuyNowButton } from "@/shared/components/organisms/layout/user/buy-now-button"
import { ProductCardRex, type ProductCardData } from "@/shared/components/rex/product-list/product-card-rex"

export function ProductCards({ products }: { products: ProductCardData[] }) {
  return (
    <div className="@container">
      <ul className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-4 md:gap-y-6 @min-[40rem]:grid-cols-4">
        {products.map((product) => (
          <li key={product.id} className="min-w-0">
            <ProductCardRex fullTitle product={product} action={<BuyNowButton productId={product.id} productName={product.name} className="w-full" />} />
          </li>
        ))}
      </ul>
    </div>
  )
}
