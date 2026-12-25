import { Suspense } from "react";

import { PagesRex,PagesRexSkeleton } from "@/modules/page/presentation/components/PagesRex";

export const metadata = { title: "Trang tĩnh" };

export default async function PagesAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<PagesRexSkeleton />}>
      <PagesRex searchParams={searchParams} />
    </Suspense>
  );
}
