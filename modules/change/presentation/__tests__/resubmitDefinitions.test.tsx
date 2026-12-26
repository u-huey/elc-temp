import type { ReactElement } from "react";
import { describe, expect, it, vi } from "vitest";

const none = vi.hoisted(() => async () => ({ data: [], error: null }));
const change = vi.hoisted(() => ({
  id: "c1", entityType: "product", action: "update", status: "rejected", version: 2, authors: ["u1"], title: "Máy",
  reason: "", requestedByName: "Lan", createdAt: "2026-12-26T00:00:00Z", events: [],
  before: { name: "Máy", attribute_values: [{ attribute_definition_id: "live", value_text: "a" }, { attribute_definition_id: "gone", value_text: "cũ" }] },
  payload: { name: "Máy mới" },
}));

vi.mock("next/navigation", () => ({ notFound: vi.fn(), redirect: vi.fn() }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u1", role: "user" }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/attribute-definition/presentation/actions", () => ({
  getAttributeDefinitionsAction: async () => ({
    data: [
      { id: "live", name: "Gas", categoryIds: [], deletedAt: null },
      { id: "gone", name: "Cũ", categoryIds: [], isRequired: true, deletedAt: "2026-12-01T00:00:00Z" },
    ],
    error: null,
  }),
}));
vi.mock("@/modules/brand/presentation/actions", () => ({ getBrandsAction: none }));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoriesAction: none }));
vi.mock("@/modules/product-line/presentation/actions", () => ({ getProductLinesAction: none }));
vi.mock("../actions", () => ({ getChangeAction: async () => ({ data: change, error: null, status: 200 }) }));
vi.mock("@/modules/catalog/presentation/components/product-editor", () => ({ ProductEditor: () => null }));
vi.mock("../components/change-author-actions", () => ({ ChangeAuthorActions: () => null }));
vi.mock("../components/change-decision", () => ({ ChangeDecision: () => null }));
vi.mock("../components/product-line-resubmit", () => ({ ProductLineResubmit: () => null }));

import { ChangeDetailRex } from "../components/ChangeDetailRex";

describe("sửa lại yêu cầu khi có thuộc tính đã xoá", () => {
  it("form không nhận định nghĩa lẫn giá trị của thuộc tính đã xoá", async () => {
    const form = (await ChangeDetailRex({
      params: Promise.resolve({ id: "c1" }),
      searchParams: Promise.resolve({ sua: "1" }),
    })) as ReactElement<{ definitions: { id: string }[]; resubmit: { values: { attributeValues: { attributeDefinitionId: string }[] } } }>;
    expect(form.props.definitions.map((d) => d.id)).toEqual(["live"]);
    expect(form.props.resubmit.values.attributeValues.map((v) => v.attributeDefinitionId)).toEqual(["live"]);
  });
});
