import { Suspense } from "react";

import { UrlsRex,UrlsRexSkeleton } from "@/modules/redirect/presentation/components/UrlsRex";

export const metadata = { title: "Đường dẫn" };

export default async function UrlsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<UrlsRexSkeleton />}>
      <UrlsRex searchParams={searchParams} />
    </Suspense>
  );
}
