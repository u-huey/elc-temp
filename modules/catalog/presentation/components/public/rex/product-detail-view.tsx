import { ArrowRight } from "lucide-react"
import Link from "next/link"
import type { ReactNode } from "react"

import { formatAttributeValue, type ProductWithRelations } from "@/modules/catalog/domain"
import type { FAQ } from "@/modules/faq/domain/types"
import type { Review, ReviewAggregate } from "@/modules/review/domain"
import type { Service } from "@/modules/service/domain/types"
import { cn } from "@/shared/lib/utils"
import { MonoLabel } from "@/shared/components/rex/patterns/mono-label"
import { ListingSection } from "@/shared/components/rex/patterns/listing-shell"
import { ProductGallery } from "@/shared/components/rex/patterns/product-gallery"
import { RelatedCards } from "@/shared/components/rex/patterns/related-cards"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/rex/ui/tabs"
import { StickyWhenFits } from "@/shared/components/rex/patterns/sticky-when-fits"
import { RevealMore } from "@/shared/components/rex/patterns/reveal-more"
import { ShareButton } from "@/shared/components/rex/blocks/share-button"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/shared/components/rex/ui/accordion"
import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/shared/components/rex/ui/breadcrumb"
import { Table, TableBody, TableCaption, TableCell, TableHead, TableRow } from "@/shared/components/rex/ui/table"
import { primaryImageUrl } from "@/shared/lib/image-asset"
import { BuyAndReceive } from "./buy-and-receive"
import { BuyBox, ProductDock } from "./buy-box"
import { ModelCode } from "./model-code"
import { ProductCards } from "./product-cards"
import { RecentlyViewed } from "./recently-viewed"
import { Reviews } from "./reviews"

type Attribute = NonNullable<ProductWithRelations["attributeValues"]>[number]

export interface ProductDetailViewProps {
  product: ProductWithRelations
  attributeGroups: { label: string | null; rows: Attribute[] }[]
  description: ReactNode
  related: ProductWithRelations[]
  reviews: Review[]
  aggregate: ReviewAggregate
  faqs: FAQ[]
  services: Service[]
  shareUrl: string
}

const ACCESSORY_CODES = ["ma_dan_lanh", "ma_dan_nong", "ma_mat_na"]
const LONG_TABLE = 8

function SpecTable({ caption, rows }: { caption: string; rows: Attribute[] }) {
  return (
    <Table>
      <TableCaption className="sr-only">{caption}</TableCaption>
      <TableBody>
        {rows.map((av) => (
          <TableRow key={av.id} className="hover:bg-transparent">
            <TableHead scope="row" className="h-auto w-2/5 px-0 py-1.5 align-top font-normal whitespace-normal text-muted-foreground">{av.name}</TableHead>
            <TableCell className="px-0 py-1.5 text-right align-top whitespace-normal wrap-anywhere">{formatAttributeValue(av)}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}

const FIT_LABELS: Record<string, string> = {
  cong_suat_lam_lanh_btu: "Công suất",
  pham_vi_lam_lanh: "Phòng",
  luu_luong_cap_gio_tuoi: "Lưu lượng gió tươi",
}

function fitValue(av: Attribute): string {
  const text = av.valueText ?? ""
  if (av.code === "pham_vi_lam_lanh" && /m(2|²)/.test(text)) return text.split("(")[0].trim().replace(/m2/g, "m²")
  return formatAttributeValue(av).replace(/\s*\(≈[^)]*\)/, "")
}

export function ProductDetailView({ product, attributeGroups, description, related, reviews, aggregate, faqs, services, shareUrl }: ProductDetailViewProps) {
  const category = product.category!
  const all = attributeGroups.flatMap((g) => g.rows)
  const accessories = all.filter((a) => ACCESSORY_CODES.includes(a.code))
  const sku = (product.variants ?? []).find((v) => v.isDefault)?.sku
  const fit = Object.keys(FIT_LABELS).flatMap((code) => all.filter((a) => a.code === code))
  const hpRow = all.find((a) => a.code === "phan_khuc_hp")
  const hp = hpRow && formatAttributeValue(hpRow).replace(/\s*HP$/i, "")
  const highlights = (product.highlights ?? []).filter((h) => h.trim())
  const specs = (
    <div className="flex flex-col gap-6">
      {attributeGroups.map((g) => ({ ...g, rows: g.rows.filter((r) => !ACCESSORY_CODES.includes(r.code)) })).filter((g) => g.rows.length > 0).map((g) => (
        <div key={g.label ?? "chung"} className="flex flex-col gap-2">
          {g.label && <MonoLabel as="h3">{g.label}</MonoLabel>}
          <SpecTable caption={`Thông số ${g.label ?? "chung"}`} rows={g.rows} />
        </div>
      ))}
    </div>
  )

  return (
    <main data-surface="product" className="flex min-w-0 flex-col">
      <div className="mx-auto flex w-full max-w-6xl min-w-0 flex-col gap-6 px-4 py-6 md:px-6 md:py-8">
        <Breadcrumb aria-label="Đường dẫn trang" className="min-w-0">
          <BreadcrumbList className="flex-nowrap overflow-hidden text-xs whitespace-nowrap">
            <BreadcrumbItem><BreadcrumbLink href="/san-pham">Sản phẩm</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbSeparator>/</BreadcrumbSeparator>
            <BreadcrumbItem className="min-w-0"><BreadcrumbLink href={`/san-pham/${category.slug}`} className="truncate">{category.name}</BreadcrumbLink></BreadcrumbItem>
            <BreadcrumbItem className="sr-only"><BreadcrumbPage>{product.name}</BreadcrumbPage></BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>

        <div className="grid min-w-0 gap-y-8 lg:grid-cols-12 lg:gap-x-12 lg:gap-y-12">
          <div className="min-w-0 lg:col-span-7">
            <ProductGallery images={product.images ?? []} alt={[product.name, product.brand?.name].filter(Boolean).join(" - ")} />
          </div>

          <StickyWhenFits data-column className="min-w-0 lg:top-20 lg:col-span-5 lg:col-start-8 lg:row-span-2 lg:row-start-1 lg:self-start">
            <BuyBox product={product}>
              <div className="flex min-w-0 flex-col items-start gap-4">
                <div className="flex min-w-0 flex-col gap-1">
                  <h1 className={cn("text-2xl leading-snug tracking-tight text-balance wrap-break-word lg:text-3xl", product.nameAlign === "center" && "text-center", product.nameAlign === "right" && "text-right")}>{product.name}</h1>
                  {sku && <ModelCode code={sku} />}
                </div>
                {fit.length > 0 && (
                  <dl aria-label="Công suất và diện tích phù hợp" className="flex w-full flex-col gap-1 text-sm">
                    {fit.map((av) => (
                      <div key={av.id} className="flex gap-3">
                        <dt className="w-24 shrink-0 text-muted-foreground">{FIT_LABELS[av.code]}</dt>
                        <dd className="min-w-0 wrap-anywhere">{av.code === "cong_suat_lam_lanh_btu" && hp ? `${hp} ngựa · ${fitValue(av)}` : fitValue(av)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </div>
            </BuyBox>
          </StickyWhenFits>

          <div className="flex min-w-0 flex-col gap-12 lg:col-span-7">
            {(all.length > 0 || description || highlights.length > 0) && (
              <div id="thong-so" className="scroll-mt-20">
                <Tabs defaultValue={all.length > 0 ? "specs" : "description"} className="gap-4">
                  <TabsList aria-label="Thông tin sản phẩm" className="self-center">
                    {all.length > 0 && <TabsTrigger value="specs">Thông số đầy đủ</TabsTrigger>}
                    {(description || highlights.length > 0) && <TabsTrigger value="description">Mô tả chi tiết</TabsTrigger>}
                  </TabsList>
                  {all.length > 0 && (
                    <TabsContent value="specs" keepMounted className="flex min-w-0 flex-col gap-4 text-base">
                      <h2 className="sr-only">Thông số đầy đủ</h2>
                      {accessories.length > 0 && (
                        <div role="group" aria-label="Thiết bị đi kèm" className="flex flex-col gap-2">
                          <MonoLabel as="h3">Thiết bị đi kèm</MonoLabel>
                          <SpecTable caption="Thiết bị đi kèm" rows={accessories} />
                        </div>
                      )}
                      {all.length > LONG_TABLE ? <RevealMore>{specs}</RevealMore> : specs}
                    </TabsContent>
                  )}
                  {(description || highlights.length > 0) && (
                    <TabsContent value="description" keepMounted className="flex min-w-0 flex-col gap-4 text-base">
                      <h2 className="sr-only">Mô tả chi tiết</h2>
                      {highlights.length > 0 && <ul className="list-disc pl-4 text-sm">{highlights.map((h) => <li key={h}>{h}</li>)}</ul>}
                      {description && <RevealMore>{description}</RevealMore>}
                    </TabsContent>
                  )}
                </Tabs>
              </div>
            )}
            <BuyAndReceive brand={product.brand} />
            {services.length > 0 && (
              <ListingSection title="Lắp đặt và dịch vụ đi kèm">
                <RelatedCards items={services.map((v) => { const src = primaryImageUrl(v.images); return { id: v.id, href: `/dich-vu/${v.slug}`, title: v.title, heading: true, image: src ? { src, alt: v.title } : null, summary: v.description } })} />
              </ListingSection>
            )}
            {faqs.length > 0 && (
              <ListingSection title="Câu hỏi thường gặp">
                <Accordion>
                  {faqs.map((f) => (
                    <AccordionItem key={f.id} value={f.id}>
                      <AccordionTrigger className="py-3 transition-colors duration-fast hover:text-muted-foreground hover:no-underline">{f.question}</AccordionTrigger>
                      <AccordionContent keepMounted className="whitespace-pre-line text-muted-foreground">{f.answer}</AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </ListingSection>
            )}
            <ListingSection title="Đánh giá">
              <Reviews productId={product.id} productName={product.name} reviews={reviews} aggregate={aggregate} />
            </ListingSection>
          </div>
        </div>

        <div className="flex min-w-0 flex-col gap-12 pt-6">
          {related.length > 0 && (
            <ListingSection title="Sản phẩm tương tự" action={<Link href={`/san-pham/${category.slug}`} className="inline-flex shrink-0 items-center gap-1 text-sm transition-colors duration-fast hover:text-muted-foreground">Xem tất cả<ArrowRight aria-hidden className="size-4" /></Link>}>
              <ProductCards products={related.slice(0, 4)} />
            </ListingSection>
          )}
          <RecentlyViewed productId={product.id} />
          <ShareButton url={shareUrl} title={product.name} label="Chia sẻ sản phẩm này" />
        </div>
      </div>
      <ProductDock product={product} />
    </main>
  )
}
