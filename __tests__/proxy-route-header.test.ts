import { beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest, NextResponse } from "next/server";

const sharedProxy = vi.fn();
vi.mock("@/shared/proxy", () => ({ proxy: (r: NextRequest) => sharedProxy(r) }));
vi.mock("@/shared/lib/attribution-capture", () => ({ captureAttribution: vi.fn() }));

const routeRequest = vi.fn();
let note: string | null = null;
vi.mock("@/shared/lib/routing/route", async (original) => ({
  ...(await original<typeof import("@/shared/lib/routing/route")>()),
  routeWithNote: (r: NextRequest) => ({ response: routeRequest(r), note }),
}));

import { proxy } from "@/proxy";

const req = (path: string) => new NextRequest(`https://dienmayelc.com.vn${path}`);

beforeEach(() => {
  routeRequest.mockReset().mockReturnValue(null);
  note = null;
  sharedProxy.mockReset();
  sharedProxy.mockImplementation(async () => NextResponse.next());
});

describe("proxy, x-elc-route", () => {
  it("names a path that cannot be decoded 400;bad-encoding, and only with a note", async () => {
    note = "pass;unknown;v=abc";
    const bad = await proxy(req("/%E0%A4%A"));
    expect([bad.status, bad.headers.get("x-elc-route")]).toEqual([400, "400;bad-encoding;v=abc"]);
    note = null;
    expect((await proxy(req("/%E0%A4%A"))).headers.get("x-elc-route")).toBeNull();
  });

  it("lets the answer through when the header cannot be set", async () => {
    note = "pass;live;v=abc";
    const frozen = new NextResponse("ok");
    vi.spyOn(frozen.headers, "set").mockImplementation(() => {
      throw new TypeError("immutable");
    });
    sharedProxy.mockResolvedValue(frozen);
    expect(await proxy(req("/san-pham/abc"))).toBe(frozen);
  });
});
