import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`redirect:${url}`);
  },
  notFound: () => {
    throw new Error("notFound");
  },
}));
vi.mock("@/modules/auth/server", () => ({ getCurrentUser: async () => ({ role: "admin" }) }));
vi.mock("@/modules/auth/infrastructure/authRepo", () => ({ authRepo: {} }));
vi.mock("@/modules/catalog", () => ({
  ProductForm: () => null,
  getProductByIdAction: async () => ({ data: { id: "p1" }, error: null }),
}));
vi.mock("@/modules/catalog/presentation/components/ProductEditRex", () => ({
  ProductEditRex: () => null,
  productEditTitle: async () => "Sửa",
}));
vi.mock("@/modules/catalog/presentation/components/ProductCreateRex", () => ({
  ProductCreateRex: () => null,
}));

import { ProductCreateRex } from "@/modules/catalog/presentation/components/ProductCreateRex";
import { ProductEditRex } from "@/modules/catalog/presentation/components/ProductEditRex";
import EditProductPage from "../[id]/page";
import NewProductPage from "../new/page";

const edit = () => EditProductPage({ params: Promise.resolve({ id: "p1" }) });

describe("thêm/sửa sản phẩm (#183)", () => {
  it("trang mới", async () => {
    expect((await edit()).type).toBe(ProductEditRex);
    expect((await NewProductPage()).type).toBe(ProductCreateRex);
  });
});
