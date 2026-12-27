import { getBranchesAction } from "@/modules/branch/presentation/actions";
import { getNewsAction } from "@/modules/news/presentation/actions";
import { getPagesAction } from "@/modules/page/presentation/actions";
import { getProjectsAction } from "@/modules/project/presentation/actions";
import { getServicesAction } from "@/modules/service/presentation/actions";
import type { DirectoryGroup, DirectoryLink } from "@/shared/components/rex/patterns/site-directory";
import { shortProjectTitle } from "@/shared/lib/short-project-title";

const LATEST = 5;

type Key = "services" | "projects" | "news" | "branches" | "pages";

function link(prefix: string, slug: string, title: string, shortTitle?: string | null): DirectoryLink {
  const item = { href: `${prefix}/${slug}`, title: title.replace(/\s+/g, " ").trim() };
  return shortTitle ? { ...item, short: shortTitle } : item;
}

function shortened(item: DirectoryLink): DirectoryLink {
  if (item.short) return item;
  const short = shortProjectTitle(item.title);
  return short === item.title ? item : { ...item, short };
}

async function links<T>(load: Promise<{ data: T[] | null }>, toLink: (row: T) => DirectoryLink): Promise<DirectoryLink[]> {
  try {
    return ((await load).data ?? []).map(toLink);
  } catch (error) {
    console.error("getSiteDirectory:", error);
    return [];
  }
}

export async function getSiteDirectory(current: { group: Key; href: string; title: string; shortTitle?: string | null }): Promise<DirectoryGroup[]> {
  const [services, projects, news, branches, pages] = await Promise.all([
    links(getServicesAction({ isPublished: true }), (s) => link("/dich-vu", s.slug, s.title, s.shortTitle)),
    links(getProjectsAction({ isPublished: true, limit: LATEST, orderBy: "createdAt", orderDirection: "desc" }), (p) => link("/du-an", p.slug, p.title, p.shortTitle)),
    links(getNewsAction({ isPublished: true, limit: LATEST, sortBy: "created_at", sortOrder: "desc" }), (n) => link("/tin-tuc", n.slug, n.title, n.shortTitle)),
    links(getBranchesAction({ isPublished: true }), (b) => link("/thong-tin", b.slug, b.name)),
    links(getPagesAction({ isPublished: true }), (p) => link("", p.slug, p.title, p.shortTitle)),
  ]);
  const groups: (DirectoryGroup & { key: Key })[] = [
    { key: "services", label: "Dịch vụ", items: services },
    { key: "projects", label: "Dự án", items: projects, all: { href: "/du-an", label: "Xem tất cả" } },
    { key: "news", label: "Tin tức", items: news, all: { href: "/tin-tuc", label: "Xem tất cả" } },
    { key: "branches", label: "Cơ sở", items: branches },
    { key: "pages", label: "Về ELC", items: pages },
  ];
  return groups
    .map(({ key, items, ...group }) => {
      const all = key === current.group && !items.some((i) => i.href === current.href) ? [...items, { href: current.href, title: current.title, ...(current.shortTitle && { short: current.shortTitle }) }] : items;
      return { ...group, items: key === "projects" ? all.map(shortened) : all };
    })
    .filter((group) => group.items.length > 0);
}
