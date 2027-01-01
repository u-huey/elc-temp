import { describe, expect, it } from "vitest";

import { catalogRows } from "../catalogDiff";

const names = { group_id: { g1: "Điều hoà" }, category_ids: { k1: "Treo tường" }, project_type_ids: { p1: "Nhà xưởng" } };
const doc = (text: string, level = 2) => ({ type: "doc", content: [{ type: "heading", attrs: { level }, content: [{ type: "text", text }] }] });
const rows = (...args: Parameters<typeof catalogRows>) => catalogRows(...args).map((r) => [r.label, r.before, r.after]);

describe("xem trước và sau của danh mục, nhóm, thương hiệu, thuộc tính", () => {
  it("chỉ hiện trường đổi, tên thay id, bài viết thành chữ", () => {
    const before = { name: "A", group_id: null, is_hidden: false, content: doc("Cũ"), meta_title: null };
    const payload = { name: "A", group_id: "g1", is_hidden: true, content: doc("Mới"), meta_title: "" };
    expect(rows("update", before, payload, names)).toEqual([
      ["Nhóm danh mục", "—", "Điều hoà"],
      ["Ẩn khỏi website", "Không", "Có"],
      ["Bài viết", "Cũ", "Mới"],
    ]);
  });

  it("bài viết đổi thứ tự khoá thì không tính, đổi định dạng thì ghi rõ", () => {
    const reordered = { content: [{ content: [{ text: "Cũ", type: "text" }], attrs: { level: 2 }, type: "heading" }], type: "doc" };
    expect(rows("update", { content: doc("Cũ") }, { content: reordered }, names)).toEqual([]);
    expect(rows("update", { content: doc("Cũ") }, { content: doc("Cũ", 3) }, names)).toEqual([["Bài viết", "Cũ", "Cũ (đổi định dạng)"]]);
  });

  it("danh mục áp dụng rỗng là mọi danh mục", () => {
    expect(rows("update", { category_ids: ["k1"] }, { category_ids: [] }, names)).toEqual([
      ["Danh mục áp dụng", "Treo tường", "Mọi danh mục"],
    ]);
  });

  it("danh mục áp dụng xếp theo tên và nói rõ phần thêm, bớt", () => {
    const many = { category_ids: { a: "Âm trần", b: "Áp trần", t: "Tủ đứng" } };
    expect(rows("update", { category_ids: ["a", "t"] }, { category_ids: ["t", "a"] }, many)).toEqual([]);
    expect(rows("update", { category_ids: ["t", "a"] }, { category_ids: ["b", "a"] }, many)).toEqual([
      ["Danh mục áp dụng", "Âm trần, Tủ đứng", "Áp trần, Âm trần\nThêm: Áp trần\nBớt: Tủ đứng"],
    ]);
  });

  it("xoá nhóm kể các danh mục bị xoá theo, bỏ trường hệ thống", () => {
    const before = { id: "x", name: "Điều hoà", created_at: "2026", categories: [{ id: "k1", name: "Treo tường", project_type_ids: ["p1"] }] };
    expect(rows("delete", before, null, names, "category_group")).toEqual([
      ["Tên", "Điều hoà", null],
      ["Danh mục bị xoá theo", "Treo tường (loại dự án: Nhà xưởng)", null],
    ]);
    expect(rows("restore", before, null, names, "category_group")[1][0]).toBe("Danh mục trong nhóm");
  });
});
