// Thân bài rich-text (giao diện mới): bản Rex của PreviewContent. Chạy ở server, dựng HTML từ JSON tiptap rồi bọc trong lớp `.rex-prose` (shared/styles/rex.css).
// Khác bản cũ: không dùng lớp typeset, không bọc xem trước liên kết khi rê chuột (tính năng của giao diện cũ).
// Kiểu thân bài nằm hết trong `.rex-prose` (bảng cuộn trong khung, ảnh max-width 100%, code cuộn ngang, iframe giữ tỉ lệ).
import { generateHTML } from "@tiptap/html/server";

import { CodeCopy } from "@/shared/components/rex/blocks/code-copy";
import { getTiptapExtensionsForRender, normalizeTiptapJson } from "@/shared/lib/tiptap-render";
import { enhanceTiptapHtml } from "@/shared/lib/tiptap-html";
import { addHeadingIds } from "@/shared/lib/doc-toc";
import { cn } from "@/shared/lib/utils";

// Ảnh trong thân bài thiếu alt thì lấy tên trang (nội dung cũ chưa có alt).
function fillMissingImageAlt(node: Record<string, unknown>, fallbackAlt: string): Record<string, unknown> {
  const attrs = node.attrs as Record<string, unknown> | undefined;
  const content = Array.isArray(node.content)
    ? (node.content as Array<Record<string, unknown>>).map((c) => fillMissingImageAlt(c, fallbackAlt))
    : undefined;
  if (node.type === "image" && !(attrs?.alt && String(attrs.alt).trim())) {
    return { ...node, attrs: { ...attrs, alt: fallbackAlt }, ...(content !== undefined ? { content } : {}) };
  }
  return content !== undefined ? { ...node, content } : node;
}

export function renderProse(content: unknown, fallbackAlt?: string, anchors = true) {
  if (!content) return { html: "", toc: [] };
  let html = "";
  try {
    if (typeof content === "string") {
      html = content;
    } else if (typeof content === "object" && (content as Record<string, unknown>).type === "doc") {
      let doc = normalizeTiptapJson(content) as Record<string, unknown>;
      if (fallbackAlt) doc = fillMissingImageAlt(doc, fallbackAlt);
      html = generateHTML(doc as Parameters<typeof generateHTML>[0], getTiptapExtensionsForRender());
    }
  } catch (error) {
    console.error("Không dựng được thân bài:", error);
  }
  const enhanced = enhanceTiptapHtml(html);
  return anchors ? addHeadingIds(enhanced) : { html: enhanced, toc: [] };
}

export function ProseHtml({ html, className }: { html: string; className?: string }) {
  if (!html) return null;
  const body = <div className={cn("rex-prose", className)} dangerouslySetInnerHTML={{ __html: html }} />;
  if (!html.includes('class="code-block"')) return body;
  return (
    <>
      {body}
      <CodeCopy />
    </>
  );
}

export function Prose({ content, className, fallbackAlt, anchors = true }: { content: unknown; className?: string; fallbackAlt?: string; anchors?: boolean }) {
  return <ProseHtml html={renderProse(content, fallbackAlt, anchors).html} className={className} />;
}
