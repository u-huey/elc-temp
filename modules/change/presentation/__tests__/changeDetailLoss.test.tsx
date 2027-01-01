import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

const list = vi.hoisted(() => async () => ({ data: [], error: null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}), redirect: vi.fn(), notFound: vi.fn() }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u1", role: "admin", canApprove: true }) }));
vi.mock("@/modules/brand/presentation/actions", () => ({ getBrandsAction: list }));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: list }));
vi.mock("@/modules/product-line/presentation/actions", () => ({ getProductLinesAction: list }));
vi.mock("@/modules/attribute-definition/presentation/actions", () => ({ getAttributeDefinitionsAction: list }));
vi.mock("../catalogNames", () => ({ catalogNames: async () => ({}) }));
vi.mock("../contentNames", () => ({ contentNames: async () => ({}) }));
vi.mock("../components/change-decision", () => ({ ChangeDecision: () => null }));
vi.mock("../actions", () => ({ getChangeAction: vi.fn() }));

import type { ChangeDetail } from "../../domain/types";
import { getChangeAction } from "../actions";
import { ChangeDetailRex } from "../components/ChangeDetailRex";

async function shown(change: Pick<ChangeDetail, "entityType" | "action" | "before" | "payload">) {
  const data: ChangeDetail = {
    id: "c1", entityId: "e1", title: "Mục", status: "pending", version: 1, authors: ["u2"], requestedByName: "Lan", reason: "",
    canDecide: true, viaAi: true, createdAt: "2027-01-01T00:00:00Z", updatedAt: "2027-01-01T00:00:00Z", events: [], ...change,
  };
  vi.mocked(getChangeAction).mockResolvedValue({ data, error: null, status: 200 });
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(await ChangeDetailRex({ params: Promise.resolve({ id: "c1" }), searchParams: Promise.resolve({}) }));
  return host.textContent;
}

it("bỏ biến thể: màn duyệt nêu mã và nói mất giá vốn", async () => {
  const variant = (mpn: string) => ({ mpn, original_price: 1 });
  const text = await shown({ entityType: "product", action: "update", before: { variants: [variant("FTKB25"), variant("FTKB35")] }, payload: { variants: [variant("FTKB35")] } });
  expect(text).toContain("Bỏ biến thểFTKB25Mất giá vốn đã lưu.");
});

it("xoá nhóm: màn duyệt nói rõ danh mục bị xoá theo, khôi phục thì không", async () => {
  const before = { name: "Máy lạnh", categories: [{ id: "k1", name: "Treo tường" }, { id: "k2", name: "Âm trần" }] };
  expect(await shown({ entityType: "category_group", action: "delete", before, payload: null })).toContain("Xoá nhóm là xoá luôn 2 danh mục");
  expect(await shown({ entityType: "category_group", action: "restore", before, payload: null })).not.toContain("xoá luôn");
  expect(await shown({ entityType: "category_group", action: "delete", before: { ...before, categories: [] }, payload: null })).not.toContain("xoá luôn");
});

it("xoá loại công trình: màn duyệt nói rõ dự án mất loại, tạo lại không gắn lại", async () => {
  const before = { name: "Nhà xưởng", project_ids: ["p1", "p2", "p3"] };
  const text = await shown({ entityType: "project_type", action: "delete", before, payload: null });
  expect(text).toContain("Xoá loại công trình là 3 dự án mất loại");
  expect(text).toContain("Tạo lại loại công trình không gắn lại");
  expect(await shown({ entityType: "project_type", action: "update", before, payload: { name: "Xưởng" } })).not.toContain("mất loại");
  expect(await shown({ entityType: "project_type", action: "delete", before: { ...before, project_ids: [] }, payload: null })).not.toContain("mất loại");
});
