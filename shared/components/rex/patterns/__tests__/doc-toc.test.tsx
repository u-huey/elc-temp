import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { DocBody, DocTocRail } from "../doc-toc";

const toc = [
  { id: "mot", text: "Một", level: 2 },
  { id: "hai", text: "Hai", level: 3 },
];
const html = '<p>Mở đầu</p><h2 id="mot">Một</h2><h3 id="hai">Hai</h3>';

describe("mục lục trang đọc", () => {
  it("khối gập nằm giữa đoạn mở đầu và tiêu đề đầu, đang đóng mà liên kết vẫn có trong HTML server", () => {
    const out = renderToStaticMarkup(<DocBody html={html} toc={toc} />);
    expect(out.indexOf("Mở đầu")).toBeLessThan(out.indexOf('href="#mot"'));
    expect(out.indexOf('href="#hai"')).toBeLessThan(out.indexOf('<h2 id="mot">'));
    expect(out).toContain('aria-expanded="false"');
    expect(out).toContain("hidden");
  });

  it("thẻ bên phải là nav có tên, mỗi mục một liên kết", () => {
    const out = renderToStaticMarkup(<DocTocRail items={toc} />);
    expect(out).toContain('<nav aria-label="Mục lục"');
    expect(out.match(/<a /g)).toHaveLength(2);
  });

  it("bài không có tiêu đề thì không vẽ mục lục", () => {
    expect(renderToStaticMarkup(<DocTocRail items={[]} />)).toBe("");
    expect(renderToStaticMarkup(<DocBody html="<p>a</p>" toc={[]} />)).not.toContain("Trên trang này");
  });

  it("vùng bấm mỗi mục trong khối gập cao từ 44px", () => {
    const out = renderToStaticMarkup(<DocBody html={html} toc={toc} />);
    expect(out).toContain("[&amp;_a]:min-h-11");
  });

  it("bài dưới 2 tiêu đề thì không có mục lục", () => {
    expect(renderToStaticMarkup(<DocTocRail items={toc.slice(0, 1)} />)).toBe("");
    expect(renderToStaticMarkup(<DocBody html={html} toc={toc.slice(0, 1)} />)).not.toContain("Trên trang này");
  });

  it("cạnh mỗi H2 có một liên kết tới chính nó, H3 thì không", () => {
    const out = renderToStaticMarkup(<DocBody html={html} toc={toc} />);
    expect(out).toContain('<h2 id="mot">Một<a class="heading-anchor" href="#mot" aria-label="Liên kết tới mục: Một"></a></h2>');
    expect(out).toContain('<h3 id="hai">Hai</h3>');
  });

  it("khối gập phẳng: không viền bao quanh, không nền", () => {
    const box = renderToStaticMarkup(<DocBody html={html} toc={toc} />).match(/<div[^>]*data-slot="collapsible"[^>]*>/)![0];
    expect(box).not.toMatch(/rounded|bg-card|border-border pane3|"border /);
  });
});
