import { HOME_IMAGES } from "@/shared/components/rex/home/home-images";
import { findPhoto, GALLERY_GROUPS, SCREEN_DIR } from "@/shared/lib/gallery";
import { BASE_URL } from "@/shared/lib/seo-schema";
import type { SitemapGroup } from "@/shared/lib/sitemap";

interface Row {
  slug?: string | null;
  images?: { url?: string }[] | null;
  image?: string | null;
  image_url?: string | null;
  logo_url?: string | null;
  content?: unknown;
  description?: unknown;
}

const LISTS: Record<SitemapGroup, [resource: string, pathPrefix: string][]> = {
  pages: [["services", "/dich-vu/"], ["pages", "/"], ["branches", "/thong-tin/"]],
  products: [["products", "/san-pham/"]],
  categories: [["categories", "/san-pham/"], ["groups", "/san-pham/"], ["brands", "/san-pham/"], ["hp-pages", "/san-pham/"]],
  posts: [["news", "/tin-tuc/"], ["projects", "/du-an/"], ["project-types", "/du-an/"]],
};

const MAX_IMAGES_PER_URL = 1000;
const LIST_TIMEOUT_MS = 10_000;

function richTextImages(node: unknown): string[] {
  if (Array.isArray(node)) return node.flatMap(richTextImages);
  if (!node || typeof node !== "object") return [];
  const { type, attrs, content } = node as { type?: string; attrs?: { src?: string }; content?: unknown };
  return [...(type === "image" && attrs?.src ? [attrs.src] : []), ...richTextImages(content)];
}

function absoluteUrl(src: string | null | undefined): string[] {
  if (!src || !URL.canParse(src, BASE_URL)) return [];
  const url = new URL(src, BASE_URL);
  return url.protocol === "https:" || url.protocol === "http:" ? [url.href] : [];
}

function rowImages(row: Row): string[] {
  const sources = [
    ...(row.images ?? []).map((image) => image.url),
    row.image,
    row.image_url,
    row.logo_url,
    ...richTextImages(row.content),
    ...richTextImages(row.description),
  ];
  return [...new Set(sources.flatMap(absoluteUrl))].slice(0, MAX_IMAGES_PER_URL);
}

async function listRows(resource: string): Promise<Row[]> {
  try {
    const res = await fetch(`${process.env.GO_API_URL}/${resource}`, { cache: "no-store", signal: AbortSignal.timeout(LIST_TIMEOUT_MS) });
    if (!res.ok) throw new Error(`API answered ${res.status}`);
    const body = (await res.json()) as Row[] | { data?: Row[] };
    return Array.isArray(body) ? body : (body.data ?? []);
  } catch (error) {
    console.error(`sitemap: no images from /${resource}:`, error);
    return [];
  }
}

async function galleryImages(): Promise<string[]> {
  const projects = await listRows("projects");
  return GALLERY_GROUPS.flatMap((group) => [
    ...group.photos.flatMap(({ file }) => findPhoto(projects, file)?.url ?? []),
    ...group.screens.map(({ file }) => `${SCREEN_DIR}/${file}`),
  ]).flatMap(absoluteUrl);
}

export async function sitemapImages(group: SitemapGroup): Promise<Map<string, string[]>> {
  const lists = await Promise.all(
    LISTS[group].map(async ([resource, prefix]) =>
      (await listRows(resource)).map((row) => [`${prefix}${row.slug}`, rowImages(row)] as const),
    ),
  );
  const fixed: [string, string[]][] =
    group === "pages" ? [["", HOME_IMAGES.flatMap(absoluteUrl)], ["/thu-vien", await galleryImages()]] : [];
  return new Map([...fixed, ...lists.flat()]);
}
