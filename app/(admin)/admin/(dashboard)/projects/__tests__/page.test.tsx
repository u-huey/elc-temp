import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/project", () => ({ ProjectManagement: () => null }));
vi.mock("@/modules/project/presentation/components/ProjectsRex", () => ({
  ProjectsRex: () => null,
  ProjectsRexSkeleton: () => null,
}));
vi.mock("@/modules/project/presentation/components/ProjectEditRex", () => ({
  ProjectEditRex: () => null,
  projectEditTitle: async () => "",
}));

import { ProjectEditRex } from "@/modules/project/presentation/components/ProjectEditRex";
import { ProjectsRex } from "@/modules/project/presentation/components/ProjectsRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import ProjectsPage from "../page";

const page = () => ProjectsPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "p1" }) });

describe("/admin/projects (#205)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(ProjectsRex);
    expect((await edit()).type).toBe(ProjectEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
