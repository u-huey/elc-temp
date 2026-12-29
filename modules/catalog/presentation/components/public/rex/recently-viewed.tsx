"use client"

import { useEffect } from "react"

import { ProductCards } from "./product-cards"
import { useRecentlyViewed } from "@/shared/hooks/use-recently-viewed"
import { ListingSection } from "@/shared/components/rex/patterns/listing-shell"

export function RecentlyViewed({ productId }: { productId: string }) {
  const { items, trackView } = useRecentlyViewed()
  useEffect(() => {
    trackView(productId)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId])
  const others = items.filter((i) => i.id !== productId)
  if (others.length === 0) return null
  return (
    <ListingSection title="Đã xem gần đây">
      <ProductCards products={others.slice(0, 4).map((i) => ({ id: i.id, slug: i.slug, name: i.name, images: i.image ? [{ url: i.image }] : [], displayPrice: i.displayPrice }))} />
    </ListingSection>
  )
}
