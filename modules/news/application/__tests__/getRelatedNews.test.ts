import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ unstable_cache: (fn: unknown) => fn }));

import { pickRelatedNews, type NewsCard } from "../getRelatedNews";

const card = (id: string, day: number, title: string, topicId?: string): NewsCard => ({
  id,
  slug: id,
  title,
  images: [],
  createdAt: `2026-01-${String(day).padStart(2, "0")}`,
  topicId,
});

const cards = [
  card("moi-nhat", 9, "Máy lạnh Chiller cho nhà xưởng", "ml"),
  card("moi-nhi", 8, "Bao lâu nên vệ sinh máy lạnh", "ml"),
  card("loi-lg", 2, "Bảng mã lỗi máy lạnh LG", "ml"),
  card("loi-toshiba", 3, "Máy lạnh Toshiba báo lỗi 04", "ml"),
  card("remote-lg", 1, "Cách dùng remote máy lạnh LG", "ml"),
  card("ve-sinh-tu", 4, "Vệ sinh máy lạnh tủ đứng", "ml"),
  card("nuoc", 7, "Chọn lọc nước", "nuoc"),
];
const ids = (id: string) => pickRelatedNews(id, cards).map((n) => n.id);

describe("bài viết liên quan", () => {
  it("trùng từ đặc trưng (hãng, mã lỗi) đứng trước bài mới hơn", () => {
    expect(ids("loi-lg").slice(0, 2)).toEqual(["remote-lg", "loi-toshiba"]);
    expect(ids("ve-sinh-tu")[0]).toBe("moi-nhi");
  });

  it("không trùng gì thì lấy bài mới nhất", () => {
    expect(ids("nuoc")).toEqual(["moi-nhat", "moi-nhi", "ve-sinh-tu"]);
  });

  it("điều hòa và máy lạnh là một từ khoá", () => {
    expect(pickRelatedNews("x", [...cards, card("x", 5, "Vệ sinh điều hòa tủ đứng")])[0].id).toBe("ve-sinh-tu");
  });
});

describe("bài đã gán nhãn", () => {
  const tagged = (id: string, ...topicLabels: string[]) => ({ ...cards.find((c) => c.id === id)!, topicLabels });

  it("bài trùng nhãn đứng trước, chỗ còn lại theo từ khoá", () => {
    const all = cards.map((c) => (c.id === "loi-lg" ? tagged(c.id, "he:may-lanh", "hang:lg") : c.id === "nuoc" ? tagged(c.id, "he:may-lanh") : c));
    expect(pickRelatedNews("loi-lg", all).map((n) => n.id)).toEqual(["nuoc", "remote-lg", "loi-toshiba"]);
  });
});

describe("bài bằng điểm nhãn", () => {
  it("trùng từ đặc trưng trong tiêu đề đứng trước bài mới hơn", () => {
    const all = cards.map((c) => ({ ...c, topicLabels: c.id === "nuoc" ? [] : ["chu-de:ve-sinh-bao-tri"] }));
    expect(pickRelatedNews("loi-lg", all).map((n) => n.id).slice(0, 2)).toEqual(["remote-lg", "loi-toshiba"]);
  });
});
