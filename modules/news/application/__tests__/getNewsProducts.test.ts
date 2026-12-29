import { beforeEach, describe, expect, it, vi } from "vitest";

import type { News } from "../../domain";

const product = (id: string, status = "published") => ({ id, slug: id, status });
let inCategory: ReturnType<typeof product>[] = [];
const bySlug = new Map<string, ReturnType<typeof product>>();

vi.mock("@/modules/catalog/presentation/resolveProductPath", () => ({
  resolveProductPathFromDb: vi.fn(async (slug: string) => {
    const data = bySlug.get(slug);
    return data ? { type: "product", data } : null;
  }),
}));
vi.mock("@/modules/catalog/presentation/actions", () => ({
  getProductsAction: vi.fn(async ({ limit }: { limit: number }) => ({ data: inCategory.slice(0, limit), totalCount: inCategory.length, error: null })),
}));
vi.mock("@/modules/category/presentation/actions", () => ({
  getCategoriesAction: vi.fn(async () => ({ data: [{ id: "c-tt", name: "Máy lạnh treo tường", slug: "tt", groupId: null }], error: null })),
}));
vi.mock("@/modules/group/presentation/actions", () => ({ getGroupsAction: vi.fn(async () => ({ data: [], error: null })) }));

import { getNewsProducts } from "../getNewsProducts";

const news = (title: string, ...slugs: string[]) =>
  ({
    title,
    categoryId: null,
    content: { type: "doc", content: slugs.map((s) => ({ type: "text", text: s, marks: [{ type: "link", attrs: { href: `/san-pham/${s}` } }] })) },
  }) as unknown as News;

beforeEach(() => {
  bySlug.clear();
  inCategory = ["a", "b", "c", "d", "e", "f", "g", "h"].map((id) => product(id));
});

describe("sản phẩm liên quan của bài", () => {
  it("link trong bài đứng đầu, bù từ danh mục, tối đa 6, không trùng", async () => {
    bySlug.set("c", product("c"));
    bySlug.set("z", product("z"));
    const res = await getNewsProducts(news("Máy lạnh treo tường", "z", "c"));
    expect(res.products.map((p) => p.id)).toEqual(["z", "c", "a", "b", "d", "e"]);
    expect(res).toMatchObject({ total: 8, topic: { slug: "tt" } });
  });

  it("slug đã gỡ hoặc chưa công khai thì bỏ", async () => {
    bySlug.set("nhap", product("nhap", "draft"));
    const res = await getNewsProducts(news("Bụi mịn", "da-go", "nhap"));
    expect(res.products).toEqual([]);
    expect(res.topic).toBeUndefined();
  });
});
