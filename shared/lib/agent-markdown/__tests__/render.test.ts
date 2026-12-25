import { describe, expect, it } from "vitest";
import { buildLlmsIntro, TRUST_PAGES } from "@/shared/lib/agent-markdown/render";
import { BASE_URL } from "@/shared/lib/seo-schema";

describe("buildLlmsIntro (item: agent instruction / when-to-use)", () => {
  const md = buildLlmsIntro();
  it("follows llmstxt.org shape: H1 first, blockquote summary, H2 sections", () => {
    expect(md.startsWith("# ")).toBe(true);
    expect(md).toMatch(/\n> /);
    expect(md).toContain("## When to use this site");
    expect(md).toContain("## How an agent should use it");
  });
  it("names concrete jobs, not generic marketing", () => {
    for (const job of ["air conditioner", "Fresh-air", "Installation", "Not a fit"]) {
      expect(md).toContain(job);
    }
  });
  it("points to the quote form and promises no Markdown pages", () => {
    expect(md).toContain(`${BASE_URL}/form`);
    expect(md).not.toMatch(/\.md\b|text\/markdown/);
    expect(md).not.toContain("currently");
  });
  it("links trust pages by canonical URL", () => {
    expect(md).toContain(TRUST_PAGES.about);
    expect(md).toContain(TRUST_PAGES.contact);
    expect(md).toContain(TRUST_PAGES.privacy);
  });
});

