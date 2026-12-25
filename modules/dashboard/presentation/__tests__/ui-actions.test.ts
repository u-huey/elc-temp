import { beforeEach, describe, expect, it, vi } from "vitest";

const jar = vi.hoisted(() => new Map<string, string>());
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (n: string) => (jar.has(n) ? { value: jar.get(n) } : undefined),
    set: (n: string, v: string) => void jar.set(n, v),
  }),
}));

import { setAdminUiAction } from "../ui-actions";

beforeEach(() => jar.clear());

describe("công tắc giao diện admin", () => {
  it("bật bản mới đặt admin_ui=rex", async () => {
    await setAdminUiAction(true);
    expect(jar.get("admin_ui")).toBe("rex");
  });
  it("về giao diện cũ của admin đặt admin_ui=old", async () => {
    await setAdminUiAction(false);
    expect(jar.get("admin_ui")).toBe("old");
  });
});
