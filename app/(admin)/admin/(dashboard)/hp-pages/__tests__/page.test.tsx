import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/hp-page", () => ({ HpPageManagement: () => null }));
vi.mock("@/modules/hp-page/presentation/components/HpPagesRex", () => ({
  HpPagesRex: () => null,
  HpPagesRexSkeleton: () => null,
}));
vi.mock("@/modules/hp-page/presentation/components/HpPageEditRex", () => ({
  HpPageEditRex: () => null,
  hpPageEditTitle: async () => "",
}));

import { HpPageEditRex } from "@/modules/hp-page/presentation/components/HpPageEditRex";
import { HpPagesRex } from "@/modules/hp-page/presentation/components/HpPagesRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import HpPagesPage from "../page";

const page = () => HpPagesPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "h1" }) });

describe("/admin/hp-pages (#201)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(HpPagesRex);
    expect((await edit()).type).toBe(HpPageEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
