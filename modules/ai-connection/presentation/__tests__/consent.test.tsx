import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/lib/go-api", () => ({ authHeaders: async () => ({ Authorization: "Bearer t" }) }));

import { decideRequestAction } from "../actions";
import { ConsentRex } from "../components/ConsentRex";

const fetchMock = vi.fn();
const request = {
  client_name: "<b>Claude</b>",
  redirect_host: "claude.ai",
  scopes: ["elc.read"],
  expires_at: "2027-01-01T10:00:00Z",
};
const html = async (id = "r1") => renderToStaticMarkup(await ConsentRex({ requestId: id }));

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("GO_API_URL", "http://go.test");
  vi.spyOn(console, "warn").mockImplementation(() => {});
});

describe("trang đồng ý", () => {
  it("tên miền là tiêu đề, tên ứng dụng ghi rõ tự khai và không chạy HTML", async () => {
    fetchMock.mockResolvedValue(Response.json(request));
    const out = await html();
    expect(fetchMock.mock.calls[0][0]).toBe("http://go.test/admin/mcp/requests/r1");
    expect(out).toMatch(/<h2[^>]*>(<span[^>]*>)?claude\.ai/);
    expect(out).toContain("ứng dụng tự khai");
    expect(out).toContain("&lt;b&gt;Claude&lt;/b&gt;");
    expect(out).toContain("Chỉ đọc");
    expect(out).toContain("Cho phép</button>");
    expect(out).toContain("Từ chối</button>");
  });

  it.each([
    ["hết hạn hoặc không tồn tại", () => Response.json({ code: "not_found" }, { status: 404 }), "không còn hiệu lực"],
    ["backend chưa có đường này", () => new Response("404 page not found", { status: 404 }), "đang tắt"],
    ["không đủ quyền", () => Response.json({ code: "forbidden" }, { status: 403 }), "không kết nối được"],
    ["máy chủ lỗi", () => new Response("", { status: 500 }), "Chưa kết nối được máy chủ"],
    ["trả lời sai dạng", () => Response.json({}), "Chưa kết nối được máy chủ"],
  ])("%s: nói rõ, không có nút", async (_, answer, text) => {
    fetchMock.mockImplementation(async () => answer());
    const out = await html();
    expect(out).toContain(text);
    expect(out).not.toContain("<button");
  });

  it.each([
    [["elc.read"], "muốn đọc dữ liệu web ELC bằng"],
    [["elc.read", "elc.write"], "muốn đọc dữ liệu web ELC và gửi đề xuất thay đổi chờ duyệt bằng"],
  ])("câu mở đầu theo quyền xin %s", async (scopes, text) => {
    fetchMock.mockResolvedValue(Response.json({ ...request, scopes }));
    expect(await html()).toContain(text);
  });

  it("ô quyền ghi chỉ hiện khi ứng dụng xin, và chưa tích sẵn", async () => {
    fetchMock.mockImplementation(async () => Response.json(request));
    expect(await html()).not.toContain('role="checkbox"');
    fetchMock.mockImplementation(async () => Response.json({ ...request, scopes: ["elc.read", "elc.write"] }));
    const out = await html();
    expect(out).toContain("Cho phép gửi đề xuất thay đổi (chờ người duyệt)");
    expect(out).toMatch(/role="checkbox"[^>]*aria-checked="false"|aria-checked="false"[^>]*role="checkbox"/);
  });

  it("mã yêu cầu lạ thì không gọi máy chủ", async () => {
    expect(await html("../connections")).toContain("không còn hiệu lực");
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("decideRequestAction", () => {
  it("gửi lựa chọn và trả địa chỉ quay về", async () => {
    fetchMock.mockResolvedValue(Response.json({ redirect_url: "https://claude.ai/cb?code=c" }));
    expect(await decideRequestAction("r1", "approve")).toEqual({ redirectUrl: "https://claude.ai/cb?code=c", error: null });
    expect(fetchMock.mock.calls[0][0]).toBe("http://go.test/admin/mcp/requests/r1/approve");
    expect(fetchMock.mock.calls[0][1].method).toBe("POST");
  });

  it.each([
    ["approve", undefined, undefined],
    ["approve", false, undefined],
    ["approve", "true" as never, undefined],
    ["approve", true, '{"allow_write":true}'],
    ["deny", true, undefined],
  ] as const)("%s, ô tích %s: thân gửi đi là %s", async (decision, allowWrite, body) => {
    fetchMock.mockResolvedValue(Response.json({ redirect_url: "https://claude.ai/cb?code=c" }));
    await decideRequestAction("r1", decision, allowWrite);
    expect(fetchMock.mock.calls[0][1].body).toBe(body);
  });

  it("quyền ghi bị tắt giữa chừng thì chỉ cách làm tiếp", async () => {
    fetchMock.mockResolvedValue(Response.json({ code: "VALIDATION_ERROR" }, { status: 400 }));
    expect((await decideRequestAction("r1", "approve", true)).error).toContain("Bỏ tích");
  });

  it("không trả địa chỉ javascript: cho trình duyệt", async () => {
    fetchMock.mockResolvedValue(Response.json({ redirect_url: "javascript:alert(1)" }));
    const result = await decideRequestAction("r1", "deny");
    expect(result.redirectUrl).toBeNull();
    expect(result.error).toContain("không an toàn");
  });

  it("không nhận lựa chọn lạ từ client", async () => {
    expect((await decideRequestAction("r1", "../../connections" as never)).redirectUrl).toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
