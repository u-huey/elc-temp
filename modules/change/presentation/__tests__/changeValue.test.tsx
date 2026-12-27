import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { catalogRows } from "../../application/catalogDiff";
import { ChangeValue } from "../components/change-value";

const EVIL = "<img src=x onerror=alert(1)>";
const doc = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Lành" }] }] };

function html(before: unknown, after: unknown, key: string, side: "before" | "after", action: "update" | "delete" = "update") {
  const [row] = catalogRows(action, { [key]: before }, action === "delete" ? null : { [key]: after }, {}, "news");
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(<ChangeValue row={row} side={side} />);
  return host;
}

describe.each(["content", "description"])("xem trước %s không chạy HTML từ chuỗi", (key) => {
  it.each([
    ["trước là doc, sau là chuỗi", doc, EVIL, "after", "update"],
    ["trước là chuỗi, sau là doc", EVIL, doc, "before", "update"],
    ["xoá bản ghi có chuỗi", EVIL, null, "before", "delete"],
  ] as const)("%s", (_, before, after, side, action) => {
    const host = html(before, after, key, side, action);
    expect(host.querySelector("img")).toBeNull();
    expect(host.textContent).toBe(EVIL);
  });

  it("bên là doc vẫn dựng định dạng", () => {
    expect(html(doc, EVIL, key, "before").querySelector(".rex-prose p")?.textContent).toBe("Lành");
  });

  it("object không phải doc hiện nguyên văn", () => {
    expect(html(doc, { html: EVIL }, key, "after").textContent).toBe(JSON.stringify({ html: EVIL }));
  });
});

describe("màn so sánh", () => {
  it("hai cột cùng tiêu đề không sinh id, khỏi trùng trong một trang", () => {
    const doc = { type: "doc", content: [{ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text: "Bảo hành" }] }] };
    const row = { key: "content", label: "Nội dung", before: "", after: "", docs: { before: doc, after: doc } };
    const html = (["before", "after"] as const).map((side) => renderToStaticMarkup(<ChangeValue row={row as never} side={side} />)).join("");
    expect(html.match(/<h2/g)).toHaveLength(2);
    expect(html).not.toMatch(/<h2[^>]* id=/);
  });
});
