import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => ({ value: "tok-123" }) }),
  headers: async () => new Headers(),
}));
const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath, revalidateTag: vi.fn(), updateTag: vi.fn() }));

const fetchMock = vi.fn();
const id = "47782a9e-2c46-456c-b6f9-2a9c51f22ba1";
const sent = () => new Response(JSON.stringify({ change_id: "c1", entity_id: id }), { status: 202 });

beforeEach(() => {
  fetchMock.mockReset();
  revalidatePath.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubEnv("GO_API_URL", "http://go.test");
  vi.resetModules();
});
afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

const load = () => import("../actions");
const revalidated = () => revalidatePath.mock.calls.map((c) => c[0]);

describe("API mới: mọi thao tác ghi chỉ tạo yêu cầu", () => {
  it("tạo trả changeId, không coi body 202 là sản phẩm", async () => {
    fetchMock.mockResolvedValue(sent());
    const { createProductAction } = await load();
    const res = await createProductAction({
      name: "Máy", slug: "may", categoryId: id, brandId: id,
      variants: [{ mpn: "A", originalPrice: 1 }],
    } as never);
    expect(res).toMatchObject({ data: null, error: null, changeId: "c1" });
    expect(revalidated()).not.toContain("/san-pham");
  });

  it.each([
    ["deleteProductAction"],
    ["restoreProductAction"],
    ["archiveProductAction"],
    ["unarchiveProductAction"],
  ] as const)("%s trả changeId, không làm mới trang công khai", async (name) => {
    fetchMock.mockResolvedValue(sent());
    const actions = await load();
    expect(await actions[name](id)).toMatchObject({ error: null, changeId: "c1" });
    expect(revalidated()).not.toContain("/san-pham");
  });

  it("sửa trả changeId", async () => {
    fetchMock.mockResolvedValue(sent());
    const { updateProductAction } = await load();
    expect(await updateProductAction({ id, name: "Mới" })).toMatchObject({ sentForReview: true, changeId: "c1" });
  });

  it("không gửi options và variants khi người gọi bỏ chúng", async () => {
    fetchMock.mockResolvedValue(sent());
    const { updateProductAction } = await load();
    await updateProductAction({ id, name: "Mới" });
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).not.toHaveProperty("variants");
    expect(body).not.toHaveProperty("options");
  });
});

describe("nhận biết API mới lúc tải trang", () => {
  it.each([
    [{ has_pending_revision: false }, false],
    [{}, true],
  ])("nhân viên đọc %o thì usesReviewPool = %s", async (extra, expected) => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ data: [{ id, ...extra }], total_count: 1 })));
    const { usesReviewPoolAction } = await load();
    expect(await usesReviewPoolAction()).toBe(expected);
  });
});

describe("API cũ", () => {
  it("xoá 204 và khôi phục 204 vẫn áp ngay", async () => {
    fetchMock.mockImplementation(async () => new Response(null, { status: 204 }));
    const { deleteProductAction, restoreProductAction } = await load();
    expect(await deleteProductAction(id)).toEqual({ data: true, error: null });
    expect(await restoreProductAction(id)).toEqual({ error: null });
    expect(revalidated()).toContain("/san-pham");
  });
});
