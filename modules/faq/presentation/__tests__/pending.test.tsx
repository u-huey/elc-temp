import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const faq = (id: string, orderIndex: number) => ({
  id, ownerType: "service", ownerId: "s1", question: `Hỏi ${id}`, answer: "Đáp", orderIndex, isPublished: true, createdAt: "", updatedAt: "x",
});
const calls = vi.hoisted(() => ({ reorder: vi.fn(async () => ({ error: null, pending: true })), order: undefined as object | undefined }));
vi.mock("../actions", () => ({
  getAdminFAQsAction: async () => ({ data: [faq("f1", 0), faq("f2", 1), faq("f3", 2), faq("f4", 3)], error: null }),
  reorderFAQsAction: calls.reorder,
}));
vi.mock("../pendingFaqs", () => ({
  getFaqChangesAction: async () => ({
    order: calls.order,
    open: { f1: { status: "pending", href: "/admin/changes/c1" } },
    added: [{ id: "c2", status: "pending", question: "Câu đang chờ", answer: "Đáp chờ", orderIndex: 5 }],
  }),
}));

import { ProductFaqPane } from "../components/product-faq-pane";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });
let root: Root;
afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
});

async function renderPane() {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ProductFaqPane productId="s1" ownerType="service" canDelete />
      </QueryClientProvider>,
    ),
  );
  await act(async () => {
    await vi.waitFor(() => expect(el.textContent).toContain("Câu đang chờ"));
  });
  return el;
}
const button = (el: Element, label: string) => el.querySelector(`[aria-label="${label}"]`) as HTMLButtonElement;

describe("FAQ đang chờ duyệt", () => {
  it("đổi thứ tự gửi một yêu cầu cho cả danh sách", async () => {
    const el = await renderPane();
    await act(async () => {
      button(el, "Đưa câu hỏi 3 xuống").click();
    });
    await act(async () => {
      await vi.waitFor(() => expect(calls.reorder).toHaveBeenCalled());
    });
    expect(calls.reorder.mock.calls).toEqual([["service", "s1", ["f1", "f2", "f4", "f3"]]]);
  });

  it("đang chờ duyệt thứ tự thì khoá mọi mũi tên, có đường tới yêu cầu", async () => {
    calls.order = { status: "pending", href: "/admin/changes/o1" };
    const el = await renderPane();
    expect([...el.querySelectorAll<HTMLButtonElement>('[aria-label^="Đưa câu hỏi"]')].every((b) => b.disabled)).toBe(true);
    expect(el.querySelector('a[href="/admin/changes/o1"]')).not.toBeNull();
    calls.order = undefined;
  });

  it("khoá câu có yêu cầu mở, hiện câu mới đang chờ", async () => {
    const el = await renderPane();
    const [first, second] = [...el.querySelectorAll("li")];
    const added = [...el.querySelectorAll("li")].at(-1)!;
    expect([...first.querySelectorAll("button")].every((b) => b.disabled)).toBe(true);
    expect(first.querySelector("a")!.getAttribute("href")).toBe("/admin/changes/c1");
    expect((second.querySelector('[aria-label="Xoá câu hỏi 2"]') as HTMLButtonElement).disabled).toBe(false);
    expect((second.querySelector('[aria-label="Đưa câu hỏi 2 lên"]') as HTMLButtonElement).disabled).toBe(true);
    expect(added.textContent).toContain("Đang chờ duyệt");
    expect(added.querySelector("a")!.getAttribute("href")).toBe("/admin/changes/c2");
  });
});
