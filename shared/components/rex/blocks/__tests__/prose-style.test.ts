import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");
const css = read("shared/styles/rex.css");
const rule = (selector: string) => css.split("\n").find((line) => line.startsWith(`${selector} {`)) ?? "";

describe("một kiểu chữ cho mọi nội dung tiptap (ADR-0025)", () => {
  it("thân 15px, dòng 1,5, độ đậm 450, chữ mờ, cột 36rem", () => {
    const base = rule(".rex-prose");
    for (const part of ["font-size: 0.9375rem", "line-height: 1.5", "font-weight: 450", "color: var(--muted-foreground)", "max-width: 36rem", "var(--font-geist)"]) expect(base).toContain(part);
  });

  it("tiêu đề, chữ đậm và liên kết giữ một độ đậm, chỉ đổi màu", () => {
    expect(rule(".rex-prose h2")).toContain("font-size: 1.125rem");
    expect(rule(".rex-prose h3")).toContain("font-size: 0.9375rem");
    expect(rule(".rex-prose :is(a, strong, b)")).toContain("font-weight: inherit");
    expect(rule(".rex-prose li::marker")).toContain("color: var(--faint)");
  });

  it("không còn bộ kiểu thứ hai cho trang chi tiết hay trình soạn", () => {
    expect(css).not.toMatch(/\.detail-main \.rex-prose (h2|h3|h4|li|a|:is)/);
    expect(css).not.toContain(".rich-text");
    expect(read("app/globals.css")).not.toMatch(/\.tiptap table \{|\.tiptap \.tableWrapper \{/);
    expect(read("shared/components/rex/patterns/rich-text-field.tsx")).toContain("rex-prose");
  });

  it("gạch chân giống liên kết, bảng giống Rex: không ép bề rộng ô, tiêu đề cột màu nhạt", () => {
    expect(rule(".rex-prose :is(a, u)")).toContain("text-decoration-color: var(--faint)");
    expect(rule(".rex-prose :is(a, u)")).toContain("text-underline-offset: 3px");
    expect(rule(".rex-prose th, .rex-prose td")).not.toContain("min-width");
    expect(rule(".rex-prose th")).toContain("color-mix(in srgb, var(--ink) 15%, var(--faint))");
  });

  it("danh sách lồng cách cấp con như danh sách số: 6px, thụt 20px", () => {
    expect(rule(".rex-prose li + li, .rex-prose li > :is(ul, ol)")).toContain("margin-top: 0.375rem");
    expect(rule(".rex-prose ul, .rex-prose ol")).toContain("padding-left: 1.25rem");
  });

  it("nút chép không che chữ: khung chừa chỗ, chỉ phần mã cuộn ngang", () => {
    expect(rule(".rex-prose .code-block pre")).toContain("padding-right: 2.5rem");
    expect(rule(".rex-prose .code-block pre code")).toContain("display: block");
    expect(rule(".rex-prose .code-block pre code")).toContain("overflow-x: auto");
  });

  it("/san-pham dùng chung Prose", () => {
    const page = read("app/(public)/san-pham/page.tsx");
    expect(page).toContain("<Prose ");
    expect(page).not.toContain("PreviewContent");
  });
});
