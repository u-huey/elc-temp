import { DashboardRex } from "@/modules/dashboard/presentation/components/DashboardRex";

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ ngay?: string }>;
}) {
  return <DashboardRex searchParams={searchParams} />;
}
