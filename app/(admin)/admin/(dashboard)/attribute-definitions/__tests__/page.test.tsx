import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/attribute-definition", () => ({ AttributeDefinitionManagement: () => null }));
vi.mock("@/modules/attribute-definition/presentation/components/AttributesRex", () => ({
  AttributesRex: () => null,
  AttributesRexSkeleton: () => null,
}));

import { AttributesRex } from "@/modules/attribute-definition/presentation/components/AttributesRex";
import AttributeDefinitionsPage from "../page";

const page = () => AttributeDefinitionsPage({ searchParams: Promise.resolve({}) });

describe("/admin/attribute-definitions (#199)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(AttributesRex);
  });
});
