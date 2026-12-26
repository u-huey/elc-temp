import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.hoisted(() => vi.fn());
const submitToIndexNow = vi.hoisted(() => vi.fn(async () => {}));
vi.mock("next/cache", () => ({ revalidatePath, revalidateTag: vi.fn() }));
vi.mock("@/shared/lib/indexnow", () => ({ submitToIndexNow }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }) }));
vi.mock("@/shared/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@/shared/components/rex/patterns/rich-text-field", () => ({ RichTextField: () => null }));
vi.mock("@/shared/components/rex/patterns/row-detail", () => ({
  RowDetail: ({ header, actions, children }: { header?: React.ReactNode; actions: (close: () => void) => React.ReactNode; children: React.ReactNode }) => (
    <div>
      {header}
      {children}
      {actions(() => {})}
    </div>
  ),
}));
vi.hoisted(() => {
  process.env.GO_API_URL = "http://go";
});

import { createBranchAction, deleteBranchAction, updateBranchAction } from "@/modules/branch/presentation/actions";
import { BranchEditor } from "@/modules/branch/presentation/components/branch-editor";
import { createContactAction, deleteContactAction, updateContactAction } from "@/modules/contact/presentation/actions";
import { ContactDetail } from "@/modules/contact/presentation/components/contact-detail";

import { catalogRows } from "../../application/catalogDiff";
import { CONTENT_ENTITIES, ENTITY_LABEL } from "../../application/changeList";
import type { OpenChange } from "../../domain/types";
import { approveChangeAction } from "../actions";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const input = { id: "e1", name: "A", slug: "a", type: "phone", value: "1" } as never;
const writes: [string, () => Promise<object>][] = [
  ["tạo chi nhánh", () => createBranchAction(input)],
  ["sửa chi nhánh", () => updateBranchAction(input)],
  ["xoá chi nhánh", () => deleteBranchAction("e1")],
  ["tạo kênh", () => createContactAction(input)],
  ["sửa kênh", () => updateContactAction(input)],
  ["xoá kênh", () => deleteContactAction("e1")],
];
const respond = (status: number, body: object | null) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(body && JSON.stringify(body), { status })));

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

describe.each(writes)("%s", (_, write) => {
  it("API mới trả 202 change_id: báo chờ duyệt, không làm mới web", async () => {
    respond(202, { change_id: "c1", entity_id: "e1" });
    expect(await write()).toMatchObject({ error: null, pending: true });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("API cũ áp dụng ngay: không báo chờ duyệt", async () => {
    respond(200, { id: "e1", name: "A", slug: "a" });
    const res = await write();
    expect(res).not.toHaveProperty("pending", true);
    expect(res).toMatchObject({ error: null });
  });
});

describe.each(["branch", "contact"])("duyệt %s", (type) => {
  it("làm mới web công khai", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) =>
        new Response(
          JSON.stringify(
            url.endsWith("/approve")
              ? { entity_type: type, entity_id: "e1" }
              : { action: "update", before: { slug: "a", is_published: true }, payload: {}, events: [] },
          ),
        ),
      ),
    );
    await approveChangeAction("c1", 1);
    expect(revalidatePath.mock.calls).toContainEqual(["/", "layout"]);
    expect(submitToIndexNow.mock.calls.length).toBe(type === "branch" ? 1 : 0);
  });

  it("có tên loại và sửa lại được", () => {
    expect(ENTITY_LABEL[type]).toBeTruthy();
    expect(CONTENT_ENTITIES.has(type)).toBe(true);
  });
});

describe("trước và sau", () => {
  it("chi nhánh: nhãn tiếng Việt, mô tả rỗng không tính là đổi", () => {
    const rows = catalogRows(
      "update",
      { address: "1 A", phone: "1", name_align: "left", province_name: null, description: null, order_index: 0 },
      { address: "2 B", phone: "1", name_align: "center", province_name: "Huế", description: {}, order_index: 3 },
      {},
      "branch",
    );
    expect(rows.map((r) => [r.label, r.before, r.after])).toEqual([
      ["Căn tên trên trang", "Trái", "Giữa"],
      ["Số nhà, tên đường", "1 A", "2 B"],
      ["Tỉnh/thành", "—", "Huế"],
      ["Thứ tự", "0", "3"],
    ]);
  });

  it("kênh liên hệ: loại hiện tên, trạng thái hiện Có/Không", () => {
    const rows = catalogRows("update", { type: "phone", value: "1", label: null, is_active: true }, { type: "zalo", value: "2", label: "Bán hàng", is_active: false }, {}, "contact");
    expect(rows.map((r) => [r.label, r.before, r.after])).toEqual([
      ["Loại kênh", "Điện thoại", "Zalo"],
      ["Nhãn hiện cho khách", "—", "Bán hàng"],
      ["Số, địa chỉ", "1", "2"],
      ["Hiện trên website", "Có", "Không"],
    ]);
  });

  it("nhãn của chi nhánh và kênh không lẫn sang loại khác", () => {
    expect(catalogRows("update", { type: "a", phone: "1" }, { type: "b", phone: "2" }, {}, "service")).toEqual([]);
  });
});

const branch = {
  id: "e1", name: "A", nameAlign: "left" as const, slug: "a", address: "x", phone: "", email: "", mapsUrl: "", mapsEmbed: "",
  provinceName: null, wardName: null, postalCode: null, description: null, images: [], isPublished: true, orderIndex: 0,
  metaTitle: null, metaDescription: null, createdAt: "", updatedAt: "", deletedAt: null,
};
const contact = { id: "k1", type: "phone", label: "A", value: "1", isActive: true, orderIndex: 0, href: "tel:1", isExternal: false };
const openChange: OpenChange = { id: "c1", status: "pending", action: "update", requestedByName: "Lan", authors: [], reason: "" };
let root: Root;

function render(node: React.ReactNode, field: string) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() => root.render(<QueryClientProvider client={new QueryClient()}>{node}</QueryClientProvider>));
  const input = el.querySelector<HTMLInputElement>(field)!;
  const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
  act(() => {
    set.call(input, "Mới");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const buttons = (label: string) => [...el.querySelectorAll("button")].filter((b) => b.textContent === label);
  return { el, buttons };
}

describe.each([
  ["chi nhánh", "#tieu-de", "Xoá chi nhánh", (c: OpenChange | null) => <BranchEditor branch={branch} canDelete openChange={c} changeHref="/admin/changes/c1" />],
  ["kênh liên hệ", "#nhan", "Xoá kênh", (c: OpenChange | null) => <ContactDetail contact={contact} closeHref="/admin/contacts" canDelete openChange={c} changeHref="/admin/changes/c1" />],
] as const)("%s đang có yêu cầu mở", (_, field, remove, editor) => {
  afterEach(() => {
    act(() => root.unmount());
    document.body.innerHTML = "";
  });

  it("không có yêu cầu thì lưu và xoá được", () => {
    const { buttons } = render(editor(null), field);
    expect(buttons("Lưu thay đổi").every((b) => !b.disabled)).toBe(true);
    expect(buttons("Lưu thay đổi").length).toBeGreaterThan(0);
    expect(buttons(remove)[0].disabled).toBe(false);
  });

  it("có yêu cầu thì khoá lưu, xoá và có link", () => {
    const { el, buttons } = render(editor(openChange), field);
    expect(buttons("Lưu thay đổi").every((b) => b.disabled)).toBe(true);
    expect(buttons(remove)[0].disabled).toBe(true);
    expect(el.querySelector('[role="alert"] a')!.getAttribute("href")).toBe("/admin/changes/c1");
  });
});
