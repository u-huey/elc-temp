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
  action?: React.ReactNode;
};

export function RelatedCards({ items }: { items: RelatedCard[] }) {
  if (items.length === 0) return null;
  return (
    <div className="@container">
      <ul className="grid gap-4 @min-[34rem]:grid-cols-3">
        {items.map((item) => (
          <li key={item.id} className="flex min-w-0 flex-col gap-2">
            <Link href={item.href} prefetch={false} className="group flex flex-col gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-focus">
              {item.image !== undefined && (
                <span className="relative block aspect-video w-full overflow-hidden rounded-lg bg-muted">
                  {item.image ? (
                    <Image src={item.image.src} alt={item.image.alt} fill sizes="(max-width: 640px) 100vw, 320px" className="object-cover" />
                  ) : (
                    <span aria-hidden="true" className="grid size-full place-items-center text-sm text-muted-foreground">Chưa có ảnh</span>
                  )}
                </span>
              )}
              {item.meta && <span className="font-mono text-xs text-muted-foreground uppercase">{item.meta}</span>}
              <span className="line-clamp-2 text-sm break-words underline decoration-ring underline-offset-4 group-hover:decoration-current">{item.title}</span>
            </Link>
            {item.summary && <p className="line-clamp-2 text-sm text-muted-foreground">{item.summary}</p>}
            {item.tags && item.tags.length > 0 && <p className="text-xs text-muted-foreground">{item.tags.join(" · ")}</p>}
            {item.action && <div className="mt-auto">{item.action}</div>}
          </li>
        ))}
      </ul>
    </div>
  );
}
