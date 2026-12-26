import { useId } from "react";

import { cn } from "@/shared/lib/utils";

export function DetailSection({ title, action, className, children }: { title: React.ReactNode; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  const titleId = useId();
  return (
    <section aria-labelledby={titleId} className={cn("flex min-w-0 flex-col gap-4", className)}>
      <header className="flex items-start justify-between gap-4">
        <h2 id={titleId} className="detail-h2 min-w-0">{title}</h2>
        {action}
      </header>
      {children}
    </section>
  );
}
