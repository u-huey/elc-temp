import { unstable_cache } from "next/cache";

import { getBranchesAction } from "@/modules/branch/presentation/actions";
import { getNewsAction } from "@/modules/news/presentation/actions";
import { getPagesAction } from "@/modules/page/presentation/actions";
import { getProjectsAction } from "@/modules/project/presentation/actions";
import { getServicesAction } from "@/modules/service/presentation/actions";
import type { DirectoryGroup, DirectoryLink } from "@/shared/components/rex/patterns/site-directory";

const LATEST = 5;

type Key = "services" | "projects" | "news" | "branches" | "pages";

const link = (prefix: string, slug: string, title: string): DirectoryLink => ({ href: `${prefix}/${slug}`, title: title.replace(/\s+/g, " ").trim() });

function links<T>(key: Key, load: () => Promise<{ data: T[] | null; error: unknown }>, toLink: (row: T) => DirectoryLink) {
  const cached = unstable_cache(
    async () => {
      const { data, error } = await load();
      if (error) throw new Error(String(error));
      return (data ?? []).map(toLink);
    },
    ["site-directory", key],
    { revalidate: 300, tags: [key] },
  );
  return cached().catch((error): DirectoryLink[] => {
    console.error("getSiteDirectory:", error);
    return [];
  });
}

export async function getSiteDirectory(current: DirectoryLink & { group: Key }): Promise<DirectoryGroup[]> {
  const [services, projects, news, branches, pages] = await Promise.all([
    links("services", () => getServicesAction({ isPublished: true }), (s) => link("/dich-vu", s.slug, s.title)),
    links("projects", () => getProjectsAction({ isPublished: true, limit: LATEST, orderBy: "createdAt", orderDirection: "desc" }), (p) => link("/du-an", p.slug, p.title)),
    links("news", () => getNewsAction({ isPublished: true, limit: LATEST, sortBy: "created_at", sortOrder: "desc" }), (n) => link("/tin-tuc", n.slug, n.title)),
    links("branches", () => getBranchesAction({ isPublished: true }), (b) => link("/thong-tin", b.slug, b.name)),
    links("pages", () => getPagesAction({ isPublished: true }), (p) => link("", p.slug, p.title)),
  ]);
  const groups: (DirectoryGroup & { key: Key })[] = [
    { key: "services", label: "Dịch vụ", items: services },
    { key: "projects", label: "Dự án", items: projects, all: { href: "/du-an", label: "Xem tất cả" } },
    { key: "news", label: "Tin tức", items: news, all: { href: "/tin-tuc", label: "Xem tất cả" } },
    { key: "branches", label: "Cơ sở", items: branches },
    { key: "pages", label: "Về ELC", items: pages },
  ];
  return groups
    .map(({ key, items, ...group }) => ({
      ...group,
      items: key === current.group && !items.some((i) => i.href === current.href) ? [...items, { href: current.href, title: current.title }] : items,
    }))
    .filter((group) => group.items.length > 0);
}
