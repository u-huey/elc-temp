import { beforeEach, describe, expect, it, vi } from "vitest";
import type { ReactElement } from "react";

vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }) }));
const resolve = vi.fn();
vi.mock("@/modules/catalog/presentation/resolveProductPath", () => ({ resolveProductPathFromDb: (s: string) => resolve(s) }));
vi.mock("@/modules/catalog/presentation/components/public/ProductListModule", () => ({ ProductListModule: function ProductListModule() { return null; } }));
vi.mock("@/modules/catalog/presentation/components/public/rex/product-detail-rex", () => ({ ProductDetailRex: function ProductDetailRex() { return null; } }));
vi.mock("@/shared/lib/indexability", () => ({ isNoindex: async () => false }));

import FlatSlugPage from "../page";

const call = async () => (await FlatSlugPage({ params: Promise.resolve({ slug: "may-lanh" }), searchParams: Promise.resolve({ sort_by: "newest" }) })) as ReactElement<{ searchParams?: unknown }>;
const name = (el: ReactElement) => (el.type as { name: string }).name;

beforeEach(() => resolve.mockReset());

describe("/san-pham/[slug]", () => {
  it("sản phẩm: khách không cookie ra trang chi tiết mới", async () => {
    resolve.mockResolvedValue({ type: "product", data: { id: "p", status: "published" } });
    expect(name(await call())).toBe("ProductDetailRex");
  });
  it("nhóm: trang danh sách, truyền nguyên searchParams", async () => {
    resolve.mockResolvedValue({ type: "group", data: { id: "g", name: "Máy lạnh", slug: "may-lanh" } });
    const el = await call();
    expect(name(el)).toBe("ProductListModule");
    expect(el.props.searchParams).toEqual({ sort_by: "newest" });
  });
});
