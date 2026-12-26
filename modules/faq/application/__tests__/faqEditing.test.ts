import { describe, expect, it } from "vitest";

import {
  ANSWER_MAX,
  QUESTION_MAX,
  faqIssue,
  isFaqDirty,
  nextOrderIndex,
  swapIds,
} from "../faqEditing";

const faq = (id: string, orderIndex: number) => ({ id, orderIndex });

describe("faqIssue", () => {
  it("cần cả câu hỏi và câu trả lời (bỏ khoảng trắng)", () => {
    expect(faqIssue({ question: "  ", answer: "x" })).toMatch(/câu hỏi/i);
    expect(faqIssue({ question: "x", answer: " \n " })).toMatch(/câu trả lời/i);
    expect(faqIssue({ question: "Hỏi?", answer: "Đáp." })).toBeNull();
  });
  it("chặn quá dài", () => {
    expect(
      faqIssue({ question: "a".repeat(QUESTION_MAX + 1), answer: "x" }),
    ).toMatch(/quá/);
    expect(
      faqIssue({ question: "x", answer: "a".repeat(ANSWER_MAX + 1) }),
    ).toMatch(/quá/);
    expect(
      faqIssue({
        question: "a".repeat(QUESTION_MAX),
        answer: "a".repeat(ANSWER_MAX),
      }),
    ).toBeNull();
  });
});

describe("isFaqDirty", () => {
  const saved = { question: "Hỏi?", answer: "Đáp.", isPublished: true };
  it("giống bản đã lưu (kể cả khác khoảng trắng hai đầu) thì không dirty", () => {
    expect(
      isFaqDirty(
        { question: " Hỏi? ", answer: "Đáp.\n", isPublished: true },
        saved,
      ),
    ).toBe(false);
  });
  it("khác nội dung hoặc trạng thái hiện thì dirty", () => {
    expect(isFaqDirty({ ...saved, answer: "Khác" }, saved)).toBe(true);
    expect(isFaqDirty({ ...saved, isPublished: false }, saved)).toBe(true);
  });
});

describe("nextOrderIndex", () => {
  it("rỗng thì 0, có thì lớn nhất + 1 (không dùng độ dài vì thứ tự có thể thưa)", () => {
    expect(nextOrderIndex([])).toBe(0);
    expect(nextOrderIndex([faq("a", 0), faq("b", 5)])).toBe(6);
  });
});

describe("swapIds", () => {
  const list = [faq("a", 0), faq("b", 0), faq("c", 0)];
  it("trả về cả danh sách id theo thứ tự mới", () => {
    expect(swapIds(list, 1, -1)).toEqual(["b", "a", "c"]);
    expect(swapIds(list, 1, 1)).toEqual(["a", "c", "b"]);
  });
  it("ra ngoài biên thì không làm gì", () => {
    expect(swapIds(list, 0, -1)).toBeNull();
    expect(swapIds(list, 2, 1)).toBeNull();
  });
});
