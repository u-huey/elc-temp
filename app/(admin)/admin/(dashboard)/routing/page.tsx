import { redirect } from "next/navigation";
import { connection } from "next/server";

import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { canSeeRouting,routingOverview } from "@/shared/lib/routing/overview";
import { ensureRoutingClient,statics } from "@/shared/lib/routing/start";
import { routingStats } from "@/shared/lib/routing/stats";

import { RoutingRex } from "./routing-rex";

// Router state of this process (elc-temp#67). Counts live in memory: a restart sets them to zero.
export default async function RoutingPage({ searchParams }: { searchParams: Promise<{ kiem?: string | string[] }> }) {
  await connection();
  const user = await getCurrentUser(authRepo);
  if (!user) redirect("/login");
  if (!canSeeRouting(user.role)) redirect("/admin");

  const { kiem } = await searchParams;
  const input = typeof kiem === "string" ? kiem : null;
  const mode = process.env.ROUTING || "on";
  const client = mode === "off" ? null : ensureRoutingClient();
  const view = routingOverview({
    mode,
    table: client?.table() ?? null,
    statics: statics(),
    status: client?.status() ?? null,
    stats: routingStats(),
    check: input,
  });

  return <RoutingRex mode={mode} input={input} view={view} />;
}
