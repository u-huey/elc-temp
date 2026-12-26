import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
const push = vi.hoisted(() => vi.fn());
vi.mock("sonner", () => ({ toast }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), replace: vi.fn(), push }) }));
vi.mock("../actions", () => ({ createRedirectAction: async () => ({ data: {}, error: null }) }));
vi.mock("../url-actions", () => ({ decideUrlAction: vi.fn() }));
vi.mock("@/shared/components/rex/patterns/row-detail", () => ({
  RowDetail: ({ actions, children }: { actions: (close: () => void) => React.ReactNode; children: React.ReactNode }) => (
    <div>
      {children}
      {actions(() => {})}
    </div>
  ),
}));

import type { LedgerUrl } from "../../domain/types";
import { UrlDetail } from "../components/url-detail";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const url: LedgerUrl = { path: "/cu", status: "undecided", keepGone: false, target: "", entityTable: "", note: "", changedAt: "2026-12-26T00:00:00Z" };

it("chuyển tới: nói là mới vào nháp và chỉ chỗ đưa lên", async () => {
  const el = document.body.appendChild(document.createElement("div"));
  const root = createRoot(el);
  act(() => root.render(<UrlDetail url={url} closeHref="/admin/urls" />));
  const click = (label: string) => act(async () => [...el.querySelectorAll("button")].find((b) => b.textContent === label)!.click());
  await click("Chuyển tới…");
  expect(el.textContent).toContain("lưu vào nháp");
  const input = el.querySelector<HTMLInputElement>("#chuyen-den")!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, "/moi");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await click("Lưu vào nháp");
  const [message, options] = toast.success.mock.calls[0];
  expect(message).toBe("Đã lưu vào nháp. Đưa lên ở trang Chuyển hướng để có hiệu lực.");
  expect(options.action.label).toBe("Đến Chuyển hướng");
  options.action.onClick();
  expect(push).toHaveBeenCalledWith("/admin/redirects");
  act(() => root.unmount());
});
