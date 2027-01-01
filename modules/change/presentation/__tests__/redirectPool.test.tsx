import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.hoisted(() => vi.fn());
const editChange = vi.hoisted(() => vi.fn(async (..._: unknown[]) => ({ error: null })));
vi.mock("next/cache", () => ({ revalidatePath, revalidateTag: vi.fn() }));
vi.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Headers() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh: vi.fn(), push: vi.fn(), replace: vi.fn() }) }));
vi.mock("@/shared/hooks/use-mobile", () => ({ useIsMobile: () => false }));
vi.mock("@/shared/components/rex/patterns/row-detail", () => ({
  RowDetail: ({ actions, children }: { actions: (close: () => void) => React.ReactNode; children: React.ReactNode }) => (
    <div>
      {children}
      {actions(() => {})}
    </div>
  ),
}));
vi.hoisted(() => {
  process.env.GO_API_URL = "http://go";
});

import { publishDraftAction } from "@/modules/redirect/presentation/actions";
import { DraftPanel } from "@/modules/redirect/presentation/components/draft-panel";
import { RedirectDetail } from "@/modules/redirect/presentation/components/redirect-detail";
import { UrlDetail } from "@/modules/redirect/presentation/components/url-detail";
import { VersionList } from "@/modules/redirect/presentation/components/version-list";
import { decideUrlAction } from "@/modules/redirect/presentation/url-actions";
import { urlDecisionId } from "@/modules/redirect/presentation/urlDecisionId";

import { releaseRows, urlDecisionRows } from "../../application/redirectDiff";
import { ENTITY_LABEL } from "../../application/changeList";
import type { OpenChange } from "../../domain/types";
import { approveChangeAction } from "../actions";
import { NoteResubmit } from "../components/note-resubmit";
import { ReleaseTable } from "../components/release-table";

vi.mock("../actions", async (original) => ({ ...(await original<typeof import("../actions")>()), editChangeAction: editChange }));

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const respond = (status: number, body: object | null) =>
  vi.stubGlobal("fetch", vi.fn(async () => new Response(body && JSON.stringify(body), { status })));

beforeEach(() => vi.clearAllMocks());
afterEach(() => vi.unstubAllGlobals());

const release = { committed: true, version: { id: 3, published_by: "u1", published_by_name: "Lan", published_at: "", note: "", restored_from: null, changes: 0 }, changes: [] };

describe("đưa nháp lên", () => {
  it("API mới trả 202 change_id: báo chờ duyệt", async () => {
    respond(202, { change_id: "c1", entity_id: "e1" });
    expect(await publishDraftAction("")).toEqual({ data: null, error: null, pending: true });
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("API cũ trả phiên bản", async () => {
    respond(200, release);
    const res = await publishDraftAction("");
    expect(res).not.toHaveProperty("pending");
    expect(res.data?.version.id).toBe(3);
  });
});

describe("quyết định 410", () => {
  const input = { path: "/a", decision: "gone" as const, note: "" };

  it("API mới trả 202: chờ duyệt", async () => {
    respond(202, { change_id: "c1", entity_id: "e1" });
    expect(await decideUrlAction(input)).toEqual({ error: null, pending: true });
  });

  it("API cũ: áp dụng ngay", async () => {
    respond(204, null);
    expect(await decideUrlAction(input)).toEqual({ error: null });
  });

  it("mã yêu cầu theo đường dẫn khớp Go (md5 thành UUID)", () => {
    expect(urlDecisionId("/dich-vu/cu")).toBe("0bd0cbc6-ab9a-24ca-08f4-2963148676fc");
  });
});

describe.each(["redirect_release", "url_decision"])("duyệt %s", (type) => {
  it("làm mới web công khai và trang quản trị", async () => {
    respond(200, { entity_type: type, entity_id: "e1" });
    await approveChangeAction("c1", 1);
    expect(revalidatePath.mock.calls).toEqual([["/admin", "layout"], ["/", "layout"]]);
  });

  it("có tên loại", () => {
    expect(ENTITY_LABEL[type]).toBeTruthy();
  });
});

const drafts = [
  { from_path: "/moi-them", action: "upsert", to_path: "/b", is_active: true, note: "vì đổi tên", restored_from: null, drafted_by: "u1", current: null },
  { from_path: "/doi-dich", action: "upsert", to_path: "/c", is_active: false, note: "", restored_from: 2, drafted_by: "u1", current: { to_path: "/cu", is_active: true, source: "manual", note: "" } },
  { from_path: "/xoa", action: "delete", to_path: "", is_active: false, note: "", restored_from: null, drafted_by: "u1", current: { to_path: "/d", is_active: false, source: "manual", note: "" } },
];

describe("trước và sau", () => {
  it("mỗi dòng nháp: từ, hành động, đến, hiện tại", () => {
    expect(releaseRows({ drafts })).toEqual([
      { from: "/moi-them", action: "Thêm", to: "/b", current: "—", note: "vì đổi tên", viaAi: false },
      { from: "/doi-dich", action: "Sửa (tắt) · khôi phục bản 2", to: "/c", current: "/cu", note: "", viaAi: false },
      { from: "/xoa", action: "Xoá", to: "—", current: "/d (tắt)", note: "", viaAi: false },
    ]);
  });

  it("bảng hiện đủ cột và không chèn HTML", () => {
    const out = renderToStaticMarkup(<ReleaseTable rows={releaseRows({ drafts: [{ ...drafts[0], from_path: "/<img src=x>" }] })} />);
    for (const text of ["Từ", "Hành động", "Đến", "Hiện tại", "/&lt;img src=x&gt;"]) expect(out).toContain(text);
    expect(out).not.toContain("<img");
  });

  it("dấu qua AI chỉ ở dòng có via là mcp, dòng cũ không có via thì không có dấu", () => {
    const rows = releaseRows({ drafts: [{ ...drafts[0], via: "mcp" }, { ...drafts[1], via: "admin" }, drafts[2]] });
    const el = document.createElement("div");
    el.innerHTML = renderToStaticMarkup(<ReleaseTable rows={rows} />);
    const marked = (selector: string) => [...el.querySelectorAll(selector)].map((row) => row.textContent!.includes("Qua AI"));
    expect(marked("li")).toEqual([true, false, false]);
    expect(marked("tbody tr")).toEqual([true, false, false]);
  });

  it("quyết định đường dẫn: trạng thái hiện tại và việc sẽ làm, ghi chú trống thì giữ cũ", () => {
    const before = { path: "/a", status: "undecided", keep_gone: false, note: "cũ" };
    expect(urlDecisionRows(before, { path: "/a", decision: "gone", note: "" }).map((r) => [r.label, r.before, r.after])).toEqual([
      ["Quyết định", "Chưa quyết", "Gỡ 410"],
      ["Ghi chú", "cũ", "cũ"],
    ]);
    expect(urlDecisionRows({ ...before, status: "gone" }, { path: "/a", decision: "undo", note: "mới" })[1].after).toBe("mới");
  });
});

let root: Root;
function render(node: React.ReactNode) {
  const el = document.body.appendChild(document.createElement("div"));
  root = createRoot(el);
  act(() => root.render(node));
  const button = (label: string) => [...document.body.querySelectorAll("button")].find((b) => b.textContent === label || b.getAttribute("aria-label") === label)!;
  const click = (label: string) => act(() => button(label).click());
  const type = (selector: string, value: string) => {
    const input = document.body.querySelector<HTMLInputElement>(selector)!;
    const set = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!;
    act(() => {
      set.call(input, value);
      input.dispatchEvent(new Event("input", { bubbles: true }));
    });
  };
  return { el, button, click, type };
}

const open = (status: "pending" | "rejected"): OpenChange => ({ id: "c1", status, action: "update", requestedByName: "Lan", authors: [], reason: "" });
const draft = { fromPath: "/a", action: "upsert" as const, toPath: "/b", isActive: true, note: "", restoredFrom: null, draftedBy: "u1", draftedAt: "", viaAi: false };
const redirect = { id: "r1", fromPath: "/a", toPath: "/b", isActive: true, source: "manual" as const, note: "", createdAt: "", updatedAt: "" };
const url = { path: "/a", status: "undecided" as const, keepGone: false, target: "", entityTable: "", note: "", changedAt: "2026-01-01T00:00:00Z" };
const publish = "Xem trước và đưa lên";

describe("khoá khi có yêu cầu mở", () => {
  beforeEach(() => respond(200, { items: [] }));
  afterEach(() => {
    act(() => root.unmount());
    document.body.innerHTML = "";
  });

  it.each([
    [null, false, false],
    [open("rejected"), true, false],
    [open("pending"), true, true],
  ])("khung nháp", (change, noPublish, noDiscard) => {
    const { button } = render(<DraftPanel drafts={[draft]} openChange={change} />);
    expect(button(publish).disabled).toBe(noPublish);
    expect(button("Bỏ nháp").disabled).toBe(noDiscard);
    expect(button("Bỏ nháp của /a").disabled).toBe(noDiscard);
  });

  it("khung nháp: dấu qua AI đúng dòng", () => {
    const { el } = render(<DraftPanel drafts={[{ ...draft, viaAi: true }, { ...draft, fromPath: "/tay" }]} />);
    expect([...el.querySelectorAll("li")].map((row) => row.textContent!.includes("Qua AI"))).toEqual([true, false]);
  });

  it("chi tiết chuyển hướng: khoá lưu và xoá khi đang chờ", () => {
    const { el, button, type } = render(<RedirectDetail redirect={redirect} closeHref="/admin/redirects" openChange={open("pending")} changeHref="/admin/changes/c1" />);
    type("#chuyen-den", "/moi");
    expect(button("Lưu vào nháp").disabled).toBe(true);
    expect(button("Xoá").disabled).toBe(true);
    expect(el.querySelector('[role="alert"] a')!.getAttribute("href")).toBe("/admin/changes/c1");
  });

  it("chi tiết chuyển hướng: bị trả về thì nháp vẫn sửa được", () => {
    const { button, type } = render(<RedirectDetail redirect={redirect} closeHref="/admin/redirects" openChange={open("rejected")} />);
    type("#chuyen-den", "/moi");
    expect(button("Lưu vào nháp").disabled).toBe(false);
  });

  it.each([
    [null, false],
    [open("pending"), true],
  ])("phiên bản: khôi phục", (change, locked) => {
    const version = { id: 1, publishedBy: "u1", publishedByName: "Lan", publishedAt: "", note: "", restoredFrom: null, changes: 1 };
    const { button } = render(<VersionList versions={[version]} openChange={change} />);
    expect(button("Khôi phục về bản này").disabled).toBe(locked);
  });

  it.each([
    ["Gỡ 410", "decision", true],
    ["Gỡ 410", "draft", false],
    ["Chuyển tới…", "decision", false],
    ["Chuyển tới…", "draft", true],
  ])("đường dẫn, chọn %s khi khoá %s", (choice, lock, locked) => {
    const locks = lock === "decision" ? { decision: open("pending") } : { draft: open("pending") };
    const { button, click } = render(<UrlDetail url={url} closeHref="/admin/urls" {...locks} />);
    click(choice);
    expect(button(choice === "Gỡ 410" ? "Gỡ 410" : "Lưu vào nháp")).toBeTruthy();
    const confirm = [...document.body.querySelectorAll("button")].filter((b) => b.textContent === (choice === "Gỡ 410" ? "Gỡ 410" : "Lưu vào nháp")).at(-1)!;
    expect(confirm.disabled).toBe(locked);
  });
});

describe("sửa lại", () => {
  afterEach(() => {
    act(() => root.unmount());
    document.body.innerHTML = "";
  });

  it.each([
    [{ note: "cũ" }, { note: "mới" }],
    [{ path: "/a", decision: "gone", note: "cũ" }, { path: "/a", decision: "gone", note: "mới" }],
  ])("chỉ đổi ghi chú", async (payload, sent) => {
    const { click, type } = render(<NoteResubmit changeId="c1" version={2} payload={payload} />);
    type("#ghi-chu-gui-lai", "mới");
    await act(async () => click("Gửi lại"));
    expect(editChange).toHaveBeenCalledWith("c1", 2, sent);
  });
});
