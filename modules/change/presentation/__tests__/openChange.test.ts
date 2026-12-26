import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/lib/go-api", () => ({ authHeaders: async () => ({}) }));

const item = (status: string) => ({ id: "c1", status, action: "update", requested_by_name: "Lan", authors: ["u1"], reason: "Sai tên" });
const reply = (status: number, body: unknown) => {
  const fetch = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetch);
  return fetch;
};

async function lookup() {
  vi.resetModules();
  vi.stubEnv("GO_API_URL", "http://go");
  return (await import("../openChange")).getOpenChange("product_line", "l1");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("getOpenChange", () => {
  it.each(["pending", "rejected"])("trả yêu cầu đang %s", async (status) => {
    const fetch = reply(200, { items: [item(status)], total: 1 });
    expect(await lookup()).toEqual({ id: "c1", status, action: "update", requestedByName: "Lan", authors: ["u1"], reason: "Sai tên" });
    expect(fetch.mock.calls[0]).toContain(
      "http://go/changes?entity_type=product_line&entity_id=l1&limit=1",
    );
  });

  it("bỏ qua yêu cầu đã đóng", async () => {
    reply(200, { items: [item("applied")], total: 1 });
    expect(await lookup()).toBeNull();
  });

  it("API cũ chưa có /changes thì coi như không có", async () => {
    reply(404, {});
    expect(await lookup()).toBeNull();
  });

  it.each([500, 401])("API trả %s thì coi là khoá", async (status) => {
    reply(status, {});
    expect(await lookup()).toMatchObject({ unknown: true, id: "" });
  });

  it("mất kết nối thì coi là khoá", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => Promise.reject(new Error("down"))));
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await lookup()).toMatchObject({ unknown: true });
  });
});
