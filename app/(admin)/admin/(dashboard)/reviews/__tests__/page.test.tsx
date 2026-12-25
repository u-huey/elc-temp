import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/review/presentation/components/ReviewManagement", () => ({
  ReviewManagement: () => null,
}));
vi.mock("@/modules/review/presentation/components/ReviewsRex", () => ({
  ReviewsRex: () => null,
  ReviewsRexSkeleton: () => null,
}));

import { ReviewsRex } from "@/modules/review/presentation/components/ReviewsRex";
import ReviewsPage from "../page";

const page = () => ReviewsPage({ searchParams: Promise.resolve({}) });

describe("/admin/reviews (#171)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(ReviewsRex);
  });
});
