// @vitest-environment node
import { describe, expect, it } from "vitest";

import { isLoopbackHost, isMcpId, parseConsentRequest, safeRedirectUrl, scopeTexts } from "../consent";

describe("safeRedirectUrl", () => {
  it.each([
    "https://claude.ai/api/mcp/auth_callback?code=a%2Bb&state=s",
    "http://localhost:52817/callback?code=a",
    "http://127.0.0.1:8080/cb",
    "http://[::1]:8080/cb",
  ])("mở %s", (url) => {
    expect(safeRedirectUrl(url)).toBe(url);
  });

  it.each([
    "javascript:alert(1)",
    " JavaScript:alert(1)",
    "java\nscript:alert(1)",
    "data:text/html,<script>alert(1)</script>",
    "http://evil.example/cb",
    "http://localhost.evil.example/cb",
    "http://localhost@evil.example/cb",
    "https://claude.ai@evil.example/cb",
    "file:///etc/passwd",
    "cursor://callback",
    "//evil.example",
    "/admin",
    "",
    null,
    undefined,
  ])("chặn %s", (url) => {
    expect(safeRedirectUrl(url)).toBeNull();
  });
});

describe("isMcpId", () => {
  it("chỉ nhận mã, không nhận đường dẫn chen vào API", () => {
    expect(isMcpId("Ab_9-z")).toBe(true);
    for (const id of ["", "..", "a/approve", "a?x=1", "a%2F", "a".repeat(129), ["a"]]) expect(isMcpId(id)).toBe(false);
  });
});

describe("isLoopbackHost", () => {
  it("nhận máy này kèm cổng, không nhận tên miền giống", () => {
    expect(["localhost:52817", "127.0.0.1", "[::1]:80"].every(isLoopbackHost)).toBe(true);
    expect(["claude.ai", "localhost.evil.example", ""].some(isLoopbackHost)).toBe(false);
  });
});

describe("parseConsentRequest", () => {
  const row = { client_name: "Claude", redirect_host: "claude.ai", scopes: ["elc.read"], expires_at: "2027-01-01T10:00:00Z" };

  it("đọc đúng hợp đồng", () => {
    expect(parseConsentRequest(row)).toEqual({
      clientName: "Claude",
      redirectHost: "claude.ai",
      scopes: ["elc.read"],
      expiresAt: "2027-01-01T10:00:00Z",
    });
  });

  it("thiếu tên miền, quyền hoặc hạn thì không hiện nút cho phép", () => {
    for (const bad of [null, {}, { ...row, redirect_host: "" }, { ...row, scopes: null }, { ...row, expires_at: "x" }]) {
      expect(parseConsentRequest(bad)).toBeNull();
    }
  });
});

it("quyền lạ hiện nguyên mã, không gọi là chỉ đọc", () => {
  const labels = (...scopes: string[]) => scopeTexts(scopes).map((scope) => scope.label);
  expect(labels("elc.read", "elc.la")).toEqual(["Chỉ đọc", "elc.la"]);
  expect(labels("elc.read", "elc.write")).toEqual(["Đọc", "Gửi đề xuất"]);
});
