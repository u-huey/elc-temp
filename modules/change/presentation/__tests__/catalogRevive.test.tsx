import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

const change = vi.hoisted(() => ({
  id: "c1",
  entityType: "category",
  entityId: "old",
  action: "create",
  title: "Máy lạnh",
  status: "pending",
  version: 1,
  authors: ["u2"],
  requestedByName: "Lan",
  reason: "",
  canDecide: false,
  createdAt: "2026-12-26T00:00:00Z",
  updatedAt: "2026-12-26T00:00:00Z",
  events: [],
  before: { name: "Máy lạnh", slug: "may-lanh", meta_title: "Tiêu đề cũ", is_hidden: false, deleted_at: "2026-01-01T00:00:00Z" },
  payload: { name: "Máy lạnh", slug: "may-lanh", meta_title: null, is_hidden: true },
}));
vi.mock("next/navigation", () => ({ notFound: vi.fn(), redirect: vi.fn(), useRouter: () => ({}) }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u1", role: "admin", canApprove: true }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("../actions", () => ({ getChangeAction: async () => ({ data: change, error: null, status: 200 }) }));
vi.mock("../catalogNames", () => ({ catalogNames: async () => ({}) }));
vi.mock("@/modules/brand/presentation/actions", () => ({ getBrandsAction: async () => ({ data: [], error: null }) }));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: async () => ({ data: [], error: null }) }));
vi.mock("@/modules/product-line/presentation/actions", () => ({}));
vi.mock("@/modules/attribute-definition/presentation/actions", () => ({}));
vi.mock("@/modules/catalog/presentation/components/product-editor", () => ({ ProductEditor: () => null }));
vi.mock("../components/product-line-resubmit", () => ({ ProductLineResubmit: () => null }));

import { ChangeDetailRex } from "../components/ChangeDetailRex";

describe("yêu cầu tạo trùng đường dẫn với dòng đã xoá", () => {
  it("nói rõ là khôi phục và chỉ ra trường bị ghi đè", async () => {
    const html = renderToStaticMarkup(await ChangeDetailRex({ params: Promise.resolve({ id: "c1" }), searchParams: Promise.resolve({}) }));
    const text = new DOMParser().parseFromString(html, "text/html").body.textContent!;
    expect(text).toContain("Khôi phục mục đã xoá");
    expect(text).toContain("Trường bị ghi đè");
    expect(text).toContain("Tiêu đề SEOTrướcTiêu đề cũSau—");
    expect(text).toContain("Ẩn khỏi websiteTrướcKhôngSauCó");
    expect(text).not.toContain("may-lanh");
  });
});
