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
vi.mock("@/modules/service/presentation/actions", () => ({}));
vi.mock("@/modules/project/presentation/actions", () => ({}));
vi.mock("@/modules/faq/presentation/components/product-faq-pane", () => ({ ProductFaqPane: () => null }));

import { catalogRows } from "@/modules/change/application/catalogDiff";
import { createNewsSchema } from "@/modules/news/domain";
import { NewsEditor } from "@/modules/news/presentation/components/news-editor";
import { createPageSchema } from "@/modules/page/domain";
import { PageEditor } from "@/modules/page/presentation/components/page-editor";
import { createProjectSchema, EMPTY_FACTS } from "@/modules/project/domain";
import { ProjectEditor } from "@/modules/project/presentation/components/project-editor";
import { ServiceEditor } from "@/modules/service/presentation/components/service-editor";
import { serviceSchema } from "@/modules/service/presentation/hooks/useServiceForm";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const TITLE = "Điện máy ELC hoàn thành hệ thống điều hòa cho quán cà phê";
const entity = {
  id: "e1", title: TITLE, slug: "a", titleAlign: "left" as const, images: [], content: null, excerpt: "",
  categoryId: null, isPublished: true, metaTitle: null, metaDescription: null, orderIndex: 0,
  createdAt: "", updatedAt: "", deletedAt: null, line: "dich-vu" as const, labels: [], briefPrompts: [], briefFields: [],
  categoryIds: [], description: null, isFeatured: false, categories: [], services: [], category: null, projectType: null,
  projectTypeId: null, clientName: "", location: "", completedAt: null, testimonialQuote: "", testimonialAuthor: "", facts: EMPTY_FACTS,
};
let root: Root;

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
});

type Row = typeof entity & { shortTitle?: string };

describe.each([
  ["tin", "#tieu-de", TITLE, "dùng tiêu đề", (row: Row) => <NewsEditor news={row} categories={[]} canDelete />],
  ["trang tĩnh", "#tieu-de", TITLE, "dùng tiêu đề", (row: Row) => <PageEditor page={row} canDelete />],
  ["dịch vụ", "#ten", TITLE, "dùng tiêu đề", (row: Row) => <ServiceEditor service={row} categories={[]} canDelete />],
  ["dự án", "#ten", "Điều hòa cho quán cà phê", "web tự rút gọn", (row: Row) => <ProjectEditor project={row} projectTypes={[]} categories={[]} services={[]} canDelete />],
] as const)("ô Tên ngắn của %s", (_, titleField, placeholder, hint, editor) => {
  function render(row: Row) {
    const el = document.body.appendChild(document.createElement("div"));
    root = createRoot(el);
    act(() => root.render(editor(row)));
    return el;
  }

  it("nằm ngay dưới tiêu đề, gợi ý bằng tên web đang hiện, có đếm và chữ hướng dẫn", () => {
    const el = render(entity);
    const input = el.querySelector<HTMLInputElement>("#ten-ngan")!;
    expect(el.querySelector(titleField)!.closest("[data-slot=field]")!.nextElementSibling).toBe(input.closest("[data-slot=field]"));
    expect(input.value).toBe("");
    expect(input.placeholder).toBe(placeholder);
    const field = input.closest("[data-slot=field]")!.textContent;
    expect(field).toContain("Tên ngắn (không bắt buộc)");
    expect(field).toContain("0/40");
    expect(field).toContain(`Hiện ở sidebar. Bỏ trống thì ${hint}.`);
  });

  it("hiện tên đã lưu", () => {
    const el = render({ ...entity, shortTitle: "Quán cà phê" });
    expect(el.querySelector<HTMLInputElement>("#ten-ngan")!.value).toBe("Quán cà phê");
    expect(el.querySelector("#ten-ngan")!.closest("[data-slot=field]")!.textContent).toContain("11/40");
  });
});

it.each([
  ["tin", createNewsSchema],
  ["trang tĩnh", createPageSchema],
  ["dự án", createProjectSchema],
  ["dịch vụ", serviceSchema],
])("schema %s giữ tên ngắn và chặn quá 40 ký tự", (_, schema) => {
  const short = schema.shape.shortTitle;
  expect(short.parse("ạ".normalize("NFD").repeat(40))).toBe("ạ".repeat(40));
  expect(short.safeParse("a".repeat(41)).success).toBe(false);
  expect(short.parse("")).toBe("");
});

it.each(["news", "page", "project", "service"])("màn so sánh khi duyệt %s hiện Tên ngắn, kể cả lúc xoá", (entityType) => {
  expect(catalogRows("update", { title: "A" }, { short_title: "Mới" }, {}, entityType)).toMatchObject([{ label: "Tên ngắn", before: "—", after: "Mới" }]);
  expect(catalogRows("update", { short_title: "Cũ" }, { short_title: "" }, {}, entityType)).toMatchObject([{ label: "Tên ngắn", before: "Cũ", after: "—" }]);
  expect(catalogRows("update", { title: "A" }, { short_title: "" }, {}, entityType)).toEqual([]);
});
