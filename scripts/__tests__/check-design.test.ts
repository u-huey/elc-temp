import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

const script = resolve(__dirname, "../check-design.mjs");
const BAD: Record<string, string> = {
  "tailwind-arbitrary": '<div className="p-[11px]" />',
  "literal-color": '<div style={{ color: "#ff0000" }} />',
  "icon-library": 'import { X } from "react-icons/fa";',
  "ios-zoom-input": '<Input className="text-sm" />',
  "z-index": '<div className="z-[999]" />',
  shadow: '<div className="shadow-md" />',
  motion: '<div className="duration-300" />',
  "inline-px": '<div style={{ width: "120px" }} />',
};

let root: string;
const run = (...args: string[]) => spawnSync("node", [script, ...args], { cwd: root, encoding: "utf8" });
const put = (path: string, text: string) => writeFileSync(join(root, path), text);

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "check-design-"));
  for (const dir of ["app", "scripts", "shared/components/rex/ui"]) mkdirSync(join(root, dir), { recursive: true });
  put("app/page.tsx", '<div className="p-4 z-raised shadow-float" />\n// shadow-md duration-300\n');
  put("shared/components/rex/ui/button.tsx", BAD["tailwind-arbitrary"]);
  run("--update");
});

afterEach(() => rmSync(root, { recursive: true, force: true }));

describe("check-design", () => {
  it("xanh khi không có vi phạm mới", () => {
    expect(run().status).toBe(0);
  });

  it.each(Object.entries(BAD))("đỏ và nêu đúng luật %s", (rule, code) => {
    put("app/bad.tsx", code);
    const result = run();
    expect(result.status).toBe(1);
    expect(result.stdout).toContain(`app/bad.tsx:1  ${rule}`);
  });

  it.each(["data-[state=open]:", "group-hover:", "supports-[display:grid]:", "[&_a]:", "!"])(
    "bắt giá trị tuỳ ý đứng sau %s",
    (prefix) => {
      put("app/bad.tsx", `<div className="${prefix}p-[3px]" />`);
      expect(run().status).toBe(1);
    },
  );

  it("shadow-none không phải bóng", () => {
    put("app/flat.tsx", '<div className="shadow-none" />');
    expect(run().status).toBe(0);
  });

  it("quét cả file js và jsx", () => {
    put("app/bad.jsx", BAD.shadow);
    expect(run().status).toBe(1);
  });

  it("mốc còn thừa thì đỏ, cập nhật xong thì xanh", () => {
    put("app/old.tsx", BAD.shadow);
    run("--update");
    rmSync(join(root, "app/old.tsx"));
    expect(run().status).toBe(1);
    run("--update");
    expect(run().status).toBe(0);
  });

  it("vi phạm đã ghi mốc thì qua, thêm một cái thì đỏ", () => {
    put("app/old.tsx", BAD.shadow);
    run("--update");
    expect(run().status).toBe(0);
    put("app/old.tsx", `${BAD.shadow}\n${BAD.shadow}`);
    expect(run().status).toBe(1);
  });
});
