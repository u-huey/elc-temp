import { Suspense } from "react";

import { BrandsRex,BrandsRexSkeleton } from "@/modules/brand/presentation/components/BrandsRex";

export const metadata = { title: "Thương hiệu" };

export default async function BrandsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<BrandsRexSkeleton />}>
      <BrandsRex searchParams={searchParams} />
    </Suspense>
  );
}
