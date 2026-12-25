import { Suspense } from "react";

import {
  InquiriesRex,
  InquiriesRexSkeleton,
} from "@/modules/inquiry/presentation/components/InquiriesRex";

export const metadata = { title: "Yêu cầu tư vấn" };

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<InquiriesRexSkeleton />}>
      <InquiriesRex searchParams={searchParams} />
    </Suspense>
  );
}
