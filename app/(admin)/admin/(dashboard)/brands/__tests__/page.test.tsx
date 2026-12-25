import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/brand", () => ({ BrandManagement: () => null }));
vi.mock("@/modules/brand/presentation/components/BrandsRex", () => ({
  BrandsRex: () => null,
  BrandsRexSkeleton: () => null,
}));
vi.mock("@/modules/brand/presentation/components/BrandEditRex", () => ({
  BrandEditRex: () => null,
  brandEditTitle: async () => "",
}));

import { BrandEditRex } from "@/modules/brand/presentation/components/BrandEditRex";
import { BrandsRex } from "@/modules/brand/presentation/components/BrandsRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import BrandsPage from "../page";

const page = () => BrandsPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "b1" }) });

describe("/admin/brands (#191)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(BrandsRex);
    expect((await edit()).type).toBe(BrandEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
