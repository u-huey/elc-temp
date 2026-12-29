import { beforeEach, describe, expect, it, vi } from "vitest";

import type { News } from "../../domain";

const product = (id: string, status = "published", createdAt = "2026-01-01", topicLabels: string[] = []) => ({ id, slug: id, status, createdAt, topicLabels });
const filters: { categoryIds?: string[]; brandIds?: string[] }[] = [];
let inCategory: ReturnType<typeof product>[] = [];
const bySlug = new Map<string, ReturnType<typeof product>>();

vi.mock("@/modules/catalog/presentation/resolveProductPath", () => ({
  resolveProductPathFromDb: vi.fn(async (slug: string) => {
    const data = bySlug.get(slug);
    return data ? { type: "product", data } : null;
  }),
}));
vi.mock("@/modules/catalog/presentation/actions", () => ({
  getProductsAction: vi.fn(async (filter: { limit: number; categoryIds?: string[]; brandIds?: string[] }) => {
    filters.push(filter);
    const prefix = filter.categoryIds?.[0] === "c-at" ? "at-" : "";
    return {
      data: inCategory.slice(0, filter.limit).map((p) => ({ ...p, id: prefix + p.id })),
      totalCount: inCategory.length,
      facets: { brands: [{ id: "daikin", name: "Daikin" }, { id: "lg", name: "LG" }] },
      error: null,
    };
  }),
}));
vi.mock("@/modules/category/presentation/actions", () => ({
  getCategoriesAction: vi.fn(async () => ({ data: [
      { id: "c-tt", name: "Máy lạnh treo tường", slug: "tt", groupId: "g" },
      { id: "c-at", name: "Máy lạnh âm trần", slug: "at", groupId: "g" },
    ], error: null })),
}));
vi.mock("@/modules/brand/presentation/actions", () => ({
  getBrandsAction: vi.fn(async () => ({ data: ["Daikin", "LG", "Toshiba", "Panasonic"].map((name) => ({ name, id: name.toLowerCase(), slug: name.toLowerCase() })), error: null })),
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
  filters.length = 0;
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

describe("bài về thứ ELC không bán", () => {
  const count = async (title: string, ...slugs: string[]) => (await getNewsProducts(news(title, ...slugs))).products.length;

  it.each(["Máy lạnh treo tường Toshiba báo lỗi 04", "Máy lạnh treo tường Aqua báo lỗi F1", "Lỗi P3 máy lạnh treo tường Casper", "Máy lạnh treo tường Chiller là gì?", "Máy lạnh treo tường Chiller Daikin là gì?"])(
    "không hiện khối sản phẩm: %s",
    async (title) => {
      expect(await count(title)).toBe(0);
    },
  );

  it("so sánh có nhắc hãng đang bán thì vẫn hiện", async () => {
    expect(await count("Máy lạnh treo tường Toshiba hay Daikin?")).toBe(6);
  });

  it("bài tự dẫn link sản phẩm thì vẫn hiện", async () => {
    bySlug.set("z", product("z"));
    expect(await count("Máy lạnh treo tường Toshiba", "z")).toBe(6);
  });

  it("admin đã chọn danh mục thì vẫn hiện", async () => {
    const res = await getNewsProducts({ ...news("Máy lạnh Toshiba"), categoryId: "c-tt" });
    expect(res.products).toHaveLength(6);
  });
});

describe("lọc theo hãng và trộn loại máy", () => {
  it("tiêu đề có hãng đang bán thì lọc theo hãng, không kèm link xem tất cả", async () => {
    const res = await getNewsProducts(news("Remote máy lạnh treo tường LG"));
    expect(filters.find((f) => f.categoryIds)?.brandIds).toEqual(["lg"]);
    expect(res.topic).toBeUndefined();
  });

  it("nhiều loại máy thì xen kẽ, đủ 6", async () => {
    const res = await getNewsProducts(news("Máy lạnh treo tường hay máy lạnh âm trần?"));
    expect(res.products.map((p) => p.id)).toEqual(["a", "at-a", "b", "at-b", "c", "at-c"]);
    expect(res.topic).toBeUndefined();
  });
});

describe("bài đã gán nhãn", () => {
  it("lấy hệ và hãng theo nhãn thay vì đoán từ tiêu đề", async () => {
    await getNewsProducts({ ...news("Máy lạnh treo tường Daikin"), topicLabels: ["he:at", "hang:lg"] });
    expect(filters.find((f) => f.categoryIds)).toMatchObject({ categoryIds: ["c-at"], brandIds: ["lg"] });
  });
});

describe("nhãn chủ đề trên sản phẩm", () => {
  const both = { ...news("Máy lạnh treo tường hay máy lạnh âm trần?"), topicLabels: ["chu-de:chon-mua"] };
  const ids = async () => (await getNewsProducts(both)).products.map((p) => p.id);

  it("vẫn xen kẽ các loại máy, sản phẩm trùng nhãn đứng đầu loại của nó", async () => {
    inCategory = ["a", "b", "c", "d"].map((id) => product(id, "published", "2026-01-01", id === "c" ? ["chu-de:chon-mua"] : []));
    expect(await ids()).toEqual(["c", "at-c", "a", "at-a", "b", "at-b"]);
  });

  it("bằng điểm thì giữ thứ tự danh mục, không xếp lại theo ngày", async () => {
    inCategory = ["a", "b", "c", "d"].map((id, i) => product(id, "published", `2026-01-0${i + 1}`, ["chu-de:chon-mua"]));
    expect(await ids()).toEqual(["a", "at-a", "b", "at-b", "c", "at-c"]);
  });
});
