export function richTextImages(node: unknown): { url?: string; alt?: string; caption?: string }[] {
  if (Array.isArray(node)) return node.flatMap(richTextImages);
  if (!node || typeof node !== "object") return [];
  const { type, attrs, content } = node as { type?: string; attrs?: { src?: string; alt?: string; title?: string }; content?: unknown };
  return [...(type === "image" && attrs?.src ? [{ url: attrs.src, alt: attrs.alt, caption: attrs.title }] : []), ...richTextImages(content)];
}
