import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.stubEnv("GO_API_URL", "http://api.test");

const { getCategoryPreviewsAction } = await import("../../presentation/actions");

const product = { id: "p1", name: "Máy 1", slug: "may-1", status: "published", images: [], category: null, brand: null };

function respond(handler: (url: URL) => Response) {
  const fetchMock = vi.fn(async (input: string, _init?: RequestInit) => handler(new URL(input)));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => vi.unstubAllGlobals());

describe("getCategoryPreviewsAction", () => {
  it("lấy mọi danh mục bằng một lần gọi, không cache", async () => {
    const fetchMock = respond(() => Response.json({ data: [{ category_id: "c1", total_count: 9, products: [product] }] }));

    const previews = await getCategoryPreviewsAction(["c1", "c2"], 5);

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith("http://api.test/products/preview/by-category?limit=5", { cache: "no-store" });
    expect(previews.c1.totalCount).toBe(9);
    expect(previews.c1.products.map((p) => p.slug)).toEqual(["may-1"]);
    expect(previews.c2).toEqual({ totalCount: 0, products: [] });
  });

  it("API chưa có (404) thì gọi /products từng danh mục như cũ", async () => {
    const fetchMock = respond((url) =>
      url.pathname === "/products"
        ? Response.json({ data: [{ ...product, slug: url.searchParams.get("category_id") }], total_count: 3 })
        : new Response("404 page not found", { status: 404 }),
    );

    const previews = await getCategoryPreviewsAction(["c1", "c2"], 5);

    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "http://api.test/products/preview/by-category?limit=5",
      "http://api.test/products?category_id=c1&status=published&limit=5&offset=0",
      "http://api.test/products?category_id=c2&status=published&limit=5&offset=0",
    ]);
    expect(previews.c2.totalCount).toBe(3);
    expect(previews.c2.products[0].slug).toBe("c2");
  });

  it("lỗi khác 404 thì báo lỗi, không lùi", async () => {
    const fetchMock = respond(() => Response.json({ error: "hỏng" }, { status: 500 }));

    await expect(getCategoryPreviewsAction(["c1"], 5)).rejects.toThrow();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
