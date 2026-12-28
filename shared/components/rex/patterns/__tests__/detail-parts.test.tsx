import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DetailCover } from "../detail-cover";
import { DetailFacts } from "../detail-facts";
import { DetailGallery } from "../detail-gallery";
import { DetailMap } from "../detail-map";
import { ProductGallery } from "../product-gallery";
import { RelatedCards } from "../related-cards";

const flat = /bg-card|bg-pane|border-border bg-|shadow/;

describe("các mảnh cắm vào khung trang chi tiết", () => {
  it("ảnh bìa: alt, chú thích chỉ khi có, không bọc khung", () => {
    const html = renderToStaticMarkup(<DetailCover src="/a.jpg" alt="Ảnh A" caption="Chú thích" />);
    expect(html).toContain('alt="Ảnh A"');
    expect(html).toContain("<figcaption");
    expect(renderToStaticMarkup(<DetailCover src="/a.jpg" alt="A" />)).not.toContain("<figcaption");
    expect(html).not.toMatch(flat);
  });

  it("bảng thông tin: dl phẳng, tên nhóm không là tiêu đề, rỗng thì không vẽ", () => {
    const html = renderToStaticMarkup(<DetailFacts caption="Thông tin dự án" rows={[{ label: "Địa điểm", value: "TP.HCM" }]} />);
    expect(html).toContain("Thông tin dự án");
    expect(html).not.toMatch(/<h\d/);
    expect(html).toContain("<dt");
    expect(html).toContain("TP.HCM");
    expect(html).not.toMatch(flat);
    expect(renderToStaticMarkup(<DetailFacts rows={[]} />)).toBe("");
  });

  it("bản đồ: iframe có tiêu đề, tải lười", () => {
    const html = renderToStaticMarkup(<DetailMap title="Bản đồ kho" src="https://maps.example/embed" />);
    expect(html).toContain('title="Bản đồ kho"');
    expect(html).toContain('loading="lazy"');
    expect(html).not.toMatch(flat);
  });
});

describe("thư viện ảnh, thẻ liên quan", () => {
  it("thư viện: mỗi ảnh một mục, không bọc khung", () => {
    const html = renderToStaticMarkup(<DetailGallery images={[{ url: "/a.jpg", alt: "A" }, { url: "/b.jpg", alt: "B" }]} />);
    expect(html.match(/<li>/g)).toHaveLength(2);
    expect(html).toContain('alt="B"');
    expect(html).not.toMatch(flat);
  });

  it("thư viện dự án và sản phẩm: chú thích thành figcaption chỉ ở ảnh có chú thích", () => {
    const images = [{ url: "/a.jpg", alt: "A", caption: "Chú thích A" }, { url: "/b.jpg", alt: "B", caption: "  " }];
    for (const gallery of [<DetailGallery key="p" images={images} />, <ProductGallery key="s" images={images} alt="Máy" />]) {
      const host = document.createElement("div");
      host.innerHTML = renderToStaticMarkup(gallery);
      expect([...host.querySelectorAll("figure > figcaption")].map((c) => c.textContent)).toEqual(["Chú thích A"]);
    }
  });

  it("thẻ liên quan: mỗi mục một card, cả card là một liên kết, ảnh trên chữ dưới", () => {
    const host = document.createElement("div");
    host.innerHTML = renderToStaticMarkup(<RelatedCards items={[{ id: "1", href: "/dich-vu/a", title: "A", image: { src: "/a.jpg", alt: "Ảnh A" }, meta: "Nổi bật", summary: "Tóm tắt", tags: ["x", "y"] }, { id: "2", href: "/dich-vu/b", title: "B" }]} />);
    const cards = [...host.querySelectorAll("li")];
    expect(cards).toHaveLength(2);
    for (const card of cards) {
      expect(card.children).toHaveLength(1);
      expect(card.firstElementChild!.tagName).toBe("ARTICLE");
      for (const token of ["h-full", "bg-card", "shadow-surface", "rounded-xl"]) expect(card.firstElementChild!.classList).toContain(token);
      expect(card.querySelectorAll("a")).toHaveLength(1);
      expect(card.querySelector("a")!.classList).toContain("after:inset-0");
    }
    expect(cards[0].querySelector('a[href="/dich-vu/a"]')!.textContent).toBe("A");
    expect(cards[0].querySelector("article")!.firstElementChild!.querySelector("img")!.getAttribute("alt")).toBe("Ảnh A");
    for (const piece of ["A", "Nổi bật", "Tóm tắt", "x · y"]) expect(cards[0].textContent).toContain(piece);
    expect(host.querySelector("ul")!.className).toMatch(/grid-cols-2.*grid-cols-3/);
    expect(renderToStaticMarkup(<RelatedCards items={[]} />)).toBe("");
  });
});
