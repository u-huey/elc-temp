import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join, relative } from "node:path";

const OUTSIDE = /^(node_modules|scripts|public|design-system|tests|e2e|coverage)$|^\./;
const SKIP = /(^|\/)__tests__\/|^shared\/components\/rex\/ui\/|^shared\/styles\/|^app\/(typeset|globals)\.css$/;
const BASELINE = "scripts/check-design.baseline.json";

const RULES = {
  "tailwind-arbitrary": /(?<![^\s"'`:!])-?(?!(?:has|data|aria|in|group|peer|supports|nth)-)[a-z]+(?:-[a-z0-9]+)*-\[[^\]\s]+\]/gm,
  "literal-color": /(?<!href\s*[:=]\s*\{?\s*)["'`]#[0-9a-fA-F]{3,8}["'`]|#[0-9a-fA-F]{8}\b|#[0-9a-fA-F]{6}\b|(?<=(?:[:=(]\s*|gradient\([^\n]*,\s*|px\s+|solid\s+|dashed\s+|dotted\s+))(?<!href\s*[:=]\s*)#(?=[0-9a-fA-F]*[a-fA-F])[0-9a-fA-F]{3,4}\b|\b(?:rgb|hsl|oklch|oklab)a?\(/g,
  "icon-library": /from ["'](?:@fortawesome|@phosphor-icons|@tabler|react-icons|@heroicons)/g,
  "ios-zoom-input": /<Input\b[^>]*className="[^"]*(?<![:\w-])text-(?:sm|xs)\b/g,
  "z-index": /(?:^|[\s"'`:!\[])-?z-(?:\d+|\[|\()/gm,
  shadow: /(?:^|[\s"'`:!])shadow-(?!(?:float|lift|surface|none)\b)[a-z0-9]+|(?<=["'`](?:[a-z0-9:_/.\[\]()!-]+ )*(?:[a-z0-9-]+:)*)shadow(?=[ "'`])/gm,
  motion: /(?:^|[\s"'`:!])(?:duration-\d+|delay-\d+|ease-(?:linear|in|out|in-out)\b)/gm,
  "inline-px": /style=\{\{[^}]*?\b(?:width|height|(?:min|max)(?:Width|Height)|(?:margin|padding)[A-Za-z]*)\s*:\s*(?:["']\d+(?:\.\d+)?px|[1-9]\d*(?![\w%.]))/g,
};
const STRING_OR_COMMENT = /("(?:[^"\\\n]|\\.)*"|'(?:[^'\\\n]|\\.)*'|`(?:[^`\\]|\\.)*`)|\{\/\*[\s\S]*?\*\/\}|\/\*[\s\S]*?\*\/|(?<![^ \t\n;{}(),])\/\/[^\n]*/g;

const walk = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return walk(path);
    return /\.([jt]sx?|css)$/.test(name) ? [path] : [];
  });

const files = readdirSync(".")
  .filter((name) => !OUTSIDE.test(name))
  .flatMap((name) => (statSync(name).isDirectory() ? walk(name) : /\.([jt]sx?|css)$/.test(name) ? [name] : []))
  .map((path) => relative(".", path))
  .filter((path) => !SKIP.test(path))
  .sort();
if (files.length === 0) {
  console.log("check-design: không quét được file nào (sai thư mục làm việc?)");
  process.exit(1);
}

const found = {};
for (const file of files) {
  const code = readFileSync(file, "utf8").replace(STRING_OR_COMMENT, (match, text) => text ?? match.replace(/[^\n]/g, " "));
  const lines = code.split("\n");
  for (const [rule, pattern] of Object.entries(RULES)) {
    for (const match of code.matchAll(pattern)) {
      const line = code.slice(0, match.index + match[0].length).split("\n").length;
      (found[`${file} ${rule}`] ??= []).push(`${file}:${line}  ${rule}  ${lines[line - 1].trim().slice(0, 100)}`);
    }
  }
}

const counts = Object.fromEntries(Object.entries(found).map(([key, hits]) => [key, hits.length]));
if (process.argv.includes("--update")) {
  writeFileSync(BASELINE, `${JSON.stringify(counts, null, 2)}\n`);
  process.exit(0);
}

const baseline = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, "utf8")) : {};
const worse = Object.keys(counts).filter((key) => counts[key] > (baseline[key] ?? 0));
const better = Object.keys(baseline).filter((key) => (counts[key] ?? 0) < baseline[key]);
for (const key of worse) {
  console.log(`Vượt mốc (${baseline[key] ?? 0} → ${counts[key]}):\n  ${found[key].join("\n  ")}`);
}
if (better.length) {
  console.log(`Mốc còn thừa, chạy node scripts/check-design.mjs --update:\n  ${better.join("\n  ")}`);
}
const failed = worse.length + better.length;
console.log(failed ? `check-design: ${failed} chỗ lệch mốc` : `check-design: không có vi phạm mới (${files.length} file)`);
process.exit(failed ? 1 : 0)
