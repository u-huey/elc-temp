import { describe, expect, it } from "vitest";

import { productLineDraft } from "../draft";

describe("productLineDraft", () => {
  it("yêu cầu sửa: mã và thương hiệu lấy từ bản gốc, còn lại từ bản gửi", () => {
    const draft = productLineDraft(
      { brand_id: "b1", code: "FTKZ", name: "Cũ", tier_rank: 1, category_id: "c0" },
      { name: "Mới", tier_rank: 2, category_id: null, description: null, mpn_prefixes: null },
    );
    expect(draft).toMatchObject({
      brandId: "b1",
      code: "FTKZ",
      name: "Mới",
      tierRank: 2,
      categoryId: null,
      mpnPrefixes: [],
    });
  });

  it("yêu cầu tạo: mọi thứ từ bản gửi", () => {
    expect(productLineDraft(null, { brand_id: "b2", code: "X", name: "N" })).toMatchObject({
      brandId: "b2",
      code: "X",
      name: "N",
      tierRank: 0,
    });
  });
});
