import { describe,expect,it,vi } from "vitest";

vi.mock("@/modules/dashboard/presentation/components/DashboardOverview", () => ({
  DashboardOverview: () => null,
}));
vi.mock("@/modules/dashboard/presentation/components/DashboardRex", () => ({
  DashboardRex: () => null,
}));

import { DashboardRex } from "@/modules/dashboard/presentation/components/DashboardRex";
import AdminDashboardPage from "../page";

const render = () => AdminDashboardPage({ searchParams: Promise.resolve({}) });

describe("/admin (#177)", () => {
  it("dashboard mới", async () => {
    expect((await render()).type).toBe(DashboardRex);
  });
});
