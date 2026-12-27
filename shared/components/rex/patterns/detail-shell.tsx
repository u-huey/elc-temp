import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Fragment } from "react";

import { BreadcrumbJsonLd, type BreadcrumbStep } from "@/shared/components/rex/blocks/breadcrumbs";
import { DocTocRail } from "@/shared/components/rex/patterns/doc-toc";
import { SiteDirectoryCards, SiteDirectoryRail, type DirectoryGroup } from "@/shared/components/rex/patterns/site-directory";
import { SkipLink } from "@/shared/components/rex/patterns/site-header";
import type { TocItem } from "@/shared/lib/doc-toc";

export function DetailShell({
  crumbs,
  title,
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
    <div className="detail-page">
      <SkipLink href="#noi-dung">Bỏ qua danh sách trang</SkipLink>
      <SiteDirectoryRail groups={directory} current={current} />
      <main id="noi-dung" className="detail-main flex flex-col gap-10">
        <article className="flex min-w-0 flex-col gap-4 break-words">
          <header className="flex min-w-0 flex-col gap-4">
            <div className="detail-title">
              <nav aria-label="Đường dẫn trang" className="inline text-muted-foreground">
                {crumbs.slice(0, -1).map((step) => (
                  <Fragment key={step.label}>
                    {step.href ? <Link href={step.href} prefetch={false} className="rounded-md transition-colors duration-fast hover:text-foreground focus-visible:outline-2 focus-visible:outline-focus">{step.label}</Link> : <span>{step.label}</span>}
                    <ChevronRight aria-hidden className="mx-1 inline size-4 align-middle" />
                  </Fragment>
                ))}
              </nav>
              <h1>{title}</h1>
            </div>
            <BreadcrumbJsonLd items={crumbs} />
            {lead && <p className="text-muted-foreground">{lead}</p>}
            {cover}
          </header>
          <div className="min-w-0">{children}</div>
          {(meta || actions) && (
            <footer className="flex items-center justify-between gap-3">
              <div className="min-w-0">{meta}</div>
              {actions}
            </footer>
          )}
        </article>
        {after}
        <SiteDirectoryCards groups={directory} current={current} />
      </main>
      <div className="detail-toc hidden pane3:block">
        <DocTocRail title={title} items={toc} />
      </div>
    </div>
  );
}
