import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/event/presentation/components/SearchTerms", () => ({
  SearchTerms: () => null,
}));
vi.mock("@/modules/event/presentation/components/SearchTermsRex", () => ({
  SearchTermsRex: () => null,
  SearchTermsRexSkeleton: () => null,
}));

import { SearchTermsRex } from "@/modules/event/presentation/components/SearchTermsRex";
import SearchTermsPage from "../page";

const page = () => SearchTermsPage({ searchParams: Promise.resolve({}) });

describe("/admin/search-terms (#171)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(SearchTermsRex);
  });
});
