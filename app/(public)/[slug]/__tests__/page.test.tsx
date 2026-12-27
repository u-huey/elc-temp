import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("NEXT_NOT_FOUND"); }, usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/modules/catalog/presentation/public-search-actions", () => ({ publicSearchAction: vi.fn() }));
vi.mock("@/modules/settings/application/getSiteDirectory", () => ({ getSiteDirectory: async () => [] }));
vi.mock("@/modules/page/presentation/actions", () => ({
  getPageBySlugAction: async (slug: string) => ({
    data: slug === "chinh-sach-bao-hanh" ? { id: "p1", title: "Chính sách bảo hành", titleAlign: "center", slug, isPublished: true, content: null, createdAt: "2026-12-01T00:00:00Z" } : slug === "nhap" ? { id: "p2", title: "Nháp", slug, isPublished: false, createdAt: "" } : null,
    error: null,
  }),
}));
vi.mock("@/shared/components/organisms/layout/user/preview-content", () => ({ PreviewContent: () => <p>Nội dung giả</p> }));
vi.mock("@/shared/components/rex/blocks/prose", () => ({
  renderProse: () => ({ html: "<p>Nội dung giả</p>", toc: [] }),
  ProseHtml: ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: html }} />,
}));

import StaticPage from "../page";

const render = async (slug: string) => renderToStaticMarkup(await StaticPage({ params: Promise.resolve({ slug }) }));

describe("/[slug] trang tĩnh", () => {
  it("một h1 là tiêu đề, một main, thân trong article, đường dẫn Thông tin, tiêu đề canh trái", async () => {
    const html = await render("chinh-sach-bao-hanh");
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html).toContain("Chính sách bảo hành");
    expect(html).toMatch(/<article[^>]*>[\s\S]*Nội dung giả/);
    expect(html).toContain('href="/thong-tin"');
    expect(html).not.toContain("text-center");
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).not.toMatch(/type-(headline|title)|animate-fade-in-up|Quay lại đầu trang/);
  });

  it("không có hoặc chưa đăng: 404", async () => {
    await expect(render("khong-co")).rejects.toThrow("NEXT_NOT_FOUND");
    await expect(render("nhap")).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
