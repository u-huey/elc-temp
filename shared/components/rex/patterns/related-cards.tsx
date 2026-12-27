import Image from "next/image";
import Link from "next/link";

export type RelatedCard = {
  id: string;
  href: string;
  title: string;
  image?: { src: string; alt: string } | null;
  meta?: React.ReactNode;
  summary?: string | null;
  tags?: string[];
};

export function RelatedCards({ items }: { items: RelatedCard[] }) {
  if (items.length === 0) return null;
  return (
    <div className="@container">
      <ul className="grid gap-4 @min-[28rem]:grid-cols-2 @min-[34rem]:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="min-w-0">
            <Link href={item.href} prefetch={false} className="group flex h-full flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground focus-visible:outline-2 focus-visible:outline-focus">
              {item.image !== undefined && (
                <span className="relative block aspect-video w-full bg-muted">
                  {item.image ? (
                    <Image src={item.image.src} alt={item.image.alt} fill sizes="(max-width: 640px) 100vw, 320px" className="object-cover" />
                  ) : (
                    <span aria-hidden="true" className="grid size-full place-items-center text-sm text-muted-foreground">Chưa có ảnh</span>
                  )}
                </span>
              )}
              <span className="flex flex-col gap-2 p-3">
                {item.meta && <span className="font-mono text-xs text-muted-foreground uppercase">{item.meta}</span>}
                <span className="line-clamp-2 text-sm break-words underline decoration-ring underline-offset-4 group-hover:decoration-current">{item.title}</span>
                {item.summary && <span className="line-clamp-2 text-sm text-muted-foreground">{item.summary}</span>}
                {item.tags && item.tags.length > 0 && <span className="text-xs text-muted-foreground">{item.tags.join(" · ")}</span>}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
