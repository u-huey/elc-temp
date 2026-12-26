import { describe, expect, it } from "vitest";

import type { ProductFormValues } from "../productFormValues";
import { withoutUnchangedTree } from "../productTree";

const variant = {
  mpn: "A", sku: "a", gtin: "", isDefault: true, isComponentOnly: false, stockStatus: "in_stock" as const,
  originalPrice: 100, salePrice: 0, discountPercent: 0, weight: null, isActive: true, orderIndex: 0,
  optionSelections: [], components: [],
};
const saved = { name: "Máy", options: [], variants: [variant] } as unknown as ProductFormValues;

describe("withoutUnchangedTree", () => {
  it("bỏ cây biến thể không đổi để Go giữ nguyên giá vốn", () => {
    const next = { ...saved, name: "Mới" };
    expect(withoutUnchangedTree(saved, next)).toEqual({ name: "Mới" });
  });

  it("giữ cả options và variants khi giá đổi", () => {
    const next = { ...saved, variants: [{ ...variant, originalPrice: 200 }] };
    expect(withoutUnchangedTree(saved, next)).toEqual(next);
  });
});
