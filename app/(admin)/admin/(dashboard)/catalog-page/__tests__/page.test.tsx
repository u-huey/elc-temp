import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/catalog/presentation/components/CatalogPageManagement", () => ({
  CatalogPageManagement: () => null,
}));
vi.mock("@/modules/catalog/presentation/components/CatalogPageEditRex", () => ({
  CatalogPageEditRex: () => null,
}));

import { CatalogPageEditRex } from "@/modules/catalog/presentation/components/CatalogPageEditRex";
import CatalogPagePage from "../page";

describe("/admin/catalog-page (#203)", () => {
  it("trang mới", async () => {
    expect((await CatalogPagePage()).type).toBe(CatalogPageEditRex);
  });
});
