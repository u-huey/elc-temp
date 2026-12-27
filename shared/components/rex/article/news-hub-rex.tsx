import { ListingRow, ListingRows } from "@/shared/components/rex/patterns/listing-row";
import { ListingSection, ListingShell } from "@/shared/components/rex/patterns/listing-shell";

import type { ArticleSummary } from "./types";

const DESCRIPTION = "Kiến thức kỹ thuật, hướng dẫn dùng và bảo trì máy lạnh, hệ thống khí tươi từ kỹ sư ELC.";

export function NewsHubRex({ items, pager }: { items: ArticleSummary[]; pager?: React.ReactNode }) {
  return (
    <ListingShell narrow title="Tin tức" description={items.length === 0 ? "Chưa có tin tức nào. Bài mới sẽ hiện ở đây." : DESCRIPTION}>
      {items.length > 0 && (
        <ListingSection title="Bài mới nhất">
          <ListingRows>
            {items.map((n, i) => (
              <ListingRow
                key={n.id}
                href={n.href}
                title={n.title}
                meta={n.dateLabel && <time dateTime={n.dateISO} className="font-mono text-xs text-muted-foreground uppercase">{n.dateLabel}</time>}
                description={n.excerpt}
                image={n.image}
                priority={i === 0}
              />
            ))}
          </ListingRows>
        {pager}
        </ListingSection>
      )}
    </ListingShell>
  );
}
