import { Suspense } from "react";

import {
  AttributesRex,
  AttributesRexSkeleton,
} from "@/modules/attribute-definition/presentation/components/AttributesRex";

export const metadata = { title: "Thuộc tính sản phẩm" };

export default async function AttributeDefinitionsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<AttributesRexSkeleton />}>
      <AttributesRex searchParams={searchParams} />
    </Suspense>
  );
}
