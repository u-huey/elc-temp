import { Suspense } from "react";

import {
  SearchTermsRex,
  SearchTermsRexSkeleton,
} from "@/modules/event/presentation/components/SearchTermsRex";

export const metadata = { title: "Từ khoá tìm kiếm" };

export default async function SearchTermsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<SearchTermsRexSkeleton />}>
      <SearchTermsRex searchParams={searchParams} />
    </Suspense>
  );
}
