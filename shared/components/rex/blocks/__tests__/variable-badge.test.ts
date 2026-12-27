import { Editor } from "@tiptap/core";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

import { getEditorExtensions } from "@/shared/lib/tiptap-editor";

const css = readFileSync("shared/styles/rex.css", "utf8");
const doc = {
  type: "doc",
  content: [{ type: "paragraph", content: [{ type: "text", text: "Có " }, { type: "contentVariable", attrs: { metric: "count", categorySlug: "den", fallbackText: "130" } }] }],
};

describe("biến nội dung trong trình soạn", () => {
  it("hiện dạng badge theo token, chỉ trong trình soạn", () => {
    const rules = css.split("\n").filter((line) => line.includes("[data-content-variable]"));
    expect(rules).toHaveLength(1);
    expect(rules[0].startsWith(".rex-prose.ProseMirror [data-content-variable] {")).toBe(true);
    expect(rules[0]).toContain("background: var(--chip)");
    expect(rules[0]).toContain("color: var(--foreground)");
    expect(rules[0]).toContain("border: 1px dashed var(--faint)");
    expect(rules[0]).toContain("border-radius: 0.25rem");
    expect(rules[0]).not.toMatch(/999px|min-width|inline-block/);
  });

  it("khớp phần tử trình soạn dựng ra và không đổi dữ liệu lưu", () => {
    const element = document.body.appendChild(document.createElement("div"));
    const editor = new Editor({ element, extensions: getEditorExtensions(), content: doc, editorProps: { attributes: { class: "rex-prose" } } });
    expect(element.querySelector(".rex-prose.ProseMirror [data-content-variable]")?.textContent).toBe("130");
    expect(editor.getJSON().content![0].content![1]).toEqual({ type: "contentVariable", attrs: { metric: "count", groupSlug: null, categorySlug: "den", brandSlug: null, attributeCode: null, attributeValue: null, fallbackText: "130", resolvedText: null } });
    editor.destroy();
  });
});
