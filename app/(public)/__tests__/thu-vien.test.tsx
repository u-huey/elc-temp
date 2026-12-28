import { existsSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: (p: { src: string; alt: string }) => createElement("img", { src: p.src, alt: p.alt }) }));
vi.mock("@/modules/project/presentation/actions", () => ({
  getProjectsAction: async () => ({
    data: [{ id: "p1", slug: "villa-mr-vuong", images: [{ url: "https://r2/projects/1778981289793-uw5ql0bhz0j.webp" }], description: { type: "doc", content: [{ type: "image", attrs: { src: "https://r2/projects/1781623451443-atl9ifm133.webp" } }] } }],
    error: null,
  }),
}));

import GalleryPage from "../thu-vien/page";

describe("/thu-vien", () => {
  it("shows only the photos a published project still has, and links every group to its page", async () => {
    const page = document.createElement("div");
    page.innerHTML = renderToStaticMarkup(await GalleryPage());

    expect([...page.querySelectorAll("h2")]).toHaveLength(4);
    for (const href of ["/dich-vu/dieu-hoa-trung-tam", "/dich-vu/he-thong-cap-gio-tuoi-thu-hoi-nhiet", "/du-an"]) {
      expect(page.querySelector(`a[href="${href}"]`)).toBeTruthy();
    }

    const photos = [...page.querySelectorAll('article:has(a[href^="/du-an/"]) img')];
    expect(photos.map((img) => img.getAttribute("src"))).toEqual(["https://r2/projects/1778981289793-uw5ql0bhz0j.webp", "https://r2/projects/1781623451443-atl9ifm133.webp"]);
    expect(photos[0].getAttribute("alt")).toContain("Dàn nóng Daikin");

    const screens = [...page.querySelectorAll('img[src^="/images/thu-vien/"]')].map((img) => img.getAttribute("src")!);
    expect(screens).toHaveLength(5);
    expect(screens.filter((src) => !existsSync(path.join(process.cwd(), "public", src)))).toEqual([]);
  });
});
