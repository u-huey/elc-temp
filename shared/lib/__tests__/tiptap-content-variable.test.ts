import { Editor } from "@tiptap/core";
import { describe, expect, it } from "vitest";

import { cleanPastedHtml } from "@/shared/lib/clean-pasted-html";
import { getEditorExtensions } from "@/shared/lib/tiptap-editor";

const full = { metric: "priceMin", groupSlug: "chieu-sang", categorySlug: "den", brandSlug: "philips", attributeCode: "xuat_xu", attributeValue: "Thái Lan", fallbackText: "6.550.000", resolvedText: null };
const bare = { metric: "count", groupSlug: null, categorySlug: null, brandSlug: null, attributeCode: null, attributeValue: null, fallbackText: "", resolvedText: null };

const roundTrip = (attrs: object) => {
  const editor = new Editor({ extensions: getEditorExtensions(), content: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Từ " }, { type: "contentVariable", attrs }] }] } });
  editor.commands.setContent(cleanPastedHtml(editor.getHTML()));
  const node = editor.getJSON().content![0].content![1];
  editor.destroy();
  return node;
};

describe("chép rồi dán biến nội dung", () => {
  it.each([["đủ thuộc tính", full], ["để trống", bare]])("vòng HTML giữ nguyên biến %s", (_, attrs) => {
    expect(roundTrip(attrs)).toEqual({ type: "contentVariable", attrs });
  });
});
