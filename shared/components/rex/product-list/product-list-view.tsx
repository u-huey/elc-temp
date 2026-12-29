import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ShieldCheck } from "lucide-react";

import type { ProductWithRelations } from "@/modules/catalog/domain";
import { FaqPane } from "@/shared/components/rex/article/faq-pane";
import { ListingSection, ListingShell, ReadingColumn } from "@/shared/components/rex/patterns/listing-shell";
import { MonoLabel } from "@/shared/components/rex/patterns/mono-label";
import { ServiceBreadcrumbs } from "@/shared/components/rex/service/service-breadcrumbs";

import { ProductCardRex } from "./product-card-rex";

export type QuickNavGroup = { label: string; items: { id: string; slug: string; name: string; label: string }[] };

export function ProductListView({
  crumbs,
  title,
  image,
  warranty,
  quickNavGroups,
  controls,
  products,
  renderAction,
  totalCount,
  emptyText,
  description,
  faqs,
  extra,
}: {
  crumbs: { label: string; href?: string }[];
  title: string;
  image?: { src: string; alt: string } | null;
  warranty?: string | null;
  quickNavGroups: QuickNavGroup[];
  controls: ReactNode;
  products: ProductWithRelations[];
  
  renderAction?: (product: ProductWithRelations) => ReactNode;
  totalCount: number;
  emptyText: string;
  description?: ReactNode;
  faqs: { id: string; question: string; answer: string }[];
  extra?: ReactNode;
}) {
  return (
    <ListingShell
      title={title}
      crumbs={<ServiceBreadcrumbs items={crumbs} />}
      media={
        image && (
          <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-white">
            <Image src={image.src} alt={image.alt} fill sizes="4rem" className="object-contain p-1" />
          </div>
        )
      }
    >
      {(warranty || quickNavGroups.length > 0) && (
        <div className="flex min-w-0 flex-col gap-6">
        {warranty && (
          <p className="flex max-w-3xl items-start gap-2 text-sm text-muted-foreground">
            <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span><span className="text-foreground">Chính sách bảo hành: </span>{warranty}</span>
          </p>
        )}
        {quickNavGroups.length > 0 && (
          <nav aria-label="Xem nhanh theo phân khúc" className="flex min-w-0 flex-col gap-2">
            {quickNavGroups.map((group, i) => {
              const short = group.items.map((item) => item.label.match(/[\d.,]+\s*HP$/i)?.[0]);
              const useShort = short.every(Boolean) && new Set(short).size === short.length;
              return (
              <div key={group.label} className="flex min-w-0 flex-col gap-1 md:flex-row md:items-center md:gap-4">
                <MonoLabel id={`quick-nav-${i}`} className="shrink-0 md:w-48">{group.label}</MonoLabel>
                <ul aria-labelledby={`quick-nav-${i}`} className="-mx-1 flex min-w-0 gap-1 overflow-x-auto p-1">
                  {group.items.map((item, j) => (
                    <li key={item.id} className="shrink-0">
                      <Link
                        href={`/san-pham/${item.slug}`}
                        aria-label={item.name}
                        className="flex min-h-11 items-center rounded-full border px-4 text-sm whitespace-nowrap transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
                      >
                        {useShort ? short[j] : item.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
              );
            })}
          </nav>
        )}
        </div>
      )}

      <ListingSection title="Danh sách sản phẩm" description={`${totalCount} sản phẩm`}>
        <div className="flex flex-wrap items-center gap-2">{controls}</div>
        {products.length > 0 ? (
          <div className="@container">
            <ul className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-4 md:gap-y-6 @min-[40rem]:grid-cols-4">
              {products.map((product, i) => (
                <li key={product.id} className="flex min-w-0 flex-col">
                  <ProductCardRex product={product} priority={i < 4} action={renderAction?.(product)} />
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div className="flex flex-col items-start gap-2 py-6">
            <p className="text-sm text-muted-foreground">{emptyText}</p>
            <Link href="/san-pham" className="text-sm underline underline-offset-4">Xem tất cả sản phẩm</Link>
          </div>
        )}
      </ListingSection>

      {(description || faqs.length > 0) && (
        <ReadingColumn>
          {description && <ListingSection title="Giới thiệu">{description}</ListingSection>}
          <FaqPane faqs={faqs} flat />
        </ReadingColumn>
      )}
      {extra}
    </ListingShell>
  );
}
