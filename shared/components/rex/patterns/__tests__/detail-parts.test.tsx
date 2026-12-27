import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));

import { DetailCover } from "../detail-cover";
import { DetailFacts } from "../detail-facts";
import { DetailMap } from "../detail-map";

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
