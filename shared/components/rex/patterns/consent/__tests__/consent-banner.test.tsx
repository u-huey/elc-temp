import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dock = { active: false };
vi.mock("@/shared/providers/product-floating-provider", () => ({ useProductFloating: () => dock }));
vi.mock("next/link", () => ({ default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a> }));
vi.mock("@/shared/components/rex/patterns/side-panel", () => ({
  SidePanel: ({ open, title, children }: { open: boolean; title: string; children: React.ReactNode }) => (open ? <section aria-label={title}>{children}</section> : null),
}));

import { ConsentBanner } from "../consent-banner";
import { CookieSettingsButton } from "../cookie-settings-button";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const gtag = vi.fn();
const denied = { analytics: "denied", ads: "denied" } as const;
let root: Root;
let host: HTMLElement;
const mount = (initial: Parameters<typeof ConsentBanner>[0]["initialConsent"]) => {
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() => root.render(<><CookieSettingsButton /><ConsentBanner initialConsent={initial} /></>));
};
const button = (name: string) => [...host.querySelectorAll("button")].find((b) => b.textContent === name);
const click = (name: string) => act(() => button(name)!.click());
const banner = () => host.querySelector('[role="region"]');
const panel = () => host.querySelector('section[aria-label="Cài đặt cookie"]');
const switches = () => [...host.querySelectorAll('[role="switch"]')].map((s) => s.getAttribute("aria-checked"));

beforeEach(() => {
  window.gtag = gtag;
  dock.active = false;
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  gtag.mockClear();
  document.cookie = "elc_consent=; max-age=0";
});

describe("ConsentBanner", () => {
  it("chỉ hỏi, không chứa công tắc", () => {
    mount(null);
    expect(banner()).toBeTruthy();
    expect(switches()).toEqual([]);
  });

  it("Đồng ý ghi cả hai là granted rồi đóng", () => {
    mount(null);
    click("Đồng ý");
    expect(gtag).toHaveBeenCalledWith("consent", "update", expect.objectContaining({ analytics_storage: "granted", ad_storage: "granted" }));
    expect(banner()).toBeNull();
  });

  it("Từ chối được bằng một lần bấm", () => {
    mount(null);
    click("Từ chối");
    expect(gtag).toHaveBeenCalledWith("consent", "update", expect.objectContaining({ analytics_storage: "denied", ad_storage: "denied" }));
  });

  it("Tùy chọn mở hộp riêng với hai công tắc, lưu được", () => {
    mount(null);
    click("Tùy chọn");
    expect(panel()).toBeTruthy();
    expect(switches()).toEqual(["true", "true"]);
    click("Lưu lựa chọn");
    expect(panel()).toBeNull();
    expect(document.cookie).toContain("elc_consent=");
  });

  it("Cài đặt cookie ở chân trang mở thẳng hộp, hiện lựa chọn đã lưu", () => {
    document.cookie = `elc_consent=${encodeURIComponent(JSON.stringify(denied))}`;
    mount(denied);
    expect(banner()).toBeNull();
    click("Cài đặt cookie");
    expect(switches()).toEqual(["false", "false"]);
    expect(banner()).toBeNull();
  });

  it("nằm trên thanh nút mua khi trang có thanh đó", () => {
    dock.active = true;
    mount(null);
    expect(banner()!.className).toContain("bottom-16");
  });
});
