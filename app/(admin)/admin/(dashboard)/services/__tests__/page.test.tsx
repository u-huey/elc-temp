import { describe,expect,it,vi } from "vitest";

vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/service", () => ({
  ServiceManagement: () => null,
  getServicesAction: async () => ({ data: [] }),
}));
vi.mock("@/modules/category/presentation/actions", () => ({
  getCategoriesAction: async () => ({ data: [] }),
}));
vi.mock("@/modules/service/presentation/components/ServicesRex", () => ({
  ServicesRex: () => null,
  ServicesRexSkeleton: () => null,
}));
vi.mock("@/modules/service/presentation/components/ServiceEditRex", () => ({
  ServiceEditRex: () => null,
  serviceEditTitle: async () => "",
}));

import { ServiceEditRex } from "@/modules/service/presentation/components/ServiceEditRex";
import { ServicesRex } from "@/modules/service/presentation/components/ServicesRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import ServicesPage from "../page";

const page = () => ServicesPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "s1" }) });

describe("/admin/services (#207)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(ServicesRex);
    expect((await edit()).type).toBe(ServiceEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
