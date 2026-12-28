import { existsSync } from "node:fs";
import path from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const r2 = (file: string) => `https://r2/projects/${file}.webp`;
const photo = (file: string, alt: string) => ({ url: r2(file), alt, caption: `Chú thích ${file}` });
const inBody = (file: string, alt: string) => ({ type: "image", attrs: { src: r2(file), alt, title: `Chú thích ${file}` } });

vi.mock("next/image", () => ({ default: (p: { src: string; alt: string }) => createElement("img", { src: p.src, alt: p.alt }) }));
vi.mock("@/modules/project/presentation/actions", () => ({
  getProjectsAction: async () => ({
    data: [
      {
        slug: "villa",
        title: "Villa VRV khí tươi",
        services: [{ slug: "dieu-hoa-trung-tam-vrv-cho-biet-thu-nha-o" }, { slug: "he-thong-cap-gio-tuoi-thu-hoi-nhiet" }],
        images: [photo("1-bia", "Mặt tiền villa")],
        description: { type: "doc", content: [inBody("2-dan", "Dàn nóng Daikin VRV trên mái"), inBody("3-khi", "Máy cấp khí tươi treo trần"), inBody("4-san", "Sân trước"), inBody("7-khong-alt", "")] },
      },
      {
        slug: "nha-pho",
        title: "Nhà phố",
        services: [{ slug: "cung-cap-lap-dat-cac-dong-may-lanh" }],
        images: [photo("1778985265620-lo-mat", "Ảnh sạch"), photo("1777038262096-so-nha", "Ảnh lộ số nhà")],
        description: { type: "doc", content: [inBody("5-dan", "Dàn nóng treo tường")] },
      },
      {
        slug: "xuong",
        title: "Xưởng",
        services: [],
        images: [],
        description: { type: "doc", content: Array.from({ length: 14 }, (_, i) => inBody(`${100 + i}-xuong`, "Trong xưởng")) },
      },
      {
        slug: "quan",
        title: "Quán",
        services: [],
        images: [photo("1780129894715-bien-so", "Ảnh lộ biển số")],
        description: { type: "doc", content: [inBody("6-trong", "Trong quán")] },
      },
    ],
    error: null,
  }),
}));

import GalleryPage from "../thu-vien/page";

describe("/thu-vien", () => {
  it("builds every group from published projects, without hidden or repeated photos", async () => {
    const page = document.createElement("div");
    page.innerHTML = renderToStaticMarkup(await GalleryPage());

    const sections = [...page.querySelectorAll("section")];
    expect(sections.map((s) => s.querySelector("h2")!.textContent)).toEqual(["Điều hòa trung tâm VRV", "Cấp gió tươi thu hồi nhiệt", "Công trình đã thi công", "Giao diện website"]);
    const shown = (i: number) => [...sections[i].querySelectorAll("img")].map((img) => img.getAttribute("src"));
    expect(shown(0)).toEqual([r2("2-dan")]);
    expect(shown(1)).toEqual([r2("3-khi")]);
    const xuong = Array.from({ length: 14 }, (_, i) => r2(`${100 + i}-xuong`));
    expect(shown(2)).toEqual([r2("1-bia"), r2("1778985265620-lo-mat"), xuong[0], r2("6-trong"), r2("4-san"), r2("7-khong-alt"), r2("5-dan"), ...xuong.slice(1)]);

    const details = sections[2].querySelector("details")!;
    expect(details.hasAttribute("open")).toBe(false);
    expect(details.querySelector("summary")!.textContent).toBe("Xem thêm 8 ảnh");
    expect(details.querySelectorAll("img")).toHaveLength(8);
    expect(sections[0].querySelector("details")).toBeNull();

    const card = sections[0].querySelector("article")!;
    expect(card.querySelector("a")!.getAttribute("href")).toBe("/du-an/villa");
    expect(card.querySelector("a")!.textContent).toBe("Chú thích 2-dan");
    expect(card.querySelector("img")!.getAttribute("alt")).toBe("Dàn nóng Daikin VRV trên mái");

    for (const href of ["/dich-vu/dieu-hoa-trung-tam", "/dich-vu/he-thong-cap-gio-tuoi-thu-hoi-nhiet", "/du-an"]) {
      expect(page.querySelector(`a[href="${href}"]`)).toBeTruthy();
    }

    const screens = [...page.querySelectorAll('img[src^="/images/thu-vien/"]')].map((img) => img.getAttribute("src")!);
    expect(screens).toHaveLength(5);
    expect(screens.filter((src) => !existsSync(path.join(process.cwd(), "public", src)))).toEqual([]);
  });
});
