import { describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ projects: undefined as unknown, news: undefined as unknown }));
const row = (slug: string, title: string) => ({ slug, title, name: title });
vi.mock("@/modules/service/presentation/actions", () => ({ getServicesAction: async () => ({ data: [row("lap", "Lắp \n đặt")], error: null }) }));
vi.mock("@/modules/project/presentation/actions", () => ({ getProjectsAction: async (f: unknown) => { calls.projects = f; return { data: [row("du-an-1", "Dự án 1")], error: null }; } }));
vi.mock("@/modules/news/presentation/actions", () => ({ getNewsAction: async (f: unknown) => { calls.news = f; return { data: [row("moi", "Bài mới")], error: null }; } }));
vi.mock("@/modules/branch/presentation/actions", () => ({ getBranchesAction: async () => { throw new Error("API hỏng"); } }));
vi.mock("@/modules/page/presentation/actions", () => ({ getPagesAction: async () => ({ data: [row("gioi-thieu", "Giới thiệu")], error: null }) }));

import { getSiteDirectory } from "../getSiteDirectory";

describe("danh sách trang ở sidebar", () => {
  it("năm nhóm theo thứ tự, đường dẫn từ slug trong database, dự án và tin 5 mới nhất có Xem tất cả, nhóm lỗi thì bỏ", async () => {
    const groups = await getSiteDirectory({ group: "news", href: "/tin-tuc/moi", title: "Bài mới" });
    expect(groups.map((g) => g.label)).toEqual(["Dịch vụ", "Dự án", "Tin tức", "Về ELC"]);
    expect(groups[0].items).toEqual([{ href: "/dich-vu/lap", title: "Lắp đặt" }]);
    expect(groups[3].items).toEqual([{ href: "/gioi-thieu", title: "Giới thiệu" }]);
    expect(groups[1].all).toEqual({ href: "/du-an", label: "Xem tất cả" });
    expect(groups[2].all).toEqual({ href: "/tin-tuc", label: "Xem tất cả" });
    expect(groups[0].all).toBeUndefined();
    expect(calls.projects).toMatchObject({ isPublished: true, limit: 5, orderBy: "createdAt", orderDirection: "desc" });
    expect(calls.news).toMatchObject({ isPublished: true, limit: 5, sortBy: "created_at", sortOrder: "desc" });
    expect(groups[2].items).toHaveLength(1);
  });

  it("bài đang xem cũ hơn 5 bài mới nhất vẫn có mặt", async () => {
    const groups = await getSiteDirectory({ group: "news", href: "/tin-tuc/cu", title: "Bài cũ" });
    expect(groups.find((g) => g.label === "Tin tức")?.items.map((i) => i.href)).toEqual(["/tin-tuc/moi", "/tin-tuc/cu"]);
  });
});
