import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useId } from "react";

import { PublicSearchButton } from "@/shared/components/rex/patterns/public-search";
import { RevealCurrent } from "@/shared/components/rex/patterns/reveal-current";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/rex/ui/collapsible";

export type DirectoryLink = { href: string; title: string };
export type DirectoryGroup = { label: string; items: DirectoryLink[]; all?: { href: string; label: string } };

const ROW = "block rounded-md px-2 py-1.5 text-sm break-words text-muted-foreground transition-colors duration-fast hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus aria-[current=page]:bg-accent aria-[current=page]:text-foreground";

function Group({ group, current }: { group: DirectoryGroup; current: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <p id={id} className="px-2 text-sm text-foreground">{group.label}</p>
      <ul aria-labelledby={id} className="flex flex-col">
        {group.items.map((item) => (
          <li key={item.href}>
            <Link href={item.href} prefetch={false} title={item.title} aria-current={item.href === current ? "page" : undefined} className={ROW}>
              <span className="line-clamp-2">{item.title}</span>
            </Link>
          </li>
        ))}
        {group.all && (
          <li>
            <Link href={group.all.href} prefetch={false} className={`${ROW} underline underline-offset-4`}>{group.all.label}</Link>
          </li>
        )}
      </ul>
    </div>
  );
}

function Groups({ groups, current }: { groups: DirectoryGroup[]; current: string }) {
  return (
    <div className="flex flex-col gap-6">
      {groups.map((group) => (
        <Group key={group.label} group={group} current={current} />
      ))}
    </div>
  );
}

export function SiteDirectoryRail({ groups, current }: { groups: DirectoryGroup[]; current: string }) {
  return (
    <aside className="hidden min-w-0 pane2:block">
      <div className="detail-rail flex flex-col gap-4 px-1 py-3">
        <PublicSearchButton />
        <nav aria-label="Các trang" className="min-h-0 overflow-y-auto overscroll-contain">
          <Groups groups={groups} current={current} />
          <RevealCurrent current={current} />
        </nav>
      </div>
    </aside>
  );
}

export function SiteDirectoryCollapsible({ groups, current }: { groups: DirectoryGroup[]; current: string }) {
  return (
    <Collapsible className="rounded-xl bg-card pane2:hidden">
      <CollapsibleTrigger className="group flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-6 text-left text-sm focus-visible:outline-2 focus-visible:outline-focus">
        Các trang khác
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-base group-data-panel-open:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted className="detail-collapse">
        <nav aria-label="Các trang khác" className="px-4 pt-2 pb-4 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center">
          <Groups groups={groups} current={current} />
        </nav>
      </CollapsibleContent>
    </Collapsible>
  );
}
