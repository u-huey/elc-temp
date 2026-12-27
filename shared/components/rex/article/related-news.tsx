import { DetailSection } from "@/shared/components/rex/patterns/detail-section";
import { RelatedCards } from "@/shared/components/rex/patterns/related-cards";
import type { ArticleSummary } from "./types";

export function RelatedNews({ items }: { items: ArticleSummary[] }) {
  if (items.length === 0) return null;
  return (
    <DetailSection title="Bài viết liên quan">
      <RelatedCards items={items.map((n) => ({ id: n.id, href: n.href, title: n.title, image: n.image, meta: n.dateLabel && <time dateTime={n.dateISO}>{n.dateLabel}</time> }))} />
    </DetailSection>
  );
}
