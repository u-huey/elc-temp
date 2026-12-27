import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));
vi.mock("@/modules/project/presentation/actions", () => ({
  getProjectsAction: vi.fn(async () => ({ data: [{ id: "p2", title: "Không ảnh", slug: "khong-anh", images: [], isFeatured: false, orderIndex: 0 }] })),
}));

import { RelatedProjects } from "../RelatedProjects";

describe("dự án liên quan không ảnh (elc-temp#416)", () => {
  it("ghi rõ chưa có ảnh, không trỏ tới ảnh không tồn tại", async () => {
    const html = renderToStaticMarkup(await RelatedProjects({ projectTypeId: null, currentProjectId: "p1" }));
    expect(html).toContain('href="/du-an/khong-anh"');
    expect(html).not.toContain("<img");
    expect(html).toContain("Chưa có ảnh");
  });
});
