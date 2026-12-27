import { beforeEach, describe, expect, it, vi } from "vitest";

import type { News, NewsFilter } from "../../domain";

let rows: News[] = [];
const calls: NewsFilter[] = [];
vi.mock("../../presentation/actions", () => ({
  getNewsAction: vi.fn(async (f: NewsFilter) => {
    calls.push(f);
    const data = rows
      .filter((n) => n.id !== f.excludeId && (!f.categoryId || n.categoryId === f.categoryId))
      .slice(0, f.limit);
    return { data, error: null };
  }),
}));

import { getRelatedNews } from "../getRelatedNews";

const news = (id: string, categoryId: string | null = null) => ({ id, categoryId }) as News;
const before = (current: News) => {
  const same = current.categoryId ? rows.filter((n) => n.categoryId === current.categoryId && n.id !== current.id) : [];
  const rest = rows.filter((n) => n.id !== current.id && (!current.categoryId || n.categoryId !== current.categoryId));
  return [...same, ...rest].slice(0, 3);
};

beforeEach(() => {
  calls.length = 0;
});

describe("bài viết liên quan (elc-temp#417)", () => {
  const cases: [string, (string | null)[]][] = [
    ["không danh mục", [null, null, null, null, null]],
    ["đủ ba bài cùng danh mục", ["b", "a", "a", "b", "a", "a"]],
    ["thiếu, bù bằng bài khác", ["a", "a", "b", "a", "b", "b", "b"]],
    ["không có bài cùng danh mục", ["a", "b", "b", null, "b"]],
    ["ít hơn ba bài", [null, null]],
  ];

  it.each(cases)("%s: chọn đúng bài như khi tải toàn bộ, mỗi truy vấn tối đa 3 bài", async (_, categories) => {
    rows = categories.map((c, i) => news(`n${i}`, c));
    for (const current of rows) {
      expect((await getRelatedNews(current)).map((n) => n.id)).toEqual(before(current).map((n) => n.id));
    }
    expect(calls.every((f) => f.limit === 3 && f.isPublished === true)).toBe(true);
  });
});
