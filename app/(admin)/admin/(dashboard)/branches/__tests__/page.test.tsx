import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/branch/presentation/components/BranchManagement", () => ({ BranchManagement: () => null }));
vi.mock("@/modules/branch/presentation/components/BranchesRex", () => ({
  BranchesRex: () => null,
  BranchesRexSkeleton: () => null,
}));
vi.mock("@/modules/branch/presentation/components/BranchEditRex", () => ({
  BranchEditRex: () => null,
  branchEditTitle: async () => "",
}));

import { BranchEditRex } from "@/modules/branch/presentation/components/BranchEditRex";
import { BranchesRex } from "@/modules/branch/presentation/components/BranchesRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import BranchesPage from "../page";

const page = () => BranchesPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "t1" }) });

describe("/admin/branches (#216)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(BranchesRex);
    expect((await edit()).type).toBe(BranchEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
