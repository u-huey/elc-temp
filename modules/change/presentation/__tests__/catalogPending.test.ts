import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));
vi.mock("@/shared/lib/go-api", async (original) => ({
  ...(await original<typeof import("@/shared/lib/go-api")>()),
  authHeaders: async () => ({}),
}));

async function setup(status: number, body: unknown) {
  vi.resetModules();
  vi.stubEnv("GO_API_URL", "http://go");
  vi.stubGlobal("fetch", vi.fn(async () => new Response(body === null ? null : JSON.stringify(body), { status })));
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

const pending = { change_id: "c1", entity_id: "e1" };
const row = { id: "e1", name: "A", slug: "a" };

describe("thương hiệu", () => {
  const load = () => import("@/modules/brand/presentation/actions");

  it("API mới trả change_id thì báo chờ duyệt", async () => {
    await setup(202, pending);
    const a = await load();
    expect(await a.createBrandAction({ name: "A", slug: "a" })).toMatchObject({ error: null, pending: true });
    expect(await a.updateBrandAction({ id: "e1", name: "A" })).toMatchObject({ error: null, pending: true });
    expect(await a.deleteBrandAction("e1")).toMatchObject({ error: null, pending: true });
  });

  it("API cũ trả bản ghi hoặc 204 thì lưu như cũ", async () => {
    await setup(200, row);
    const a = await load();
    expect(await a.updateBrandAction({ id: "e1", name: "A" })).toMatchObject({ error: null, data: { id: "e1" } });
    await setup(204, null);
    expect(await (await load()).deleteBrandAction("e1")).toEqual({ success: true, error: null });
  });
});

describe.each([
  ["danh mục", () => import("@/modules/category/presentation/actions"), "Category"],
  ["nhóm danh mục", () => import("@/modules/group/presentation/actions"), "Group"],
] as const)("%s", (_, load, name) => {
  type Write = (input: unknown) => Promise<object>;
  const actions = async () => (await load()) as unknown as Record<string, Write>;

  it("API mới trả change_id thì báo chờ duyệt", async () => {
    await setup(202, pending);
    const a = await actions();
    expect(await a[`create${name}Action`]({ name: "A", slug: "a" })).toMatchObject({ error: null, pending: true });
    expect(await a[`update${name}Action`]({ id: "e1", name: "A" })).toMatchObject({ error: null, pending: true });
    expect(await a[`delete${name}Action`]("e1")).toEqual({ error: null, pending: true });
  });

  it("API cũ trả bản ghi hoặc 204 thì lưu như cũ", async () => {
    await setup(200, row);
    expect(await (await actions())[`update${name}Action`]({ id: "e1" })).toMatchObject({ error: null, data: { id: "e1" } });
    await setup(204, null);
    expect(await (await actions())[`delete${name}Action`]("e1")).toEqual({ error: null });
  });
});

describe("thuộc tính", () => {
  const load = () => import("@/modules/attribute-definition/presentation/actions");
  const input = { code: "a", name: "A", dataType: "text" as const, categoryIds: ["k1"] };

  it("gửi category_ids trong một request, API mới báo chờ duyệt", async () => {
    await setup(202, pending);
    const a = await load();
    expect(await a.createAttributeDefinitionAction(input)).toMatchObject({ error: null, pending: true });
    expect(vi.mocked(fetch).mock.calls[0][1]!.body).toContain('"category_ids":["k1"]');
    expect(await a.updateAttributeDefinitionAction({ id: "e1", categoryIds: [] })).toMatchObject({ pending: true });
    expect(await a.deleteAttributeDefinitionAction("e1")).toMatchObject({ error: null, pending: true });
  });
});
