import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

export function ListingRows({ children }: { children: ReactNode }) {
  return <ul className="flex flex-col gap-1">{children}</ul>;
}

export function ListingRow({
  id,
  href,
  title,
  meta,
  description,
  actions,
  image,
  priority = false,
}: {
  id?: string;
  href: string;
  title: string;
  meta?: ReactNode;
  description?: string;
  actions?: ReactNode;
  image?: { src: string; alt: string };
  priority?: boolean;
}) {
  return (
    <li id={id} className="relative flex items-center justify-between gap-4 rounded-lg p-3 transition-colors hover:bg-accent md:gap-6">
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        {meta}
        <Link href={href} prefetch={false} className="line-clamp-2 text-base tracking-tight break-words after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-ring">
          {title}
        </Link>
        {description && <p className="line-clamp-2 text-sm text-muted-foreground md:line-clamp-3">{description}</p>}
        {actions && <div className="relative z-10 flex w-fit flex-wrap gap-x-4 text-sm">{actions}</div>}
      </div>
      {image && (
        <span className="relative block aspect-video w-24 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-40">
          <Image src={image.src} alt={image.alt} fill sizes="(max-width: 640px) 96px, 160px" className="object-cover" priority={priority} />
        </span>
      )}
    </li>
  );
}
