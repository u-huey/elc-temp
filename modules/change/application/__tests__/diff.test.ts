import { describe, expect, it } from "vitest";

import { diffFields } from "../diff";

const before = {
  brand_id: "b1",
  category_id: null,
  code: "FTKZ",
  name: "Cũ",
  tier_rank: 1,
  description: null,
  mpn_prefixes: ["FTF"],
  updated_at: "2026-01-01T00:00:00Z",
  deleted_at: null,
};
const names = { brand_id: { b1: "Daikin" }, category_id: { c1: "Treo tường" } };

describe("diffFields", () => {
  it("sửa: chỉ trường đổi, id đổi thành tên, rỗng bằng null", () => {
    const payload = {
      name: "Mới",
      category_id: "c1",
      tier_rank: 1,
      description: "",
      mpn_prefixes: ["FTF"],
    };
    expect(diffFields("update", before, payload, names)).toEqual([
      { key: "name", label: "Tên dòng", before: "Cũ", after: "Mới" },
      { key: "category_id", label: "Danh mục", before: "—", after: "Treo tường" },
    ]);
  });

  it("tạo: mọi trường có giá trị", () => {
    const rows = diffFields("create", null, { brand_id: "b1", name: "Z", mpn_prefixes: ["A", "B"] }, names);
    expect(rows.map((r) => [r.label, r.before, r.after])).toEqual([
      ["Thương hiệu", "—", "Daikin"],
      ["Tên dòng", "—", "Z"],
      ["Tiền tố MPN", "—", "A, B"],
    ]);
  });

  it.each(["delete", "restore"] as const)("%s: nội dung hiện tại, bỏ cột hệ thống", (action) => {
    const rows = diffFields(action, before, null, names);
    expect(rows.map((r) => r.key)).toEqual(["brand_id", "code", "name", "tier_rank", "mpn_prefixes"]);
    expect(rows.every((r) => r.after === null)).toBe(true);
  });
});
