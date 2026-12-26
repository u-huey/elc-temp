import { describe, expect, it } from "vitest";

import { catalogRows } from "../catalogDiff";

const deleted = "2026-01-01T00:00:00Z";
const rows = (...args: Parameters<typeof catalogRows>) => catalogRows(...args).map((r) => [r.label, r.before, r.after]);

describe.each([
  ["payload bỏ khoá rỗng", {}],
  ["payload gửi null", { meta_title: null, description: null, images: null }],
])("tạo hồi sinh, %s", (_, empty) => {
  it("hiện mọi trường sẽ mất", () => {
    const before = { title: "A", meta_title: "Cũ", description: "Mô tả", images: [{ url: "/a.webp" }], deleted_at: deleted };
    expect(rows("create", before, { title: "A", ...empty }, {}, "service")).toEqual([
      ["Tiêu đề SEO", "Cũ", "—"],
      ["Mô tả", "Mô tả", "—"],
      ["Ảnh", "Ảnh 1", "—"],
    ]);
  });
});

it("tạo hồi sinh: không kể liên kết mà hồi sinh giữ nguyên", () => {
  const children = [{ name: "Treo tường" }];
  expect(rows("create", { categories: children, deleted_at: deleted }, {}, {}, "category_group")).toEqual([]);
  expect(rows("create", { project_type_ids: ["p1"], deleted_at: deleted }, {}, {}, "category")).toEqual([]);
  expect(rows("create", { categories: children, project_ids: ["d1"], deleted_at: deleted }, {}, {}, "project_type")).toEqual([]);
});

it("tạo mới không có dòng cũ: chỉ hiện khoá gửi lên", () => {
  expect(rows("create", null, { title: "A" }, {}, "service")).toEqual([["Tiêu đề", "—", "A"]]);
});
