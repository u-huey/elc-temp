import { describe,expect,it,vi } from "vitest";

vi.mock("next/navigation", () => ({
  redirect: (to: string) => {
    throw new Error(`redirect:${to}`);
  },
}));
vi.mock("@/modules/news/presentation/components/NewsManagement", () => ({ NewsManagement: () => null }));
vi.mock("@/modules/news/presentation/components/NewsRex", () => ({
  NewsRex: () => null,
  NewsRexSkeleton: () => null,
}));
vi.mock("@/modules/news/presentation/components/NewsEditRex", () => ({
  NewsEditRex: () => null,
  newsEditTitle: async () => "",
}));

import { NewsEditRex } from "@/modules/news/presentation/components/NewsEditRex";
import { NewsRex } from "@/modules/news/presentation/components/NewsRex";
import EditPage from "../[id]/page";
import NewPage from "../new/page";
import NewsPage from "../page";

const page = () => NewsPage({ searchParams: Promise.resolve({}) });
const edit = () => EditPage({ params: Promise.resolve({ id: "t1" }) });

describe("/admin/news (#212)", () => {
  it("trang mới", async () => {
    expect((await page()).props.children.type).toBe(NewsRex);
    expect((await edit()).type).toBe(NewsEditRex);
    expect((await NewPage()).props.id).toBeNull();
  });
});
