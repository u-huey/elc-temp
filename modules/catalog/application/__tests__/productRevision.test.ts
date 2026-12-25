import { describe, expect, it } from "vitest";

import { PRODUCT_STATUS } from "../../domain/constants";
import type { ProductFormValues } from "../productFormValues";
import { needsReview, revisionChanges, withRevision } from "../productRevision";

const variant = {
  mpn: "FTKB25",
  sku: "",
  gtin: "",
  isDefault: true,
  isComponentOnly: false,
  stockStatus: "in_stock" as const,
  originalPrice: 10000000,
  salePrice: 0,
  discountPercent: 0,
  weight: null,
  isActive: true,
  orderIndex: 0,
  optionSelections: [],
  components: [],
};
const base: ProductFormValues = {
  name: "Máy lạnh A",
  nameAlign: "left",
  slug: "may-lanh-a",
  description: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Cũ" }] }] },
  images: [{ url: "https://x/1.webp" }],
  isFeatured: false,
  orderIndex: 0,
  categoryId: "c1",
  brandId: "b1",
  metaTitle: "",
  metaDescription: "",
  productLineId: null,
  highlights: [],
  options: [],
  attributeValues: [{ attributeDefinitionId: "d1", valueText: "R32" }],
  variants: [variant],
};
const samePayload = {
  name: "Máy lạnh A",
  slug: "may-lanh-a",
  meta_title: "",
  product_line_id: null,
  attribute_values: [{ attribute_definition_id: "d1", value_text: "R32" }],
  variants: [
    {
      mpn: "FTKB25",
      is_default: true,
      is_component_only: false,
      stock_status: "in_stock",
      original_price: 10000000,
      sale_price: 0,
      discount_percent: 0,
      is_active: true,
      order_index: 0,
      option_selections: [],
      components: [],
    },
  ],
};
const names = { categoryId: { c1: "Treo tường", c2: "Âm trần" }, attributes: { d1: "Gas" } };

describe("withRevision", () => {
  it("đè các khóa có trong bản sửa, giữ nguyên khóa vắng", () => {
    const next = withRevision(base, {
      name: "Máy lạnh B",
      category_id: "c2",
      variants: [{ mpn: "FTKB35", original_price: 1, is_component_only: true, option_selections: [{ option_name: "Màu", value: "Trắng" }], components: [{ component_index: 0, quantity: 2 }] }],
    });
    expect(next.name).toBe("Máy lạnh B");
    expect(next.categoryId).toBe("c2");
    expect(next.slug).toBe("may-lanh-a");
    expect(next.variants[0]).toMatchObject({ mpn: "FTKB35", isComponentOnly: true, isActive: false, optionSelections: [{ optionName: "Màu", value: "Trắng" }], components: [{ componentIndex: 0, quantity: 2 }] });
  });
});

describe("revisionChanges", () => {
  it("bản sửa giống hệt thì không có thay đổi", () => {
    expect(revisionChanges(base, samePayload, names)).toEqual([]);
  });
  it("kể tên trường đổi, cũ và mới, id đổi thành tên", () => {
    const changes = revisionChanges(base, { ...samePayload, category_id: "c2", variants: [{ ...samePayload.variants[0], original_price: 12000000 }] }, names);
    expect(changes.map((c) => c.label)).toEqual(["Danh mục", "Biến thể"]);
    expect(changes[0]).toMatchObject({ before: ["Treo tường"], after: ["Âm trần"] });
    expect(changes[1].before[0]).toContain("10.000.000");
    expect(changes[1].after[0]).toContain("12.000.000");
  });
  it("thông số hiện theo tên", () => {
    const [change] = revisionChanges(base, { attribute_values: [{ attribute_definition_id: "d1", value_text: "R410A" }] }, names);
    expect(change).toMatchObject({ label: "Thông số", before: ["Gas: R32"], after: ["Gas: R410A"] });
  });
  it("mô tả đổi định dạng mà chữ giữ nguyên thì vẫn báo", () => {
    const description = { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Cũ", marks: [{ type: "bold" }] }] }] };
    const [change] = revisionChanges(base, { description }, names);
    expect(change.note).toMatch(/Chỉ đổi định dạng/);
  });
  it("ảnh trả đường dẫn để hiện hình", () => {
    const [change] = revisionChanges(base, { images: [{ url: "https://x/2.webp" }] }, names);
    expect(change.images).toEqual({ before: ["https://x/1.webp"], after: ["https://x/2.webp"] });
  });
});

describe("khớp cách Go áp bản sửa", () => {
  it("null là giữ nguyên, riêng mô tả và dòng sản phẩm thì xoá thật", () => {
    const payload = { name: null, category_id: null, variants: null, images: null };
    expect(revisionChanges({ ...base, productLineId: "l1" }, payload, names)).toEqual([]);
    expect(revisionChanges(base, { description: null }, names).map((c) => c.label)).toEqual(["Mô tả"]);
    const [line] = revisionChanges({ ...base, productLineId: "l1" }, { product_line_id: null }, { productLineId: { l1: "Tiêu chuẩn" } });
    expect(line).toMatchObject({ label: "Dòng sản phẩm", before: ["Tiêu chuẩn"], after: [] });
  });
  it("gửi biến thể mà không gửi tuỳ chọn thì tuỳ chọn bị xoá", () => {
    const [change] = revisionChanges({ ...base, options: [{ name: "Màu", values: ["Trắng"] }] }, { variants: samePayload.variants }, names);
    expect(change).toMatchObject({ label: "Tuỳ chọn", before: ["Màu: Trắng"], after: [] });
  });
  it("biến thể thiếu is_active là bị tắt", () => {
    const { is_active: _, ...off } = samePayload.variants[0];
    for (const sent of [off, { ...off, is_active: null }]) {
      const [change] = revisionChanges(base, { variants: [sent] }, names);
      expect(change.after[0]).toContain("đang tắt");
    }
  });
  it("giá vốn gửi kèm thì hiện", () => {
    const [change] = revisionChanges(base, { variants: [{ ...samePayload.variants[0], cost_price: 5000000 }] }, names);
    expect(change.after[0]).toContain("giá vốn 5.000.000");
  });
});

describe("không giấu nội dung", () => {
  const doc = (...content: object[]) => ({ type: "doc", content });
  const paragraph = (...content: object[]) => ({ type: "paragraph", content });
  const old = { type: "text", text: "Cũ" };

  it("ảnh, liên kết và số liệu tự động trong mô tả", () => {
    const description = doc(
      paragraph({ ...old, marks: [{ type: "link", attrs: { href: "https://x/link" } }] }),
      { type: "image", attrs: { src: "https://x/quang-cao.webp", alt: "Gọi ngay" } },
      paragraph({ type: "contentVariable", attrs: { metric: "priceMin", brandSlug: "daikin", resolvedText: null } }),
    );
    const [change] = revisionChanges(base, { description }, names);
    expect(change.after.join("\n")).toContain("https://x/link");
    expect(change.after.join("\n")).toContain("Gọi ngay");
    expect(change.after.join("\n")).toContain("priceMin daikin");
    expect(change.images?.after).toEqual(["https://x/quang-cao.webp"]);
  });
  it("chú thích, alt và ảnh cắt của bộ ảnh", () => {
    const [change] = revisionChanges(base, { images: [{ url: "https://x/1.webp", caption: "Giá rẻ", cropVariants: { "1:1": "https://x/khac.webp" } }] }, names);
    expect(change.after).toEqual(["Ảnh 1: Giá rẻ"]);
    expect(change.images?.after).toEqual(["https://x/1.webp", "https://x/khac.webp"]);
  });
});

describe("needsReview", () => {
  it("chỉ nhân viên sửa sản phẩm đang hiện hoặc ngừng bán", () => {
    expect(needsReview(PRODUCT_STATUS.PUBLISHED, "user")).toBe(true);
    expect(needsReview(PRODUCT_STATUS.ARCHIVED, "user")).toBe(true);
    expect(needsReview(PRODUCT_STATUS.DRAFT, "user")).toBe(false);
    expect(needsReview(PRODUCT_STATUS.PUBLISHED, "admin")).toBe(false);
  });
});
