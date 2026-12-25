import { Suspense } from "react";

import { ReviewsRex,ReviewsRexSkeleton } from "@/modules/review/presentation/components/ReviewsRex";

export const metadata = { title: "Đánh giá sản phẩm" };

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ReviewsRexSkeleton />}>
      <ReviewsRex searchParams={searchParams} />
    </Suspense>
  );
}
