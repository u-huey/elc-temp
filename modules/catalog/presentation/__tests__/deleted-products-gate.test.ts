import { describe, expect, it, vi } from "vitest";

const user = vi.hoisted(() => ({ role: "user" }));
const api = vi.hoisted(() => ({ pool: false }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
  useRouter: () => ({}),
}));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => user }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/catalog/presentation/actions", () => ({
  getDeletedProductsAction: async () => ({ data: [], error: null }),
  usesReviewPoolAction: async () => api.pool,
}));
vi.mock("@/modules/catalog/presentation/components/deleted-products-list", () => ({ DeletedProductsList: () => null }));

import { DeletedProductsRex } from "../components/DeletedProductsRex";

describe("sản phẩm đã xoá", () => {
  it("nhân viên bị đưa về danh sách", async () => {
    user.role = "user";
    await expect(DeletedProductsRex()).rejects.toThrow("redirect:/admin/products");
  });

  it("API mới: nhân viên xem được vì khôi phục phải qua duyệt", async () => {
    user.role = "user";
    api.pool = true;
    await expect(DeletedProductsRex()).resolves.toBeTruthy();
    api.pool = false;
  });

  it("admin xem được", async () => {
    user.role = "admin";
    await expect(DeletedProductsRex()).resolves.toBeTruthy();
  });
});
