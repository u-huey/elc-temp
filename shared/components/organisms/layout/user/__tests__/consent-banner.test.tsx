import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const dock = { active: false };
vi.mock("@/shared/providers/product-floating-provider", () => ({ useProductFloating: () => dock }));
vi.mock("next/link", () => ({ default: ({ href, children, ...r }: { href: string; children: React.ReactNode }) => <a href={href} {...r}>{children}</a> }));

import { ConsentBanner } from "../consent-banner";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const gtag = vi.fn();
const denied = { analytics: "denied", ads: "denied" } as const;
let root: Root;
let host: HTMLElement;
const mount = (initial: Parameters<typeof ConsentBanner>[0]["initialConsent"]) => {
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() => root.render(<ConsentBanner initialConsent={initial} />));
};
const button = (name: string) => [...host.querySelectorAll("button")].find((b) => b.textContent === name);
const click = (name: string) => act(() => button(name)!.click());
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
  it("mặc định thu gọn, không hiện công tắc", () => {
    mount(null);
    expect(switches()).toEqual([]);
  });

  it("Đồng ý ghi cả hai là granted", () => {
    mount(null);
    click("Đồng ý");
    expect(gtag).toHaveBeenCalledWith("consent", "update", expect.objectContaining({ analytics_storage: "granted", ad_storage: "granted" }));
  });

  it("Từ chối được bằng một lần bấm", () => {
    mount(null);
    click("Từ chối");
    expect(gtag).toHaveBeenCalledWith("consent", "update", expect.objectContaining({ analytics_storage: "denied", ad_storage: "denied" }));
  });

  it("Tùy chọn mở hai công tắc và đổi nút thành Lưu lựa chọn", () => {
    mount(null);
    click("Tùy chọn");
    expect(switches()).toEqual(["true", "true"]);
    expect(button("Lưu lựa chọn")).toBeTruthy();
    expect(document.activeElement).toBe(host.querySelector('[role="dialog"]'));
  });

  it("mở lại từ footer thì hiện lựa chọn đã lưu, không bấm nhầm thành đồng ý", () => {
    document.cookie = `elc_consent=${encodeURIComponent(JSON.stringify(denied))}`;
    mount(denied);
    act(() => void window.dispatchEvent(new Event("elc:open-consent-banner")));
    expect(switches()).toEqual(["false", "false"]);
    expect(button("Đồng ý")).toBeUndefined();
  });

  it("nằm trên thanh nút mua khi trang có thanh đó", () => {
    dock.active = true;
    mount(null);
    expect(host.querySelector('[role="dialog"]')!.className).toContain("bottom-16");
  });
});
