import { Suspense } from "react";

import {
  HpPagesRex,
  HpPagesRexSkeleton,
} from "@/modules/hp-page/presentation/components/HpPagesRex";

export const metadata = { title: "Trang công suất" };

export default async function HpPagesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<HpPagesRexSkeleton />}>
      <HpPagesRex searchParams={searchParams} />
    </Suspense>
  );
}
