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

const FRESH_AIR = "cap-khi-tuoi-thu-hoi-nhiet";

const ALIASES: Record<string, string[]> = {
  [FRESH_AIR]: ["cấp khí tươi", "cấp gió tươi", "khí tươi", "thu hồi nhiệt", "erv", "hrv", "máy lọc không khí"],
  "may-lanh-am-tran-da-huong-thoi": ["máy lạnh âm trần"],
  "may-lanh-giau-tran-noi-ong-gio": ["máy lạnh giấu trần"],
};

const AIR_CONDITIONER = "may-lanh";
const DEHUMIDIFIER = "may-cap-khi-tuoi-khu-am";

const CENTRAL = ["vrv", "vrf", "máy lạnh trung tâm"];

const TITLE_ALIASES: Record<string, string[]> = {
  "may-lanh-treo-tuong": ["treo tường"],
  "may-lanh-tu-dung": ["tủ đứng"],
  "may-lanh-ap-tran": ["áp trần"],
  "may-lanh-am-tran-da-huong-thoi": ["âm trần", ...CENTRAL],
  "may-lanh-giau-tran-noi-ong-gio": ["giấu trần", ...CENTRAL],
  [DEHUMIDIFIER]: ["độ ẩm"],
};

export const normalize = (text: string) => text.normalize("NFC").toLowerCase().replace(/điều (hòa|hoà)/g, "máy lạnh");

function textNodes(node: unknown): Node[] {
  const { text, content } = (node ?? {}) as Node;
  return text ? [node as Node] : (content ?? []).flatMap(textNodes);
}

const linkOf = (node: Node) => node.marks?.find((m) => m.type === "link")?.attrs?.href;

const wordCount = (phrase: string) => phrase.split(" ").length;

interface Mention {
  topic: Topic;
  words: number;
}

function findMentions(text: string, topics: Topic[], aliases: Record<string, string[]>[]): Mention[] {
  const byPhrase = new Map<string, Topic[]>();
  for (const topic of topics) {
    for (const name of [topic.name, ...aliases.flatMap((a) => a[topic.slug] ?? [])]) {
      byPhrase.set(normalize(name), [...(byPhrase.get(normalize(name)) ?? []), topic]);
    }
  }
  if (byPhrase.size === 0) return [];
  const longestFirst = [...byPhrase.keys()].sort((a, b) => b.length - a.length);
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(${longestFirst.map((p) => p.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})(?![\\p{L}\\p{N}])`, "gu");
  return [...normalize(text).matchAll(pattern)].flatMap(([phrase]) => byPhrase.get(phrase)!.map((topic) => ({ topic, words: wordCount(phrase) })));
}

function mostly(inTitle: Mention[], inBody: Mention[]): Topic | undefined {
  const weight = (t: Topic) => [...inTitle, ...inBody].reduce((sum, m) => (m.topic === t ? sum + m.words : sum), 0);
  const longestInTitle = (t: Topic) => Math.max(0, ...inTitle.filter((m) => m.topic === t).map((m) => m.words));
  const candidates = [...new Set((inTitle.length > 0 ? inTitle : inBody).map((m) => m.topic))];
  return candidates.sort((a, b) => longestInTitle(b) - longestInTitle(a) || weight(b) - weight(a))[0];
}

function freshAirFor(picked: Topic | undefined, inBody: Mention[], topics: Topic[]): Topic | undefined {
  const fresh = topics.find((t) => t.slug === FRESH_AIR);
  if (!fresh || !picked || picked.groupId) return undefined;
  const count = (id: string) => inBody.filter((m) => m.topic.id === id || m.topic.groupId === id).length;
  return count(fresh.id) >= 5 && count(fresh.id) >= 0.45 * count(picked.id) ? fresh : undefined;
}

export function topicsOf({ title, content, categoryId }: Article, topics: Topic[]): Topic[] {
  const assigned = topics.find((t) => t.id === categoryId);
  if (assigned) return [assigned];
  const body = textNodes(content).filter((n) => !linkOf(n)).map((n) => n.text).join(" ");
  const inTitle = findMentions(title, topics, [ALIASES, TITLE_ALIASES]);
  const inBody = findMentions(body, topics, [ALIASES]);
  const types = [...new Set(inTitle.map((m) => m.topic).filter((t) => t.groupId))];
  const conditioner = inTitle.find((m) => m.topic.slug === AIR_CONDITIONER)?.topic;
  if (types.length > 0) return conditioner && types.every((t) => t.slug === DEHUMIDIFIER) ? [conditioner, ...types] : types;
  const picked = mostly(inTitle, inBody);
  const fresh = freshAirFor(picked, inBody, topics);
  if (fresh) return conditioner ? [conditioner, fresh] : [fresh];
  return picked ? [picked] : [];
}

export function mentionedIn(title: string): (name: string) => boolean {
  const words = ` ${normalize(title).replace(/[^\p{L}\p{N}]+/gu, " ")} `;
  return (name) => words.includes(` ${normalize(name)} `);
}

const NOT_SOLD = ["aqua", "casper"];

export function isOffCatalog(title: string, brands: string[], soldBrands: string[]): boolean {
  const mentions = mentionedIn(title);
  return mentions("chiller") || (!soldBrands.some(mentions) && [...brands, ...NOT_SOLD].some(mentions));
}

export function linkedProductSlugs(content: unknown, topics: Topic[]): string[] {
  const listings = new Set(topics.map((t) => t.slug));
  const slugs = textNodes(content).flatMap((node) => {
    const slug = linkOf(node)?.match(/^(?:https?:\/\/(?:www\.)?dienmayelc\.com\.vn)?\/san-pham\/([^/?#]+)/)?.[1];
    return slug && !listings.has(slug) ? [slug] : [];
  });
  return [...new Set(slugs)];
}
