import { Suspense } from "react";

import { NewsRex,NewsRexSkeleton } from "@/modules/news/presentation/components/NewsRex";

export const metadata = { title: "Tin tức" };

export default async function NewsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<NewsRexSkeleton />}>
      <NewsRex searchParams={searchParams} />
    </Suspense>
  );
}
