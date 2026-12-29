import { ListingSection, ListingShell } from "@/shared/components/rex/patterns/listing-shell";
import Link from "next/link";

import type { ProductHubSection } from "@/shared/components/rex/product-list/types";
import { ProductCardRex } from "@/shared/components/rex/product-list/product-card-rex";
import { ServiceBreadcrumbs } from "@/shared/components/rex/service/service-breadcrumbs";

export function ProductHubRex({ sections, children }: { sections: ProductHubSection[]; children?: React.ReactNode }) {
  const empty = sections.length === 0;
  return (
    <ListingShell
        crumbs={<ServiceBreadcrumbs items={[{ label: "Sản phẩm" }]} />}
        title="Tất cả sản phẩm"
        description={empty ? "Chưa có sản phẩm nào được đăng." : "Máy lạnh, cấp khí tươi, nhà thông minh và máy lọc nước chính hãng. Chọn danh mục để xem đủ mẫu."}
      >
      {empty && (
        <ListingSection title="Bạn cần tư vấn ngay?" description="Chưa có sản phẩm nào để hiển thị. Gửi bản vẽ hoặc nhắn Zalo, ELC sẽ trả lời bạn.">
          <Link href="/form" className="w-fit text-sm underline underline-offset-4">Gửi bản vẽ</Link>
        </ListingSection>
      )}
      {sections.map((section) => (
        <ListingSection
          key={section.categoryId}
          title={section.categoryName}
          action={
            <Link href={`/san-pham/${section.categorySlug}`} prefetch={false} className="-mx-2 shrink-0 rounded-lg px-2 py-1 text-sm text-muted-foreground transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring">
              Xem tất cả {section.totalCount} sản phẩm
            </Link>
          }
        >
          <div className="@container">
            <ul className="grid grid-cols-2 gap-x-3 gap-y-4 md:gap-x-4 md:gap-y-6 @min-[40rem]:grid-cols-4">
              {section.initialProducts.map((product, i) => (
                <li key={product.id} className="flex min-w-0 flex-col">
                  <ProductCardRex product={product} priority={i === 0 && section === sections[0]} />
                </li>
              ))}
            </ul>
          </div>
        </ListingSection>
      ))}
      {children}
    </ListingShell>
  );
}
