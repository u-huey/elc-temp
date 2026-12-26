import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const failed = vi.hoisted(() => ({ list: "" }));
const load = vi.hoisted(() => (name: string) => async () => ({ data: [], error: failed.list === name ? `Lỗi tải ${name}` : null }));
const product = vi.hoisted(() => ({ id: "p1", name: "Máy", status: "published", updatedAt: "x" }));
const change = vi.hoisted(() => ({
  id: "c1", entityType: "product", action: "update", status: "rejected", version: 2, authors: ["u1"], title: "Máy",
  reason: "", requestedByName: "Lan", createdAt: "2026-12-26T00:00:00Z", events: [], before: { name: "Máy" }, payload: {},
}));

vi.mock("next/navigation", () => ({ notFound: vi.fn(), redirect: vi.fn() }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u1", role: "user" }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/attribute-definition/presentation/actions", () => ({ getAttributeDefinitionsAction: load("thuộc tính") }));
vi.mock("@/modules/brand/presentation/actions", () => ({ getBrandsAction: load("thương hiệu") }));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: load("danh mục") }));
vi.mock("@/modules/product-line/presentation/actions", () => ({ getProductLinesAction: load("dòng") }));
vi.mock("@/modules/change/presentation/openChange", () => ({ getOpenChange: async () => null }));
vi.mock("@/modules/change/presentation/actions", () => ({ getChangeAction: async () => ({ data: change, error: null, status: 200 }) }));
vi.mock("@/modules/catalog/presentation/actions", () => ({
  getProductByIdAction: async () => ({ data: product, error: null }),
  getProductRevisionAction: async () => ({ data: null, error: null }),
  getRejectionReasonAction: async () => null,
  usesReviewPoolAction: async () => true,
}));
vi.mock("@/modules/catalog/presentation/components/product-editor", () => ({ ProductEditor: () => "FORM" }));
vi.mock("@/modules/catalog/presentation/components/product-create-form", () => ({ ProductCreateForm: () => "FORM" }));
vi.mock("@/modules/change/presentation/components/change-author-actions", () => ({ ChangeAuthorActions: () => null }));
vi.mock("@/modules/change/presentation/components/change-decision", () => ({ ChangeDecision: () => null }));
vi.mock("@/modules/change/presentation/components/product-line-resubmit", () => ({ ProductLineResubmit: () => null }));

import { ChangeDetailRex } from "@/modules/change/presentation/components/ChangeDetailRex";

import { ProductCreateRex } from "../components/ProductCreateRex";
import { ProductEditRex } from "../components/ProductEditRex";

const forms = {
  "trang sửa": () => ProductEditRex({ id: "p1" }),
  "trang thêm": () => ProductCreateRex(),
  "form sửa lại": () => ChangeDetailRex({ params: Promise.resolve({ id: "c1" }), searchParams: Promise.resolve({ sua: "1" }) }),
};

beforeEach(() => {
  failed.list = "";
});

describe.each(Object.entries(forms))("%s", (_, render) => {
  const html = async () => renderToStaticMarkup((await render()) as ReactElement);

  it("tải đủ thì hiện form", async () => {
    expect(await html()).toBe("FORM");
  });

  it.each(["thuộc tính", "danh mục", "thương hiệu", "dòng"])("tải lỗi %s thì không có form và báo rõ", async (list) => {
    failed.list = list;
    const out = await html();
    expect(out).not.toContain("FORM");
    expect(out).toContain(`Lỗi tải ${list}`);
    expect(out).toContain("Chưa cho sửa");
  });
});
