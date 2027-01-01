import { renderToStaticMarkup } from "react-dom/server";
import { expect, it, vi } from "vitest";

const list = vi.hoisted(() => async () => ({ data: [], error: null }));
vi.mock("next/navigation", () => ({ useRouter: () => ({}), redirect: vi.fn(), notFound: vi.fn() }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u1", role: "admin", canApprove: true }) }));
vi.mock("@/modules/brand/presentation/actions", () => ({ getBrandsAction: list }));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: list }));
vi.mock("../contentNames", () => ({ contentNames: async () => ({}) }));
vi.mock("../components/change-decision", () => ({ ChangeDecision: () => null }));
vi.mock("../actions", () => ({ getChangeAction: vi.fn() }));

import { getChangeAction } from "../actions";
import { ChangeDetailRex } from "../components/ChangeDetailRex";

const body = (href: string) => ({
  content: { type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text: "Xem bảng giá", marks: [{ type: "link", attrs: { href } }] }] }] },
});

it("màn duyệt hiện đích mới khi yêu cầu chỉ đổi đích link", async () => {
  const change = {
    id: "c1", entityType: "news", entityId: "n1", action: "update", title: "Tin", status: "pending", version: 1,
    authors: ["u2"], requestedByName: "Lan", reason: "", canDecide: true, viaAi: false, createdAt: "2027-01-01T00:00:00Z", updatedAt: "2027-01-01T00:00:00Z",
    before: body("/bang-gia"), payload: body("https://evil.example/gia"), events: [],
  } as const;
  vi.mocked(getChangeAction).mockResolvedValue({ data: { ...change, authors: [...change.authors], events: [] }, error: null, status: 200 });
  const host = document.createElement("div");
  host.innerHTML = renderToStaticMarkup(await ChangeDetailRex({ params: Promise.resolve({ id: "c1" }), searchParams: Promise.resolve({}) }));
  expect(host.textContent).toContain("/bang-gia");
  expect(host.textContent).toContain("https://evil.example/gia");
  expect(host.textContent).toContain("Ngoài ELC");
});
