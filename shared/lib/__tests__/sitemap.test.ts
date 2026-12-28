import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PAGES_FIXED_ROUTES, sitemapResponse } from "@/shared/lib/sitemap";

const items = [
  { path: "/tin-tuc/a", group: "posts", last_mod: "2026-01-02T03:04:05.123456+07:00" },
  { path: "/b", group: "pages" },
];

function api(body: unknown, status = 200) {
  vi.stubGlobal("fetch", vi.fn(async () => Response.json(body, { status })));
}

beforeEach(() => vi.stubEnv("GO_API_URL", "http://go"));
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

describe("sitemapResponse", () => {
  it("lists only its group, with lastmod", async () => {
    api({ items });
    const xml = await (await sitemapResponse("posts")).text();
    expect(xml).toContain("/tin-tuc/a</loc>");
    expect(xml).toContain("<lastmod>2026-01-01T20:04:05.123Z</lastmod>");
    expect(xml).not.toContain("/b</loc>");
  });

  it("puts the fixed pages first and omits an unknown lastmod", async () => {
    api({ items });
    const xml = await (await sitemapResponse("pages", ["", "/san-pham"])).text();
    expect(xml.match(/<loc>/g)).toHaveLength(3);
    expect(xml).not.toContain("<lastmod>");
    expect(xml.indexOf("/san-pham</loc>")).toBeLessThan(xml.indexOf("/b</loc>"));
  });

  // Never hand Google an empty sitemap because the API had a bad moment.
  it("throws when the API fails", async () => {
    api({ message: "boom" }, 500);
    await expect(sitemapResponse("posts")).rejects.toThrow();
  });

  it("throws when the API returns nothing", async () => {
    api({ items: [] });
    await expect(sitemapResponse("pages", [""])).rejects.toThrow();
  });

  it("declares each URL's cover, gallery and in-content images", async () => {
    const lists: Record<string, unknown> = {
      sitemap: { items: [{ path: "/tin-tuc/a", group: "posts" }, { path: "/du-an/a", group: "posts" }] },
      news: [
        {
          slug: "a",
          images: [{ url: "https://cdn/n.webp?w=1&h=2" }],
          content: { type: "doc", content: [{ type: "paragraph", content: [{ type: "image", attrs: { src: "/images/in.webp" } }] }, { type: "image", attrs: { src: "data:image/png;base64,x" } }] },
        },
        { slug: "draft", images: [{ url: "https://cdn/draft.webp" }] },
      ],
      projects: [{ slug: "a", images: [{ url: "https://cdn/p.webp" }, { url: "https://cdn/p.webp" }] }],
      "project-types": [],
    };
    vi.stubGlobal("fetch", vi.fn(async (url: string) => Response.json(lists[url.replace("http://go/", "")])));
    const xml = await (await sitemapResponse("posts")).text();
    const [, news, project] = xml.split("<url>");
    expect(xml).toContain('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"');
    expect(news).toContain("<image:loc>https://cdn/n.webp?w=1&amp;h=2</image:loc>");
    expect(news).toContain("/images/in.webp</image:loc>");
    expect(news.match(/<image:image>/g)).toHaveLength(2);
    expect(project.match(/<image:image>/g)).toHaveLength(1);
    expect(xml).not.toContain("draft.webp");
  });

  it("reads product and category images from their own list shapes", async () => {
    const lists: Record<string, unknown> = {
      sitemap: { items: [{ path: "/san-pham/p", group: "products" }, { path: "/san-pham/c", group: "categories" }] },
      products: { data: [{ slug: "p", images: [{ url: "https://cdn/p.webp" }] }] },
      categories: [{ slug: "c", image_url: "https://cdn/c.webp" }],
      groups: [],
      brands: [],
      "hp-pages": [],
    };
    vi.stubGlobal("fetch", vi.fn(async (url: string) => Response.json(lists[url.replace("http://go/", "")])));
    expect(await (await sitemapResponse("products")).text()).toContain("<image:loc>https://cdn/p.webp</image:loc>");
    expect(await (await sitemapResponse("categories")).text()).toContain("<image:loc>https://cdn/c.webp</image:loc>");
  });

  it("still serves the URLs when an image list fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async (url: string) => (url.endsWith("/sitemap") ? Response.json({ items }) : new Response("boom", { status: 500 }))));
    const xml = await (await sitemapResponse("posts")).text();
    expect(xml).toContain("/tin-tuc/a</loc>");
    expect(xml).not.toContain("<image:image>");
  });

  it("caps a URL at 1000 images", async () => {
    const lists: Record<string, unknown> = {
      sitemap: { items: [{ path: "/san-pham/p", group: "products" }] },
      products: { data: [{ slug: "p", images: Array.from({ length: 1001 }, (_, n) => ({ url: `https://cdn/${n}.webp` })) }] },
    };
    vi.stubGlobal("fetch", vi.fn(async (url: string) => Response.json(lists[url.replace("http://go/", "")])));
    const xml = await (await sitemapResponse("products")).text();
    expect(xml.match(/<image:image>/g)).toHaveLength(1000);
  });

  it("gives up on an image list that hangs", async () => {
    const timeout = vi.spyOn(AbortSignal, "timeout").mockReturnValue(AbortSignal.abort(new DOMException("timed out", "TimeoutError")));
    vi.stubGlobal("fetch", vi.fn((url: string, init?: RequestInit) => {
      if (url.endsWith("/sitemap")) return Promise.resolve(Response.json({ items }));
      return new Promise<Response>((_, reject) => {
        const signal = init?.signal;
        if (signal?.aborted) reject(signal.reason);
      });
    }));
    const xml = await (await sitemapResponse("posts")).text();
    expect(xml).toContain("/tin-tuc/a</loc>");
    expect(timeout).toHaveBeenCalled();
    timeout.mockRestore();
  }, 1000);

  it("lists llms.txt, llms-full.txt and thu-vien in the pages sitemap", async () => {
    api({ items });
    const xml = await (await sitemapResponse("pages", PAGES_FIXED_ROUTES)).text();
    expect(xml).toContain("/llms.txt</loc>");
    expect(xml).toContain("/llms-full.txt</loc>");
    expect(xml).toContain("/thu-vien</loc>");
  });

  it("declares the /thu-vien screens and the project photos it shows", async () => {
    const lists: Record<string, unknown> = {
      sitemap: { items },
      projects: [{ slug: "a", title: "A", services: [], images: [{ url: "https://cdn/1780129894715-bien-so.webp" }], description: { type: "doc", content: [{ type: "image", attrs: { src: "https://cdn/6-trong.webp" } }, { type: "image", attrs: { src: "https://cdn/7-sau.webp" } }] } }],
    };
    vi.stubGlobal("fetch", vi.fn(async (url: string) => Response.json(lists[url.replace("http://go/", "")] ?? [])));
    const xml = await (await sitemapResponse("pages", PAGES_FIXED_ROUTES)).text();
    const gallery = xml.split("<url>").find((part) => part.includes("/thu-vien</loc>"))!;
    expect(gallery).toContain("<image:loc>https://cdn/6-trong.webp</image:loc>");
    expect(gallery).toContain("<image:loc>https://cdn/7-sau.webp</image:loc>");
    expect(gallery).not.toContain("1780129894715");
    expect(gallery).toContain("/images/thu-vien/cong-trinh-dieu-hoa-thong-gio-dien-may-elc.webp</image:loc>");
    expect(gallery.match(/<image:image>/g)).toHaveLength(7);
  });
});
