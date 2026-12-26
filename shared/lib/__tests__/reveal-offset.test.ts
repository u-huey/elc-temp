import { describe, expect, it } from "vitest";

import { revealLine, revealOffset } from "@/shared/lib/reveal-offset";

const box = { top: 78, bottom: 373 };

describe("revealOffset", () => {
  it("đã nằm trong vùng thấy (trừ lề) thì không cuộn", () => {
    expect(revealOffset(box, { top: 200, bottom: 260 }, 16)).toBe(0);
  });

  it("bị che phía dưới (ô Thứ tự khi bàn phím mở) thì cuộn xuống vừa đủ", () => {
    expect(revealOffset(box, { top: 532, bottom: 568 }, 16)).toBe(568 - (373 - 16));
  });

  it("bị khuất phía trên thì cuộn lên", () => {
    expect(revealOffset(box, { top: 40, bottom: 80 }, 16)).toBe(40 - (78 + 16));
  });

  it("cao hơn vùng thấy thì ưu tiên đầu ô", () => {
    expect(revealOffset(box, { top: 300, bottom: 700 }, 16)).toBe(300 - (78 + 16));
  });
});

describe("revealLine", () => {
  const lines = [0, 24, 60, 96, 132, 168, 204, 240, 276, 312];
  const row = (top: number) => ({ top, bottom: top + 36 });

  it("bài đang xem còn nằm trọn trong vùng thấy, kể cả sát mép, thì không cuộn", () => {
    expect(revealLine(lines, row(0), 0, 100)).toBeNull();
    expect(revealLine(lines, row(60), 0, 100)).toBeNull();
  });

  it("nằm ngoài vùng thấy thì cuộn tới đầu một dòng, không dừng giữa dòng", () => {
    const top = revealLine(lines, row(240), 0, 100)!;
    expect(lines).toContain(top);
    expect(top).toBeLessThanOrEqual(240);
    expect(top + 100).toBeGreaterThanOrEqual(276);
  });

  it("nằm phía trên vùng thấy cũng cuộn về đầu dòng", () => {
    expect(revealLine(lines, row(24), 200, 100)).toBe(0);
  });
});
