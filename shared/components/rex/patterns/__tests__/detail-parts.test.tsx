import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));

import { DetailCover } from "../detail-cover";
import { DetailFacts } from "../detail-facts";
import { DetailGallery } from "../detail-gallery";
import { DetailMap } from "../detail-map";
import { DetailPager } from "../detail-pager";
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

describe("thư viện ảnh, trước/sau, thẻ liên quan", () => {
  it("thư viện: mỗi ảnh một mục, không bọc khung", () => {
    const html = renderToStaticMarkup(<DetailGallery images={[{ url: "/a.jpg", alt: "A" }, { url: "/b.jpg", alt: "B" }]} />);
    expect(html.match(/<li class/g)).toHaveLength(2);
    expect(html).toContain('alt="B"');
    expect(html).not.toMatch(flat);
  });

  it("trước/sau: chỉ vẽ bên có bài, không có cả hai thì bỏ", () => {
    const labels = { label: "Dự án trước và sau", prevLabel: "Dự án trước", nextLabel: "Dự án tiếp theo" };
    const html = renderToStaticMarkup(<DetailPager {...labels} prev={{ title: "A", href: "/du-an/a" }} next={null} />);
    expect(html).toContain('rel="prev"');
    expect(html).not.toContain('rel="next"');
    expect(html).not.toMatch(flat);
    expect(renderToStaticMarkup(<DetailPager {...labels} prev={null} next={null} />)).toBe("");
  });

  it("thẻ liên quan: liên kết, ảnh, nhãn, tóm tắt, hành động nằm ngoài liên kết", () => {
    const host = document.createElement("div");
    host.innerHTML = renderToStaticMarkup(<RelatedCards items={[{ id: "1", href: "/dich-vu/a", title: "A", image: { src: "/a.jpg", alt: "Ảnh A" }, meta: "Nổi bật", summary: "Tóm tắt", tags: ["x", "y"], action: <button type="button">Zalo</button> }]} />);
    const link = host.querySelector('a[href="/dich-vu/a"]')!;
    expect(link.textContent).toContain("A");
    expect(link.querySelector("img")!.getAttribute("alt")).toBe("Ảnh A");
    expect(link.querySelector("button")).toBeNull();
    for (const piece of ["Nổi bật", "Tóm tắt", "x · y", "Zalo"]) expect(host.textContent).toContain(piece);
    expect(host.innerHTML).not.toMatch(flat);
    expect(renderToStaticMarkup(<RelatedCards items={[]} />)).toBe("");
  });
});
