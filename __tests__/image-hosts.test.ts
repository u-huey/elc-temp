import { hasRemoteMatch } from "next/dist/shared/lib/match-remote-pattern";
import nextConfig from "@/next.config";
import { expect, it } from "vitest";

it.each([
  "https://img.dienmayelc.com.vn/products/a.webp",
  "https://pub-d68f2955d9cf48a697d203e342f5ac2b.r2.dev/products/a.webp",
])("next/image accepts %s", (url) => {
  expect(hasRemoteMatch([], nextConfig.images!.remotePatterns!, new URL(url))).toBe(true);
});
