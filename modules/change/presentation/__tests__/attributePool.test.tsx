import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const actions = vi.hoisted(() => ({
  createAttributeDefinitionAction: vi.fn(),
  updateAttributeDefinitionAction: vi.fn(),
  deleteAttributeDefinitionAction: vi.fn(),
  attachAttributeDefinitionCategoriesAction: vi.fn(async () => ({ error: null })),
  detachAttributeDefinitionCategoryAction: vi.fn(async () => ({ error: null })),
}));
vi.mock("@/modules/attribute-definition/presentation/actions", () => actions);
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), replace: vi.fn() }) }));
vi.mock("@/shared/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@/shared/components/rex/patterns/row-detail", () => ({
  RowDetail: ({ children, actions }: { children: React.ReactNode; actions: (close: () => void) => React.ReactNode }) => (
    <div>
      {children}
      <footer>{actions(() => {})}</footer>
    </div>
  ),
}));

import { AttributeDetail } from "@/modules/attribute-definition/presentation/components/attribute-detail";
import type { OpenChange } from "@/modules/change/domain/types";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const K1 = "00000000-0000-4000-8000-000000000001";
const definition = {
  id: "a1",
  categoryIds: [] as string[],
  code: "cs",
  name: "Công suất",
  dataType: "text" as const,
  options: [],
  orderIndex: 0,
  isRequired: false,
  createdAt: "",
  updatedAt: "",
  deletedAt: null,
};
let root: Root;

function render(openChange: OpenChange | null, categoryIds: string[] = []) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() =>
    root.render(<AttributeDetail definition={{ ...definition, categoryIds }} categories={[{ id: K1, name: "Treo tường" }]} closeHref="/x" canDelete openChange={openChange} />),
  );
  act(() => el.querySelector<HTMLElement>(`[id="dm-${K1}"]`)!.click());
  const button = (label: string) => [...el.querySelectorAll("button")].find((b) => b.textContent === label)!;
  return { el, button };
}

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
  vi.clearAllMocks();
});

describe("thuộc tính và pool duyệt", () => {
  it("có yêu cầu mở thì khoá lưu và xoá", () => {
    const { el, button } = render({ id: "c1", status: "pending", action: "update", requestedByName: "Lan", authors: [], reason: "" });
    expect(button("Lưu thay đổi").disabled).toBe(true);
    expect(button("Xoá thuộc tính").disabled).toBe(true);
    expect(el.querySelector('[role="alert"]')!.textContent).toContain("đang chờ duyệt");
  });

  it.each([
    ["API mới: không gọi gắn/gỡ", { data: null, error: null, pending: true }, 0],
    ["API đã nhận category_ids: không gọi gắn/gỡ", { data: { ...definition, categoryIds: [K1] }, error: null }, 0],
    ["API cũ bỏ qua category_ids: gắn riêng", { data: definition, error: null }, 1],
  ])("%s", async (_, result, attached) => {
    actions.updateAttributeDefinitionAction.mockResolvedValue(result);
    const { button } = render(null);
    await act(async () => button("Lưu thay đổi").click());
    expect(actions.updateAttributeDefinitionAction).toHaveBeenCalledWith(expect.objectContaining({ categoryIds: [K1] }));
    expect(actions.attachAttributeDefinitionCategoriesAction).toHaveBeenCalledTimes(attached);
  });

  it("API cũ, bỏ hết danh mục thì phải gọi gỡ", async () => {
    actions.updateAttributeDefinitionAction.mockResolvedValue({ data: definition, error: null });
    const { button } = render(null, [K1]);
    await act(async () => button("Lưu thay đổi").click());
    expect(actions.detachAttributeDefinitionCategoryAction).toHaveBeenCalledWith("a1", K1);
  });
});
