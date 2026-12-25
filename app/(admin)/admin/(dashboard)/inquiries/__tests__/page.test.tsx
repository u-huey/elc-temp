import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/inquiry", () => ({ InquiryManagement: () => null }));
vi.mock("@/modules/inquiry/presentation/components/InquiriesRex", () => ({
  InquiriesRex: () => null,
  InquiriesRexSkeleton: () => null,
}));

import { InquiriesRex } from "@/modules/inquiry/presentation/components/InquiriesRex";
import InquiriesPage from "../page";

const page = () => InquiriesPage({ searchParams: Promise.resolve({}) });

describe("/admin/inquiries (#187)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(InquiriesRex);
  });
});
