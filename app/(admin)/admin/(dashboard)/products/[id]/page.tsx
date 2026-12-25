import { redirect } from "next/navigation";

import { getCurrentUser } from "@/modules/auth/server";
import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import {
  ProductEditRex,
  productEditTitle,
} from "@/modules/catalog/presentation/components/ProductEditRex";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  return { title: await productEditTitle((await params).id) };
}

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser(authRepo);
  if (!user) redirect("/login");

  const { id } = await params;
  return <ProductEditRex id={id} />;
}
