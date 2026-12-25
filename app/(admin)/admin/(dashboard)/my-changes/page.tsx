import { Suspense } from "react";

import { ChangesRex, ChangesRexSkeleton } from "@/modules/change/presentation/components/ChangesRex";

export const metadata = { title: "Yêu cầu của tôi" };

export default async function MyChangesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ChangesRexSkeleton />}>
      <ChangesRex searchParams={searchParams} mine />
    </Suspense>
  );
}
