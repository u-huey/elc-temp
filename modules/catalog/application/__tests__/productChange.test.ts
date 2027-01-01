import { describe, expect, it } from "vitest";

import { productChangeRows } from "../productChange";

const before = {
  name: "Máy", name_align: "left", slug: "may", category_id: "c1", brand_id: "b1", product_line_id: null,
  description: null, images: [], highlights: [], is_featured: false, order_index: 0, meta_title: null, meta_description: null,
  options: [],
  variants: [{ mpn: "A", sku: "a", gtin: null, is_default: true, is_component_only: false, stock_status: "in_stock", original_price: 1000000, sale_price: null, discount_percent: 0, weight: null, is_active: true, order_index: 0, option_selections: [], components: [] }],
  attribute_values: [{ attribute_definition_id: "d1", value_number: 9000 }],
  status: "published", updated_at: "x", deleted_at: null,
};
const names = { categoryId: { c1: "Máy lạnh" }, brandId: { b1: "Daikin" }, attributes: { d1: "Công suất" } };

describe("productChangeRows", () => {
  it("sửa: chỉ trường đổi, giá và thông số đọc được bằng tên", () => {
    const rows = productChangeRows("update", before, {
      name: "Máy", category_id: "c1",
      attribute_values: [{ attribute_definition_id: "d1", value_number: 12000 }],
      variants: [{ mpn: "A", sku: "a", is_default: true, is_component_only: false, stock_status: "in_stock", original_price: 2000000, discount_percent: 0, is_active: true, order_index: 0 }],
    }, names);
    expect(rows.map((r) => r.label)).toEqual(["Biến thể", "Thông số"]);
    expect(rows[0].before[0]).toContain("1.000.000");
    expect(rows[0].after[0]).toContain("2.000.000");
    expect(rows[1]).toMatchObject({ before: ["Công suất: 9000"], after: ["Công suất: 12000"] });
  });

  it("sửa một thông số thì không liệt kê thông số giữ nguyên", () => {
    const kept = { attribute_definition_id: "d2", value_text: "R32" };
    const rows = productChangeRows(
      "update",
      { ...before, attribute_values: [kept, ...before.attribute_values] },
      { attribute_values: [{ attribute_definition_id: "d1", value_number: 12000 }, kept] },
      names,
    );
    expect(rows).toMatchObject([{ label: "Thông số", before: ["Công suất: 9000"], after: ["Công suất: 12000"] }]);
  });

  it("khác nhau mỗi khoảng trắng đầu cuối thì không tính là đổi", () => {
    const images = (alt: string) => [{ url: "a.webp", alt }];
    expect(productChangeRows("update", { ...before, images: images("Máy ") }, { images: images("Máy") }, names)).toEqual([]);
  });

  describe("biến thể theo MPN", () => {
    const set = (...parts: [string, number][]) => [
      ...parts.map(([mpn]) => ({ ...before.variants[0], mpn, sku: "", is_default: false })),
      { ...before.variants[0], mpn: "BO", sku: "", components: parts.map(([, quantity], component_index) => ({ component_index, quantity, role: "indoor" })) },
    ];

    it("bỏ một biến thể: bộ gọi thành phần bằng mã, biến thể bị bỏ được nêu riêng", () => {
      const [row] = productChangeRows("update", { ...before, variants: set(["X", 1], ["Y", 2]) }, { variants: set(["Y", 2]) }, names);
      expect(row.removed).toEqual(["X"]);
      expect(row.before.find((line) => line.startsWith("BO"))).toContain("gồm X × 1 (indoor) · gồm Y × 2 (indoor)");
      expect(row.after).toEqual([expect.stringContaining("gồm Y × 2 (indoor)")]);
    });

    it("bỏ biến thể không thuộc bộ nào thì bộ không bị tính là đổi", () => {
      const spare = { ...before.variants[0], mpn: "LE", sku: "", is_default: false };
      const [row] = productChangeRows("update", { ...before, variants: [spare, ...set(["Y", 2]).map((v) => ({ ...v, components: v.components.map((c) => ({ ...c, component_index: 1 })) }))] }, { variants: set(["Y", 2]) }, names);
      expect(row).toMatchObject({ removed: ["LE"], before: [expect.stringMatching(/^LE /)], after: ["Các mục còn lại giữ nguyên."] });
    });

    it("không bỏ biến thể nào thì không báo mất giá vốn", () => {
      const [row] = productChangeRows("update", { ...before, variants: set(["X", 1]) }, { variants: set(["X", 3]) }, names);
      expect(row.removed).toBeUndefined();
    });
  });

  it("tạo: mọi trường đã điền, danh mục bằng tên", () => {
    const rows = productChangeRows("create", null, { name: "Mới", category_id: "c1", brand_id: "b1" }, names);
    expect(rows.map((r) => [r.label, r.after])).toEqual([["Tên", ["Mới"]], ["Danh mục", ["Máy lạnh"]], ["Thương hiệu", ["Daikin"]]]);
  });

  it.each(["delete", "restore", "archive", "unarchive"] as const)("%s: hiện nội dung đang có", (action) => {
    const rows = productChangeRows(action, before, null, names);
    expect(rows.find((r) => r.label === "Tên")!.after).toEqual(["Máy"]);
  });
});
