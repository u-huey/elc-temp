"use client"

import Link from "next/link"
import { useEffect, useState, type ReactNode } from "react"

import { toLegacyStockStatusForBadge, VARIANT_STOCK_STATUS, type ProductWithRelations } from "@/modules/catalog/domain"
import { BrandIcon } from "@/shared/components/rex/patterns/brand-icon"
import { trackContactClick } from "@/modules/inquiry"
import { MonoLabel } from "@/shared/components/rex/patterns/mono-label"
import { Badge } from "@/shared/components/rex/ui/badge"
import { Button, buttonVariants } from "@/shared/components/rex/ui/button"
import { useContacts } from "@/shared/providers/contact-provider"
import { useProductFloating } from "@/shared/providers/product-floating-provider"
import { cn } from "@/shared/lib/utils"
import { vnd } from "./money"

const STOCK_LABEL: Record<string, string> = { out_of_stock: "Hết hàng", contact: "Liên hệ", coming_soon: "Sắp về" }

export function BuyBox({ product, children }: { product: ProductWithRelations; children: ReactNode }) {
  const sellable = (product.variants ?? []).filter((v) => v.isStandalone)
  const [selectedId, setSelectedId] = useState<string | undefined>()
  const variant = sellable.find((v) => v.id === selectedId) ?? sellable.find((v) => v.isDefault) ?? sellable[0]
  const price = variant?.displayPrice || 0
  const siblings = product.capacitySiblings ?? []
  const longLabels = siblings.some((s) => s.capacityLabel.length > 8)
  const wraps = longLabels || siblings.length > 4
  const columns = longLabels ? "grid-cols-2" : siblings.length > 6 ? "grid-cols-4" : "grid-cols-3"
  const stock = variant && variant.stockStatus !== VARIANT_STOCK_STATUS.IN_STOCK ? toLegacyStockStatusForBadge(variant.stockStatus) : null

  return (
    <div className="flex min-w-0 flex-col gap-6 lg:overflow-hidden lg:rounded-xl lg:bg-card">
      <div className="flex min-w-0 flex-col gap-6 lg:p-6 lg:pb-0">
      {children}
      {siblings.length > 1 && (
        <nav aria-label="Công suất" className="flex flex-col gap-2">
          <MonoLabel>Đổi công suất</MonoLabel>
          <ul className={cn("grid gap-1 bg-muted p-1", wraps ? [columns, "rounded-2xl"] : "auto-cols-fr grid-flow-col rounded-full")}>
            {siblings.map((s) => (
              <li key={s.id}>
                <Link href={`/san-pham/${s.slug}`} aria-current={s.isCurrent ? "page" : undefined} className={cn(buttonVariants({ size: "sm", variant: s.isCurrent ? "default" : "ghost" }), "w-full")}>{s.capacityLabel}</Link>
              </li>
            ))}
          </ul>
        </nav>
      )}

      {sellable.length > 1 && (product.options ?? []).map((option) => (
        <div key={option.id} role="group" aria-label={option.name} className="flex flex-col gap-2">
          <MonoLabel>{option.name}</MonoLabel>
          <div className="flex flex-wrap gap-1">
            {option.values.map((value) => {
              const match = sellable.find((v) => v.optionValueIds.includes(value.id))
              const on = variant?.optionValueIds.includes(value.id) ?? false
              return (
                <Button key={value.id} type="button" size="sm" variant={on ? "default" : "secondary"} aria-pressed={on} disabled={!match} onClick={() => match && setSelectedId(match.id)}>{value.value}</Button>
              )
            })}
          </div>
          {variant?.sku && <p className="font-mono text-xs wrap-anywhere text-muted-foreground">{variant.sku}</p>}
        </div>
      ))}

      </div>

      <div data-pane="gia" className="flex min-w-0 flex-col gap-4 rounded-xl bg-muted p-4 lg:mx-2 lg:mb-2">
      <div className="flex flex-col gap-2">
        <MonoLabel>Giá máy</MonoLabel>
        <p className={cn("text-4xl tracking-tight", price > 0 && "font-mono tabular-nums")}>{price > 0 ? vnd(price) : "Liên hệ báo giá"}</p>
        {variant && variant.discountPercent > 0 && (
          <p className="text-sm text-muted-foreground"><del>{vnd(variant.originalPrice)}</del> -{variant.discountPercent}%</p>
        )}
        {stock && <Badge variant="secondary">{STOCK_LABEL[stock] ?? stock}</Badge>}
        {price > 0 ? (
          <dl aria-label="Giá gồm gì" className="flex flex-col gap-1 text-sm">
            {[["Gồm", "máy, VAT"], ["Chưa gồm", "lắp đặt, vật tư, giao hàng"]].map(([term, value]) => (
              <div key={term} className="flex gap-3">
                <dt className="w-24 shrink-0 text-muted-foreground">{term}</dt>
                <dd className="min-w-0">{value}</dd>
              </div>
            ))}
          </dl>
        ) : (
          <p className="text-sm text-muted-foreground">Nhắn Zalo để được báo giá đúng với nơi bạn lắp.</p>
        )}
      </div>

      <div className="hidden flex-col gap-2 lg:flex">
        <ZaloProductButton product={product} label="Nhắn Zalo hỏi giá lắp" />
        <Link href="/form" prefetch={false} className={cn(buttonVariants({ size: "lg", variant: "outline" }), "border-foreground/20 bg-transparent shadow-none")}>Gửi bản vẽ</Link>
      </div>
      </div>
    </div>
  )
}

function ZaloProductButton({ product, label = "Nhắn Zalo", className }: { product: ProductWithRelations; label?: string; className?: string }) {
  const contacts = useContacts()
  const zalo = contacts.find((c) => c.type === "zalo" && c.isActive) ?? contacts.find((c) => c.type === "zalo")

  return (
    <a href={zalo?.href ?? "https://zalo.me/0789978898"} target="_blank" rel="noopener noreferrer" className={cn(buttonVariants({ size: "lg" }), className)}
      onClick={() => trackContactClick({ channel: "zalo", leadType: "product", entityId: product.id, entityName: product.name })}>
      <BrandIcon name="zalo" data-icon="inline-start" className="size-5" />
      {label}
    </a>
  )
}

export function ProductDock({ product }: { product: ProductWithRelations }) {
  const { setActive } = useProductFloating()
  useEffect(() => {
    setActive(true)
    return () => setActive(false)
  }, [setActive])
  return (
    <div className="sticky bottom-0 z-raised grid grid-cols-2 gap-2 bg-background p-2 lg:hidden">
      <ZaloProductButton product={product} />
      <Link href="/form" prefetch={false} className={buttonVariants({ size: "lg", variant: "secondary" })}>Gửi bản vẽ</Link>
    </div>
  )
}
