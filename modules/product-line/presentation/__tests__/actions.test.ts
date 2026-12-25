import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/shared/lib/go-api", () => ({
  authHeaders: async () => ({}),
  toSnakeCaseBody: (v: object) => v,
}));

const row = { id: "l1", brand_id: "b1", code: "FTKZ", name: "Z", tier_rank: 1, mpn_prefixes: [] };
const reply = (status: number, body?: unknown) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(body ? JSON.stringify(body) : null, { status })));

async function actions() {
  vi.resetModules();
  vi.stubEnv("GO_API_URL", "http://go");
  return import("../actions");
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("ghi dòng sản phẩm qua API cũ và mới", () => {
  it.each([
    ["tạo", 201],
    ["sửa", 200],
  ])("%s với API cũ trả object", async (kind, status) => {
    const a = await actions();
    reply(status, row);
    const res =
      kind === "tạo"
        ? await a.createProductLineAction({ brandId: "b1", code: "FTKZ", name: "Z" })
        : await a.updateProductLineAction({ id: "l1", name: "Z" });
    expect(res).toMatchObject({ error: null, pending: false, data: { id: "l1", brandId: "b1" } });
  });

  it.each(["tạo", "sửa"])("%s với API mới trả 202", async (kind) => {
    const a = await actions();
    reply(202, { change_id: "c1", entity_id: "l1" });
    const res =
      kind === "tạo"
        ? await a.createProductLineAction({ brandId: "b1", code: "FTKZ", name: "Z" })
        : await a.updateProductLineAction({ id: "l1", name: "Z" });
    expect(res).toEqual({ data: null, error: null, pending: true });
  });

  it.each([
    [204, false],
    [202, true],
  ])("xoá trả %i thì pending=%s", async (status, pending) => {
    const a = await actions();
    reply(status, status === 202 ? { change_id: "c1" } : undefined);
    expect(await a.deleteProductLineAction("l1")).toEqual({ success: true, error: null, pending });
  });
});
