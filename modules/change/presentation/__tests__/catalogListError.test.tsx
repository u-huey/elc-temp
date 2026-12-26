import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ notFound: vi.fn(), redirect: vi.fn() }));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ id: "u1", role: "admin" }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/catalog/presentation/actions", () => ({}));
vi.mock("@/modules/project/presentation/actions", () => ({}));
vi.mock("@/modules/category/presentation/actions", () => ({ getCategoryByIdAction: vi.fn() }));
vi.mock("@/modules/group/presentation/actions", () => ({
  getGroupsAction: async () => ({ data: [], error: "Máy chủ lỗi" }),
}));
vi.mock("@/modules/category/presentation/components/category-editor", () => ({ CategoryEditor: () => null }));

import { CategoryEditRex } from "@/modules/category/presentation/components/CategoryEditRex";
import { FormLoadError } from "@/modules/catalog/presentation/components/form-load-error";

describe("tải lỗi danh sách của form", () => {
  it("danh mục: không tải được nhóm thì không dựng form", async () => {
    expect((await CategoryEditRex({ id: null })).type).toBe(FormLoadError);
  });
});
