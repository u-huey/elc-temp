import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/category", () => ({ CategoryManagement: () => null }));
vi.mock("@/modules/category/presentation/components/CategoriesRex", () => ({
  CategoriesRex: () => null,
  CategoriesRexSkeleton: () => null,
}));
vi.mock("@/modules/category/presentation/components/CategoryEditRex", () => ({
  CategoryEditRex: () => null,
  categoryEditTitle: async () => "",
}));

import { CategoryEditRex } from "@/modules/category/presentation/components/CategoryEditRex";
import { CategoriesRex } from "@/modules/category/presentation/components/CategoriesRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import CategoriesPage from "../page";

const page = () => CategoriesPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "b1" }) });

describe("/admin/categories (#193)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(CategoriesRex);
    expect((await edit()).type).toBe(CategoryEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
