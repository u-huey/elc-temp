import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
  redirect: () => {
    throw new Error("NEXT_REDIRECT");
  },
}));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => null }));
vi.mock("@/modules/alert-recipients/presentation/actions", () => ({
  getAlertRecipientsAction: async () => ({ data: null, error: "x" }),
}));

import AlertsPage,{ metadata } from "../page";

describe("/admin/alerts", () => {
  it("mặc định (không cookie): hiện trang, có tiêu đề", async () => {
    const el = await AlertsPage();
    expect(el).toBeTruthy();
    expect(metadata.title).toBe("Ai nhận cảnh báo");
  });
});
