import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ProseHtml } from "../prose";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

const host = document.createElement("div");
document.body.appendChild(host);
const root = createRoot(host);
afterEach(() => act(() => root.render(null)));

describe("nút chép mã", () => {
  it("chép đúng chữ trong khối, báo đã chép rồi trở lại", async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    act(() => root.render(<ProseHtml html={'<div class="code-block"><pre><code>npm i</code></pre><button class="copy-code" aria-label="Chép mã"></button></div>'} />));
    const button = host.querySelector("button")!;
    await act(async () => button.click());
    expect(writeText).toHaveBeenCalledWith("npm i");
    expect(button.getAttribute("aria-label")).toBe("Đã chép");
    expect(button.parentElement!.hasAttribute("data-copied")).toBe(true);
    act(() => void vi.advanceTimersByTime(1500));
    expect(button.getAttribute("aria-label")).toBe("Chép mã");
    expect(button.parentElement!.hasAttribute("data-copied")).toBe(false);
    vi.useRealTimers();
  });
});
