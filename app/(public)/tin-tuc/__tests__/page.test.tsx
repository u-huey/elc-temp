import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const order = vi.hoisted(() => [] as string[]);
vi.mock("@/modules/brand/presentation/actions", () => ({ getBrandsAction: async () => ({ data: [], error: null }) }));
vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));
vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));
vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("NEXT_NOT_FOUND"); }, usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/modules/service/presentation/actions", () => ({ getServicesAction: async () => { order.push("danh sách"); return { data: [], error: null }; } }));
vi.mock("@/modules/project/presentation/actions", () => ({ getProjectsAction: async () => ({ data: [], error: null }) }));
vi.mock("@/modules/branch/presentation/actions", () => ({ getBranchesAction: async () => ({ data: [], error: null }) }));
vi.mock("@/modules/page/presentation/actions", () => ({ getPagesAction: async () => ({ data: [], error: null }) }));

const news = vi.hoisted(() => {
  const mk = (id: string, slug: string, title: string, extra = {}) => ({
    id, slug, title, isPublished: true, content: null, metaDescription: `Tóm tắt ${title}`, categoryId: null,
    createdAt: "2026-12-01T00:00:00Z", updatedAt: "2026-12-02T00:00:00Z", images: [], titleAlign: "left", ...extra,
  });
  return { list: [mk("1", "bai-mot", "Bài một"), mk("2", "bai-hai", "Bài hai"), mk("3", "bai-ba", "Bài ba")], mk };
});
vi.mock("@/modules/news/presentation/actions", () => ({
  getNewsAction: async () => ({ data: news.list, error: null }),
  getNewsBySlugAction: async (slug: string) => ({ data: news.list.find((n) => n.slug === slug) ?? null, error: null }),
}));
vi.mock("@/modules/catalog/presentation/actions", () => ({ getProductsAction: async () => ({ data: [{ id: "sp", name: "Máy", slug: "may" }], totalCount: 1, facets: { brands: [] } }) }));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: async () => ({ data: [{ id: "c1", name: "Bài", slug: "danh-muc" }], error: null }) }));
vi.mock("@/shared/components/rex/product-list/product-card-rex", () => ({ ProductCardRex: () => <p>Thẻ sản phẩm</p> }));
vi.mock("@/shared/components/organisms/layout/user/buy-now-button", () => ({ BuyNowButton: () => null }));
vi.mock("@/modules/group/presentation/actions", () => ({ getGroupsAction: async () => ({ data: [], error: null }) }));
vi.mock("@/modules/faq", () => ({ getFAQsAction: async () => { await new Promise((r) => setTimeout(r, 0)); order.push("faq xong"); return { data: [{ id: "f", question: "Hỏi?", answer: "Đáp" }] }; }, FAQAccordion: () => null }));
vi.mock("@/shared/components/rex/blocks/prose", () => ({
  renderProse: () => ({ html: '<p>Thân bài giả</p><img src="/trong-bai.jpg"><h2 id="muc-mot">Mục một</h2><h2 id="muc-hai">Mục hai</h2>', toc: [{ id: "muc-mot", text: "Mục một", level: 2 }, { id: "muc-hai", text: "Mục hai", level: 2 }] }),
  ProseHtml: ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: html }} />,
}));
vi.mock("@/shared/components/rex/blocks/share-button", () => ({ ShareButton: ({ label }: { label: string }) => <button type="button">{label}</button> }));

import NewsHub, { generateMetadata as hubMetadata } from "../page";
import NewsDetailPage from "../[slug]/page";

const hub = async () => renderToStaticMarkup(await NewsHub());
const detail = async (slug: string) => renderToStaticMarkup(await NewsDetailPage({ params: Promise.resolve({ slug }) }));

describe("/tin-tuc", () => {
  it("một h1, một main, danh sách bài liên kết đúng, giữ JSON-LD ItemList, không còn lớp kiểu cũ", async () => {
    const html = await hub();
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html).toContain('href="/tin-tuc/bai-mot"');
    expect(html).toContain("application/ld+json");
    expect(html).toContain('"@type":"ItemList"');
    expect(html).not.toMatch(/type-(headline|title|heading)|animate-fade-in-up|Quay lại đầu trang/);
  });

  it("phân trang: 20 bài một trang, trang sau có canonical riêng, số trang quá lớn về trang cuối", async () => {
    const keep = news.list;
    news.list = Array.from({ length: 25 }, (_, i) => news.mk(`${i}`, `bai-${i}`, `Bài ${i}`));
    const page = async (trang: string) => renderToStaticMarkup(await NewsHub({ searchParams: Promise.resolve({ trang }) }));
    expect((await page("1")).match(/<li id=|<time /g)).toHaveLength(20);
    expect((await page("99")).match(/<time /g)).toHaveLength(5);
    expect((await hubMetadata({ searchParams: Promise.resolve({ trang: "2" }) })).alternates?.canonical).toMatch(/\/tin-tuc\?trang=2$/);
    expect((await hubMetadata({ searchParams: Promise.resolve({ trang: "99" }) })).alternates?.canonical).toMatch(/\/tin-tuc\?trang=2$/);
    expect(await page("2")).toContain('href="/tin-tuc"');
    expect(await page("2")).not.toContain("trang=1\"");
    expect((await hubMetadata({ searchParams: Promise.resolve({}) })).alternates?.canonical).toMatch(/\/tin-tuc$/);
    news.list = keep;
  });

  it("chi tiết: h1 là tiêu đề bài, thân bài, bài liên quan, giữ JSON-LD Article, đường dẫn Tin tức", async () => {
    const html = await detail("bai-mot");
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html).toContain("Bài một");
    expect(html).toContain("Thân bài giả");
    expect(html).toContain("Bài viết liên quan");
    expect(html).toContain('href="/tin-tuc/bai-hai"');
    expect(html).toContain('"@type":"Article"');
    expect(html.indexOf("Thân bài giả")).toBeLessThan(html.indexOf("Chia sẻ bài viết này"));
    expect(html.indexOf("Chia sẻ bài viết này")).toBeLessThan(html.indexOf("Câu hỏi thường gặp"));
    expect(html).toContain('Cập nhật <time dateTime="2026-12-02T00:00:00.000Z">02/12/2026</time>');
    expect(html).toContain('"@type":"BreadcrumbList"');
    expect(html).toContain('href="#muc-mot"');
    expect(html).toContain('aria-current="page"');
    expect(html).not.toMatch(/type-(headline|title|heading)|animate-fade-in-up/);
  });

  it("chi tiết: tải danh sách trang song song với hỏi đáp", async () => {
    order.length = 0;
    await detail("bai-mot");
    expect(order).toEqual(["danh sách", "faq xong"]);
  });

  it("chi tiết: sản phẩm liên quan chia cột theo bề rộng khung, không theo màn hình", async () => {
    const html = await detail("bai-mot");
    expect(html).toContain("Sản phẩm liên quan");
    expect(html.match(/<section[^>]*class="[^"]*@container/g)).toHaveLength(1);
  });

  it("chi tiết: hỏi đáp, sản phẩm, bài liên quan nằm phẳng; card mục lục gốc là tên bài", async () => {
    const html = await detail("bai-mot");
    for (const heading of ["Câu hỏi thường gặp", "Sản phẩm liên quan", "Bài viết liên quan"]) expect(html).toContain(heading);
    const host = document.createElement("div");
    host.innerHTML = html;
    for (const heading of [...host.querySelectorAll("h2.detail-h2")].filter((h) => h.textContent !== "Bài viết liên quan")) expect(heading.closest("section")!.outerHTML).not.toContain("bg-card");
    expect(host.querySelector('article [data-slot="collapsible"] a[href="#noi-dung"]')!.textContent).toBe("Bài một");
    expect(html.match(/<h2 [^>]*class="detail-h2/g)).toHaveLength(3);
  });

  it("chi tiết: ảnh bìa kèm chú thích, không lặp ảnh đã có trong thân bài", async () => {
    const keep = news.list;
    news.list = [
      news.mk("4", "co-bia", "Có bìa", { images: [{ url: "/bia.jpg", caption: " Chú thích bìa " }] }),
      news.mk("5", "trung-anh", "Trùng ảnh", { images: [{ url: "/trong-bai.jpg", caption: "Chú thích trùng" }] }),
    ];
    const html = await detail("co-bia");
    expect(html).toContain('src="/bia.jpg"');
    expect(html).toMatch(/<figcaption[^>]*>Chú thích bìa<\/figcaption>/);
    expect(await detail("trung-anh")).not.toContain("<figure");
    news.list = keep;
  });

  it("chi tiết: bài không tồn tại hoặc chưa đăng thì 404", async () => {
    news.list.push(news.mk("9", "nhap", "Nháp", { isPublished: false }));
    await expect(detail("khong-co")).rejects.toThrow("NEXT_NOT_FOUND");
    await expect(detail("nhap")).rejects.toThrow("NEXT_NOT_FOUND");
  });
});
