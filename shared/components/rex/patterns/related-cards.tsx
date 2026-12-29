import { MediaCard } from "@/shared/components/rex/patterns/media-card";

export type RelatedCard = {
  id: string;
  href: string;
  title: string;
  image?: { src: string; alt: string } | null;
  meta?: React.ReactNode;
  summary?: string | null;
  tags?: string[];
  heading?: boolean;
};

export function RelatedCards({ items }: { items: RelatedCard[] }) {
  if (items.length === 0) return null;
  return (
    <div className="@container">
      <ul className="grid gap-x-4 gap-y-6 @min-[28rem]:grid-cols-2 @min-[34rem]:grid-cols-3">
        {items.map(({ id, summary, tags, ...item }) => (
          <li key={id} className="min-w-0">
            <MediaCard {...item}>
              {summary && <span className="line-clamp-2 text-sm text-muted-foreground">{summary}</span>}
              {tags && tags.length > 0 && <span className="text-xs text-muted-foreground">{tags.join(" · ")}</span>}
            </MediaCard>
          </li>
        ))}
      </ul>
    </div>
  );
}
