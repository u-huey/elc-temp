import { Breadcrumbs, type BreadcrumbStep } from "@/shared/components/rex/blocks/breadcrumbs";
import { DocTocRail } from "@/shared/components/rex/patterns/doc-toc";
import { SiteDirectoryCollapsible, SiteDirectoryRail, type DirectoryGroup } from "@/shared/components/rex/patterns/site-directory";
import { SkipLink } from "@/shared/components/rex/patterns/site-header";
import type { TocItem } from "@/shared/lib/doc-toc";
import type { TitleAlign } from "@/shared/lib/title-align";
import { cn } from "@/shared/lib/utils";

export function DetailShell({
  crumbs,
  title,
  titleAlign,
  eyebrow,
  lead,
  meta,
  actions,
  cover,
  toc = [],
  directory,
  current,
  after,
  children,
}: {
  crumbs: BreadcrumbStep[];
  title: string;
  titleAlign?: TitleAlign | null;
  eyebrow?: React.ReactNode;
  lead?: React.ReactNode;
  meta?: React.ReactNode;
  actions?: React.ReactNode;
  cover?: React.ReactNode;
  toc?: TocItem[];
  directory: DirectoryGroup[];
  current: string;
  after?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="detail-grid">
      <SkipLink href="#noi-dung">Bỏ qua danh sách trang</SkipLink>
      <SiteDirectoryRail groups={directory} current={current} />
      <main id="noi-dung" className="flex min-w-0 flex-col gap-1.5">
        <Breadcrumbs items={crumbs} className="px-6 py-3" />
        <article className="flex min-w-0 flex-col gap-8 rounded-xl bg-card p-6 md:p-10">
          <header className="mx-auto flex w-full max-w-2xl min-w-0 flex-col gap-4">
            {eyebrow && <p className="text-sm text-muted-foreground">{eyebrow}</p>}
            {(meta || actions) && (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">{meta}</div>
                {actions}
              </div>
            )}
            <h1 className={cn("text-3xl font-normal tracking-tight text-balance break-words md:text-4xl", titleAlign === "center" && "text-center", titleAlign === "right" && "text-right")}>{title}</h1>
            {lead && <p className="text-lg text-muted-foreground">{lead}</p>}
            {cover}
          </header>
          <div className="mx-auto w-full max-w-2xl min-w-0 break-words">{children}</div>
        </article>
        {after}
        <SiteDirectoryCollapsible groups={directory} current={current} />
      </main>
      <div className="hidden min-w-0 pane3:block">
        <DocTocRail items={toc} />
      </div>
    </div>
  );
}
