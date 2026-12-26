import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const faq = (id: string, orderIndex: number) => ({
  id, ownerType: "service", ownerId: "s1", question: `Hỏi ${id}`, answer: "Đáp", orderIndex, isPublished: true, createdAt: "", updatedAt: "x",
});
vi.mock("../actions", () => ({ getAdminFAQsAction: async () => ({ data: [faq("f1", 0), faq("f2", 1)], error: null }) }));
vi.mock("../pendingFaqs", () => ({
  getFaqChangesAction: async () => ({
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

describe("FAQ đang chờ duyệt", () => {
  it("khoá câu có yêu cầu mở, hiện câu mới đang chờ", async () => {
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
    const [first, second, added] = [...el.querySelectorAll("li")];
    expect([...first.querySelectorAll("button")].every((b) => b.disabled)).toBe(true);
    expect(first.querySelector("a")!.getAttribute("href")).toBe("/admin/changes/c1");
    expect((second.querySelector('[aria-label="Xoá câu hỏi 2"]') as HTMLButtonElement).disabled).toBe(false);
    expect((second.querySelector('[aria-label="Đưa câu hỏi 2 lên"]') as HTMLButtonElement).disabled).toBe(true);
    expect(added.textContent).toContain("Đang chờ duyệt");
    expect(added.querySelector("a")!.getAttribute("href")).toBe("/admin/changes/c2");
  });
});
