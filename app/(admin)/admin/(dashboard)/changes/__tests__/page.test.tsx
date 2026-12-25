import { describe, expect, it, vi } from "vitest";

const user = vi.fn();
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: () => user() }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/change/presentation/components/ChangesRex", () => ({
  ChangesRex: () => null,
  ChangesRexSkeleton: () => null,
}));

import ChangesPage from "../page";

const page = () => ChangesPage({ searchParams: Promise.resolve({}) });

describe("/admin/changes", () => {
  it.each([{ canApprove: false }, {}])("chặn người không duyệt được %o", async (u) => {
    user.mockResolvedValue(u);
    await expect(page()).rejects.toThrow("redirect:/admin");
  });

  it("người duyệt vào được", async () => {
    user.mockResolvedValue({ canApprove: true });
    await expect(page()).resolves.toBeTruthy();
  });
});
