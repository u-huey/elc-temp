import type { ReactElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const failed = vi.hoisted(() => ({ list: "" }));
const load = vi.hoisted(() => (name: string) => async () => ({ data: [], error: failed.list === name ? `Lỗi tải ${name}` : null }));

vi.mock("next/navigation", () => ({ notFound: vi.fn(), redirect: vi.fn() }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u1", role: "user" }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: load("danh mục") }));
vi.mock("@/modules/news/presentation/actions", () => ({}));
vi.mock("@/modules/brand/presentation/actions", () => ({ getBrandsAction: load("thương hiệu") }));
vi.mock("@/modules/attribute-definition/presentation/actions", () => ({ getAttributeDefinitionsAction: load("thuộc tính") }));
vi.mock("../components/content-resubmit", () => ({ ContentResubmit: () => "FORM" }));
vi.mock("@/modules/service/presentation/actions", () => ({ getServicesAction: load("dịch vụ") }));
vi.mock("@/modules/project/presentation/actions", () => ({ getProjectsAction: load("dự án") }));
vi.mock("@/modules/project-type/presentation/actions", () => ({ getProjectTypesAction: load("loại công trình") }));
vi.mock("@/modules/service/presentation/components/service-editor", () => ({ ServiceEditor: () => "FORM" }));
vi.mock("@/modules/project/presentation/components/project-editor", () => ({ ProjectEditor: () => "FORM" }));
vi.mock("@/modules/project-type/presentation/components/project-type-editor", () => ({ ProjectTypeEditor: () => "FORM" }));
vi.mock("@/modules/news/presentation/components/news-editor", () => ({ NewsEditor: () => "FORM" }));

import { NewsEditRex } from "@/modules/news/presentation/components/NewsEditRex";
import { ProjectTypeEditRex } from "@/modules/project-type/presentation/components/ProjectTypeEditRex";
import { ProjectEditRex } from "@/modules/project/presentation/components/ProjectEditRex";
import { ServiceEditRex } from "@/modules/service/presentation/components/ServiceEditRex";

const forms: [string, () => Promise<unknown>, string[]][] = [
  ["thêm tin", () => NewsEditRex({ id: null }), ["danh mục"]],
  ["thêm dịch vụ", () => ServiceEditRex({ id: null }), ["danh mục"]],
  ["thêm dự án", () => ProjectEditRex({ id: null }), ["loại công trình", "danh mục", "dịch vụ"]],
  ["thêm loại công trình", () => ProjectTypeEditRex({ id: null }), ["danh mục"]],
];

beforeEach(() => {
  failed.list = "";
});

describe.each(forms)("%s", (_, render, lists) => {
  const html = async () => renderToStaticMarkup((await render()) as ReactElement);

  it("tải đủ thì hiện form", async () => {
    expect(await html()).toBe("FORM");
  });

  it.each(lists)("tải lỗi %s thì không có form", async (list) => {
    failed.list = list;
    const out = await html();
    expect(out).not.toContain("FORM");
    expect(out).toContain("Chưa cho sửa");
  });
});

describe("form sửa lại", () => {
  it.each(["news", "hp_page"])("%s: tải lỗi danh mục thì không có form", async (entityType) => {
    failed.list = "danh mục";
    const { contentResubmitForm } = await import("../contentResubmitForm");
    const out = renderToStaticMarkup(await contentResubmitForm({ entityType, id: "c1" } as never));
    expect(out).toContain("Chưa cho sửa");
  });
});
