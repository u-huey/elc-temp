import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/modules/auth/presentation/components/MagicLinkClient", () => ({
  MagicLinkClient: () => <h1>Đang đăng nhập</h1>,
}));

import MagicLinkPage from "../page";

async function html(): Promise<string> {
  return renderToStaticMarkup(MagicLinkPage());
}

describe("/magic-link: landmark", () => {
  it("đúng một <main> bọc <h1>", async () => {
    const out = await html();
    expect(out.match(/<main[\s>]/g)).toHaveLength(1);
    expect(out).toMatch(/<main[^>]*>.*<h1>/);
  });
});
