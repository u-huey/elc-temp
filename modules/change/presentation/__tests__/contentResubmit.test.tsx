import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const editChangeAction = vi.hoisted(() => vi.fn(async (..._: unknown[]) => ({ error: null })));
vi.mock("../actions", () => ({ editChangeAction }));
vi.mock("@/modules/news/presentation/actions", () => ({}));
vi.mock("@/modules/page/presentation/actions", () => ({}));
vi.mock("@/modules/hp-page/presentation/actions", () => ({}));
vi.mock("@/modules/catalog/presentation/actions", () => ({}));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }) }));
vi.mock("@/shared/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@/shared/components/rex/patterns/rich-text-field", () => ({ RichTextField: () => null }));

import { catalogDraft } from "../../application/draft";
import { ContentResubmit, type ContentOptions } from "../components/content-resubmit";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const content = { type: "doc", content: [{ type: "paragraph" }] };
const options: ContentOptions = { categories: [], attributes: [], brands: [] };
let root: Root;

async function resend(entityType: string, before: object, payload: object) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ContentResubmit
          entityType={entityType}
          changeId="c1"
          version={2}
          isCreate={false}
          draft={catalogDraft("e1", before as never, payload as never)}
          options={options}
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

const base = { title: "A", name: "A", slug: "a", content, meta_title: "Cũ", meta_description: "Giữ", order_index: 3, category_ids: ["k1"] };

describe("Sửa lại nội dung: gửi cả form, giữ phần đang chờ", () => {
  it("tin", async () => {
    const [id, version, body] = await resend("news", { ...base, is_published: true, excerpt: "x", images: [], category_id: null }, { title: "Đang chờ" });
    expect([id, version]).toEqual(["c1", 2]);
    expect(body).toMatchObject({ title: "Đang chờ", slug: "a", content, orderIndex: 3, excerpt: "x", metaTitle: "Cũ" });
  });

  it.each(["page", "hp_page", "catalog_page"])("%s: null đang chờ vẫn là xoá trắng", async (type) => {
    const [, , body] = await resend(type, base, { meta_title: null });
    expect(body).toMatchObject({ metaTitle: null, metaDescription: "Giữ", content });
  });
});
