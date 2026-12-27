import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/modules/catalog/presentation/public-search-actions", () => ({ publicSearchAction: vi.fn() }));

import { DetailShell } from "../detail-shell";

const directory = [
  { label: "Dịch vụ", items: [{ href: "/dich-vu/a", title: "Lắp đặt" }] },
  { label: "Tin tức", items: [{ href: "/tin-tuc/b", title: "Bài B" }], all: { href: "/tin-tuc", label: "Xem tất cả" } },
];
const render = (props: Partial<Parameters<typeof DetailShell>[0]> = {}) =>
  renderToStaticMarkup(
    <DetailShell crumbs={[{ label: "Tin tức", href: "/tin-tuc" }, { label: "Bài B" }]} title="Bài B" directory={directory} current="/tin-tuc/b" {...props}>
      <p>Thân bài</p>
    </DetailShell>,
  );

describe("khung trang chi tiết", () => {
  it("một h1, một main, đường dẫn kèm BreadcrumbList, liên kết bỏ qua danh sách trang", () => {
    const html = render();
    expect(html.match(/<h1/g)).toHaveLength(1);
    expect(html.match(/<main/g)).toHaveLength(1);
    expect(html).toContain('href="#noi-dung"');
    expect(html).toContain('<main id="noi-dung"');
    expect(html).toContain('"@type":"BreadcrumbList"');
  });

  it("danh sách trang: trang đang xem được đánh dấu, có Xem tất cả và nút tìm ⌘K, có bản gập cho điện thoại", () => {
    const html = render();
    const marked = (html.match(/<a [^>]*>/g) ?? []).filter((a) => a.includes('aria-current="page"') && a.includes('href="/tin-tuc/b"'));
    expect(marked).toHaveLength(2);
    expect(html).toContain("Xem tất cả");
    expect(html).toContain('aria-keyshortcuts="Meta+K Control+K"');
    expect(html).toContain("Các trang khác");
  });

  it("các slot: câu dẫn, ngày, hành động, ảnh bìa, phần sau bài, mục lục", () => {
    const html = render({ lead: "Câu dẫn", updatedAt: "2026-02-03T00:00:00Z", actions: <button type="button">Chia sẻ</button>, cover: <p>Bìa</p>, after: <p>Sau bài</p>, toc: [{ id: "a", text: "Mục A", level: 2 }, { id: "b", text: "Mục B", level: 2 }] });
    for (const piece of ["Câu dẫn", "Cập nhật", "Chia sẻ", "Bìa", "Sau bài", 'href="#a"']) expect(html).toContain(piece);
    expect(render()).not.toContain('aria-label="Mục lục"');
  });

  it("tiêu đề dạng Phần cha › Tên bài: h1 chỉ là tên bài, phần cha là liên kết, không có dòng đường dẫn riêng", () => {
    const html = render();
    expect(html).toMatch(/<h1[^>]*>Bài B<\/h1>/);
    const title = html.match(/<div class="detail-title">([\s\S]*?)<\/h1>/)![1];
    expect(title).toContain('href="/tin-tuc"');
    expect(html).not.toContain("Đường dẫn trang\" data-slot");
    expect(html).not.toContain(">Trang chủ<");
    expect(html).toContain('"name":"Trang chủ"');
  });

  it("phẳng: chỉ card mục lục và card danh sách trang có bề mặt", () => {
    const toc = [{ id: "a", text: "Mục A", level: 2 }, { id: "b", text: "Mục B", level: 2 }];
    const host = document.createElement("div");
    host.innerHTML = render({ toc });
    const cards = [...host.querySelectorAll(".bg-card")];
    expect(cards).toHaveLength(3);
    for (const card of cards) expect(card.closest('nav[aria-label="Các trang khác"], .detail-toc')).not.toBeNull();
    expect(cards.find((c) => c.closest(".detail-toc"))!.textContent).toContain("Bài B");
  });

  it("'Các trang khác': mỗi nhóm một card đóng sẵn, nhóm của trang đang xem đứng đầu, liên kết có trong HTML", () => {
    const host = document.createElement("div");
    host.innerHTML = render();
    const cards = [...host.querySelectorAll('nav[aria-label="Các trang khác"] > [data-slot="collapsible"]')];
    expect(cards.map((c) => c.querySelector("button")!.textContent)).toEqual(["Tin tức", "Dịch vụ"]);
    for (const card of cards) expect(card.querySelector("button")!.getAttribute("aria-expanded")).toBe("false");
    expect(cards[1].querySelector('a[href="/dich-vu/a"]')).not.toBeNull();
    expect(host.querySelector('.detail-side .bg-card')).toBeNull();
  });

  it("ngày nằm ngay dưới tiêu đề, trước câu dẫn; chia sẻ sau thân bài", () => {
    const html = render({ lead: "Câu dẫn", updatedAt: "2026-02-03T00:00:00Z", actions: <button type="button">Chia sẻ</button> });
    expect(html.indexOf("</h1>")).toBeLessThan(html.indexOf("Cập nhật"));
    expect(html.indexOf("Cập nhật")).toBeLessThan(html.indexOf("Câu dẫn"));
    expect(html.indexOf("Thân bài")).toBeLessThan(html.indexOf("Chia sẻ"));
  });

  it("vùng bấm ở 'Các trang khác' cao từ 44px", () => {
    expect(render()).toContain("[&amp;_a]:min-h-11");
  });

  it("tên trong sidebar và card điện thoại cắt một dòng", () => {
    const host = document.createElement("div");
    host.innerHTML = render();
    expect(host.querySelector('.detail-side a[href="/dich-vu/a"] span')!.className).toBe("block truncate");
    expect(host.querySelector('nav[aria-label="Các trang khác"] a[href="/dich-vu/a"] span')!.className).toBe("block truncate");
  });

  it("tên rút gọn hiện ở danh sách, tên đầy đủ cho title và trình đọc màn hình", () => {
    const host = document.createElement("div");
    host.innerHTML = render({ directory: [{ label: "Dự án", items: [{ href: "/du-an/a", title: "Tên đầy đủ của dự án", short: "Tên rút gọn" }] }] });
    const rows = [...host.querySelectorAll('a[href="/du-an/a"]')];
    expect(rows).toHaveLength(2);
    for (const a of rows) expect([a.textContent, a.getAttribute("title"), a.getAttribute("aria-label")]).toEqual(["Tên rút gọn", "Tên đầy đủ của dự án", "Tên đầy đủ của dự án"]);
  });

  it("phần cha không có đường dẫn thì là chữ, không trỏ về trang chủ", () => {
    const html = render({ crumbs: [{ label: "Dự án", href: "/du-an" }, { label: "Biệt thự" }, { label: "Bài B" }] });
    const title = html.match(/<div class="detail-title">([\s\S]*?)<\/h1>/)![1];
    expect(title).toContain("Biệt thự");
    expect(title).not.toContain('href="/"');
  });
});
