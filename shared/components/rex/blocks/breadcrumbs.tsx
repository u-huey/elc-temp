// Đường dẫn (giao diện mới): bản Rex của Breadcrumbs cũ, giữ JSON-LD BreadcrumbList. "Trang chủ" luôn đứng đầu; mục cuối là trang hiện tại.
import Link from "next/link";
import { Fragment } from "react";

import { Breadcrumb, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbPage, BreadcrumbSeparator } from "@/shared/components/rex/ui/breadcrumb";
import { BASE_URL, toJsonLdHtml } from "@/shared/lib/seo-schema";

export interface BreadcrumbStep { label: string; href?: string; active?: boolean }

const withHome = (items: BreadcrumbStep[]): BreadcrumbStep[] => [{ label: "Trang chủ", href: "/" }, ...items];

export function BreadcrumbJsonLd({ items }: { items: BreadcrumbStep[] }) {
  const steps = withHome(items);
  const schema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: steps.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: s.label,
      ...(s.href ? { item: `${BASE_URL}${s.href}` } : {}),
    })),
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdHtml(schema) }} />;
}

export function Breadcrumbs({ items, className }: { items: BreadcrumbStep[]; className?: string }) {
  const steps = withHome(items);
  return (
    <div className={className}>
      <Breadcrumb aria-label="Đường dẫn trang">
        <BreadcrumbList>
          {steps.map((s, i) => {
            const last = i === steps.length - 1;
            return (
              <Fragment key={`${i}-${s.label}`}>
                {i > 0 && <BreadcrumbSeparator />}
                <BreadcrumbItem className={last ? "min-w-0" : "shrink-0"}>
                  {s.href && !last ? (
                    <BreadcrumbLink render={<Link href={s.href} prefetch={false} title={s.label} />}>{s.label}</BreadcrumbLink>
                  ) : (
                    <BreadcrumbPage title={s.label} className="min-w-0 truncate">{s.label}</BreadcrumbPage>
                  )}
                </BreadcrumbItem>
              </Fragment>
            );
          })}
        </BreadcrumbList>
      </Breadcrumb>
      <BreadcrumbJsonLd items={items} />
    </div>
  );
}
