import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ status: "pending", preview: { data: null as unknown, error: null as string | null } }));
const none = vi.hoisted(() => async () => ({ data: [], error: null }));

vi.mock("next/navigation", () => ({ notFound: vi.fn(), redirect: vi.fn() }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u2", role: "admin", canApprove: true }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/brand/presentation/actions", () => ({ getBrandsAction: none }));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: none }));
vi.mock("@/modules/redirect/presentation/actions", () => ({ previewDraftAction: async () => state.preview }));
vi.mock("../catalogNames", () => ({ catalogNames: async () => ({}) }));
vi.mock("../contentNames", () => ({ contentNames: async () => ({}) }));
vi.mock("../contentResubmitForm", () => ({ contentResubmitForm: vi.fn() }));
vi.mock("../components/change-decision", () => ({ ChangeDecision: ({ blocked }: { blocked?: boolean }) => (blocked ? "KHOÁ DUYỆT" : "DUYỆT ĐƯỢC") }));
vi.mock("../components/change-author-actions", () => ({ ChangeAuthorActions: () => null }));
vi.mock("../components/catalog-resubmit", () => ({ CatalogResubmit: () => null }));
vi.mock("@/modules/catalog/presentation/components/product-editor", () => ({ ProductEditor: () => null }));
vi.mock("../actions", () => ({
  getChangeAction: async () => ({
    status: 200,
    error: null,
    data: {
      id: "c1", entityType: "redirect_release", entityId: "r", action: "update", title: "Đưa nháp chuyển hướng lên", status: state.status,
      version: 1, authors: ["u1"], requestedByName: "Lan", reason: "", canDecide: true, createdAt: "2026-01-01T00:00:00Z", events: [],
      payload: { note: "" }, before: { drafts: [{ from_path: "/x", action: "upsert", to_path: "/lien-he", is_active: true, note: "", restored_from: null, current: null }] },
    },
  }),
}));

import { ChangeDetailRex } from "../components/ChangeDetailRex";

const change = (seq: number, fromPath: string, before: object | null) => ({
  seq, fromPath, before, after: { toPath: "/lien-he", isActive: true, source: "manual", note: "" }, actor: "u1", actorName: "", versionId: 1, changedAt: "",
});
const html = async () =>
  renderToStaticMarkup((await ChangeDetailRex({ params: Promise.resolve({ id: "c1" }), searchParams: Promise.resolve({}) })) as ReactElement);

beforeEach(() => {
  state.status = "pending";
  state.preview = { data: { changes: [change(1, "/x", null), change(2, "/old", { toPath: "/x", isActive: true, source: "manual", note: "" })] }, error: null };
});

describe("duyệt đưa nháp lên", () => {
  it("hiện cả chuyển hướng bị nối lại, duyệt được", async () => {
    const out = await html();
    expect(out).toContain("Đổi đích /x → /lien-he");
    expect(out).toContain("/old");
    expect(out).toContain("DUYỆT ĐƯỢC");
  });

  it("xem trước lỗi thì không cho duyệt", async () => {
    state.preview = { data: null, error: "nháp trống" };
    const out = await html();
    expect(out).toContain("nháp trống");
    expect(out).toContain("KHOÁ DUYỆT");
  });

  it("đã duyệt thì không xem trước nữa", async () => {
    state.status = "applied";
    expect(await html()).not.toContain("Hệ quả khi đưa lên");
  });
});
