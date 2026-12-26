import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn() }) }));
vi.mock("@/shared/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("../../actions", () =>
  Object.fromEntries(
    ["approveProduct", "archiveProduct", "createProduct", "deleteProduct", "rejectProduct", "submitProductForReview", "unarchiveProduct", "updateProduct"]
      .map((name) => [`${name}Action`, vi.fn()]),
  ),
);
vi.mock("@/modules/faq/presentation/components/product-faq-pane", () => ({ ProductFaqPane: () => null }));
vi.mock("../product-content-pane", () => ({ ProductContentPane: () => null }));
vi.mock("../product-images-pane", () => ({ ProductImagesPane: () => null }));
vi.mock("../product-variants-pane", () => ({ ProductVariantsPane: () => null }));
vi.mock("../product-specs-pane", () => ({ ProductSpecsPane: () => null }));
vi.mock("../product-seo-pane", () => ({ ProductSeoPane: () => null }));

import type { OpenChange } from "@/modules/change/domain/types";

import type { ProductWithRelations } from "../../../domain/types";
import { ProductEditor } from "../product-editor";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const product = {
  id: "p1", name: "Máy", slug: "may", status: "published", images: [], options: [], variants: [], attributeValues: [],
} as unknown as ProductWithRelations;
const open: OpenChange = { id: "c1", status: "pending", action: "update", requestedByName: "Lan", authors: [], reason: "" };
let root: Root;

function render(props: Partial<React.ComponentProps<typeof ProductEditor>>) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ProductEditor
          product={product} role="user" canDelete={false} categories={[]} brands={[]} lines={[]} definitions={[]}
          revision={null} rejectionReason={null} {...props}
        />
      </QueryClientProvider>,
    ),
  );
  const buttons = (label: string) => [...el.querySelectorAll("button")].filter((b) => b.textContent === label);
  return { el, buttons };
}

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
});

describe("trang sửa với pool duyệt", () => {
  it("nhân viên gửi được ngừng bán và xoá, không còn lưu nháp hay duyệt kiểu cũ", () => {
    const { el, buttons } = render({});
    expect(buttons("Ngừng bán")[0].disabled).toBe(false);
    expect(buttons("Xoá sản phẩm")[0].disabled).toBe(false);
    expect(buttons("Gửi duyệt").length).toBeGreaterThan(0);
    expect(el.textContent).not.toContain("Lưu thay đổi");
  });

  it("có yêu cầu mở thì khoá gửi, xoá, ngừng bán và link tới yêu cầu", () => {
    const { el, buttons } = render({ openChange: open, changeHref: "/admin/changes/c1" });
    for (const label of ["Ngừng bán", "Xoá sản phẩm", "Gửi duyệt"]) {
      for (const button of buttons(label)) expect(button.disabled).toBe(true);
    }
    const alert = el.querySelector('[role="alert"]')!;
    expect(alert.textContent).toContain("Sản phẩm này đang chờ duyệt");
    expect(alert.querySelector("a")!.getAttribute("href")).toBe("/admin/changes/c1");
  });

  it("API cũ giữ nút cũ", () => {
    const { buttons } = render({ product: { ...product, hasPendingRevision: false }, role: "admin" });
    expect(buttons("Lưu thay đổi").length).toBeGreaterThan(0);
  });
});
