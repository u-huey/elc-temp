import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dock = { active: false };
const track = vi.fn();
vi.mock("@/shared/providers/product-floating-provider", () => ({ useProductFloating: () => dock }));
vi.mock("@/shared/hooks/use-is-over-hero", () => ({ useIsOverHero: () => false }));
vi.mock("@/modules/inquiry", () => ({ trackContactClick: (input: unknown) => track(input) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/trang-dang-xem" }));
vi.mock("next/link", () => ({ default: ({ href, children, prefetch: _, ...r }: { href: string; children: React.ReactNode; prefetch?: boolean }) => <a href={href} {...r}>{children}</a> }));

import type { Contact } from "@/modules/contact/domain";
import { buttonVariants } from "@/shared/components/rex/ui/button";
import { AskSubject, AskSubjectProvider, type AskSubjectValue } from "@/shared/providers/ask-subject-provider";
import { ContactProvider } from "@/shared/providers/contact-provider";
import { AskElc } from "../ask-elc";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const contact = (type: string, value: string, isActive = true): Contact => ({ id: type + value, type, label: null, value, isActive, orderIndex: 0, href: `https://x.test/${type}`, isExternal: true });
const contacts = [contact("email", "a@b.vn"), contact("facebook", "elc"), contact("messenger", "elc"), contact("phone", "0900000000"), contact("zalo", "0911111111"), contact("tiktok", "elc"), contact("phone", "0999", false)];

let root: Root;
let host: HTMLElement;
const mount = async (subject?: AskSubjectValue, list = contacts) => {
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  await act(async () =>
    root.render(
      <ContactProvider contacts={list}>
        <AskSubjectProvider>
          {subject && <AskSubject value={subject} />}
          <AskElc />
        </AskSubjectProvider>
      </ContactProvider>,
    ),
  );
};
const trigger = () => [...document.querySelectorAll("button")].find((b) => b.textContent === "Hỏi ELC");
const sheet = () => document.querySelector<HTMLElement>('[role="dialog"]');
const open = () => act(async () => trigger()!.click());
const links = () => [...sheet()!.querySelectorAll("a")];

beforeEach(() => {
  dock.active = false;
});
afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = "";
  track.mockClear();
});

describe("AskElc", () => {
  it("một nút Hỏi ELC có icon, chưa mở thẻ", async () => {
    await mount();
    expect(trigger()!.querySelector("svg")).toBeTruthy();
    expect(sheet()).toBeNull();
  });

  it("thẻ tên Thông tin liên hệ, Zalo và hotline đứng trước, rồi Messenger, Facebook, email, cuối là form", async () => {
    await mount();
    await open();
    expect(sheet()!.querySelector("h2")!.textContent).toBe("Thông tin liên hệ");
    expect(links().map((a) => a.getAttribute("href"))).toEqual([
      "https://x.test/zalo",
      "https://x.test/phone",
      "https://x.test/messenger",
      "https://x.test/facebook",
      "https://x.test/email",
      "/form?returnTo=%2Ftrang-dang-xem",
    ]);
  });

  it("mỗi kênh một dòng cao tối thiểu 48px, có đường kẻ giữa, cuối là một nút primary Gửi yêu cầu", async () => {
    await mount();
    await open();
    const rows = links().slice(0, -1);
    expect(new Set(rows.map((a) => a.className)).size).toBe(1);
    expect(rows[0].className).toContain("min-h-12");
    expect(rows[0].className).not.toContain("justify-center");
    const list = rows[0].closest("ul")!;
    expect(list.className).toContain("divide-y");
    expect([...list.children].map((li) => li.querySelector("a"))).toEqual(rows);
    expect(links().at(-1)!.className).toBe(buttonVariants({ size: "lg", className: "w-full" }));
    expect(links().map((a) => a.textContent)).toEqual(["Zalo", "Hotline", "Messenger", "Facebook", "Email", "Gửi yêu cầu"]);
  });

  it("mỗi dòng: icon trong ô 24px đứng đầu, chữ ở giữa, mũi tên đẩy sang phải", async () => {
    await mount();
    await open();
    for (const row of links().slice(0, -1)) {
      expect(row.firstElementChild!.className).toContain("size-6");
      expect(row.firstElementChild!.querySelector("svg")).toBeTruthy();
      expect(row.lastElementChild!.getAttribute("class")).toContain("lucide-arrow-up-right");
      expect(row.lastElementChild!.getAttribute("class")).toContain("ml-auto");
      expect(row.lastElementChild!.getAttribute("aria-hidden")).toBe("true");
    }
  });

  it("logo mang màu thương hiệu, điện thoại nằm trên ô xanh gọi", async () => {
    await mount();
    await open();
    expect(links()[0].querySelector<HTMLElement>("[style]")!.style.backgroundColor).toBeTruthy();
    expect(links()[1].querySelector(".call-tile svg")).toBeTruthy();
  });

  it("có nút đóng, Esc đóng và trả focus về nút", async () => {
    await mount();
    await open();
    expect(sheet()!.querySelector('button[aria-label="Đóng"]')).toBeTruthy();
    await act(async () => {
      document.activeElement!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
      await new Promise((r) => setTimeout(r, 0));
    });
    expect(sheet()?.hasAttribute("data-open") ?? false).toBe(false);
    expect(document.activeElement).toBe(trigger());
  });

  it("Zalo và hotline vẫn được đo, có vị trí ask-sheet", async () => {
    await mount({ kind: "project", id: "p1", name: "Nhà A" });
    await open();
    links().slice(0, 2).forEach((a) => act(() => a.click()));
    expect(track.mock.calls.map(([c]) => c)).toEqual([
      { channel: "zalo", leadType: "project", entityId: "p1", entityName: "Nhà A", context: { ctaPlacement: "ask-sheet" } },
      { channel: "hotline", leadType: "project", entityId: "p1", entityName: "Nhà A", context: { ctaPlacement: "ask-sheet" } },
    ]);
    expect(links().at(-1)!.getAttribute("href")).toBe("/form?projectId=p1&entityName=Nh%C3%A0+A&entityKind=project&returnTo=%2Ftrang-dang-xem");
  });

  it("ở trang dịch vụ, Zalo soạn sẵn nội dung và đo đúng dịch vụ", async () => {
    const writeText = vi.fn(() => Promise.resolve());
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    await mount({ kind: "service", id: "s1", name: "Lắp máy lạnh", slug: "lap", line: "thi-cong", briefPrompts: ["Địa chỉ"] });
    await open();
    expect(links()[0].textContent).toBe("Zalo");
    expect(links()[0].className).toBe(links()[1].className);
    act(() => links()[1].click());
    expect(track).toHaveBeenLastCalledWith(expect.objectContaining({ channel: "hotline", context: { serviceSlug: "lap", serviceLine: "thi-cong", ctaPlacement: "ask-sheet" } }));
    act(() => links()[0].click());
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("Lắp máy lạnh"));
    expect(writeText).toHaveBeenCalledWith(expect.stringContaining("- Địa chỉ:"));
    expect(track).toHaveBeenCalledWith(expect.objectContaining({ channel: "zalo", leadType: "service", entityId: "s1", context: { serviceSlug: "lap", serviceLine: "thi-cong", ctaPlacement: "ask-sheet" } }));
    expect(links().at(-1)!.getAttribute("href")).toContain("serviceId=s1");
  });

  it("không có kênh nào: trang dự án vẫn giữ nút để lại số, trang thường thì ẩn", async () => {
    await mount(undefined, []);
    expect(trigger()).toBeUndefined();
    act(() => root.unmount());
    document.body.innerHTML = "";
    await mount({ kind: "project", id: "p1", name: "Nhà A" }, []);
    await open();
    expect(links().map((a) => a.getAttribute("href"))).toEqual(["/form?projectId=p1&entityName=Nh%C3%A0+A&entityKind=project&returnTo=%2Ftrang-dang-xem"]);
  });

  it("nhường chỗ cho thanh mua ở trang sản phẩm", async () => {
    dock.active = true;
    await mount();
    expect(trigger()).toBeUndefined();
  });
});
