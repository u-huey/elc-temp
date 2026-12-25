import { Suspense } from "react";

import { ChangeDetailRex, ChangeDetailSkeleton } from "@/modules/change/presentation/components/ChangeDetailRex";

export const metadata = { title: "Yêu cầu thay đổi" };

export default async function ChangePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ sua?: string }>;
}) {
  return (
    <Suspense fallback={<ChangeDetailSkeleton />}>
      <ChangeDetailRex params={params} searchParams={searchParams} />
    </Suspense>
  );
}
