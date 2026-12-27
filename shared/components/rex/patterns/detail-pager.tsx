import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";

import { cn } from "@/shared/lib/utils";

type Neighbour = { title: string; href: string } | null;

function Side({ to, label, rel }: { to: { title: string; href: string }; label: string; rel: "prev" | "next" }) {
  const Arrow = rel === "prev" ? ArrowLeft : ArrowRight;
  return (
    <Link href={to.href} rel={rel} prefetch={false} className={cn("group flex min-h-11 min-w-0 items-center gap-3 rounded-md text-sm focus-visible:outline-2 focus-visible:outline-focus", rel === "next" && "flex-row-reverse text-right cards:col-start-2")}>
      <Arrow aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      <span className="flex min-w-0 flex-col">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="line-clamp-2 break-words underline decoration-ring underline-offset-4 group-hover:decoration-current">{to.title}</span>
      </span>
    </Link>
  );
}

export function DetailPager({ label, prevLabel, nextLabel, prev, next }: { label: string; prevLabel: string; nextLabel: string; prev: Neighbour; next: Neighbour }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label={label} className="grid gap-4 cards:grid-cols-2">
      {prev && <Side to={prev} label={prevLabel} rel="prev" />}
      {next && <Side to={next} label={nextLabel} rel="next" />}
    </nav>
  );
}
