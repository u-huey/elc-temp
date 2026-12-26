import { ChevronDown } from "lucide-react";

import { ProseHtml } from "@/shared/components/rex/blocks/prose";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/shared/components/rex/ui/collapsible";
import { splitAtFirstHeading, type TocItem } from "@/shared/lib/doc-toc";
import { cn } from "@/shared/lib/utils";

const LABEL = "Trên trang này";
const MIN_ITEMS = 2;
const H2 = /<h2 id="([^"]+)"([^>]*)>([\s\S]*?)<\/h2>/g;

const withAnchors = (html: string, toc: TocItem[]) =>
  html.replace(H2, (heading, id: string, attrs: string, inner: string) => {
    const item = toc.find((t) => t.id === id);
    if (!item) return heading;
    return `<h2 id="${id}"${attrs}>${inner}<a class="heading-anchor" href="#${id}" aria-label="Liên kết tới mục: ${item.text.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}"></a></h2>`;
  });

type TocNode = TocItem & { children: TocNode[] };

function buildTree(title: string, items: TocItem[]): TocNode {
  const root: TocNode = { id: "noi-dung", text: title, level: 1, children: [] };
  const path = [root];
  for (const item of items) {
    while (path.length > 1 && path[path.length - 1].level >= item.level) path.pop();
    const node = { ...item, children: [] };
    path[path.length - 1].children.push(node);
    path.push(node);
  }
  return root;
}

function TocBranch({ node, parentLevel }: { node: TocNode; parentLevel: number }) {
  const skip = node.level - parentLevel - 1;
  return (
    <li data-skip={skip > 0 ? skip : undefined}>
      <a href={`#${node.id}`} className={cn("relative block rounded-md px-2 py-1.5 text-sm break-words transition-colors duration-fast hover:text-foreground focus-visible:-outline-offset-2 focus-visible:outline-2 focus-visible:outline-focus", node.level < 3 ? "text-foreground" : "text-muted-foreground")}>
        {node.text}
      </a>
      {node.children.length > 0 && (
        <ul>
          {node.children.map((child) => (
            <TocBranch key={child.id} node={child} parentLevel={node.level} />
          ))}
        </ul>
      )}
    </li>
  );
}

function TocTree({ title, items }: { title: string; items: TocItem[] }) {
  return (
    <ul className="toc-tree">
      <TocBranch node={buildTree(title, items)} parentLevel={0} />
    </ul>
  );
}

export function DocTocRail({ title, items }: { title: string; items: TocItem[] }) {
  if (items.length < MIN_ITEMS) return null;
  return (
    <nav aria-label="Mục lục" className="detail-rail rounded-xl border border-border bg-card p-3">
      <p className="px-2 pb-2 text-xs text-muted-foreground">{LABEL}</p>
      <TocTree title={title} items={items} />
    </nav>
  );
}

function DocTocCollapsible({ title, items }: { title: string; items: TocItem[] }) {
  if (items.length < MIN_ITEMS) return null;
  return (
    <Collapsible className="my-6 rounded-xl border border-border bg-card pane3:hidden">
      <CollapsibleTrigger className="group flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-4 text-left text-sm focus-visible:outline-2 focus-visible:outline-focus">
        {LABEL}
        <ChevronDown aria-hidden className="size-4 shrink-0 text-muted-foreground transition-transform duration-base group-data-panel-open:rotate-180 motion-reduce:transition-none" />
      </CollapsibleTrigger>
      <CollapsibleContent keepMounted className="detail-collapse">
        <nav aria-label="Mục lục trong bài" className="px-3 pb-3 [&_a]:flex [&_a]:min-h-11 [&_a]:items-center">
          <TocTree title={title} items={items} />
        </nav>
      </CollapsibleContent>
    </Collapsible>
  );
}

export function DocBody({ title, html, toc }: { title: string; html: string; toc: TocItem[] }) {
  const [intro, rest] = splitAtFirstHeading(html);
  return (
    <>
      <ProseHtml html={intro} />
      <DocTocCollapsible title={title} items={toc} />
      <ProseHtml html={withAnchors(rest, toc)} />
    </>
  );
}
