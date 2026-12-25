import { Suspense } from "react";

import { ChangeDetailRex, ChangeDetailSkeleton } from "@/modules/change/presentation/components/ChangeDetailRex";

export const metadata = { title: "Yêu cầu thay đổi" };

export default async function ChangePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<ChangeDetailSkeleton />}>
      <ChangeDetailRex params={params} />
    </Suspense>
  );
}
