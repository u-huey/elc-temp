import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("NEXT_NOT_FOUND"); }, usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/modules/catalog/presentation/public-search-actions", () => ({ publicSearchAction: vi.fn() }));
vi.mock("@/modules/settings/application/getSiteDirectory", () => ({
  getSiteDirectory: async (c: { group: string; href: string; title: string }) => [{ label: c.group, items: [{ href: c.href, title: c.title }] }],
}));

const branch = {
  id: "b1", slug: "ho-chi-minh", name: "Văn phòng TP.HCM", nameAlign: "left", address: "12 Nguyễn Huệ", phone: "0900 000 001", email: "a@elc.vn",
  mapsUrl: null, mapsEmbed: '<iframe src="https://maps.example/embed!4f10"></iframe>', description: null, updatedAt: "2026-06-12T00:00:00Z", isPublished: true, orderIndex: 0,
  images: [{ url: "/b.jpg", alt: "Văn phòng", isPrimary: true }],
};
vi.mock("@/modules/branch/presentation/actions", () => ({
  getBranchesAction: async () => ({ data: [branch], error: null }),
  getBranchBySlugAction: async (slug: string) => ({ data: slug === branch.slug ? branch : null, error: null }),
}));
vi.mock("@/modules/page/presentation/actions", () => ({
  getPagesAction: async () => ({ data: [{ id: "p1", title: "Chính sách bảo hành", slug: "chinh-sach-bao-hanh", isPublished: true, orderIndex: 0 }], error: null }),
  getPageBySlugAction: async (slug: string) => ({ data: slug === "ho-so-nang-luc" ? { id: "p2", title: "Hồ sơ năng lực", slug, titleAlign: "center", isPublished: true, createdAt: "2026-06-10T00:00:00Z", updatedAt: "2026-06-11T00:00:00Z", content: '<h2>Công ty</h2><p>Một</p><h2>Công trình</h2>' } : null, error: null }),
}));
vi.mock("@/modules/settings", () => ({ getPublicLayoutData: async () => ({ contacts: [], branches: [] }) }));
vi.mock("../ScrollToActiveBranch", () => ({ ScrollToActiveBranch: () => null }));

import InformationHub from "../page";
import BranchDetail from "../[slug]/page";
import StaticPage from "../../[slug]/page";


describe("/thong-tin", () => {
  it("hub: một h1, một main, chính sách và cơ sở có liên kết, không còn lớp kiểu cũ", async () => {
    const html = renderToStaticMarkup(await InformationHub({}));
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html).toContain('href="/chinh-sach-bao-hanh"');
    expect(html).toContain('href="/thong-tin/ho-chi-minh"');
    expect(html).not.toMatch(/type-(headline|title|heading)|animate-fade-in-up/);
  });

  it("chi tiết cơ sở: h1 là tên, địa chỉ, bản đồ có tiêu đề, giữ JSON-LD LocalBusiness", async () => {
    const html = renderToStaticMarkup(await BranchDetail({ params: Promise.resolve({ slug: "ho-chi-minh" }) }));
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Văn phòng TP.HCM");
    expect(html).toContain("12 Nguyễn Huệ");
    expect(html).toContain('title="Bản đồ Văn phòng TP.HCM"');
    expect(html).toContain("maps.example/embed!4f15");
    expect(html).toContain("application/ld+json");
    expect(html).not.toMatch(/type-(headline|title)|animate-fade-in-up/);
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).toContain('<main id="noi-dung"');
    expect(html).toContain('aria-current="page"');
    expect(html).not.toContain('aria-label="Mục lục"');
    expect(html).toContain("Cập nhật <time");
  });

  it("trang tĩnh: khung chi tiết, mục lục khi đủ tiêu đề, ngày cập nhật dưới tiêu đề, BreadcrumbList", async () => {
    const html = renderToStaticMarkup(await StaticPage({ params: Promise.resolve({ slug: "ho-so-nang-luc" }) }));
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain('<main id="noi-dung"');
    expect(html).toContain('href="#cong-trinh"');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).toContain("Cập nhật <time");
    expect(html.indexOf("<time")).toBeLessThan(html.indexOf('id="cong-trinh"'));
  });

  it("chi tiết cơ sở không có: 404", async () => {
    await expect(BranchDetail({ params: Promise.resolve({ slug: "khong-co" }) })).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
