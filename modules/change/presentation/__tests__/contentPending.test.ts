import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.hoisted(() => vi.fn());
const revalidateTag = vi.hoisted(() => vi.fn());
const submitToIndexNow = vi.hoisted(() => vi.fn(async () => {}));
vi.mock("next/cache", () => ({ revalidatePath, revalidateTag }));
vi.mock("@/shared/lib/indexnow", () => ({ submitToIndexNow }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.hoisted(() => {
  process.env.GO_API_URL = "http://go";
});

import { updateCatalogPageAction } from "@/modules/catalog/presentation/actions";
import { createFAQAction, deleteFAQAction, updateFAQAction } from "@/modules/faq/presentation/actions";
import { createHpPageAction, deleteHpPageAction, updateHpPageAction } from "@/modules/hp-page/presentation/actions";
import { createNewsAction, deleteNewsAction, updateNewsAction } from "@/modules/news/presentation/actions";
import { createPageAction, deletePageAction, updatePageAction } from "@/modules/page/presentation/actions";
import { createProjectTypeAction, deleteProjectTypeAction, updateProjectTypeAction } from "@/modules/project-type/presentation/actions";
import { createProjectAction, deleteProjectAction, updateProjectAction } from "@/modules/project/presentation/actions";
import { createServiceAction, deleteServiceAction, updateServiceAction } from "@/modules/service/presentation/actions";

import { approveChangeAction } from "../actions";

const input = { id: "e1", title: "A", name: "A", slug: "a", ownerType: "service", question: "Q" } as never;
const writes: [string, () => Promise<object>][] = [
  ["tạo tin", () => createNewsAction(input)],
  ["sửa tin", () => updateNewsAction(input)],
  ["xoá tin", () => deleteNewsAction("e1")],
  ["tạo trang", () => createPageAction(input)],
  ["sửa trang", () => updatePageAction(input)],
  ["xoá trang", () => deletePageAction("e1")],
  ["sửa Tất cả sản phẩm", () => updateCatalogPageAction(input)],
  ["tạo dịch vụ", () => createServiceAction(input)],
  ["sửa dịch vụ", () => updateServiceAction(input)],
  ["xoá dịch vụ", () => deleteServiceAction("e1")],
  ["tạo dự án", () => createProjectAction(input)],
  ["sửa dự án", () => updateProjectAction(input)],
  ["xoá dự án", () => deleteProjectAction("e1")],
  ["tạo loại công trình", () => createProjectTypeAction(input)],
  ["sửa loại công trình", () => updateProjectTypeAction(input)],
  ["xoá loại công trình", () => deleteProjectTypeAction("e1")],
  ["tạo trang công suất", () => createHpPageAction(input)],
  ["sửa trang công suất", () => updateHpPageAction(input)],
  ["xoá trang công suất", () => deleteHpPageAction("e1")],
  ["tạo FAQ", () => createFAQAction(input)],
  ["sửa FAQ", () => updateFAQAction(input, "service")],
  ["xoá FAQ", () => deleteFAQAction("e1", "service")],
];

const respond = (status: number, body: object) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify(body), { status })));

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe.each(writes)("%s", (_, write) => {
  it("API mới trả 202 change_id: báo chờ duyệt, không làm mới web", async () => {
    respond(202, { change_id: "c1", entity_id: "e1" });
    expect(await write()).toMatchObject({ error: null, pending: true });
    expect(revalidatePath).not.toHaveBeenCalled();
    expect(submitToIndexNow).not.toHaveBeenCalled();
  });

  it("API cũ trả bản ghi: không báo chờ duyệt", async () => {
    respond(200, { id: "e1", title: "A", slug: "a" });
    expect(await write()).not.toHaveProperty("pending", true);
  });
});

describe("duyệt xong làm mới web", () => {
  const answer = (entity_type: string, detail: object) =>
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        new Response(JSON.stringify(url.endsWith("/approve") ? { entity_type, entity_id: "e1" } : { ...detail, events: [] })),
      ),
    );

  it.each([
    ["news", "/tin-tuc/a"],
    ["service", "/dich-vu/a"],
    ["project", "/du-an/a"],
  ])("%s đang hiển thị thì báo IndexNow", async (type, path) => {
    answer(type, { action: "update", before: { slug: "a", is_published: false }, payload: { is_published: true } });
    await approveChangeAction("c1", 1);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
    expect(revalidateTag).toHaveBeenCalledWith("projects", { expire: 0 });
    expect(submitToIndexNow).toHaveBeenCalledWith([expect.stringContaining(path)]);
  });

  it.each(["page", "catalog_page", "project_type", "hp_page", "faq"])("%s làm mới web", async (type) => {
    answer(type, {});
    await approveChangeAction("c1", 1);
    expect(revalidatePath).toHaveBeenCalledWith("/", "layout");
  });
});
