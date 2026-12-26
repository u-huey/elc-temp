/** Giới hạn ở giao diện (Go chỉ bắt buộc không rỗng). Dữ liệu thật: hỏi dài nhất 105, đáp dài nhất 423 ký tự. */
export const QUESTION_MAX = 200;
export const ANSWER_MAX = 1000;

type Draft = { question: string; answer: string };

/** Lý do chưa lưu được một câu hỏi, hoặc null nếu hợp lệ. */
export function faqIssue({ question, answer }: Draft): string | null {
  if (!question.trim()) return "Nhập câu hỏi";
  if (!answer.trim()) return "Nhập câu trả lời";
  if (question.length > QUESTION_MAX)
    return `Câu hỏi quá ${QUESTION_MAX} ký tự`;
  if (answer.length > ANSWER_MAX) return `Câu trả lời quá ${ANSWER_MAX} ký tự`;
  return null;
}

type Editable = Draft & { isPublished: boolean };

/** Khác bản đã lưu hay không; bỏ khoảng trắng hai đầu vì lúc lưu cũng cắt như vậy. */
export function isFaqDirty(draft: Editable, saved: Editable): boolean {
  return (
    draft.question.trim() !== saved.question.trim() ||
    draft.answer.trim() !== saved.answer.trim() ||
    draft.isPublished !== saved.isPublished
  );
}

type Ordered = { id: string; orderIndex: number };

/** Thứ tự cho câu hỏi mới: sau mọi câu đang có (thứ tự có thể thưa nên không dùng độ dài). */
export function nextOrderIndex(list: Ordered[]): number {
  return list.length === 0 ? 0 : Math.max(...list.map((f) => f.orderIndex)) + 1;
}

export function swapIds(list: { id: string }[], index: number, dir: -1 | 1): string[] | null {
  const j = index + dir;
  if (j < 0 || j >= list.length) return null;
  const ids = list.map((f) => f.id);
  [ids[index], ids[j]] = [ids[j], ids[index]];
  return ids;
}
