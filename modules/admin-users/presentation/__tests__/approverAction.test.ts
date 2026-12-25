import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/shared/lib/go-api", () => ({ authHeaders: async () => ({}) }));

async function call(status: number, body: unknown) {
  vi.resetModules();
  vi.stubEnv("GO_API_URL", "http://go");
  const fetch = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetch);
  const res = await (await import("../actions")).setApproverAction("u1", true);
  return { res, fetch };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("setApproverAction", () => {
  it("PUT /admin/users/{id}/approver với can_approve", async () => {
    const { res, fetch } = await call(200, { id: "u1", can_approve: true });
    expect(res.error).toBeNull();
    expect(fetch).toHaveBeenCalledWith(
      "http://go/admin/users/u1/approver",
      expect.objectContaining({ method: "PUT", body: '{"can_approve":true}' }),
    );
  });

  it("trả thông báo lỗi của Go", async () => {
    const { res } = await call(403, { message: "chỉ super_admin được cấp hoặc gỡ quyền duyệt" });
    expect(res.error).toBe("chỉ super_admin được cấp hoặc gỡ quyền duyệt");
  });
});
