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

  it("các slot: câu dẫn, thông tin, hành động, ảnh bìa, phần sau bài, mục lục", () => {
    const html = render({ lead: "Câu dẫn", meta: "Ngày", actions: <button type="button">Chia sẻ</button>, cover: <img alt="Bìa" src="/x" />, after: <p>Sau bài</p>, toc: [{ id: "a", text: "Mục A", level: 2 }, { id: "b", text: "Mục B", level: 2 }] });
    for (const piece of ["Câu dẫn", "Ngày", "Chia sẻ", "Bìa", "Sau bài", 'href="#a"']) expect(html).toContain(piece);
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

  it("phẳng: không pane hay thẻ nào ngoài mục lục bên phải", () => {
    const toc = [{ id: "a", text: "Mục A", level: 2 }, { id: "b", text: "Mục B", level: 2 }];
    expect(render()).not.toContain("bg-card");
    expect(render({ toc }).match(/bg-card/g)).toHaveLength(1);
  });

  it("ngày và chia sẻ nằm sau thân bài", () => {
    const html = render({ meta: "Ngày đăng", actions: <button type="button">Chia sẻ</button> });
    expect(html.indexOf("Thân bài")).toBeLessThan(html.indexOf("Ngày đăng"));
  });

  it("vùng bấm ở 'Các trang khác' cao từ 44px", () => {
    expect(render()).toContain("[&amp;_a]:min-h-11");
  });
});
