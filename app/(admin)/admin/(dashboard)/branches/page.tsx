import { Suspense } from "react";

import { BranchesRex,BranchesRexSkeleton } from "@/modules/branch/presentation/components/BranchesRex";

export const metadata = { title: "Chi nhánh" };

export default async function BranchesAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<BranchesRexSkeleton />}>
      <BranchesRex searchParams={searchParams} />
    </Suspense>
  );
}
