import { notFound,redirect } from "next/navigation";
import { Suspense } from "react";

import { receivesSystemAlerts } from "@/modules/auth/domain/zalo";
import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { getAlertRecipientsAction } from "@/modules/alert-recipients/presentation/actions";
import {
  AlertRecipientsError,
  AlertRecipientsSkeleton,
  AlertRecipientsView,
} from "@/modules/alert-recipients/presentation/components/AlertRecipientsView";

export const metadata = { title: "Ai nhận cảnh báo" };

async function Content() {
  const user = await getCurrentUser(authRepo);
  if (!user) redirect("/login");
  if (!receivesSystemAlerts(user.role)) notFound();
  const res = await getAlertRecipientsAction();
  if (res.error !== null) return <AlertRecipientsError message={res.error} />;
  return <AlertRecipientsView data={res.data} me={{ name: user.name || user.username || "", email: user.email }} />;
}

export default async function AlertsPage() {
  return (
    <Suspense fallback={<AlertRecipientsSkeleton />}>
      <Content />
    </Suspense>
  );
}
