import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/headers", () => ({
  cookies: async () => ({ get: (name: string) => (name === "go_access_token" ? { value: "tok-123" } : undefined) }),
  headers: async () => new Headers(),
}));
const revalidatePath = vi.fn();
vi.mock("next/cache", () => ({ revalidatePath, revalidateTag: vi.fn(), updateTag: vi.fn() }));

const fetchMock = vi.fn();
const id = "47782a9e-2c46-456c-b6f9-2a9c51f22ba1";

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

describe("lưu sản phẩm qua luồng duyệt", () => {
  it("gửi X-ELC-Review; 202 là đã gửi duyệt, không làm mới trang công khai", async () => {
    fetchMock.mockResolvedValue(new Response(JSON.stringify({ id: "r1", status: "pending" }), { status: 202 }));
    const { updateProductAction } = await load();
    const res = await updateProductAction({ id, name: "Tên mới" });
    expect(fetchMock.mock.calls[0][1].headers["X-ELC-Review"]).toBe("1");
    expect(res).toEqual({ data: null, error: null, sentForReview: true });
    expect(revalidatePath.mock.calls.map((c) => c[0])).toEqual(["/admin/products", `/admin/products/${id}`]);
  });

  it.each(["revision changed since it was reviewed", "revision changed or was decided since it was reviewed", "product changed since the revision was reviewed"])(
    "lỗi 409 %s thành tiếng Việt",
    async (message) => {
      fetchMock.mockResolvedValue(new Response(JSON.stringify({ code: "CONFLICT", message }), { status: 409 }));
      const { approveRevisionAction } = await load();
      expect((await approveRevisionAction(id, "r1", 1)).error).toMatch(/Tải lại trang/);
    },
  );

  it("huỷ bản sửa gọi DELETE /revision", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));
    const { discardRevisionAction } = await load();
    expect(await discardRevisionAction(id)).toEqual({ error: null });
    expect(fetchMock.mock.calls[0][0]).toBe(`http://go.test/products/${id}/revision`);
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
  });
});

describe("lý do trả về của sản phẩm", () => {
  it("lấy lần trả về mới nhất của chính sản phẩm, bỏ qua lần trả bản sửa", async () => {
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify([{ revision_id: "r1", reason: "bản sửa" }, { revision_id: null, reason: "thiếu ảnh" }, { revision_id: null, reason: "cũ" }]), { status: 200 }),
    );
    const { getRejectionReasonAction } = await load();
    expect(await getRejectionReasonAction(id)).toBe("thiếu ảnh");
    expect(fetchMock.mock.calls[0][0]).toBe(`http://go.test/products/${id}/rejections`);
  });
});
