import { ListingRow, ListingRows } from "@/shared/components/rex/patterns/listing-row";
import { ListingSection, ListingShell } from "@/shared/components/rex/patterns/listing-shell";
import { ContactAnchor } from "@/shared/components/rex/patterns/contact-anchor";

import { LinkList } from "@/shared/components/rex/patterns/link-list";
import type { ArticleImage } from "./types";

export interface InfoBranch {
  id: string;
  slug: string;
  name: string;
  address?: string;
  phone?: string;
  image?: ArticleImage;
}

export function InfoHubRex({ pages, branches }: { pages: { id: string; href: string; label: string }[]; branches: InfoBranch[] }) {
  return (
    <ListingShell narrow title="Thông tin về ELC" description="Chính sách thương mại, dịch vụ và địa chỉ các cơ sở của ELC.">
      <ListingSection title="Giới thiệu và chính sách">
        {pages.length === 0 ? <p className="text-sm text-muted-foreground">Chưa có thông tin nào. Nội dung mới sẽ hiện ở đây.</p> : <LinkList label="Giới thiệu và chính sách" items={pages.map((p) => ({ href: p.href, label: p.label }))} />}
      </ListingSection>
      <ListingSection title="Cơ sở" description="Nơi trưng bày và trạm dịch vụ của ELC.">
        {branches.length === 0 ? (
          <p className="text-sm text-muted-foreground">Chưa có cơ sở nào. Cơ sở mới sẽ hiện ở đây.</p>
        ) : (
          <ListingRows>
            {branches.map((b) => {
              const tel = b.phone?.replace(/\s/g, "");
              return (
                <ListingRow
                  key={b.id}
                  id={b.slug}
                  href={`/thong-tin/${b.slug}`}
                  title={b.name}
                  description={b.address}
                  image={b.image && { src: b.image.src, alt: "" }}
                  actions={
                    tel && (
                      <>
                        <ContactAnchor contactType="phone" href={`tel:${tel}`} className="flex min-h-9 items-center rounded-full border px-3 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-ring font-mono tabular-nums">
                          {b.phone}
                        </ContactAnchor>
                        <ContactAnchor contactType="zalo" href={`https://zalo.me/${tel}`} target="_blank" rel="noopener noreferrer" className="flex min-h-9 items-center rounded-full border px-3 transition-colors hover:bg-background focus-visible:outline-2 focus-visible:outline-ring">
                          Nhắn Zalo
                        </ContactAnchor>
                      </>
                    )
                  }
                />
              );
            })}
          </ListingRows>
        )}
      </ListingSection>
    </ListingShell>
  );
}
