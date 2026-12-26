import { ChevronDown } from "lucide-react";

import { ProseHtml } from "@/shared/components/rex/blocks/prose";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/rex/ui/collapsible";
import { splitAtFirstHeading, type TocItem } from "@/shared/lib/doc-toc";
import { cn } from "@/shared/lib/utils";

const LABEL = "Trên trang này";

function TocList({ items }: { items: TocItem[] }) {
  return (
    <ol className="flex flex-col">
      {items.map((item) => (
        <li key={item.id}>
          <a href={`#${item.id}`} className={cn("block rounded-md py-1.5 pr-2 text-sm break-words text-muted-foreground transition-colors duration-fast hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus", item.level === 3 ? "pl-6" : "pl-2")}>
            {item.text}
          </a>
        </li>
      ))}
    </ol>
  );
}

export function DocTocRail({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;
  return (
    <nav aria-label="Mục lục" className="detail-rail rounded-xl bg-card p-3">
      <p className="px-2 pb-2 text-sm">{LABEL}</p>
      <TocList items={items} />
    </nav>
  );
}

function DocTocCollapsible({ items }: { items: TocItem[] }) {
  if (items.length === 0) return null;
  return (
    <Collapsible className="mt-6 rounded-lg border border-border pane3:hidden">
      <CollapsibleTrigger className="group flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-focus">
        {LABEL}
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-base group-data-panel-open:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted className="detail-collapse">
        <nav aria-label="Mục lục trong bài" className="px-1 pb-2 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center">
          <TocList items={items} />
        </nav>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function DocBody({ html, toc }: { html: string; toc: TocItem[] }) {
  const [intro, rest] = splitAtFirstHeading(html);
  return (
    <>
      <ProseHtml html={intro} />
      <DocTocCollapsible items={toc} />
      <ProseHtml html={rest} />
    </>
  );
}
