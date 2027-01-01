export type Asset = { kind: "link" | "image"; field: string; url: string; text: string; single?: boolean };

type Row = Record<string, unknown>;
type Place = { field: string; image: boolean };

const URL_KEY = /^(?:href|src|url)$|_url$|Url$/;
const IMAGE_FIELD = /^(?:images?|image_url|logo_url|imageUrl|logoUrl)$/;
const CROPS = /^crop_?variants$/i;
const HTML_ADDRESS = /\b(?:href|src|srcset|poster|action|data)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>]+))/gi;
const BARE_ADDRESS = /(?:https?:\/\/|www\.)[^\s"'<>]+/gi;

const isRow = (value: unknown): value is Row => !!value && typeof value === "object" && !Array.isArray(value);
const filled = (value: unknown): value is string => typeof value === "string" && value.trim() !== "";
const words = (row: Row) => [row.alt, row.title, row.caption].filter(filled).join(" · ");

function inString(text: string, field: string): Asset[] {
  const found: Asset[] = [];
  const rest = !text.includes("<")
    ? text
    : text.replace(HTML_ADDRESS, (_, double?: string, single?: string, plain?: string, at?: number) => {
        const url = (double ?? single ?? plain ?? "").replaceAll("&amp;", "&");
        const tag = text.slice(text.lastIndexOf("<", at));
        const label = /^<a\b[^>]*>([\s\S]*?)<\/a>/i.exec(tag)?.[1].replace(/<[^>]*>/g, "").trim() ?? "";
        if (url) found.push({ kind: /^<(?:img|source)\b/i.test(tag) ? "image" : "link", field, url, text: label });
        return " ";
      });
  for (const [match] of rest.matchAll(BARE_ADDRESS)) {
    found.push({ kind: "link", field, url: match.replace(/[.,;:!?)\]]+$/, ""), text: "" });
  }
  return found;
}

function linkOn(node: unknown): string | null {
  const marks = isRow(node) && Array.isArray(node.marks) ? node.marks : [];
  const href = marks.map((mark) => (isRow(mark) && isRow(mark.attrs) ? mark.attrs.href : null)).find(filled);
  return href ?? null;
}

function inList(list: unknown[], place: Place): Asset[] {
  const found: Asset[] = [];
  let last = "";
  for (const item of list) {
    const href = linkOn(item);
    const text = isRow(item) && typeof item.text === "string" ? item.text : null;
    if (href && href !== last) found.push({ kind: "link", field: place.field, url: href, text: "" });
    if (href) found[found.length - 1].text += text ?? "[ảnh]";
    if (!href || text === null) found.push(...inValue(item, place));
    last = href && text !== null ? href : "";
  }
  return found;
}

function inRow(row: Row, place: Place): Asset[] {
  return Object.entries(row).flatMap(([key, value]): Asset[] => {
    if (key === "marks") return [];
    if (CROPS.test(key) && isRow(value)) {
      return Object.entries(value).flatMap(([ratio, url]) =>
        filled(url) ? [{ kind: "image" as const, field: place.field, url, text: `bản cắt ${ratio}` }] : [],
      );
    }
    if (URL_KEY.test(key) && filled(value)) {
      const image = IMAGE_FIELD.test(key) || (place.image && key !== "href");
      return [{ kind: image ? "image" : "link", field: place.field, url: value, text: words(row) }];
    }
    return inValue(value, { ...place, image: place.image || row.type === "image" });
  });
}

function inValue(value: unknown, place: Place): Asset[] {
  if (typeof value === "string") return inString(value, place.field);
  if (Array.isArray(value)) return inList(value, place);
  return isRow(value) ? inRow(value, place) : [];
}

export function collectAssets(data: Row, label: (key: string) => string): Asset[] {
  return Object.entries(data).flatMap(([key, value]): Asset[] => {
    const field = label(key);
    const image = IMAGE_FIELD.test(key);
    if (filled(value) && (image || URL_KEY.test(key))) {
      return [{ kind: image ? "image" : "link", field, url: value, text: "", single: true }];
    }
    return inValue(value, { field, image });
  });
}
