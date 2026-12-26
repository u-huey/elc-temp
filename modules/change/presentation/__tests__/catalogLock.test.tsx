import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }) }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useMutation: () => ({ mutate: vi.fn(), isPending: false }),
}));
vi.mock("@/shared/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@/shared/components/rex/patterns/rich-text-field", () => ({ RichTextField: () => null }));
vi.mock("@/modules/brand/presentation/actions", () => ({}));
vi.mock("@/modules/category/presentation/actions", () => ({}));
vi.mock("@/modules/group/presentation/actions", () => ({}));

import { BrandEditor } from "@/modules/brand/presentation/components/brand-editor";
import { CategoryEditor } from "@/modules/category/presentation/components/category-editor";
import type { OpenChange } from "@/modules/change/domain/types";
import { GroupEditor } from "@/modules/group/presentation/components/group-editor";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const openChange: OpenChange = { id: "c1", status: "pending", action: "update", requestedByName: "Lan", authors: [], reason: "" };
const entity = {
  id: "e1",
  name: "A",
  slug: "a",
  logoUrl: "",
  imageUrl: null,
  groupId: null,
  metaTitle: null,
  metaDescription: null,
  isFeatured: false,
  isHidden: false,
  orderIndex: 0,
  createdAt: "",
  updatedAt: "",
  deletedAt: null,
};
let root: Root;

function render(node: React.ReactNode) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() => root.render(node));
  const name = el.querySelector<HTMLInputElement>("#ten")!;
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  act(() => {
    set.call(name, "Mới");
    name.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const buttons = (label: string) => [...el.querySelectorAll("button")].filter((b) => b.textContent === label);
  return { el, buttons };
}

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
});

describe.each([
  ["thương hiệu", "Xoá thương hiệu", (change: OpenChange | null) => <BrandEditor brand={entity} canDelete openChange={change} changeHref="/admin/changes/c1" />],
  ["danh mục", "Xoá danh mục", (change: OpenChange | null) => <CategoryEditor category={entity} groups={[]} linked={null} canDelete openChange={change} changeHref="/admin/changes/c1" />],
  ["nhóm", "Xoá nhóm", (change: OpenChange | null) => <GroupEditor group={entity} childCategories={0} canDelete openChange={change} changeHref="/admin/changes/c1" />],
] as const)("%s đang có yêu cầu mở", (_, remove, editor) => {
  it("không có yêu cầu thì lưu và xoá được", () => {
    const { buttons } = render(editor(null));
    expect(buttons("Lưu thay đổi").map((b) => b.disabled)).toEqual([false, false]);
    expect(buttons(remove)[0].disabled).toBe(false);
  });

  it("có yêu cầu thì khoá lưu, xoá và có link", () => {
    const { el, buttons } = render(editor(openChange));
    expect(buttons("Lưu thay đổi").map((b) => b.disabled)).toEqual([true, true]);
    expect(buttons(remove)[0].disabled).toBe(true);
    expect(el.querySelector('[role="alert"] a')!.getAttribute("href")).toBe("/admin/changes/c1");
  });
});
