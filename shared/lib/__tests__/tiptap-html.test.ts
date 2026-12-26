import { describe, expect, it } from "vitest";
import { enhanceTiptapHtml } from "@/shared/lib/tiptap-html";

describe("enhanceTiptapHtml: links", () => {
  it("adds rel to a link that opens a new tab", () => {
    const out = enhanceTiptapHtml('<p><a target="_blank" class="x" href="https://example.com">a</a></p>');
    expect(out).toContain('target="_blank"');
    expect(out).toContain('rel="noopener noreferrer"');
  });

  it("merges into an existing rel instead of replacing it", () => {
    const out = enhanceTiptapHtml('<a target="_blank" rel="nofollow" href="https://example.com">a</a>');
    expect(out).toMatch(/rel="nofollow noopener noreferrer"/);
  });

  it("leaves same-tab links alone", () => {
    const html = '<a class="x" href="/dich-vu">a</a>';
    expect(enhanceTiptapHtml(html)).toBe(html);
  });
});

describe("enhanceTiptapHtml: images", () => {
  it("adds lazy loading and async decoding", () => {
    const out = enhanceTiptapHtml('<img class="x" src="/a.webp" alt="a">');
    expect(out).toContain('loading="lazy"');
    expect(out).toContain('decoding="async"');
  });

  it("does not override hints that are already set", () => {
    const out = enhanceTiptapHtml('<img src="/a.webp" alt="a" loading="eager" decoding="sync">');
    expect(out).toContain('loading="eager"');
    expect(out).toContain('decoding="sync"');
    expect(out.match(/loading=/g)).toHaveLength(1);
  });

  it("survives a > inside an attribute value", () => {
    const out = enhanceTiptapHtml('<img src="/a.webp" alt="a > b">');
    expect(out).toContain('alt="a &gt; b"');
    expect(out).toContain('loading="lazy"');
  });
});

describe("enhanceTiptapHtml: tables", () => {
  const cell = (tag: "th" | "td", body: string) => `<${tag} colspan="1" rowspan="1"><p>${body}</p></${tag}>`;
  const table = (rows: string[]) =>
    `<table class="w-full"><colgroup><col></colgroup><tbody>${rows.map((r) => `<tr>${r}</tr>`).join("")}</tbody></table>`;

  it("moves a leading all-th row into thead with scope=col", () => {
    const out = enhanceTiptapHtml(table([cell("th", "A") + cell("th", "B"), cell("td", "1") + cell("td", "2")]));
    expect(out).toMatch(/<thead><tr><th scope="col"><p>A<\/p><\/th><th scope="col"><p>B<\/p><\/th><\/tr><\/thead>/);
    expect(out).toMatch(/<tbody><tr><td>/);
    expect(out.match(/<thead>/g)).toHaveLength(1);
  });

  it("keeps colgroup before thead", () => {
    const out = enhanceTiptapHtml(table([cell("th", "A"), cell("td", "1")]));
    expect(out.indexOf("<colgroup>")).toBeLessThan(out.indexOf("<thead>"));
  });

  it("does not create thead when the first row has data cells", () => {
    const out = enhanceTiptapHtml(table([cell("td", "1") + cell("td", "2")]));
    expect(out).not.toContain("<thead>");
  });

  it("marks a th that leads a row of data cells as scope=row", () => {
    const out = enhanceTiptapHtml(table([cell("th", "H1") + cell("th", "H2"), cell("th", "Row") + cell("td", "1")]));
    expect(out).toMatch(/<th scope="row"><p>Row<\/p><\/th><td>/);
  });

  it("drops colspan=1 and rowspan=1 noise but keeps real spans", () => {
    const out = enhanceTiptapHtml(
      table([cell("td", "1")]).replace('<td colspan="1" rowspan="1">', '<td colspan="2" rowspan="1">'),
    );
    expect(out).toContain('colspan="2"');
    expect(out).not.toContain('rowspan="1"');
  });

  it("wraps every table in the scrollable region and falls back to a generic label", () => {
    const out = enhanceTiptapHtml(table([cell("td", "1")]) + table([cell("td", "2")]));
    expect(out.match(/<section class="table-wrapper" tabindex="0" aria-label="Bảng dữ liệu">/g)).toHaveLength(2);
    expect(out.match(/<\/table><\/section>/g)).toHaveLength(2);
  });

  it("names each region after the nearest heading above its table", () => {
    const out = enhanceTiptapHtml(
      `<h2>Chọn loại máy</h2>${table([cell("td", "1")])}<h3>Chọn <strong>công suất</strong> "đúng"</h3>${table([cell("td", "2")])}`,
    );
    expect(out).toContain('aria-label="Chọn loại máy"');
    expect(out).toContain('aria-label="Chọn công suất &quot;đúng&quot;"');
    expect(out).not.toContain('aria-label="Bảng dữ liệu"');
  });
});

describe("hàng tiêu đề gõ bằng chữ đậm", () => {
  const cell = (html: string) => `<td colspan="1" rowspan="1">${html}</td>`;
  const table = (first: string[], rest = ["<p>FTKB25</p>", "<p>RKB25</p>"]) =>
    `<table><tbody><tr>${first.map(cell).join("")}</tr><tr>${rest.map(cell).join("")}</tr></tbody></table>`;

  it("mọi ô hàng đầu đậm trọn ô thì thành thead có scope=col", () => {
    const out = enhanceTiptapHtml(table(["<p><strong>Thông số</strong></p>", "<p><strong>Giá trị</strong></p>"]));
    expect(out).toContain('<thead><tr><th scope="col"><p><strong>Thông số</strong></p></th><th scope="col"><p><strong>Giá trị</strong></p></th></tr></thead>');
  });

  it("chỉ một ô đậm thì giữ nguyên", () => {
    expect(enhanceTiptapHtml(table(["<p><strong>Model</strong></p>", "<p>FTKB25</p>"]))).not.toContain("<th");
  });

  it("đậm một phần ô thì giữ nguyên", () => {
    expect(enhanceTiptapHtml(table(["<p><strong>Công</strong> suất</p>", "<p><strong>Giá</strong> <strong>trị</strong></p>"]))).not.toContain("<th");
  });

  it("hàng đầu có ô gộp nhiều hàng thì giữ nguyên", () => {
    const merged = table(["<p><strong>A</strong></p>", "<p><strong>B</strong></p>"]).replace('rowspan="1"', 'rowspan="2"');
    expect(enhanceTiptapHtml(merged)).not.toContain("<th");
  });

  it("bảng một hàng thì giữ nguyên", () => {
    expect(enhanceTiptapHtml(`<table><tbody><tr>${cell("<p><strong>A</strong></p>")}${cell("<p><strong>B</strong></p>")}</tr></tbody></table>`)).not.toContain("<th");
  });
});

describe("tên bảng", () => {
  const table = "<table><tbody><tr><td><p>A</p></td></tr></tbody></table>";

  it("lấy tiêu đề đứng trên làm caption ẩn", () => {
    expect(enhanceTiptapHtml(`<h2>Bốn nhóm</h2>${table}`)).toContain('<table><caption class="sr-only" data-md-ignore>Bốn nhóm</caption>');
  });

  it("bảng đã có caption thì không thêm", () => {
    const out = enhanceTiptapHtml(table.replace("<table>", "<table><caption>Sẵn</caption>"));
    expect(out.match(/<caption/g)).toHaveLength(1);
  });
});
