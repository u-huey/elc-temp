import { readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { describe, expect, it } from "vitest";
import { comparableBody, decisionsAfter, startApp, type Decision } from "./harness";

const decision = (path: string): Decision => ({ time: "", path, decision: 308, version: "v1", instance: "0:1", dryRun: true });

describe("decisionsAfter", () => {
  it("waits for a line that arrives late", async () => {
    const lines: Decision[] = [];
    setTimeout(() => lines.push(decision("/cu")), 300);
    expect(await decisionsAfter(() => lines, 0, "/cu?a=1")).toEqual([decision("/cu")]);
  });

  it("is not fooled by a late line of an earlier request", async () => {
    const lines: Decision[] = [];
    setTimeout(() => lines.push(decision("/mat")), 20);
    setTimeout(() => lines.push(decision("/m%C3%A1y-cu")), 200);
    expect(await decisionsAfter(() => lines, 0, "/máy-cu")).toEqual([decision("/m%C3%A1y-cu")]);
  });

  it("returns nothing when the request logs nothing", async () => {
    expect(await decisionsAfter(() => [], 0, "/cu")).toEqual([]);
  });
});

describe("comparableBody", () => {
  const page = (...chunks: string[]) =>
    `<html><p>x</p>${chunks.map((chunk) => `<script>self.__next_f.push(${JSON.stringify([1, chunk])})</script>`).join("")}</html>`;

  it("sees a difference that is only in the inline data", () => {
    expect(comparableBody(page("a\n"))).not.toEqual(comparableBody(page("b\n")));
  });

  it("ignores the order in which the inline data streamed", () => {
    expect(comparableBody(page("a\n", "b\n"))).toEqual(comparableBody(page("b\n", "a\n")));
  });
});

describe("startApp", () => {
  it("leaves no directory or process behind when the app does not start", async () => {
    const copies = () => readdirSync(tmpdir()).filter((name) => name.startsWith("elc-standalone-"));
    const before = copies();
    await expect(startApp({ HOSTNAME: "203.0.113.1" })).rejects.toThrow("app did not start");
    expect(copies()).toEqual(before);
  });
});
