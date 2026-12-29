import { describe, expect, it } from "vitest";

import { firstUnique, labelScore, newestFirst, rankByLabels, systemLabels } from "../rank";

describe("xếp theo nhãn", () => {
  const current = ["he:may-lanh", "hang:daikin", "chu-de:ma-loi", "khong-gian:nha-o"];

  it("hệ nặng hơn chủ đề, chủ đề hơn hãng, hãng hơn không gian", () => {
    const scores = current.map((label) => labelScore(current, [label]));
    expect(scores).toEqual([8, 2, 4, 1]);
  });

  it("trùng nhiều hệ vẫn chỉ tính một lần", () => {
    const many = ["he:treo-tuong", "he:am-tran", "he:giau-tran"];
    expect(labelScore(many, many)).toBe(8);
  });

  it("bỏ mục không trùng, giữ thứ tự mới trước khi bằng điểm", () => {
    const items = [
      { id: "cu", createdAt: "2026-01-01", labels: ["hang:daikin"] },
      { id: "moi", createdAt: "2026-02-01", labels: ["hang:daikin"] },
      { id: "he", createdAt: "2025-01-01", labels: ["he:may-lanh"] },
      { id: "khac", createdAt: "2026-03-01", labels: ["hang:lg"] },
    ];
    expect(rankByLabels(current, newestFirst(items), (i) => i.labels).map((i) => i.id)).toEqual(["he", "moi", "cu"]);
  });

  it("lấp chỗ trống bằng danh sách dự phòng, không lặp", () => {
    expect(firstUnique(3, [{ id: "a" }], [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }]).map((i) => i.id)).toEqual(["a", "b", "c"]);
  });

  it("suy hệ từ danh mục", () => {
    expect(systemLabels(["1"], [{ id: "1", slug: "may-lanh" }, { id: "2", slug: "khac" }])).toEqual(["he:may-lanh"]);
  });
});
