import Image from "next/image";
import Link from "next/link";

import { DetailSection } from "@/shared/components/rex/patterns/detail-section";
import type { ArticleSummary } from "./types";

export function RelatedNews({ items }: { items: ArticleSummary[] }) {
  if (items.length === 0) return null;
  return (
    <DetailSection title="Bài viết liên quan">
      <ul className="grid gap-4 sm:grid-cols-3">
        {items.map((n) => (
          <li key={n.id} className="min-w-0">
            <Link href={n.href} prefetch={false} className="group flex flex-col gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-focus">
              {n.image && (
                <span className="relative block aspect-video w-full overflow-hidden rounded-lg bg-muted">
                  <Image src={n.image.src} alt={n.image.alt} fill sizes="(max-width: 640px) 100vw, 320px" className="object-cover" />
                </span>
              )}
              {n.dateLabel && (
                <time dateTime={n.dateISO} className="font-mono text-xs text-muted-foreground uppercase">
                  {n.dateLabel}
                </time>
              )}
              <span className="line-clamp-2 text-sm font-normal break-words underline decoration-ring underline-offset-4 group-hover:decoration-current">{n.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </DetailSection>
  );
}
