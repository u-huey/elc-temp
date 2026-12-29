import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

const svc = vi.hoisted(() => ({
  id: "s1", title: "Thi công VRV", titleAlign: "left", slug: "thi-cong-vrv", labels: [], line: "thi-cong", briefPrompts: [], briefFields: [], categoryIds: [],
  description: "Mô tả ngắn.", content: { type: "doc", content: [] }, images: [], metaTitle: null, metaDescription: null, isPublished: true, orderIndex: 0,
  createdAt: "2026-01-01T00:00:00Z", updatedAt: "2026-02-03T00:00:00Z", deletedAt: null,
}));

vi.mock("next/navigation", () => ({ notFound: () => { throw new Error("404"); }, usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/modules/catalog/presentation/public-search-actions", () => ({ publicSearchAction: vi.fn() }));
vi.mock("@/modules/settings/application/getSiteDirectory", () => ({ getSiteDirectory: async () => [] }));
vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));
vi.mock("@/modules/event", () => ({ TrackView: () => null }));
vi.mock("@/modules/inquiry", () => ({ trackContactClick: () => {} }));
vi.mock("@/modules/faq", () => ({ getFAQsAction: async () => ({ data: [] }), FAQAccordion: () => null }));
const projects = vi.hoisted(() => vi.fn(async (options?: { serviceSlug?: string }) => ({
  data: options?.serviceSlug === "thi-cong-vrv"
    ? [{ id: "p1", slug: "villa-mr-vuong", title: "Công trình Villa", images: [{ url: "/images/villa.webp", alt: "Dàn nóng tại Villa" }] }]
    : [],
})));
vi.mock("@/modules/project/presentation/actions", () => ({ getProjectsAction: projects }));
vi.mock("@/modules/service/presentation/actions", () => ({
  getPublishedServicesByLineAction: async () => [{ line: "thi-cong", services: [svc] }],
  getServicesAction: async () => ({ data: [svc] }),
  getServiceBySlugAction: async () => svc,
}));
vi.mock("@/shared/components/rex/blocks/prose", () => ({
  renderProse: () => ({ html: "<p>Nội dung bài</p>", toc: [] }),
  ProseHtml: ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: html }} />,
}));

import { ContactProvider } from "@/shared/providers/contact-provider";
import ServicesHub from "../page";
import ServiceSlugPage from "../[slug]/page";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let host: HTMLElement | undefined;
function mount(el: ReactElement): HTMLElement {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(<ContactProvider contacts={[]}>{el}</ContactProvider>));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});

describe("/dich-vu", () => {
  it("hub: giữ JSON-LD ItemList", async () => {
    const el = mount(await ServicesHub());
    expect(el.querySelector("main")?.getAttribute("data-surface")).toBe("marketing");
    expect(el.querySelectorAll("h1")).toHaveLength(1);
    expect(el.innerHTML).toContain("ItemList");
  });
  it("chi tiết: kèm bài viết", async () => {
    const el = mount(await ServiceSlugPage({ params: Promise.resolve({ slug: "thi-cong-vrv" }) }));
    expect(el.querySelector("main")?.id).toBe("noi-dung");
    expect(el.textContent).toContain("Nội dung bài");
    expect(el.innerHTML).toContain("BreadcrumbList");
    expect(el.querySelectorAll("h1")).toHaveLength(1);
  });
  it("chi tiết: hiện công trình đã gắn dịch vụ, có ảnh và liên kết", async () => {
    const el = mount(await ServiceSlugPage({ params: Promise.resolve({ slug: "thi-cong-vrv" }) }));
    expect(projects).toHaveBeenCalledWith({ isPublished: true, serviceSlug: "thi-cong-vrv", limit: 6 });
    expect(el.textContent).toContain("Công trình đã thực hiện");
    expect(el.querySelector('a[href="/du-an/villa-mr-vuong"]')).not.toBeNull();
    expect(el.querySelector('img[alt="Dàn nóng tại Villa"]')).not.toBeNull();
  });
  it("chi tiết: không có công trình thì không có mục", async () => {
    projects.mockResolvedValueOnce({ data: [] });
    const el = mount(await ServiceSlugPage({ params: Promise.resolve({ slug: "thi-cong-vrv" }) }));
    expect(el.textContent).not.toContain("Công trình đã thực hiện");
  });
});
