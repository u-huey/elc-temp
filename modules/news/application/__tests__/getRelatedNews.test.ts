import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

import { pickRelatedNews, type NewsCard } from "../getRelatedNews";

const card = (id: string, day: number, topicId?: string, familyId = topicId): NewsCard => ({
  id,
  slug: id,
  title: id,
  images: [],
  createdAt: `2026-01-${String(day).padStart(2, "0")}`,
  topicId,
  familyId,
});

const cards = [
  card("moi-nhat", 9, "c-ro"),
  card("cung-nhom", 8, "c-at", "g-ml"),
  card("cung-cu", 2, "c-tt", "g-ml"),
  card("cung-moi", 5, "c-tt", "g-ml"),
  card("khong-ro", 7),
  card("dang-xem", 6, "c-tt", "g-ml"),
];
const ids = (id: string) => pickRelatedNews(id, cards).map((n) => n.id);

describe("bài viết liên quan", () => {
  it("cùng chủ đề trước, rồi cùng nhóm, mới trước", () => {
    expect(ids("dang-xem")).toEqual(["cung-moi", "cung-cu", "cung-nhom"]);
  });

  it("thiếu thì bù bài mới nhất", () => {
    expect(ids("moi-nhat")).toEqual(["cung-nhom", "khong-ro", "dang-xem"]);
  });

  it("bài không nhắc gì lấy bài mới nhất", () => {
    expect(ids("khong-ro")).toEqual(["moi-nhat", "cung-nhom", "dang-xem"]);
  });
});
