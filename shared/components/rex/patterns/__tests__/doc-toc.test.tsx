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
    const out = renderToStaticMarkup(<DocBody title="Tên bài" html={html} toc={toc} />);
    expect(out.indexOf("Mở đầu")).toBeLessThan(out.indexOf('href="#mot"'));
    expect(out.indexOf('href="#hai"')).toBeLessThan(out.indexOf('<h2 id="mot">'));
    expect(out).toContain('aria-expanded="false"');
    expect(out).toContain("hidden");
  });

  it("thẻ bên phải là nav có tên, mỗi mục một liên kết", () => {
    const out = renderToStaticMarkup(<DocTocRail title="Tên bài" items={toc} />);
    expect(out).toContain('<nav aria-label="Mục lục"');
    expect(out.match(/<a /g)).toHaveLength(3);
  });

  it("bài không có tiêu đề thì không vẽ mục lục", () => {
    expect(renderToStaticMarkup(<DocTocRail title="Tên bài" items={[]} />)).toBe("");
    expect(renderToStaticMarkup(<DocBody title="Tên bài" html="<p>a</p>" toc={[]} />)).not.toContain("Trên trang này");
  });

  it("vùng bấm mỗi mục trong khối gập cao từ 44px", () => {
    const out = renderToStaticMarkup(<DocBody title="Tên bài" html={html} toc={toc} />);
    expect(out).toContain("[&amp;_a]:min-h-11");
  });

  it("bài dưới 2 tiêu đề thì không có mục lục", () => {
    expect(renderToStaticMarkup(<DocTocRail title="Tên bài" items={toc.slice(0, 1)} />)).toBe("");
    expect(renderToStaticMarkup(<DocBody title="Tên bài" html={html} toc={toc.slice(0, 1)} />)).not.toContain("Trên trang này");
  });

  it("cạnh mỗi H2 có một liên kết tới chính nó, H3 thì không", () => {
    const out = renderToStaticMarkup(<DocBody title="Tên bài" html={html} toc={toc} />);
    expect(out).toContain('<h2 id="mot">Một<a class="heading-anchor" href="#mot" aria-label="Liên kết tới mục: Một"></a></h2>');
    expect(out).toContain('<h3 id="hai">Hai</h3>');
  });

  it("card ở cả hai nơi: có bề mặt, viền và bo theo token", () => {
    const body = renderToStaticMarkup(<DocBody title="Tên bài" html={html} toc={toc} />).match(/<div[^>]*data-slot="collapsible"[^>]*>/)![0];
    const rail = renderToStaticMarkup(<DocTocRail title="Tên bài" items={toc} />).match(/<nav [^>]*>/)![0];
    for (const box of [body, rail]) for (const token of ["rounded-xl", "border-border", "bg-card"]) expect(box).toContain(token);
  });

  it("cây theo cấp: gốc là tên bài, H3 nằm trong H2, H4 nằm trong H3, nhảy cấp vẫn thụt đúng", () => {
    const items = [
      { id: "a", text: "A", level: 2 },
      { id: "b", text: "B", level: 3 },
      { id: "c", text: "C", level: 4 },
      { id: "d", text: "D", level: 2 },
      { id: "e", text: "E", level: 4 },
    ];
    const host = document.createElement("div");
    host.innerHTML = renderToStaticMarkup(<DocTocRail title="Tên bài" items={items} />);
    const link = (id: string) => host.querySelector(`a[href="#${id}"]`)!;
    const parent = (id: string) => link(id).closest("li")!.parentElement!.closest("li")!.querySelector("a")!.getAttribute("href");
    expect(link("noi-dung").textContent).toBe("Tên bài");
    expect([parent("a"), parent("b"), parent("c"), parent("d"), parent("e")]).toEqual(["#noi-dung", "#a", "#b", "#noi-dung", "#d"]);
    expect(link("e").closest("li")!.getAttribute("data-skip")).toBe("1");
    expect(link("c").closest("li")!.hasAttribute("data-skip")).toBe(false);
  });
});
