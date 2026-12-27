export type TocItem = { id: string; text: string; level: number };

const HEADING = /<h([234])\b((?:[^>"']|"[^"]*"|'[^']*')*)>([\s\S]*?)<\/h\1>/g;
const TAG = /<(\/?)([a-zA-Z][\w-]*)(?:[^>"']|"[^"]*"|'[^']*')*?(\/?)>/g;
const VOID_TAGS = new Set(["area", "br", "col", "embed", "hr", "img", "input", "source", "track", "wbr"]);
const PAGE_IDS = ["main", "noi-dung"];
const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: " " };

const plainText = (html: string) =>
  html.replace(/<[^>]+>/g, "").replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, name: string) => ENTITIES[name]).replace(/\s+/g, " ").trim();

const slugify = (text: string) =>
  text.toLowerCase().normalize("NFD").replace(/\p{Diacritic}/gu, "").replace(/đ/g, "d").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "muc";

export function addHeadingIds(html: string): { html: string; toc: TocItem[] } {
  const used = new Set(PAGE_IDS);
  const unique = (base: string) => {
    let id = base;
    for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
    used.add(id);
    return id;
  };
  const toc: TocItem[] = [];
  const out = html.replace(HEADING, (heading, level: string, attrs: string, inner: string) => {
    const text = plainText(inner);
    if (!text) return heading;
    const own = /\sid="([^"]*)"/.exec(attrs)?.[1];
    const id = own ?? unique(slugify(text));
    toc.push({ id, text, level: Number(level) });
    return own ? heading : `<h${level} id="${id}"${attrs}>${inner}</h${level}>`;
  });
  return { html: out, toc };
}

export function splitAtFirstHeading(html: string): [intro: string, rest: string] {
  let depth = 0;
  for (const match of html.matchAll(TAG)) {
    const [, closing, name, selfClosing] = match;
    if (closing) depth--;
    else if (depth === 0 && /^h[234]$/.test(name)) return [html.slice(0, match.index), html.slice(match.index)];
    else if (!selfClosing && !VOID_TAGS.has(name)) depth++;
  }
  return [html, ""];
}
