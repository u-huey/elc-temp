import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({ role: "user", refresh: vi.fn(), toast: { success: vi.fn(), error: vi.fn() } }));
vi.mock("@/shared/lib/go-api", () => ({ authHeaders: async () => ({ Authorization: "t" }) }));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
  useRouter: () => ({ refresh: mocks.refresh }),
}));
vi.mock("sonner", () => ({ toast: mocks.toast }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u1", role: mocks.role }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const row = (id: string, deleted_at: string | null) => ({ id, title: `Trang ${id}`, deleted_at });

function api(replies: Record<string, object>) {
  vi.stubEnv("GO_API_URL", "http://go");
  const fetch = vi.fn(async (url: string) => new Response(JSON.stringify(replies[url] ?? { items: [] })));
  vi.stubGlobal("fetch", fetch);
  return fetch;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  document.body.innerHTML = "";
});

describe("mục đã xoá", () => {
  it("chỉ lấy mục đã xoá, xoá gần nhất lên đầu", async () => {
    api({ "http://go/pages?include_deleted=true": [row("a", null), row("b", "2026-01-01"), row("c", "2026-02-01")] });
    const { getDeletedAction } = await import("../deleted");
    expect(await getDeletedAction("page")).toEqual({
      data: [
        { id: "c", name: "Trang c", deletedAt: "2026-02-01" },
        { id: "b", name: "Trang b", deletedAt: "2026-01-01" },
      ],
      error: null,
    });
  });

  it.each([
    ["news", "http://go/news?include_deleted=true"],
    ["project", "http://go/projects?include_deleted=true"],
  ] as const)("%s: lấy mục đã xoá kèm token nhân viên", async (kind, url) => {
    const fetch = api({ [url]: [row("a", "2026-01-01")] });
    const { getDeletedAction } = await import("../deleted");
    expect((await getDeletedAction(kind)).data).toEqual([{ id: "a", name: "Trang a", deletedAt: "2026-01-01" }]);
    expect(fetch).toHaveBeenCalledWith(url, expect.objectContaining({ headers: { Authorization: "t" } }));
  });

  it("khôi phục gửi yêu cầu vào pool", async () => {
    const fetch = api({ "http://go/pages/a/restore": { change_id: "c1" } });
    const { restoreDeletedAction } = await import("../deleted");
    expect(await restoreDeletedAction("page", "a")).toEqual({ error: null, pending: true });
    expect(fetch).toHaveBeenCalledWith("http://go/pages/a/restore", expect.objectContaining({ method: "POST" }));
  });

  it("loại lạ không gọi API", async () => {
    const fetch = api({});
    const { restoreDeletedAction } = await import("../deleted");
    expect((await restoreDeletedAction("users" as never, "a")).error).toBeTruthy();
    expect(fetch).not.toHaveBeenCalled();
  });

  it("vai member bị đưa về danh sách", async () => {
    api({});
    mocks.role = "member";
    const { DeletedRex } = await import("../components/DeletedRex");
    await expect(DeletedRex({ kind: "brand" })).rejects.toThrow("redirect:/admin/brands");
    mocks.role = "user";
  });

  it("mục đang chờ duyệt thì khoá nút, mục khác bấm được", async () => {
    api({
      "http://go/pages?include_deleted=true": [row("a", "2026-02-01"), row("b", "2026-01-01")],
      "http://go/changes?entity_type=page&entity_id=a&limit=1": {
        items: [{ id: "c1", status: "pending", action: "restore", requested_by_name: "Lan", authors: [], reason: "" }],
      },
    });
    const { DeletedRex } = await import("../components/DeletedRex");
    const ui = await DeletedRex({ kind: "page" });
    const el = document.body.appendChild(document.createElement("div"));
    const root = createRoot(el);
    act(() => root.render(ui));
    expect([...el.querySelectorAll("button")].map((b) => [b.textContent, b.disabled])).toEqual([
      ["Đang chờ duyệt", true],
      ["Khôi phục", false],
    ]);
    act(() => root.unmount());
  });
});
