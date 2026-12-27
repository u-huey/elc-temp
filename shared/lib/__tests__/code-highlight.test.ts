import { describe, expect, it } from "vitest";
import { codeTokens } from "@/shared/lib/code-highlight";
import { enhanceTiptapHtml } from "@/shared/lib/tiptap-html";

const kinds = (code: string) => codeTokens(code).map((t) => `${t.kind}:${code.slice(t.from, t.to)}`);

describe("tô màu cú pháp", () => {
  it("nhận chú thích, chuỗi, số, từ khóa, hàm, thuộc tính, biến, toán tử như Rex", () => {
    expect(kinds('-- ghi chú\nlocal x = rex.bind("cmd+d", { direction = 3 }) $block')).toEqual([
      "comment:-- ghi chú", "keyword:local", "operator:=", "function:bind", 'string:"cmd+d"', "property:direction", "operator:=", "number:3", "variable:$block",
    ]);
  });
  it("không nuốt ký tự xuống dòng CRLF vào chú thích", () => {
    expect(kinds("# a\r\n// b\r\nx")).toEqual(["comment:# a", "comment:// b"]);
  });
  it("không coi liên kết, cờ lệnh và mã màu là chú thích", () => {
    expect(kinds("https://x.vn --help #fff").filter((k) => k.startsWith("comment"))).toEqual([]);
  });
});

describe("khối code trên trang công khai", () => {
  const out = enhanceTiptapHtml('<pre><code class="language-js">const a = "&lt;b&gt;"; // x</code></pre>');
  it("tô màu trong khung có nút chép, giữ nguyên chữ đã mã hóa", () => {
    expect(out).toContain('<div class="code-block"><pre><code tabindex="0"');
    expect(out).toContain('<span class="tok-keyword">const</span>');
    expect(out).toContain('<span class="tok-string">"&lt;b&gt;"</span>');
    expect(out).toContain('<button type="button" class="copy-code" aria-label="Chép mã" data-md-ignore></button>');
    const text = new DOMParser().parseFromString(out, "text/html").querySelector("pre")?.textContent;
    expect(text).toBe('const a = "<b>"; // x');
  });
  it("khối CRLF không thừa dòng trống", () => {
    const html = enhanceTiptapHtml("<pre><code># a\r\nx</code></pre>");
    expect(new DOMParser().parseFromString(html, "text/html").querySelector("pre")?.textContent).toBe("# a\nx");
  });
  it("không đụng trang không có khối code", () => {
    expect(enhanceTiptapHtml("<p>a <code>b</code></p>")).toBe("<p>a <code>b</code></p>");
  });
});
