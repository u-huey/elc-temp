import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/redirect/presentation/components/RedirectManagement", () => ({
  RedirectManagement: () => null,
}));
vi.mock("@/modules/redirect/presentation/components/RedirectsRex", () => ({
  RedirectsRex: () => null,
  RedirectsRexSkeleton: () => null,
}));

import { RedirectsRex } from "@/modules/redirect/presentation/components/RedirectsRex";
import RedirectsPage from "../page";

const page = () => RedirectsPage({ searchParams: Promise.resolve({}) });

describe("/admin/redirects (#171)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(RedirectsRex);
  });
});
