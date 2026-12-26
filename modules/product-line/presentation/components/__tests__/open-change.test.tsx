import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }) }));
vi.mock("@/shared/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("../../actions", () => ({
  createProductLineAction: vi.fn(),
  updateProductLineAction: vi.fn(),
  deleteProductLineAction: vi.fn(),
}));
vi.mock("@/shared/components/rex/patterns/row-detail", () => ({
  RowDetail: ({ children, actions }: { children: React.ReactNode; actions: (close: () => void) => React.ReactNode }) => (
    <div>
      {children}
      <footer>{actions(() => {})}</footer>
    </div>
  ),
}));

import type { OpenChange } from "@/modules/change/domain/types";
import { ProductLineDetail } from "../product-line-detail";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const line = {
  id: "l1",
  brandId: "b1",
  categoryId: null,
  code: "FTKZ",
  name: "Z",
  tierRank: 1,
  description: "",
  mpnPrefixes: [],
  createdAt: "",
  updatedAt: "",
  deletedAt: null,
};
let root: Root;

function render(openChange: OpenChange | null, changeHref?: string) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() =>
    root.render(<ProductLineDetail line={line} brands={[]} categories={[]} closeHref="/x" canDelete openChange={openChange} changeHref={changeHref} />),
  );
  const name = el.querySelector<HTMLInputElement>("#name")!;
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  act(() => {
    set.call(name, "Z mới");
    name.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const button = (label: string) => [...el.querySelectorAll("button")].find((b) => b.textContent === label)!;
  return { el, button };
}

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
});

describe("dòng sản phẩm đang có yêu cầu mở", () => {
  it("không có yêu cầu thì lưu và xoá được", () => {
    const { button } = render(null);
    expect(button("Lưu thay đổi").disabled).toBe(false);
    expect(button("Xoá dòng").disabled).toBe(false);
  });

  it.each([
    ["pending", "update", "đang chờ duyệt"],
    ["pending", "delete", "đang chờ duyệt"],
    ["rejected", "update", "bị trả về"],
  ] as const)("%s %s: khoá lưu và xoá", (status, action, text) => {
    const { el, button } = render({ id: "c1", status, action, requestedByName: "Lan", authors: [], reason: "" });
    expect(button("Lưu thay đổi").disabled).toBe(true);
    expect(button("Xoá dòng").disabled).toBe(true);
    expect(el.querySelector('[role="alert"]')!.textContent).toContain(text);
    expect(el.querySelector('[role="alert"]')!.textContent).toContain("chưa sửa hay xoá được");
    expect(el.querySelector('[role="alert"]')!.textContent).toContain("Yêu cầu của tôi");
  });
});

describe("link tới yêu cầu", () => {
  const openChange: OpenChange = { id: "c1", status: "pending", action: "update", requestedByName: "Lan", authors: ["u1"], reason: "" };

  it("người xem được thì có link", () => {
    const { el } = render(openChange, "/admin/changes/c1");
    expect(el.querySelector('[role="alert"] a')!.getAttribute("href")).toBe("/admin/changes/c1");
  });

  it("người không xem được thì không có", () => {
    const { el } = render(openChange);
    expect(el.querySelector('[role="alert"] a')).toBeNull();
  });
});
