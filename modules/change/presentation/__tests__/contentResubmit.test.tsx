import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const editChangeAction = vi.hoisted(() => vi.fn(async (..._: unknown[]) => ({ error: null })));
vi.mock("../actions", () => ({ editChangeAction }));
vi.mock("@/modules/service/presentation/actions", () => ({}));
vi.mock("@/modules/project/presentation/actions", () => ({}));
vi.mock("@/modules/project-type/presentation/actions", () => ({}));
vi.mock("@/modules/faq/presentation/actions", () => ({}));
vi.mock("@/modules/faq/presentation/pendingFaqs", () => ({}));
vi.mock("@/modules/branch/presentation/actions", () => ({}));
vi.mock("@/modules/contact/presentation/actions", () => ({}));
vi.mock("@/shared/components/rex/patterns/row-detail", () => ({
  RowDetail: ({ actions, children }: { actions: (close: () => void) => React.ReactNode; children: React.ReactNode }) => (
    <div>
      {children}
      {actions(() => {})}
    </div>
  ),
}));
vi.mock("@/shared/lib/go-api", () => ({
  toSnakeCaseBody: (v: object) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`), x])),
}));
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
const options: ContentOptions = { categories: [], attributes: [], brands: [], services: [], projectTypes: [], categoryRows: [] };
let root: Root;

async function resend(entityType: string, before: object, payload: object, isCreate = false) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() =>
    root.render(
      <QueryClientProvider client={new QueryClient()}>
        <ContentResubmit
          entityType={entityType}
          changeId="c1"
          version={2}
          isCreate={isCreate}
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

describe("Sửa lại dịch vụ, dự án, loại công trình, câu hỏi", () => {
  it("dịch vụ", async () => {
    const before = { title: "A", slug: "a", line: "thi-cong", category_ids: ["k1"], images: [], content, is_published: true, order_index: 4, brief_fields: [{ key: "a", label: "Diện tích", kind: "number" }] };
    const [, , body] = await resend("service", before, { title: "Đang chờ" });
    expect(body).toMatchObject({ title: "Đang chờ", line: "thi-cong", categoryIds: ["k1"], orderIndex: 4, content, briefFields: before.brief_fields, briefPrompts: ["Diện tích"] });
  });

  it("dự án: giữ danh mục, dịch vụ, số liệu đang chờ theo dạng API", async () => {
    const before = { title: "A", slug: "a", description: content, images: [], service_ids: ["00000000-0000-4000-8000-000000000003"], categories: [{ category_id: "00000000-0000-4000-8000-000000000001", condition: "new" }], facts: { province: "Huế", capacity_hp: 5, completed_precision: "year", brands: [] }, is_published: false };
    const [, , body] = await resend("project", before, { categories: [{ category_id: "00000000-0000-4000-8000-000000000002", condition: "used" }] });
    expect(body).toMatchObject({ title: "A", service_ids: ["00000000-0000-4000-8000-000000000003"], categories: [{ category_id: "00000000-0000-4000-8000-000000000002", condition: "used" }], description: content, is_published: false });
    expect((body as { facts: object }).facts).toMatchObject({ province: "Huế", capacity_hp: 5, completed_precision: "year" });
  });

  it("loại công trình", async () => {
    const before = { name: "Xưởng", slug: "xuong", category_ids: ["00000000-0000-4000-8000-000000000001"], content, order_index: 2, is_featured: true };
    const [, , body] = await resend("project_type", before, { name: "Nhà xưởng" });
    expect(body).toMatchObject({ name: "Nhà xưởng", slug: "xuong", categoryIds: ["00000000-0000-4000-8000-000000000001"], orderIndex: 2, isFeatured: true });
  });

  it.each([
    [true, { ownerType: "service", ownerId: "s1", question: "Mới?", answer: "Đáp", orderIndex: 2, isPublished: true }],
    [false, { question: "Mới?", answer: "Đáp", orderIndex: 2, isPublished: true }],
  ])("câu hỏi, thêm mới = %s", async (isCreate, expected) => {
    const before = { owner_type: "service", owner_id: "s1", question: "Cũ?", answer: "Đáp", order_index: 2, is_published: true };
    const [, , body] = await resend("faq", before, { question: "Mới?" }, isCreate);
    expect(body).toEqual(expected);
  });
});

describe("sửa lại chi nhánh và kênh liên hệ", () => {
  it("chi nhánh: gửi cả form, giữ phần đang chờ", async () => {
    const [id, version, input] = await resend(
      "branch",
      { name: "Cũ", name_align: "left", slug: "cu", address: "1 A", email: "a@elc.vn", maps_url: "https://maps.google.com/x", maps_embed: "<iframe></iframe>", province_name: null, images: [], order_index: 0, is_published: true },
      { name: "Mới", phone: "0909000000" },
    );
    expect([id, version]).toEqual(["c1", 2]);
    expect(input).toMatchObject({ name: "Mới", address: "1 A", phone: "0909000000", provinceName: null });
  });

  it("kênh liên hệ: gửi cả form, giữ phần đang chờ", async () => {
    const [, , input] = await resend("contact", { type: "phone", value: "1", label: null, is_active: true, order_index: 2 }, { value: "2" });
    expect(input).toMatchObject({ type: "phone", value: "2", label: null, isActive: true, orderIndex: 2 });
  });
});
