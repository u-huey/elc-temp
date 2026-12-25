import { redirect } from "next/navigation";
import { Suspense } from "react";

import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { ChangesRex, ChangesRexSkeleton } from "@/modules/change/presentation/components/ChangesRex";

export const metadata = { title: "Chờ duyệt" };

export default async function ChangesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser(authRepo);
  if (!user?.canApprove) redirect("/admin");

  return (
    <Suspense fallback={<ChangesRexSkeleton />}>
      <ChangesRex searchParams={searchParams} />
    </Suspense>
  );
}
