import { redirect } from "next/navigation";
import { Suspense } from "react";

import { getCurrentUser } from "@/modules/auth/server";
import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { UsersRex,UsersRexSkeleton } from "@/modules/admin-users/presentation/components/UsersRex";

export const metadata = { title: "Quản lý người dùng" };

export default async function UsersPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const user = await getCurrentUser(authRepo);
  if (!user) redirect("/login");
  if (user.role === "user") redirect("/admin");

  return (
    <Suspense fallback={<UsersRexSkeleton />}>
      <UsersRex searchParams={searchParams} currentUserId={user.id} currentRole={user.role} />
    </Suspense>
  );
}
