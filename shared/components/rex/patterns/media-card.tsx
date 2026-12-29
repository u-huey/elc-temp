import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { cn } from "@/shared/lib/utils";

export type MediaCardProps = {
  href: string;
  title: string;
  heading?: boolean;
  image?: { src: string; alt: string } | null;
  product?: boolean;
  fullTitle?: boolean;
  sizes?: string;
  priority?: boolean;
  meta?: ReactNode;
  overlay?: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
};

export function MediaCard({ href, title, heading, image, product, fullTitle, sizes = "(max-width: 640px) 100vw, 320px", priority, meta, overlay, children, action }: MediaCardProps) {
  const Title = heading ? "h3" : "span";
  return (
    <article className="relative flex h-full min-w-0 flex-col rounded-xl border border-transparent bg-card p-2 text-card-foreground shadow-surface hover:shadow-lift motion-safe:transition-all motion-safe:hover:scale-103">
      {image !== undefined && (
        <div className={`relative w-full overflow-hidden rounded-lg ${product ? "aspect-square" : "aspect-video"} ${product && image ? "bg-white" : "bg-muted"}`}>
          {image ? (
            <Image src={image.src} alt={image.alt} fill sizes={sizes} priority={priority} className={product ? "object-contain p-3" : "object-cover"} />
          ) : (
            <span aria-hidden="true" className="grid size-full place-items-center text-sm text-muted-foreground">Chưa có ảnh</span>
          )}
          {overlay}
        </div>
      )}
      <div className="flex min-w-0 flex-1 flex-col gap-1 px-1 pt-3 pb-1">
        {meta && <span className="font-mono text-xs text-muted-foreground uppercase">{meta}</span>}
        <Title className="text-sm font-normal break-words">
          <Link href={href} prefetch={false} className={cn(!fullTitle && "line-clamp-2", "outline-none after:absolute after:inset-0 after:rounded-xl focus-visible:after:outline-2 focus-visible:after:outline-focus")}>
            {title}
          </Link>
        </Title>
        {children}
      </div>
      {action && <div className="relative px-1 pb-1">{action}</div>}
    </article>
  );
}
