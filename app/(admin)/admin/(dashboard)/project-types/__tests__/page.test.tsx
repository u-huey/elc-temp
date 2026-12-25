import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/project-type", () => ({ ProjectTypeManagement: () => null }));
vi.mock("@/modules/project-type/presentation/components/ProjectTypesRex", () => ({
  ProjectTypesRex: () => null,
  ProjectTypesRexSkeleton: () => null,
}));
vi.mock("@/modules/project-type/presentation/components/ProjectTypeEditRex", () => ({
  ProjectTypeEditRex: () => null,
  projectTypeEditTitle: async () => "",
}));

import { ProjectTypeEditRex } from "@/modules/project-type/presentation/components/ProjectTypeEditRex";
import { ProjectTypesRex } from "@/modules/project-type/presentation/components/ProjectTypesRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import ProjectTypesPage from "../page";

const page = () => ProjectTypesPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "t1" }) });

describe("/admin/project-types (#210)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(ProjectTypesRex);
    expect((await edit()).type).toBe(ProjectTypeEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
