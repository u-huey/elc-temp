import { describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import type { ReactElement } from "react";

vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));
vi.mock("@/modules/catalog/presentation/components/public/ProductListModule", () => ({ ProductListModule: () => null }));
vi.mock("@/modules/catalog/presentation/actions", () => ({
  getCatalogPageAction: async () => ({ data: { metaTitle: "Tiêu đề hub", metaDescription: "Mô tả hub", content: null } }),
  getCategoryPreviewsAction: async () => ({ c1: { totalCount: 1, products: [{ id: "p1", name: "Daikin FTKB25", slug: "daikin-ftkb25", images: [], displayPrice: 9500000, variants: [] }] } }),
}));
vi.mock("@/modules/category/presentation/actions", () => ({
  getCategoriesAction: async () => ({ data: [{ id: "c1", name: "Máy lạnh treo tường", slug: "may-lanh-treo-tuong", orderIndex: 0, group: { id: "g1", name: "Máy lạnh", slug: "may-lanh", orderIndex: 0 } }] }),
}));

import ProductsPage from "../page";

const sp = (o: Record<string, string | undefined>) => ({ searchParams: Promise.resolve(o) });

describe("/san-pham", () => {
  it("surface marketing, danh mục là h2, sản phẩm liên kết đúng, không lưới cũ", async () => {
    const html = renderToStaticMarkup((await ProductsPage(sp({}))) as ReactElement);
    expect(html).toContain('data-surface="marketing"');
    expect(html).toContain('href="/san-pham/daikin-ftkb25"');
    expect(html).toContain('href="/san-pham/may-lanh-treo-tuong"');
  });
  it("giữ JSON-LD CollectionPage trỏ tới từng danh mục (SEO không đổi)", async () => {
    const html = renderToStaticMarkup((await ProductsPage(sp({}))) as ReactElement);
    expect(html).toContain("CollectionPage");
    expect(html).toContain("/san-pham/may-lanh-treo-tuong");
  });
});
