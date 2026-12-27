import { generateHTML } from "@tiptap/html/server";
import { describe, expect, it } from "vitest";

import { enhanceTiptapHtml } from "@/shared/lib/tiptap-html";
import { getTiptapExtensionsForRender } from "@/shared/lib/tiptap-render";

const render = (...content: unknown[]) =>
  generateHTML({ type: "doc", content } as never, getTiptapExtensionsForRender());
const paragraph = (...content: unknown[]) => ({ type: "paragraph", content });
const parse = (html: string) => [...new DOMParser().parseFromString(html, "text/html").body.querySelectorAll("*")];
const shape = (html: string) => parse(html).map((el) => el.tagName);
const handlers = (html: string) => parse(html).flatMap((el) => el.getAttributeNames().filter((n) => n.startsWith("on")));

const VALUES = ["/a<img><b onclick=x>", "/a<table></table><b onclick=x>"];

const CASES: [string, (value: string) => unknown][] = [
  ["language của code block", (language) => ({ type: "codeBlock", attrs: { language }, content: [{ type: "text", text: "x" }] })],
  ["href của link", (href) => paragraph({ type: "text", text: "x", marks: [{ type: "link", attrs: { href } }] })],
  ["biến nội dung", (groupSlug) => paragraph({ type: "contentVariable", attrs: { groupSlug, fallbackText: "x" } })],
];

describe.each(CASES)("giá trị thuộc tính có ký tự < >: %s", (_, node) => {
  it.each(VALUES)("giữ nguyên cấu trúc (mẫu %#)", (value) => {
    const out = enhanceTiptapHtml(render(node(value)));
    expect(handlers(out)).toEqual([]);
    expect(shape(out)).toEqual(shape(enhanceTiptapHtml(render(node("/a")))));
  });
});

describe("nội dung bình thường", () => {
  it("ảnh và bảng giữ nguyên kết quả", () => {
    const cell = (type: string, value: string) => ({ type, content: [paragraph({ type: "text", text: value })] });
    const html = render(
      { type: "image", attrs: { src: "/a.webp", alt: "Dàn lạnh", title: "Chú thích" } },
      {
        type: "table",
        content: [
          { type: "tableRow", content: [cell("tableHeader", "Loại"), cell("tableHeader", "Giá")] },
          { type: "tableRow", content: [cell("tableCell", "a > b"), cell("tableCell", "2")] },
        ],
      },
    );
    const out = enhanceTiptapHtml(html);
    expect(shape(out)).toEqual(["FIGURE", "IMG", "FIGCAPTION", "SECTION", "TABLE", "CAPTION", "COLGROUP", "COL", "COL", "THEAD", "TR", "TH", "P", "TH", "P", "TBODY", "TR", "TD", "P", "TD", "P"]);
    expect(out).toContain('loading="lazy"');
    expect(out).toContain("a &gt; b");
    expect(enhanceTiptapHtml('<img src="/a.webp" alt="a" loading="lazy" decoding="async">')).toBe('<img src="/a.webp" alt="a" loading="lazy" decoding="async">');
  });
});
