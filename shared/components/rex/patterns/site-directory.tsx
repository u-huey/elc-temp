import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { useId } from "react";

import { PublicSearchButton } from "@/shared/components/rex/patterns/public-search";
import { RevealCurrent } from "@/shared/components/rex/patterns/reveal-current";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/rex/ui/collapsible";

export type DirectoryLink = { href: string; title: string };
export type DirectoryGroup = { label: string; items: DirectoryLink[]; all?: { href: string; label: string } };

const ROW = "block rounded-md px-3 py-1 text-sm break-words text-muted-foreground transition-colors duration-fast hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus aria-[current=page]:text-foreground";

function Group({ group, current }: { group: DirectoryGroup; current: string }) {
  const id = useId();
  return (
    <div className="flex flex-col gap-3">
      <p id={id} className="px-3 text-xs text-muted-foreground">{group.label}</p>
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
    <div className="flex flex-col gap-7">
      {groups.map((group) => (
        <Group key={group.label} group={group} current={current} />
      ))}
    </div>
  );
}

export function SiteDirectoryRail({ groups, current }: { groups: DirectoryGroup[]; current: string }) {
  return (
    <aside className="detail-side hidden docs:block">
      <div className="detail-rail flex flex-col gap-8 pt-10 pr-2 pb-4 pl-4">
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
    <Collapsible className="border-y border-border docs:hidden">
      <CollapsibleTrigger className="group flex min-h-12 w-full items-center justify-between gap-3 rounded-md text-left text-sm focus-visible:outline-2 focus-visible:outline-focus">
        Các trang khác
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-base group-data-panel-open:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted className="detail-collapse">
        <nav aria-label="Các trang khác" className="pt-2 pb-4 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center">
          <Groups groups={groups} current={current} />
        </nav>
      </CollapsibleContent>
    </Collapsible>
  );
}
