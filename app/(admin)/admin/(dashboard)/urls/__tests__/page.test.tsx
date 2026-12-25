import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/redirect/presentation/components/UrlLedger", () => ({
  UrlLedger: () => null,
}));
vi.mock("@/modules/redirect/presentation/components/UrlsRex", () => ({
  UrlsRex: () => null,
  UrlsRexSkeleton: () => null,
}));

import { UrlsRex } from "@/modules/redirect/presentation/components/UrlsRex";
import UrlsPage from "../page";

const page = () => UrlsPage({ searchParams: Promise.resolve({}) });

describe("/admin/urls (#171)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(UrlsRex);
  });
});
