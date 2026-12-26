import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }) }));
vi.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: vi.fn() }),
  useMutation: () => ({ mutate: vi.fn(), isPending: false }),
  useQuery: () => ({ data: [], isLoading: false, error: null }),
}));
vi.mock("@/shared/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@/shared/components/rex/patterns/rich-text-field", () => ({ RichTextField: () => null }));
vi.mock("@/modules/news/presentation/actions", () => ({}));
vi.mock("@/modules/page/presentation/actions", () => ({}));
vi.mock("@/modules/hp-page/presentation/actions", () => ({}));
vi.mock("@/modules/catalog/presentation/actions", () => ({}));
vi.mock("@/modules/service/presentation/actions", () => ({}));
vi.mock("@/modules/project/presentation/actions", () => ({}));
vi.mock("@/modules/project-type/presentation/actions", () => ({}));
vi.mock("@/modules/faq/presentation/actions", () => ({}));
vi.mock("@/modules/faq/presentation/components/product-faq-pane", () => ({ ProductFaqPane: () => null }));

import { CatalogPageEditor } from "@/modules/catalog/presentation/components/catalog-page-editor";
import type { OpenChange } from "@/modules/change/domain/types";
import { EMPTY_FACTS } from "@/modules/project/domain";
import { HpPageEditor } from "@/modules/hp-page/presentation/components/hp-page-editor";
import { NewsEditor } from "@/modules/news/presentation/components/news-editor";
import { PageEditor } from "@/modules/page/presentation/components/page-editor";
import { ProjectTypeEditor } from "@/modules/project-type/presentation/components/project-type-editor";
import { ProjectEditor } from "@/modules/project/presentation/components/project-editor";
import { ServiceEditor } from "@/modules/service/presentation/components/service-editor";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const openChange: OpenChange = { id: "c1", status: "pending", action: "update", requestedByName: "Lan", authors: [], reason: "" };
const entity = {
  id: "e1", title: "A", name: "A", slug: "a", titleAlign: "left" as const, images: [], content: null, excerpt: "",
  categoryId: null, isPublished: true, metaTitle: null, metaDescription: null, orderIndex: 0, imageUrl: "",
  attributeCode: null, attributeValues: [], categoryIds: [], brandIds: [], createdAt: "", updatedAt: "", deletedAt: null,
  line: "dich-vu" as const, labels: [], briefPrompts: [], briefFields: [], description: null, image: null, isFeatured: false,
  categories: [], services: [], category: null, projectType: null, projectTypeId: null, clientName: "", location: "",
  completedAt: null, testimonialQuote: "", testimonialAuthor: "", facts: EMPTY_FACTS,
};
let root: Root;

function render(node: React.ReactNode, field: string) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() => root.render(node));
  const input = el.querySelector<HTMLInputElement>(field)!;
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  act(() => {
    set.call(input, "Mới");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const buttons = (label: string) => [...el.querySelectorAll("button")].filter((b) => b.textContent === label);
  return { el, buttons };
}

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
});

describe.each([
  ["tin", "#tieu-de", "Xoá bài viết", (c: OpenChange | null) => <NewsEditor news={entity} categories={[]} canDelete openChange={c} changeHref="/admin/changes/c1" />],
  ["trang tĩnh", "#tieu-de", "Xoá trang", (c: OpenChange | null) => <PageEditor page={entity} canDelete openChange={c} changeHref="/admin/changes/c1" />],
  ["trang công suất", "#ten", "Xoá trang", (c: OpenChange | null) => <HpPageEditor page={entity} options={{ attributes: [], categories: [], brands: [] }} canDelete openChange={c} changeHref="/admin/changes/c1" />],
  ["Tất cả sản phẩm", "#seo-tieu-de", null, (c: OpenChange | null) => <CatalogPageEditor page={entity} openChange={c} changeHref="/admin/changes/c1" />],
  ["dịch vụ", "#ten", "Xoá dịch vụ", (c: OpenChange | null) => <ServiceEditor service={entity} categories={[]} canDelete openChange={c} changeHref="/admin/changes/c1" />],
  ["dự án", "#ten", "Xoá dự án", (c: OpenChange | null) => <ProjectEditor project={entity} projectTypes={[]} categories={[]} services={[]} canDelete openChange={c} changeHref="/admin/changes/c1" />],
  ["loại công trình", "#ten", "Xoá loại công trình", (c: OpenChange | null) => <ProjectTypeEditor projectType={entity} categories={[]} projectCount={0} canDelete openChange={c} changeHref="/admin/changes/c1" />],
] as const)("%s đang có yêu cầu mở", (_, field, remove, editor) => {
  it("không có yêu cầu thì lưu và xoá được", () => {
    const { buttons } = render(editor(null), field);
    expect(buttons("Lưu thay đổi").map((b) => b.disabled)).toEqual([false, false]);
    if (remove) expect(buttons(remove)[0].disabled).toBe(false);
  });

  it("có yêu cầu thì khoá lưu, xoá và có link", () => {
    const { el, buttons } = render(editor(openChange), field);
    expect(buttons("Lưu thay đổi").map((b) => b.disabled)).toEqual([true, true]);
    if (remove) expect(buttons(remove)[0].disabled).toBe(true);
    expect(el.querySelector('[role="alert"] a')!.getAttribute("href")).toBe("/admin/changes/c1");
  });
});
