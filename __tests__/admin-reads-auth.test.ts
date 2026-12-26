import { beforeEach, describe, expect, it, vi } from "vitest";

const sent = vi.hoisted(() => {
  process.env.GO_API_URL = "http://go";
  return [] as { url: string; auth: boolean }[];
});

vi.mock("@/shared/lib/go-api", async (original) => ({
  ...(await original<typeof import("@/shared/lib/go-api")>()),
  authHeaders: async () => ({ Authorization: "t" }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn(), revalidateTag: vi.fn() }));

import { getAttributeDefinitionsAction } from "@/modules/attribute-definition/presentation/actions";
import { getBranchByIdAction, getBranchesAction } from "@/modules/branch/presentation/actions";
import { getBrandsAction } from "@/modules/brand/presentation/actions";
import { getCategoriesAction } from "@/modules/category/presentation/actions";
import { getGroupsAction } from "@/modules/group/presentation/actions";
import { getHpPagesAction } from "@/modules/hp-page/presentation/actions";
import { countNewsAction, getNewsAction, getNewsByIdAction } from "@/modules/news/presentation/actions";
import { getPageByIdAction, getPagesAction } from "@/modules/page/presentation/actions";
import { getProductLinesAction } from "@/modules/product-line/presentation/actions";
import { getServicesAction } from "@/modules/service/presentation/actions";

beforeEach(() => {
  sent.length = 0;
  vi.stubGlobal("fetch", async (url: string, init?: RequestInit) => {
    sent.push({ url, auth: Boolean((init?.headers as Record<string, string> | undefined)?.Authorization) });
    return new Response("[]", { status: 200 });
  });
});

const auth = async (read: () => Promise<unknown>) => {
  await read();
  return sent.at(-1)?.auth;
};

describe("admin reads send the token", () => {
  it.each([
    ["news", () => getNewsAction()],
    ["news drafts", () => getNewsAction({ isPublished: false })],
    ["news count", () => countNewsAction()],
    ["news by id", () => getNewsByIdAction("1")],
    ["pages", () => getPagesAction()],
    ["page by id", () => getPageByIdAction("1")],
    ["branches", () => getBranchesAction()],
    ["branch by id", () => getBranchByIdAction("1")],
    ["services", () => getServicesAction()],
    ["deleted brands", () => getBrandsAction({ includeDeleted: true })],
    ["deleted categories", () => getCategoriesAction({ includeDeleted: true })],
    ["deleted groups", () => getGroupsAction({ includeDeleted: true })],
    ["deleted hp pages", () => getHpPagesAction({ includeDeleted: true })],
    ["deleted product lines", () => getProductLinesAction({ includeDeleted: true })],
    ["deleted attributes", () => getAttributeDefinitionsAction({ includeDeleted: true })],
  ])("%s", async (_, read) => {
    expect(await auth(read)).toBe(true);
  });
});

describe("public reads stay anonymous", () => {
  it.each([
    ["news", () => getNewsAction({ isPublished: true })],
    ["pages", () => getPagesAction({ isPublished: true })],
    ["branches", () => getBranchesAction({ isPublished: true })],
    ["services", () => getServicesAction({ isPublished: true })],
    ["brands", () => getBrandsAction()],
    ["categories", () => getCategoriesAction()],
    ["groups", () => getGroupsAction()],
  ])("%s", async (_, read) => {
    expect(await auth(read)).toBe(false);
  });
});
