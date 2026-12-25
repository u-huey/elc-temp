import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
}));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ role: "admin" }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/catalog", () => ({ ProductManagement: () => null }));
vi.mock("@/modules/catalog/presentation/components/ProductsRex", () => ({
  ProductsRex: () => null,
  ProductsRexSkeleton: () => null,
}));
vi.mock("@/modules/catalog/presentation/components/DeletedProductsRex", () => ({
  DeletedProductsRex: () => null,
}));

import { DeletedProductsRex } from "@/modules/catalog/presentation/components/DeletedProductsRex";
import { ProductsRex } from "@/modules/catalog/presentation/components/ProductsRex";
import DeletedProductsPage from "../da-xoa/page";
import ProductsPage from "../page";

const list = () => ProductsPage({ searchParams: Promise.resolve({}) });

describe("/admin/products (#181)", () => {
  it("danh sách mới", async () => {
    expect((await list()).props.children.type).toBe(ProductsRex);
  });

  it("trang đã xoá", async () => {
    expect((await DeletedProductsPage()).type).toBe(DeletedProductsRex);
  });
});
