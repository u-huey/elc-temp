import { beforeEach,describe,expect,it,vi } from "vitest";

const state = vi.hoisted(() => ({ user: null as null | { id: string; role: string } }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`REDIRECT ${to}`);
  },
}));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => state.user }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/admin-users", () => ({ UsersManagement: () => null }));
vi.mock("@/modules/admin-users/presentation/components/UsersRex", () => ({
  UsersRex: () => null,
  UsersRexSkeleton: () => null,
}));

import { UsersRex } from "@/modules/admin-users/presentation/components/UsersRex";
import UsersPage from "../page";

const page = () => UsersPage({ searchParams: Promise.resolve({}) });

describe("/admin/users: quyền (#171, #236)", () => {
  beforeEach(() => {
    state.user = { id: "u1", role: "admin" };
  });

  it("chưa đăng nhập: về /login", async () => {
    state.user = null;
    await expect(page()).rejects.toThrow("REDIRECT /login");
  });

  it("vai user: về /admin", async () => {
    state.user = { id: "u1", role: "user" };
    await expect(page()).rejects.toThrow("REDIRECT /admin");
  });

  it("trang mới, biết ai là mình", async () => {
    const el = (await page()).props.children;
    expect(el.type).toBe(UsersRex);
    expect(el.props.currentUserId).toBe("u1");
  });
});
