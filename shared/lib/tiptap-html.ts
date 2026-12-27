// Post-processing for the HTML that Tiptap's generateHTML() produces, applied
// once in PreviewContent so every public page (product, service, news,
// project, page) gets the same fixes. Pure string work: no Tiptap, DOM or
// React imports, so it is cheap to run on the server and trivial to unit test.
//
// What generateHTML() gets right and this file does NOT touch: bold is
// <strong>, italic is <em>, underline <u>, strike <s>, inline code <code>,
// sup/sub, blockquote, lists, <pre><code>, <figure>/<figcaption>. Those are
// locked by shared/lib/__tests__/tiptap-render.test.ts.
//
// What it gets wrong, and what is fixed here:
//  - External links carry target="_blank" but no rel, so the opened page can
//    reach window.opener. Gets rel="noopener noreferrer".
//  - Tables put the header row inside <tbody> with bare <th> cells: no
//    <thead>, no scope, so screen readers cannot tie cells to their headers.
//    The leading all-<th> row becomes <thead> with scope="col"; a <th> that
//    starts a row of data cells gets scope="row".
//  - Cells always carry colspan="1" rowspan="1" noise.
//  - Tables have no <caption>; the scrollable wrapper is named after the
//    nearest heading above it so regions do not all share one label.
//  - Images have no loading/decoding hints, so every image in a long article
//    is fetched immediately.

import { codeTokens } from "@/shared/lib/code-highlight";

// A start tag, tolerant of ">" inside quoted attribute values.
const ATTRS = `(?:[^>"']|"[^"]*"|'[^']*')*`;
const LINK_TAG = new RegExp(`<a\\b${ATTRS}>`, "g");
const IMG_TAG = new RegExp(`<img\\b${ATTRS}>`, "g");
const TABLE_BLOCK = /<table\b[\s\S]*?<\/table>/g;
const ANY_TAG = new RegExp(`<[a-zA-Z]${ATTRS}>`, "g");

function escapeAttributeValues(html: string): string {
  return html.replace(ANY_TAG, (tag) => tag.replace(/"[^"]*"|'[^']*'/g, (value) => value.replace(/</g, "&lt;").replace(/>/g, "&gt;")));
}

function secureExternalLinks(html: string): string {
  return html.replace(LINK_TAG, (tag) => {
    if (!/\starget="_blank"/.test(tag)) return tag;
    if (/\srel="/.test(tag)) {
      return tag.replace(/\srel="([^"]*)"/, (_match, value: string) => {
        const tokens = new Set(value.split(/\s+/).filter(Boolean));
        tokens.add("noopener");
        tokens.add("noreferrer");
        return ` rel="${[...tokens].join(" ")}"`;
      });
    }
    return tag.replace(/>$/, ' rel="noopener noreferrer">');
  });
}

function lazyImages(html: string): string {
  return html.replace(IMG_TAG, (tag) => {
    let out = tag;
    if (!/\sloading=/.test(out)) out = out.replace(/\s*\/?>$/, (end) => ` loading="lazy"${end}`);
    if (!/\sdecoding=/.test(out)) out = out.replace(/\s*\/?>$/, (end) => ` decoding="async"${end}`);
    return out;
  });
}

const CELL = /<td\b([^>]*)>([\s\S]*?)<\/td>/g;
const ALL_BOLD = /^<p\b[^>]*><strong>(?:(?!<\/strong>)[\s\S])+<\/strong><\/p>$/;

function promoteBoldHeader(table: string): string {
  return table.replace(/(<tbody>)(<tr\b[^>]*>[\s\S]*?<\/tr>)(?=<tr\b)/, (match, body: string, row: string) => {
    const cells = [...row.matchAll(CELL)];
    const isHeader = !/<th\b|\srowspan=/.test(row) && cells.length > 1 && cells.every((cell) => ALL_BOLD.test(cell[2]));
    return isHeader ? body + row.replace(CELL, "<th$1>$2</th>") : match;
  });
}

function structureTable(block: string): string {
  let out = promoteBoldHeader(block.replace(/\scolspan="1"/g, "").replace(/\srowspan="1"/g, ""));

  const bodyStart = out.indexOf("<tbody>");
  if (bodyStart === -1) return out;
  const rowsStart = bodyStart + "<tbody>".length;
  const firstRowEnd = out.indexOf("</tr>", rowsStart);
  if (firstRowEnd === -1) return out;

  const firstRow = out.slice(rowsStart, firstRowEnd + "</tr>".length);
  if (/<th\b/.test(firstRow) && !/<td\b/.test(firstRow)) {
    const headRow = firstRow.replace(/<th\b/g, '<th scope="col"');
    out =
      out.slice(0, bodyStart) +
      `<thead>${headRow}</thead><tbody>` +
      out.slice(firstRowEnd + "</tr>".length);
  }

  // A <th> that leads a row of data cells is a row header.
  return out.replace(/<tr>([\s\S]*?)<\/tr>/g, (row, inner: string) =>
    /<th\b/.test(inner) && /<td\b/.test(inner) && !/\sscope=/.test(inner)
      ? row.replace(/<th\b/, '<th scope="row"')
      : row,
  );
}

const HEADING = /<h[23]\b[^>]*>([\s\S]*?)<\/h[23]>/g;
const FALLBACK_TABLE_LABEL = "Bảng dữ liệu";

// A scrollable region (a <section> with a name is a region landmark) needs a name, and several regions on one page must not
// share the same name (axe: landmark-unique). Tiptap tables have no <caption>,
// so the nearest heading above the table names it instead.
function labelFor(htmlBefore: string): string {
  const last = [...htmlBefore.matchAll(HEADING)].pop();
  const text = last ? last[1].replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim() : "";
  return (text || FALLBACK_TABLE_LABEL).replace(/"/g, "&quot;");
}

function addCaption(table: string, label: string): string {
  return table.replace(/^(<table\b[^>]*>)(?!\s*<caption)/, (_match, open: string) => `${open}<caption class="sr-only" data-md-ignore>${label}</caption>`);
}

function wrapTables(html: string): string {
  return html.replace(
    TABLE_BLOCK,
    (block, offset: number) => {
      const label = labelFor(html.slice(0, offset));
      return `<section class="table-wrapper" tabindex="0" aria-label="${label}">${addCaption(structureTable(block), label)}</section>`;
    },
  );
}

const CODE_BLOCK = /<pre><code\b([^>]*)>([\s\S]*?)<\/code><\/pre>/g;
const ENTITIES: Record<string, string> = { lt: "<", gt: ">", quot: '"', "#39": "'", nbsp: "\u00a0", amp: "&" };
const decodeText = (html: string) => html.replace(/&(lt|gt|quot|#39|nbsp|amp);/g, (_, name: string) => ENTITIES[name]);
const encodeText = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function colorCode(inner: string): string {
  if (inner.includes("<")) return inner;
  const code = decodeText(inner);
  let out = "";
  let end = 0;
  for (const { from, to, kind } of codeTokens(code)) {
    out += `${encodeText(code.slice(end, from))}<span class="tok-${kind}">${encodeText(code.slice(from, to))}</span>`;
    end = to;
  }
  return out + encodeText(code.slice(end));
}

function buildCodeBlocks(html: string): string {
  return html.replace(
    CODE_BLOCK,
    (_, attrs: string, inner: string) =>
      `<div class="code-block"><pre><code tabindex="0"${attrs}>${colorCode(inner)}</code></pre><button type="button" class="copy-code" aria-label="Chép mã" data-md-ignore></button></div>`,
  );
}

export function enhanceTiptapHtml(html: string): string {
  return lazyImages(secureExternalLinks(wrapTables(buildCodeBlocks(escapeAttributeValues(html)))));
}
