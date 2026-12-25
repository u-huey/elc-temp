import { redirect } from "next/navigation";
import { Suspense } from "react";

import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { ProductsRex,ProductsRexSkeleton } from "@/modules/catalog/presentation/components/ProductsRex";

export const metadata = { title: "Sản phẩm" };

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser(authRepo);
  if (!user) redirect("/login");

  return (
    <Suspense fallback={<ProductsRexSkeleton />}>
      <ProductsRex searchParams={searchParams} />
    </Suspense>
  );
}
