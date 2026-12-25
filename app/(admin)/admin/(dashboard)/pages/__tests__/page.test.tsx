import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/page/presentation/components/PageManagement", () => ({ PageManagement: () => null }));
vi.mock("@/modules/page/presentation/components/PagesRex", () => ({
  PagesRex: () => null,
  PagesRexSkeleton: () => null,
}));
vi.mock("@/modules/page/presentation/components/PageEditRex", () => ({
  PageEditRex: () => null,
  pageEditTitle: async () => "",
}));

import { PageEditRex } from "@/modules/page/presentation/components/PageEditRex";
import { PagesRex } from "@/modules/page/presentation/components/PagesRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import PagesPage from "../page";

const page = () => PagesPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "t1" }) });

describe("/admin/pages (#214)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(PagesRex);
    expect((await edit()).type).toBe(PageEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
