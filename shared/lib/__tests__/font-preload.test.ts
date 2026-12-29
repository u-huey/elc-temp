import { describe, expect, it, vi } from "vitest";

const calls: Record<string, { preload?: boolean }> = {};

vi.mock("next/font/google", () => {
  const font = (name: string) => (options: { preload?: boolean }) => {
    calls[name] = options;
    return { variable: name };
  };
  return { Geist: font("Geist"), Geist_Mono: font("Geist_Mono"), Inter: font("Inter") };
});
vi.mock("@/app/globals.css", () => ({}));

describe("preload phông chữ", () => {
  it("preload phông của trang công khai (Geist), không preload Inter", async () => {
    await import("@/app/layout");
    expect(calls.Geist.preload).not.toBe(false);
    expect(calls.Inter.preload).toBe(false);
  });
});
