import { Suspense } from "react";

import {
  CategoriesRex,
  CategoriesRexSkeleton,
} from "@/modules/category/presentation/components/CategoriesRex";

export const metadata = { title: "Danh mục" };

export default async function CategoriesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<CategoriesRexSkeleton />}>
      <CategoriesRex searchParams={searchParams} />
    </Suspense>
  );
}
