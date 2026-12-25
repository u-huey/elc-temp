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

  it.each([
    ['const a = "x // y"; const b = "shadow-md";', "shadow"],
    ['<p className="a //b shadow-md" />', "shadow"],
    ['const a = "{/*"; const b = "shadow-md"; const c = "*/}";', "shadow"],
    ["<div style={{ width: 120 }} />", "inline-px"],
    ["<div style={{ minHeight: 40 }} />", "inline-px"],
    ['<div className="shadow" />', "shadow"],
    ['<div className="p-4 shadow rounded-md" />', "shadow"],
    ['<div style={{ border: "1px solid #abc" }} />', "literal-color"],
  ])("không lách được bằng %s", (code, rule) => {
    put("app/bad.tsx", code);
    expect(run().stdout).toContain(`app/bad.tsx:1  ${rule}`);
  });

  it.each([
    '<a href="#add">x</a>',
    'const link = { href: "#bad" };',
    "<p>xem #307, #abc</p>",
    "const shadow = 1;",
    "<div style={{ lineHeight: 1, strokeWidth: 2, borderWidth: 1 }} />",
    "<div style={{ width: 0, height: \"100%\" }} />",
    "const x = 1; /* shadow-md */",
  ])("không báo nhầm %s", (code) => {
    put("app/ok.tsx", code);
    expect(run().status).toBe(0);
  });

  it("quét mọi thư mục mã, trừ thư viện, script và test", () => {
    for (const dir of ["components", "node_modules/pkg", "tests"]) mkdirSync(join(root, dir), { recursive: true });
    put("node_modules/pkg/a.jsx", BAD.shadow);
    put("tests/a.tsx", BAD.shadow);
    expect(run().status).toBe(0);
    put("components/a.tsx", BAD.shadow);
    expect(run().stdout).toContain("components/a.tsx:1  shadow");
  });

  it("vi phạm đã ghi mốc thì qua, thêm một cái thì đỏ", () => {
    put("app/old.tsx", BAD.shadow);
    run("--update");
    expect(run().status).toBe(0);
    put("app/old.tsx", `${BAD.shadow}\n${BAD.shadow}`);
    expect(run().status).toBe(1);
  });
});
