import { describe, expect, it, vi } from "vitest";

const doc = vi.hoisted(() => () => {
  const variable = { type: "contentVariable", attrs: { metric: "count", groupSlug: "dieu-hoa", fallbackText: "111" } };
  return {
    type: "doc",
    content: [
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Có " }, variable, { type: "text", text: " mẫu" }] },
      { type: "paragraph", content: [{ type: "text", text: "Kho có " }, variable, { type: "text", text: " máy" }] },
      { type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Mục hai" }] },
    ],
  };
});

vi.mock("@/shared/lib/content-variables-actions", () => ({
  resolveContentVariablesAction: async (requests: { id: string }[]) => Object.fromEntries(requests.map((r) => [r.id, 222])),
}));
vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("NEXT_NOT_FOUND"); }, usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/modules/settings/application/getSiteDirectory", () => ({ getSiteDirectory: async () => [] }));
vi.mock("@/modules/catalog/presentation/public-search-actions", () => ({ publicSearchAction: vi.fn() }));
vi.mock("@/modules/event", () => ({ TrackView: () => null }));
vi.mock("@/modules/inquiry", () => ({ trackContactClick: () => {} }));
vi.mock("@/modules/inquiry/presentation/components/LeadForm", () => ({ LeadForm: () => null }));
vi.mock("@/modules/faq", () => ({ getFAQsAction: async () => ({ data: [] }), FAQAccordion: () => null }));
vi.mock("@/shared/components/rex/blocks/share-button", () => ({ ShareButton: () => null }));
vi.mock("@/modules/project/presentation/components/public/RelatedProjects", () => ({ RelatedProjects: () => null }));
vi.mock("@/modules/project/presentation/components/public/ProjectListModule", () => ({ ProjectListModule: () => null }));
vi.mock("@/modules/catalog/presentation/actions", () => ({ getProductsAction: async () => ({ data: [], totalCount: 0 }) }));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: async () => ({ data: [], error: null }) }));
vi.mock("@/modules/group/presentation/actions", () => ({ getGroupsAction: async () => ({ data: [], error: null }) }));
vi.mock("@/modules/service/presentation/actions", () => {
  const service = () => ({ id: "s1", title: "Thi công", slug: "a", line: "thi-cong", description: "Mô tả.", content: doc(), images: [], labels: [], briefPrompts: [], briefFields: [], categoryIds: [], isPublished: true });
  return { getServiceBySlugAction: async () => service(), getServicesAction: async () => ({ data: [] }) };
});
vi.mock("@/modules/project/presentation/resolveProjectPath", () => ({
  resolveProjectPathFromDb: async () => ({ type: "project", data: { id: "p1", title: "Công trình", slug: "a", description: doc(), images: [], categories: [], services: [], facts: { brands: [] }, projectTypeId: "t1" } }),
}));
vi.mock("@/modules/project/presentation/actions", () => ({ getAdjacentProjectsAction: async () => ({ data: { prev: null, next: null } }) }));
vi.mock("@/modules/news/presentation/actions", () => {
  const item = () => ({ id: "n1", slug: "a", title: "Bài", content: doc(), isPublished: true, categoryId: null, images: [], createdAt: "2026-12-01T00:00:00Z", updatedAt: "2026-12-01T00:00:00Z" });
  return { getNewsAction: async () => ({ data: [item()], error: null }), getNewsBySlugAction: async () => ({ data: item(), error: null }) };
});
vi.mock("@/modules/page/presentation/actions", () => ({
  getPageBySlugAction: async () => ({ data: { id: "g1", title: "Trang", slug: "a", content: doc(), isPublished: true, createdAt: "2026-12-01T00:00:00Z" }, error: null }),
}));
vi.mock("@/modules/branch/presentation/actions", () => ({
  getBranchBySlugAction: async () => ({ data: { id: "b1", slug: "a", name: "Cơ sở", address: "1 Lê Lợi", description: doc(), images: [], isPublished: true }, error: null }),
}));

import * as service from "../dich-vu/[slug]/page";
import * as project from "../du-an/[slug]/page";
import * as news from "../tin-tuc/[slug]/page";
import * as staticPage from "../[slug]/page";
import * as branch from "../thong-tin/[slug]/page";

const props = () => ({ params: Promise.resolve({ slug: "a" }), searchParams: Promise.resolve({}) });

async function renderDeep(node: React.ReactNode): Promise<string> {
  const { prerender } = await import("react-dom/static");
  const { prelude } = await prerender(node);
  return new Response(prelude).text();
}

describe.each([
  ["dịch vụ", service],
  ["dự án", project],
  ["tin", news],
  ["trang tĩnh", staticPage],
  ["cơ sở", branch],
])("biến nội dung ở trang chi tiết %s", (_name, page) => {
  it("thân bài, mục lục và JSON-LD hiện giá trị mới", async () => {
    const html = await renderDeep(await page.default(props()));
    expect(html).toContain("222");
    expect(html).not.toContain("111");
  });
});

describe.each([
  ["dự án", project],
  ["tin", news],
  ["cơ sở", branch],
])("meta description trang %s", (_name, page) => {
  it("lấy từ thân bài thì mang giá trị mới", async () => {
    const metadata = await page.generateMetadata(props());
    expect(metadata.description).toMatch(/Kho có\s+222\s+máy/);
  });
});
