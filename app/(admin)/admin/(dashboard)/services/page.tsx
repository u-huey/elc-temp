import { Suspense } from "react";

import { ServicesRex,ServicesRexSkeleton } from "@/modules/service/presentation/components/ServicesRex";

export const metadata = { title: "Quản lý Dịch vụ - ELC Admin" };

export default async function ServicesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ServicesRexSkeleton />}>
      <ServicesRex searchParams={searchParams} />
    </Suspense>
  );
}
