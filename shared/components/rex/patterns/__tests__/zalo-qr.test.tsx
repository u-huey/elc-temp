// @vitest-environment jsdom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ZaloQrDialog } from "../zalo-qr";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
afterEach(() => { act(() => root.unmount()); document.body.innerHTML = ""; vi.unstubAllGlobals(); });

const qr = () => document.querySelector('svg[aria-label="Mã QR Zalo"]');

const DESKTOP = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)";

async function clickZalo(userAgent: string, maxTouchPoints = 0, href = "https://zalo.me/0789978898") {
  vi.stubGlobal("navigator", { userAgent, maxTouchPoints });
  const host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() => root.render(<ZaloQrDialog />));
  const link = document.body.appendChild(document.createElement("a"));
  link.href = href;
  const event = new MouseEvent("click", { bubbles: true, cancelable: true });
  await act(async () => { link.dispatchEvent(event); await vi.dynamicImportSettled(); });
  return { prevented: event.defaultPrevented, qr: document.querySelector('svg[aria-label="Mã QR Zalo"]') };
}

describe("ZaloQrDialog", () => {
  it("máy tính: chặn liên kết và hiện mã QR", async () => {
    const { prevented, qr } = await clickZalo("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)");
    expect(prevented).toBe(true);
    expect(qr).not.toBeNull();
  });

  it.each(["http://zalo.me/0789978898", "https://www.zalo.me/0789978898"])("máy tính: %s cũng hiện QR", async (href) => {
    expect((await clickZalo(DESKTOP, 0, href)).qr).not.toBeNull();
  });

  it("link dài vẫn ra QR, và có nút đóng", async () => {
    expect((await clickZalo(DESKTOP, 0, `https://zalo.me/0789978898?ref=${"a".repeat(60)}`)).qr).not.toBeNull();
    expect([...document.querySelectorAll("button")].some((b) => b.textContent === "Đóng")).toBe(true);
  });

  it("tablet Android ở chế độ trang cho máy tính: con trỏ cảm ứng nên mở Zalo", async () => {
    vi.stubGlobal("matchMedia", () => ({ matches: true }));
    expect((await clickZalo("Mozilla/5.0 (X11; Linux x86_64)", 5)).prevented).toBe(false);
  });

  it("link chia sẻ chat.zalo.me và link khác: để nguyên", async () => {
    expect((await clickZalo(DESKTOP, 0, "https://chat.zalo.me/")).prevented).toBe(false);
  });

  it.each([
    ["iPhone", "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)"],
    ["iPad xưng là Mac", "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)"],
    ["tablet Android", "Mozilla/5.0 (Linux; Android 14; SM-X700)"],
  ])("%s: để liên kết tự mở Zalo", async (_, userAgent) => {
    expect((await clickZalo(userAgent, 5)).prevented).toBe(false);
    expect(qr()).toBeNull();
  });
});
