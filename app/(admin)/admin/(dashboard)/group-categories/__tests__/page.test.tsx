import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/group", () => ({ GroupManagement: () => null }));
vi.mock("@/modules/group/presentation/components/GroupsRex", () => ({
  GroupsRex: () => null,
  GroupsRexSkeleton: () => null,
}));
vi.mock("@/modules/group/presentation/components/GroupEditRex", () => ({
  GroupEditRex: () => null,
  groupEditTitle: async () => "",
}));

import { GroupEditRex } from "@/modules/group/presentation/components/GroupEditRex";
import { GroupsRex } from "@/modules/group/presentation/components/GroupsRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import GroupsPage from "../page";

const page = () => GroupsPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "b1" }) });

describe("/admin/group-categories (#195)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(GroupsRex);
    expect((await edit()).type).toBe(GroupEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
