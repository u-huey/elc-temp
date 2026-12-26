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
});
