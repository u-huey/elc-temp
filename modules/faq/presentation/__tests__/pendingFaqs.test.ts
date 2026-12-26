import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/shared/lib/go-api", () => ({ authHeaders: async () => ({}), toSnakeCaseBody: (v: object) => v }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u1" }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));

const summary = (id: string, action: string, status = "pending") => ({
  id, action, status, authors: ["u1"], requested_by_name: "Lan", reason: "", entity_type: "faq", entity_id: `e-${id}`,
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("getFaqChangesAction", () => {
  it("khoá theo id đang có, lấy câu thêm mới đúng trang của mình", async () => {
    vi.stubEnv("GO_API_URL", "http://go");
    const replies: Record<string, object> = {
      "http://go/changes?entity_type=faq&entity_id=f1&limit=1": { items: [summary("c1", "update")] },
      "http://go/changes?entity_type=faq&entity_id=f2&limit=1": { items: [summary("c9", "update", "applied")] },
      "http://go/changes?entity_type=faq_order&entity_id=s1&limit=1": { items: [summary("o1", "update")] },
      "http://go/changes?mine=true&entity_type=faq&limit=100": {
        items: [summary("c2", "create"), summary("c3", "create"), summary("c4", "create", "withdrawn")],
      },
      "http://go/changes/c2": { ...summary("c2", "create"), events: [], payload: { owner_type: "service", owner_id: "s1", question: "Q", answer: "A", order_index: 2 } },
      "http://go/changes/c3": { ...summary("c3", "create"), events: [], payload: { owner_type: "service", owner_id: "khác" } },
    };
    vi.stubGlobal("fetch", vi.fn(async (url: string) => new Response(JSON.stringify(replies[url]))));
    const { getFaqChangesAction } = await import("../pendingFaqs");
    expect(await getFaqChangesAction("service", "s1", ["f1", "f2"])).toEqual({
      open: { f1: { status: "pending", href: "/admin/changes/c1" } },
      order: { status: "pending", href: "/admin/changes/o1" },
      added: [{ id: "c2", status: "pending", question: "Q", answer: "A", orderIndex: 2 }],
    });
  });
});
