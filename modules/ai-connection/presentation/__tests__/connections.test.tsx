import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/lib/go-api", () => ({ authHeaders: async () => ({ Authorization: "Bearer t" }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import { disconnectAction } from "../actions";
import { ConnectionsRex } from "../components/ConnectionsRex";

const fetchMock = vi.fn();
const connection = {
  id: "c1",
  client_name: "Claude",
  redirect_host: "claude.ai",
  scopes: ["elc.read"],
  user_name: "Người thử",
  role: "user",
  mine: false,
  created_at: "2027-01-01T02:12:00Z",
  last_used_at: null,
};
const html = async (seesEveryone = false) => renderToStaticMarkup(await ConnectionsRex({ seesEveryone }));

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("GO_API_URL", "http://go.test");
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("danh sách kết nối", () => {
  it("hiện tên miền, quyền, giờ Việt Nam và nút ngắt", async () => {
    fetchMock.mockResolvedValue(Response.json({ items: [connection] }));
    const out = await html();
    expect(out).toContain("claude.ai");
    expect(out).toContain("Chỉ đọc");
    expect(out).toContain("09:12");
    expect(out).toContain("Chưa dùng lần nào");
    expect(out).toContain('aria-label="Ngắt claude.ai"');
  });

  it("chỉ super_admin thấy người dùng", async () => {
    fetchMock.mockImplementation(async () => Response.json({ items: [connection] }));
    expect(await html(false)).not.toContain("Người thử");
    expect(await html(true)).toContain("Người thử");
  });

  it.each([
    ["rỗng", () => Response.json({ items: [] }), "Chưa có kết nối nào"],
    ["rỗng kiểu null của Go", () => Response.json({ items: null }), "Chưa có kết nối nào"],
    ["lỗi máy chủ", () => new Response("", { status: 500 }), "Chưa kết nối được máy chủ"],
    ["thiếu trường", () => Response.json({ items: [{ id: "c1" }] }), "Chưa kết nối được máy chủ"],
  ])("%s", async (_, answer, text) => {
    fetchMock.mockImplementation(async () => answer());
    const out = await html();
    expect(out).toContain(text);
    expect(out).toContain("https://mcp.dienmayelc.com.vn/mcp");
  });
});

describe("disconnectAction", () => {
  it("gọi DELETE đúng kết nối", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    expect(await disconnectAction("c1")).toEqual({ error: null });
    expect(fetchMock.mock.calls[0][0]).toBe("http://go.test/admin/mcp/connections/c1");
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });

  it("máy chủ lỗi thì báo chưa ngắt", async () => {
    fetchMock.mockResolvedValue(new Response("", { status: 500 }));
    expect((await disconnectAction("c1")).error).toBeTruthy();
  });

  it("mã lạ thì không gọi máy chủ", async () => {
    expect((await disconnectAction("../requests/r1/approve")).error).toBeTruthy();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
