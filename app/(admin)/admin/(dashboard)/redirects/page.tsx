import { Suspense } from "react";

import {
  RedirectsRex,
  RedirectsRexSkeleton,
} from "@/modules/redirect/presentation/components/RedirectsRex";

export const metadata = { title: "Chuyển hướng" };

export default async function RedirectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<RedirectsRexSkeleton />}>
      <RedirectsRex searchParams={searchParams} />
    </Suspense>
  );
}
