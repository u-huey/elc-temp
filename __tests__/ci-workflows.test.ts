// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const read = (name: string) =>
  readFileSync(path.resolve(__dirname, "../.github/workflows", name), "utf8");

const TEST_STEP = "- run: bun run test\n";
const INSTALL = "bun install --frozen-lockfile";

const indent = (line: string) => line.length - line.trimStart().length;

function weakenedTest(yaml: string, command: string): boolean {
  const lines = yaml.split("\n").filter((line) => line.trim() && !line.trim().startsWith("#"));
  const run = lines.findIndex((line) => [`      - run: ${command}`, `        run: ${command}`].includes(line));
  if (run < 0) return true;
  let start = run;
  while (!lines[start].startsWith("      - ")) start--;
  let end = run + 1;
  while (end < lines.length && indent(lines[end]) > 6) end++;
  let job = start;
  while (indent(lines[job]) !== 2) job--;
  let jobEnd = job + 1;
  while (jobEnd < lines.length && indent(lines[jobEnd]) > 2) jobEnd++;
  const guarded = [...lines.slice(start, end), ...lines.slice(job, jobEnd).filter((line) => indent(line) === 4)];
  return guarded.some((line) => /^\s*(- )?(if|continue-on-error):/.test(line));
}

describe("the guard on test steps", () => {
  const workflow = (step: string, job = "") =>
    `jobs:\n  build:\n    runs-on: ubuntu-latest\n${job}    steps:\n      - uses: actions/checkout@v7\n${step}      - run: bun run lint\n        continue-on-error: true\n`;

  it.each(["bun run test", "bun run test:standalone"])("accepts a plain step: %s", (command) => {
    expect(weakenedTest(workflow(`      - run: ${command}\n`), command)).toBe(false);
    expect(weakenedTest(workflow(`      - name: Tests\n        run: ${command}\n`), command)).toBe(false);
  });

  it.each(["bun run test", "bun run test:standalone"])("refuses a step that cannot fail the run: %s", (command) => {
    const step = `      - run: ${command}\n`;
    for (const [label, yaml] of [
      ["commented out", workflow(`      # - run: ${command}\n`)],
      ["if: false", workflow(`${step}        if: false\n`)],
      ["if before run", workflow(`      - if: false\n        run: ${command}\n`)],
      ["continue-on-error after a blank line", workflow(`${step}\n        continue-on-error: true\n`)],
      ["continue-on-error on the job", workflow(step, "    continue-on-error: true\n")],
      ["if on the job", workflow(step, "    if: false\n")],
      ["failure swallowed", workflow(`      - run: ${command} || true\n`)],
    ]) {
      expect(weakenedTest(yaml, command), label).toBe(true);
    }
  });
});

describe("TypeScript tests in the workflows", () => {
  it("ci runs the TypeScript tests", () => {
    const ci = read("ci.yml");
    expect(ci).toContain(TEST_STEP);
    expect(ci.indexOf(TEST_STEP)).toBeGreaterThan(ci.indexOf(INSTALL));
  });

  it("deploy tests before touching the server", () => {
    const deploy = read("deploy.yml");
    expect(deploy).toContain(TEST_STEP);
    expect(deploy.indexOf(TEST_STEP)).toBeGreaterThan(deploy.indexOf(INSTALL));
    expect(deploy.indexOf(TEST_STEP)).toBeLessThan(deploy.indexOf("Deploy to VPS via Rsync"));
  });

  it("runs the standalone tests on the build, before it is shipped", () => {
    for (const [name, next] of [["ci.yml", "bunx tsc"], ["deploy.yml", "Prepare standalone files"]]) {
      const yaml = read(name);
      const index = yaml.indexOf("run: bun run test:standalone");
      expect(index, name).toBeGreaterThan(yaml.indexOf("bun run build"));
      expect(index, name).toBeLessThan(yaml.indexOf(next));
    }
  });

  it("test steps cannot fail silently", () => {
    for (const name of ["ci.yml", "deploy.yml"]) {
      for (const command of ["bun run test", "bun run test:standalone"]) {
        expect(weakenedTest(read(name), command), `${name}: ${command}`).toBe(false);
      }
    }
  });
});

describe("static pages a pull request removes", () => {
  it("are listed by deploy as an artifact, from the build it ships", () => {
    const deploy = read("deploy.yml");
    const list = deploy.indexOf("bun scripts/static-routes.ts list > static-routes.txt");
    expect(list).toBeGreaterThan(deploy.indexOf("bun run build"));
    expect(deploy.slice(list)).toMatch(/uses: actions\/upload-artifact@v\d+\s+with:\s+name: static-routes\s+path: static-routes\.txt/);
  });

  it("are printed by ci against main's last deploy", () => {
    const ci = read("ci.yml");
    expect(ci).toContain("actions: read");
    const diff = ci.indexOf("scripts/deploy/gate.sh --report");
    expect(diff).toBeGreaterThan(ci.indexOf("bun run build"));
    expect(ci).toContain("$GITHUB_STEP_SUMMARY");
    expect(ci).toContain("if: github.event_name == 'pull_request'");
  });
});

describe("the saved routing table", () => {
  it("lives in the deploy user's home, expanded before pm2 reads it", () => {
    const deploy = read("deploy.yml");
    const ecosystem = readFileSync(path.resolve(__dirname, "../scripts/deploy/write-ecosystem.py"), "utf8");
    expect(ecosystem).toContain('"ROUTING_SNAPSHOT": os.path.join(home, ".elc-routing/table.json")');
    expect(ecosystem).toContain("os.path.expanduser");
    expect(deploy).toContain("mkdir -p ~/.elc-routing && chmod 700 ~/.elc-routing");
  });
});

describe("the deploy gate", () => {
  const deploy = read("deploy.yml");
  const dryrun = read("deploy-gate-dryrun.yml");

  it("stops deploy before the key is used to copy files, after the build and the page list", () => {
    const gate = deploy.indexOf("bash scripts/deploy/gate.sh");
    expect(gate).toBeGreaterThan(deploy.indexOf("bun run build"));
    expect(gate).toBeGreaterThan(deploy.indexOf("static-routes.ts list"));
    expect(gate).toBeGreaterThan(deploy.indexOf("- name: Set up SSH key"));
    expect(gate).toBeLessThan(deploy.indexOf("- name: Deploy to VPS via Rsync"));
  });

  it("can only be skipped by hand, and says so", () => {
    expect(deploy).toContain("skip_gate:");
    expect(deploy).toContain("if: ${{ !(github.event_name == 'workflow_dispatch' && inputs.skip_gate) }}");
    expect(deploy).toContain("::warning::");
    expect(deploy).toContain("skip_reason:");
    const require = deploy.indexOf("- name: Require a reason to skip the gate");
    expect(require).toBeGreaterThan(-1);
    expect(require).toBeLessThan(deploy.indexOf("bun run build"));
  });

  it("lets the deploy job read the earlier deploy's artifact", () => {
    const job = deploy.slice(deploy.indexOf("  deploy:\n"));
    expect(job.slice(0, job.indexOf("steps:"))).toContain("actions: read");
  });

  it("is a manual workflow that builds and checks but never ships", () => {
    expect(dryrun).toMatch(/on:\s+workflow_dispatch:\s+\n/);
    expect(dryrun).toContain("bash scripts/deploy/gate.sh");
    expect(dryrun).toContain("bun run build");
    const code = dryrun.split("\n").filter((line) => !line.trim().startsWith("#")).join("\n");
    for (const shipping of ["rsync", "pm2", "appleboy", "scp ", "systemctl", "group: deploy\n"]) {
      expect(code, shipping).not.toContain(shipping);
    }
  });

  it("ci reports with the same script and does not hold the deploy SSH key", () => {
    const ci = read("ci.yml");
    expect(ci).toContain("bash scripts/deploy/gate.sh --report");
    expect(ci).not.toContain("VPS_SSH_KEY");
    expect(ci).not.toContain("SSH_TARGET");
  });
});
