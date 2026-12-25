import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/product-line", () => ({ ProductLineManagement: () => null }));
vi.mock("@/modules/product-line/presentation/components/ProductLinesRex", () => ({
  ProductLinesRex: () => null,
  ProductLinesRexSkeleton: () => null,
}));

import { ProductLinesRex } from "@/modules/product-line/presentation/components/ProductLinesRex";
import ProductLinesPage from "../page";

const page = () => ProductLinesPage({ searchParams: Promise.resolve({}) });

describe("/admin/product-lines (#197)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(ProductLinesRex);
  });
});
