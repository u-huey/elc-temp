// @vitest-environment node
import { describe, expect, it } from "vitest";

import { internalPath, loginDestination } from "../login-next";

describe("internalPath: chỉ nhận đường dẫn nội bộ", () => {
  it.each(["/admin", "/admin/ket-noi?request=abc_-123", "/admin/products?q=m%C3%A1y&page=2"])("nhận %s", (path) => {
    expect(internalPath(path)).toBe(path);
  });

  it.each([
    ["rỗng", ""],
    ["thiếu", undefined],
    ["URL tuyệt đối", "https://evil.example/admin"],
    ["javascript:", "javascript:alert(1)"],
    ["không có / đầu", "admin"],
    ["//host", "//evil.example"],
    ["///host", "///evil.example"],
    ["/\\host", "/\\evil.example"],
    ["\\ ở giữa", "/admin\\..\\evil"],
    ["tab trước /", "/\t/evil.example"],
    ["xuống dòng", "/\n/evil.example"],
    ["CRLF", "/admin\r\nSet-Cookie: a=b"],
    ["NUL", "/admin\0"],
    ["DEL", "/admin\x7f"],
    ["khoảng trắng đầu", " //evil.example"],
    ["quá dài", `/${"a".repeat(3000)}`],
  ])("chặn %s", (_, value) => {
    expect(internalPath(value)).toBeNull();
  });
});

describe("loginDestination", () => {
  it("nhân viên về trang đang mở dở, không có thì về /admin", () => {
    expect(loginDestination("user", "/admin/ket-noi?request=r1")).toBe("/admin/ket-noi?request=r1");
    expect(loginDestination("super_admin", undefined)).toBe("/admin");
    expect(loginDestination("admin", "//evil.example")).toBe("/admin");
  });

  it("member luôn về trang chủ", () => {
    expect(loginDestination("member", "/admin/ket-noi?request=r1")).toBe("/");
  });
});
