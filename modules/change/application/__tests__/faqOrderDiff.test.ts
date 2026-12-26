import { describe, expect, it } from "vitest";

import { faqOrderRows } from "../faqOrderDiff";

const before = { items: [{ id: "a", question: "Giá?" }, { id: "b", question: "Bảo hành?" }] };

describe("faqOrderRows", () => {
  it("hiện thứ tự trước và sau bằng câu hỏi", () => {
    expect(faqOrderRows(before, { ids: ["b", "a"] })).toEqual([
      { key: "order", label: "Thứ tự", before: "1. Giá?\n2. Bảo hành?", after: "1. Bảo hành?\n2. Giá?" },
    ]);
  });
});
