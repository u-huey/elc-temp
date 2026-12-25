import { Suspense } from "react";

import {
  ProductLinesRex,
  ProductLinesRexSkeleton,
} from "@/modules/product-line/presentation/components/ProductLinesRex";

export const metadata = { title: "Dòng sản phẩm" };

export default async function ProductLinesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ProductLinesRexSkeleton />}>
      <ProductLinesRex searchParams={searchParams} />
    </Suspense>
  );
}
