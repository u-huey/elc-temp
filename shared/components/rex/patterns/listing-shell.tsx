import { useId, type ReactNode } from "react";

export function ListingShell({ title, description, crumbs, media, narrow = false, children }: { title: string; description?: string; crumbs?: ReactNode; media?: ReactNode; narrow?: boolean; children: ReactNode }) {
  return (
    <main data-surface="marketing" className={`mx-auto flex w-full ${narrow ? "max-w-3xl" : "max-w-5xl"} min-w-0 flex-col gap-12 px-4 py-10 md:px-6 md:py-14`}>
      <header className="flex min-w-0 flex-col gap-3">
        {crumbs}
        <div className="flex min-w-0 items-center gap-4">
          {media}
          <h1 className="min-w-0 text-3xl font-normal tracking-tight text-balance break-words">{title}</h1>
        </div>
        {description && <p className="max-w-2xl text-muted-foreground">{description}</p>}
      </header>
      {children}
    </main>
  );
}

export function ListingSection({ title, description, action, children }: { title: string; description?: string; action?: ReactNode; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex min-w-0 flex-col gap-4">
      <header className="flex items-baseline justify-between gap-4 border-b pb-3">
        <div className="flex min-w-0 flex-col gap-1">
          <h2 id={id} className="text-lg font-normal tracking-tight">{title}</h2>
          {description && <p className="text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  );
}

export function ReadingColumn({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-3xl min-w-0 flex-col gap-12 [&_.rex-prose]:max-w-none!">{children}</div>;
}
