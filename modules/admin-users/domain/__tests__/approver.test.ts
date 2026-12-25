import { describe, expect, it } from "vitest";

import { canToggleApprover } from "../types";

const user = (role: "member" | "admin", status: "active" | "disabled", canApprove?: boolean) => ({
  role,
  status,
  canApprove,
});

describe("canToggleApprover", () => {
  it("chỉ super_admin thấy công tắc", () => {
    for (const role of ["admin", "user", "member"] as const) {
      expect(canToggleApprover(role, user("admin", "active", false))).toBe(false);
    }
    expect(canToggleApprover("super_admin", user("admin", "active", false))).toBe(true);
  });

  it("chỉ cấp cho nhân sự đang hoạt động", () => {
    expect(canToggleApprover("super_admin", user("member", "active", false))).toBe(false);
    expect(canToggleApprover("super_admin", user("admin", "disabled", false))).toBe(false);
  });

  it("API cũ không có can_approve thì ẩn", () => {
    expect(canToggleApprover("super_admin", user("admin", "active"))).toBe(false);
  });
});
