import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const proj = { id: "p1", title: "Biệt thự Thảo Điền", slug: "biet-thu-thao-dien", images: [] as { url: string; alt?: string }[], isFeatured: false, isPublished: true, orderIndex: 1, projectTypeId: "t1", categories: [], services: [] };
const projects = [proj];
vi.mock("@/modules/project/presentation/actions", () => ({
  getProjectsAction: async () => ({ success: true, data: projects }),
  getCategoriesByProjectTypeIdAction: async () => ({ success: true, data: [] }),
}));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: async () => ({ success: true, data: [] }) }));
vi.mock("@/modules/project-type/presentation/actions", () => ({ getProjectTypesAction: async () => ({ success: true, data: [] }) }));
vi.mock("@/modules/service/presentation/actions", () => ({ getServicesAction: async () => ({ success: true, data: [] }) }));
vi.mock("next/image", () => ({ default: (p: { alt?: string }) => <img alt={p.alt ?? ""} /> }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}), usePathname: () => "/du-an", useSearchParams: () => new URLSearchParams(), useParams: () => ({}) }));
vi.mock("../../../../shared/providers/filter-transition-provider", () => ({ useFilterTransition: () => ({ isPending: false, startTransition: (f: () => void) => f() }) }));

import { ProjectListModule } from "@/modules/project/presentation/components/public/ProjectListModule";

describe("ProjectListModule", () => {
  it("khung mới (marketing), một h1, liên kết dự án, vẫn giữ JSON-LD ItemList và breadcrumb", async () => {
    const html = renderToStaticMarkup(await ProjectListModule({ searchParams: {} }));
    expect(html).toContain('data-surface="marketing"');
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('href="/du-an/biet-thu-thao-dien"');
    expect(html).toContain('"@type":"ItemList"');
    expect(html).toContain('"@type":"BreadcrumbList"');
  });

  it("ảnh thẻ dự án mô tả công trình: alt của ảnh, không có thì tên dự án", async () => {
    projects.splice(0, 1,
      { ...proj, id: "p2", images: [{ url: "/images/a.webp", alt: "Dàn nóng trên mái" }] },
      { ...proj, id: "p3", title: "Nhà phố Long An", images: [{ url: "/images/b.webp", alt: "  " }] },
    );
    const html = renderToStaticMarkup(await ProjectListModule({ searchParams: {} }));
    expect(html).toContain('alt="Dàn nóng trên mái"');
    expect(html).toContain('alt="Nhà phố Long An"');
    expect(html).not.toContain('alt=""');
  });
});
