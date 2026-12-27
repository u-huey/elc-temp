import { describe, expect, it, vi } from "vitest";

const calls = vi.hoisted(() => ({ projects: undefined as unknown, news: undefined as unknown, removed: false, short: undefined as string | undefined }));
const row = (slug: string, title: string) => ({ slug, title, name: title, shortTitle: calls.short });
vi.mock("@/modules/service/presentation/actions", () => ({ getServicesAction: async () => { return { data: calls.removed ? [] : [row("lap", "Lắp \n đặt")], error: null }; } }));
vi.mock("@/modules/project/presentation/actions", () => ({ getProjectsAction: async (f: unknown) => { calls.projects = f; return { data: [row("du-an-1", "Dự án 1")], error: null }; } }));
vi.mock("@/modules/news/presentation/actions", () => ({ getNewsAction: async (f: unknown) => { calls.news = f; return { data: [row("moi", "Bài mới")], error: null }; } }));
vi.mock("@/modules/branch/presentation/actions", () => ({ getBranchesAction: async () => { return { data: [], error: "API hỏng" }; } }));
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

  it("dự án có tên rút gọn, giữ tên đầy đủ; tin giữ nguyên", async () => {
    const title = "Điện máy ELC hoàn thành hệ thống điều hòa cho quán cà phê";
    const projects = await getSiteDirectory({ group: "projects", href: "/du-an/cu", title });
    expect(projects.find((g) => g.label === "Dự án")?.items.at(-1)).toEqual({ href: "/du-an/cu", title, short: "Điều hòa cho quán cà phê" });
    const news = await getSiteDirectory({ group: "news", href: "/tin-tuc/cu", title });
    expect(news.find((g) => g.label === "Tin tức")?.items.at(-1)).toEqual({ href: "/tin-tuc/cu", title });
  });

  it("bài vừa gỡ biến khỏi danh sách ngay lần tải kế tiếp", async () => {
    const current = { group: "services", href: "/dich-vu/rieng", title: "Riêng" } as const;
    expect((await getSiteDirectory(current))[0].items.map((i) => i.href)).toEqual(["/dich-vu/lap", "/dich-vu/rieng"]);
    calls.removed = true;
    expect((await getSiteDirectory(current))[0].items.map((i) => i.href)).toEqual(["/dich-vu/rieng"]);
  });

  it("tên ngắn admin gõ thay cho tên đầy đủ và thay cho tên tự rút gọn", async () => {
    const title = "Điện máy ELC hoàn thành hệ thống điều hòa cho quán cà phê";
    const projects = await getSiteDirectory({ group: "projects", href: "/du-an/cu", title, shortTitle: "Quán cà phê" });
    expect(projects.find((g) => g.label === "Dự án")?.items.at(-1)).toEqual({ href: "/du-an/cu", title, short: "Quán cà phê" });
    calls.short = "Ngắn";
    calls.removed = false;
    const groups = await getSiteDirectory({ group: "news", href: "/tin-tuc/moi", title: "Bài mới" });
    expect(groups.map((g) => g.items[0].short)).toEqual(["Ngắn", "Ngắn", "Ngắn", "Ngắn"]);
    calls.short = undefined;
  });
});
