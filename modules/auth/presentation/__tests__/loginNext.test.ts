// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";

const jar = vi.hoisted(() => {
  process.env.GO_API_URL = "http://go.test";
  return new Map<string, string>();
});

vi.mock("next/headers", () => ({
  headers: async () => new Headers(),
  cookies: async () => ({
    get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
    set: (name: string, value: string) => void jar.set(name, value),
    delete: (name: string) => void jar.delete(name),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { LOGIN_NEXT_COOKIE } from "@/shared/lib/auth/login-next";

import { googleLoginAction, verifyMagicLinkCodeAction, verifyMagicLinkTokenAction } from "../actions";

const goAnswers = (status: number, role = "user") =>
  vi.stubGlobal("fetch", async () =>
    Response.json({ user: { id: "1", role }, access_token: "a", refresh_token: "r", expires_in: 900 }, { status }),
  );

beforeEach(() => {
  jar.clear();
  jar.set(LOGIN_NEXT_COOKIE, "/admin/ket-noi?request=r1");
});

describe("đăng nhập xong quay lại trang đang mở dở", () => {
  it.each([
    ["Google", () => googleLoginAction("code")],
    ["mã trong email", () => verifyMagicLinkCodeAction({ email: "a@example.com", code: "123456" })],
    ["link trong email", () => verifyMagicLinkTokenAction("token")],
  ])("%s: về đúng trang, cookie dùng một lần", async (_, login) => {
    goAnswers(200);
    expect((await login()).redirectTo).toBe("/admin/ket-noi?request=r1");
    expect(jar.has(LOGIN_NEXT_COOKIE)).toBe(false);
  });

  it("cookie bị sửa thành trang ngoài thì về /admin", async () => {
    jar.set(LOGIN_NEXT_COOKIE, "//evil.example");
    goAnswers(200);
    expect((await googleLoginAction("code")).redirectTo).toBe("/admin");
  });

  it("member về trang chủ", async () => {
    goAnswers(200, "member");
    expect((await googleLoginAction("code")).redirectTo).toBe("/");
  });

  it("đăng nhập hỏng thì không chuyển trang và giữ cookie để thử lại", async () => {
    goAnswers(401);
    expect((await googleLoginAction("code")).redirectTo).toBeNull();
    expect(jar.has(LOGIN_NEXT_COOKIE)).toBe(true);
  });
});
