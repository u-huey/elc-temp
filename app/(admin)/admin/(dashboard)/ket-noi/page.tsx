import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { ConnectionsRex } from "@/modules/ai-connection/presentation/components/ConnectionsRex";
import { ConsentRex } from "@/modules/ai-connection/presentation/components/ConsentRex";
import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";

export const metadata: Metadata = { title: "Kết nối AI", robots: { index: false, follow: false } };

export default async function AiConnectionPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { request } = await searchParams;
  if (typeof request === "string") return <ConsentRex requestId={request} />;

  const user = await getCurrentUser(authRepo);
  if (!user) redirect("/login");
  return <ConnectionsRex seesEveryone={user.role === "super_admin"} />;
}
