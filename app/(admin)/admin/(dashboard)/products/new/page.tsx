import { redirect } from "next/navigation";

import { getCurrentUser } from "@/modules/auth/server";
import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { ProductCreateRex } from "@/modules/catalog/presentation/components/ProductCreateRex";

export const metadata = { title: "Thêm sản phẩm" };

export default async function NewProductPage() {
  const user = await getCurrentUser(authRepo);
  if (!user) redirect("/login");

  return <ProductCreateRex />;
}
