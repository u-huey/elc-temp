import { afterEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.hoisted(() => vi.fn());
vi.mock("next/cache", () => ({ revalidatePath, revalidateTag: vi.fn(), updateTag: vi.fn() }));
vi.mock("@/shared/lib/go-api", async (original) => ({
  ...(await original<typeof import("@/shared/lib/go-api")>()),
  authHeaders: async () => ({}),
}));

const row = {
  id: "c1",
  entity_type: "product_line",
  entity_id: "l1",
  action: "update",
  title: "Z",
  status: "pending",
  version: 2,
  authors: ["u1"],
  requested_by_name: "Lan",
  reason: "",
  can_decide: true,
  created_at: "2026-12-25T00:00:00Z",
  updated_at: "2026-12-25T00:00:00Z",
};

async function setup(status: number, body: unknown) {
  vi.resetModules();
  vi.stubEnv("GO_API_URL", "http://go");
  const fetch = vi.fn(async () => new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetch);
  return { fetch, a: await import("../actions") };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("actions của pool duyệt", () => {
  it("danh sách lọc theo trạng thái và trang", async () => {
    const { a, fetch } = await setup(200, { items: [row], total: 21 });
    const res = await a.listChangesAction({ status: "pending", page: 2 });
    expect(res).toMatchObject({ total: 21, error: null, data: [{ id: "c1", requestedByName: "Lan", canDecide: true }] });
    expect(fetch.mock.calls[0]).toContain("http://go/changes?limit=20&offset=20&status=pending");
  });

  it("dấu qua AI chỉ khi via là mcp, API cũ không có via thì không có dấu", async () => {
    const events = [{ event: "submitted", actor_name: "Lan", reason: "", at: row.created_at, via: "mcp" }, { event: "edited", actor_name: "Lan", reason: "", at: row.created_at }];
    const { a } = await setup(200, { ...row, via: "mcp", before: null, payload: null, events });
    const { data } = await a.getChangeAction("c1");
    expect([data?.viaAi, ...(data?.events.map((e) => e.viaAi) ?? [])]).toEqual([true, true, false]);
    const old = await setup(200, { items: [row, { ...row, via: "admin" }], total: 2 });
    expect((await old.a.listChangesAction({ status: "pending", page: 1 })).data.map((c) => c.viaAi)).toEqual([false, false]);
  });

  it("duyệt gửi version", async () => {
    const { a, fetch } = await setup(200, row);
    expect(await a.approveChangeAction("c1", 2)).toEqual({ error: null });
    expect(fetch).toHaveBeenCalledWith(
      "http://go/changes/c1/approve",
      expect.objectContaining({ method: "POST", body: '{"version":2}' }),
    );
  });

  it("duyệt sản phẩm thì làm mới trang công khai", async () => {
    revalidatePath.mockClear();
    const { a } = await setup(200, { ...row, entity_type: "product" });
    expect(await a.approveChangeAction("c1", 2)).toEqual({ error: null });
    expect(revalidatePath.mock.calls.map((c) => c[0])).toEqual(["/admin", "/san-pham", "/"]);
  });

  it.each(["brand", "category", "category_group", "attribute_definition"])("duyệt %s thì làm mới trang công khai", async (entity) => {
    revalidatePath.mockClear();
    const { a } = await setup(200, { ...row, entity_type: entity });
    expect(await a.approveChangeAction("c1", 2)).toEqual({ error: null });
    expect(revalidatePath.mock.calls.map((c) => c[0])).toEqual(["/admin", "/san-pham", "/"]);
  });

  it("trả về kèm lý do, lỗi 409 giữ thông báo của Go", async () => {
    const { a, fetch } = await setup(409, { message: "yêu cầu vừa được sửa" });
    expect(await a.rejectChangeAction("c1", 2, "Sai tên")).toEqual({ error: "yêu cầu vừa được sửa" });
    expect(fetch).toHaveBeenCalledWith(
      "http://go/changes/c1/reject",
      expect.objectContaining({ body: '{"version":2,"reason":"Sai tên"}' }),
    );
  });

  it("số đếm bằng 0 khi API cũ không có /changes", async () => {
    const { a } = await setup(404, {});
    expect(await a.countPendingChangesAction()).toBe(0);
  });

  it("chi tiết trả mã lỗi để trang chặn", async () => {
    const { a } = await setup(403, { message: "không được xem" });
    expect(await a.getChangeAction("c1")).toMatchObject({ data: null, status: 403 });
  });
});

describe("người soạn", () => {
  it("danh sách của tôi, mọi trạng thái thì không gửi status", async () => {
    const { a, fetch } = await setup(200, { items: [], total: 0 });
    await a.listMyChangesAction({ status: "all", page: 1 });
    expect(fetch.mock.calls[0]).toContain("http://go/changes?limit=20&offset=0&mine=true");
  });

  it("sửa lại gửi version và payload snake_case", async () => {
    const { a, fetch } = await setup(200, row);
    expect(await a.editChangeAction("c1", 2, { tierRank: 3 })).toEqual({ error: null });
    expect(fetch).toHaveBeenCalledWith(
      "http://go/changes/c1",
      expect.objectContaining({ method: "PUT", body: '{"version":2,"payload":{"tier_rank":3}}' }),
    );
  });

  it("rút yêu cầu", async () => {
    const { a, fetch } = await setup(200, row);
    await a.withdrawChangeAction("c1");
    expect(fetch).toHaveBeenCalledWith("http://go/changes/c1/withdraw", expect.objectContaining({ method: "POST" }));
  });
});
