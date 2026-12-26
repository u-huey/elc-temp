import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const editChangeAction = vi.hoisted(() => vi.fn(async (..._: unknown[]) => ({ error: null })));
vi.mock("../actions", () => ({ editChangeAction }));
vi.mock("@/modules/brand/presentation/actions", () => ({}));
vi.mock("@/modules/category/presentation/actions", () => ({}));
vi.mock("@/modules/group/presentation/actions", () => ({}));
vi.mock("@/modules/attribute-definition/presentation/actions", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }) }));
vi.mock("@/shared/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@/shared/components/rex/patterns/rich-text-field", () => ({ RichTextField: () => null }));
vi.mock("@/shared/components/rex/patterns/row-detail", () => ({
  RowDetail: ({ children, actions }: { children: React.ReactNode; actions: (close: () => void) => React.ReactNode }) => (
    <div>
      {children}
      <footer>{actions(() => {})}</footer>
    </div>
  ),
}));

import { catalogDraft } from "../../application/draft";
import { CatalogResubmit } from "../components/catalog-resubmit";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const G1 = "00000000-0000-4000-8000-000000000001";
const content = { type: "doc", content: [{ type: "paragraph" }] };
const before = { name: "A", slug: "a", order_index: 3, is_featured: true, content, logo_url: "", image_url: null };
let root: Root;

async function resend(entityType: string, base: object, payload: object) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <CatalogResubmit
          entityType={entityType}
          changeId="c1"
          version={2}
          isCreate={false}
          draft={catalogDraft("e1", base as never, payload as never)}
          groups={[{ value: G1, label: "Điều hoà" }]}
          categories={[]}
        />
      </QueryClientProvider>,
    ),
  );
  const button = [...el.querySelectorAll("button")].find((b) => b.textContent === "Gửi lại")!;
  expect(button.disabled).toBe(false);
  await act(async () => {
    button.click();
    await new Promise((resolve) => queueMicrotask(() => resolve(null)));
  });
  await vi.waitFor(() => expect(editChangeAction).toHaveBeenCalled());
  return editChangeAction.mock.calls[0];
}

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
  vi.clearAllMocks();
});

describe("Sửa lại: gửi cả form, giữ phần đang chờ", () => {
  it.each([
    ["brand", { isFeatured: true, orderIndex: 3 }],
    ["category", { groupId: G1, orderIndex: 3 }],
    ["category_group", { orderIndex: 3 }],
  ])("%s", async (entityType, kept) => {
    const [id, version, body] = await resend(entityType, { ...before, group_id: G1 }, { name: "Đang chờ" });
    expect([id, version]).toEqual(["c1", 2]);
    expect(body).toMatchObject({ name: "Đang chờ", slug: "a", content, ...kept });
  });

  it("thuộc tính: giữ danh mục đang chờ", async () => {
    const base = { code: "cs", name: "A", data_type: "select", options: ["x"], category_ids: [], order_index: 1, is_required: true };
    const [, , body] = await resend("attribute_definition", base, { category_ids: [G1] });
    expect(body).toMatchObject({ name: "A", options: ["x"], isRequired: true, categoryIds: [G1] });
    expect(body).not.toHaveProperty("code");
  });
});
