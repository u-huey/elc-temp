import { expect, it } from "vitest";

import nextConfig from "@/next.config";

it("trang admin không cho trang khác nhúng vào khung", async () => {
  const rules = await nextConfig.headers?.();
  expect(rules).toContainEqual({
    source: "/admin/:path*",
    headers: [
      { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
      { key: "X-Frame-Options", value: "DENY" },
    ],
  });
});
