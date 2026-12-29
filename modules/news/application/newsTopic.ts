export interface Topic {
  id: string;
  name: string;
  slug: string;
  groupId?: string | null;
}

interface Article {
  title: string;
  content: unknown;
  categoryId?: string | null;
}

interface Node {
  text?: string;
  marks?: { type: string; attrs?: { href?: string } }[];
  content?: Node[];
}

const ALIASES: Record<string, string[]> = {
  "cap-khi-tuoi-thu-hoi-nhiet": ["cấp khí tươi", "cấp gió tươi", "khí tươi", "thu hồi nhiệt", "erv", "hrv", "máy lọc không khí"],
  "may-lanh-am-tran-da-huong-thoi": ["máy lạnh âm trần"],
  "may-lanh-giau-tran-noi-ong-gio": ["máy lạnh giấu trần"],
};

const normalize = (text: string) => text.normalize("NFC").toLowerCase().replace(/điều (hòa|hoà)/g, "máy lạnh");

function textNodes(node: unknown): Node[] {
  const { text, content } = (node ?? {}) as Node;
  return text ? [node as Node] : (content ?? []).flatMap(textNodes);
}

const linkOf = (node: Node) => node.marks?.find((m) => m.type === "link")?.attrs?.href;

const wordCount = (phrase: string) => phrase.split(" ").length;

function findMentions(text: string, topics: Topic[]): { topic: Topic; words: number }[] {
  const byPhrase = new Map(topics.flatMap((t) => [t.name, ...(ALIASES[t.slug] ?? [])].map((p) => [normalize(p), t] as const)));
  if (byPhrase.size === 0) return [];
  const longestFirst = [...byPhrase.keys()].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(${longestFirst.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{N}])`, "gu");
  return [...normalize(text).matchAll(pattern)].map(([phrase]) => ({ topic: byPhrase.get(phrase)!, words: wordCount(phrase) }));
}

export function topicOf({ title, content, categoryId }: Article, topics: Topic[]): Topic | undefined {
  const assigned = topics.find((t) => t.id === categoryId);
  if (assigned) return assigned;
  const body = textNodes(content).filter((n) => !linkOf(n)).map((n) => n.text).join(" ");
  const inTitle = findMentions(title, topics);
  const inBody = findMentions(body, topics);
  const weight = (t: Topic) => [...inTitle, ...inBody].reduce((sum, m) => (m.topic === t ? sum + m.words : sum), 0);
  const longestInTitle = (t: Topic) => Math.max(0, ...inTitle.filter((m) => m.topic === t).map((m) => m.words));
  const candidates = [...new Set((inTitle.length > 0 ? inTitle : inBody).map((m) => m.topic))];
  return candidates.sort((a, b) => longestInTitle(b) - longestInTitle(a) || weight(b) - weight(a))[0];
}

const NOT_SOLD = ["aqua", "casper", "chiller"];

export function isOffCatalog(title: string, brands: string[], soldBrands: string[]): boolean {
  const words = ` ${normalize(title).replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  const mentions = (name: string) => words.includes(` ${normalize(name)} `);
  return !soldBrands.some(mentions) && [...brands, ...NOT_SOLD].some(mentions);
}

export function linkedProductSlugs(content: unknown, topics: Topic[]): string[] {
  const listings = new Set(topics.map((t) => t.slug));
  const slugs = textNodes(content).flatMap((node) => {
    const slug = linkOf(node)?.match(/^(?:https?:\/\/(?:www\.)?dienmayelc\.com\.vn)?\/san-pham\/([^/?#]+)/)?.[1];
    return slug && !listings.has(slug) ? [slug] : [];
  });
  return [...new Set(slugs)];
}
