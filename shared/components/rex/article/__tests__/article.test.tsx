import { act, type ReactElement } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/modules/event", () => ({ logEventAction: vi.fn(async () => ({})) }));
vi.mock("next/navigation", () => ({ usePathname: () => "/", useRouter: () => ({ push: vi.fn() }) }));
vi.mock("@/modules/catalog/presentation/public-search-actions", () => ({ publicSearchAction: vi.fn() }));
vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));

import { BranchDetailRex } from "../branch-detail-rex";
import { FaqPane } from "../faq-pane";
import { InfoHubRex } from "../info-hub-rex";
import { NewsHubRex } from "../news-hub-rex";
import { RelatedNews } from "../related-news";

(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root | undefined;
let host: HTMLElement | undefined;
function mount(el: ReactElement): HTMLElement {
  host = document.createElement("div");
  document.body.appendChild(host);
  root = createRoot(host);
  act(() => root!.render(el));
  return host;
}
afterEach(() => {
  act(() => root?.unmount());
  host?.remove();
});

function clickedChannels(el: HTMLElement, selector: string) {
  const beacon = vi.fn(() => true);
  Object.defineProperty(navigator, "sendBeacon", { value: beacon, configurable: true });
  window.dataLayer = [];
  el.addEventListener("click", (e) => e.preventDefault());
  el.querySelectorAll<HTMLAnchorElement>(selector).forEach((a) => act(() => a.click()));
  return (window.dataLayer as { channel: string }[]).map((e) => e.channel);
}

const OLD_FLAGS = /\b(type-(headline|title|heading|body|label|legal|caption)|animate-fade-in-up|max-w-\[)/;
function expectClean(el: HTMLElement) {
  expect(el.innerHTML).not.toMatch(OLD_FLAGS);
  expect(el.innerHTML).not.toContain("—"); // không gạch ngang dài trong chữ giao diện
  expect(el.querySelectorAll("h1")).toHaveLength(1);
  expect(el.querySelector("[style*='#']")).toBeNull();
}

const items = [
  { id: "1", href: "/tin-tuc/a", title: "Cách chọn máy lạnh", dateISO: "2026-12-01T00:00:00Z", dateLabel: "1 tháng 12, 2026", excerpt: "Tóm tắt bài một", image: { src: "/a.jpg", alt: "Ảnh A" } },
  { id: "2", href: "/tin-tuc/b", title: "Bảo trì định kỳ", dateISO: "2026-11-01T00:00:00Z", dateLabel: "1 tháng 11, 2026", excerpt: "" },
];

describe("tin tức: danh sách (giao diện mới)", () => {
  it("một h1 'Tin tức', mỗi bài là liên kết có tiêu đề, ngày và tóm tắt; ảnh có alt", () => {
    const el = mount(<NewsHubRex items={items} />);
    expectClean(el);
    expect(el.querySelector("h1")?.textContent).toBe("Tin tức");
    expect(el.querySelectorAll("main")).toHaveLength(1);
    const links = [...el.querySelectorAll<HTMLAnchorElement>("ul a")];
    expect(links.map((a) => a.getAttribute("href"))).toEqual(["/tin-tuc/a", "/tin-tuc/b"]);
    expect(links[0].textContent).toContain("Cách chọn máy lạnh");
    expect(links[0].closest("li")?.textContent).toContain("Tóm tắt bài một");
    expect(el.querySelector("time")?.getAttribute("datetime")).toBe("2026-12-01T00:00:00Z");
    expect(el.querySelector("img")?.getAttribute("alt")).toBe("Ảnh A");
    expect(el.querySelectorAll("img")).toHaveLength(1);
  });

  it("chưa có bài: nói rõ đang trống và vẫn có một h1", () => {
    const el = mount(<NewsHubRex items={[]} />);
    expect(el.querySelectorAll("h1")).toHaveLength(1);
    expect(el.textContent).toContain("Chưa có tin tức nào");
    expect(el.querySelector("ul")).toBeNull();
  });
});

describe("bài liên quan (giao diện mới)", () => {
  it("bài liên quan: một vùng có h2, mỗi bài là liên kết; rỗng thì không vẽ gì", () => {
    const el = mount(<RelatedNews items={items} />);
    expect(el.querySelector("h2")?.textContent).toBe("Bài viết liên quan");
    expect(el.querySelectorAll("a")).toHaveLength(2);
    act(() => root!.render(<RelatedNews items={[]} />));
    expect(el.innerHTML).toBe("");
  });
});

describe("hỏi đáp (giao diện mới)", () => {
  it("mỗi câu là một details có summary; câu trả lời giữ xuống dòng; rỗng thì không vẽ gì", () => {
    const faqs = [{ id: "f1", question: "Bao lâu bảo trì một lần?", answer: "Sáu tháng.\nDùng nhiều thì ba tháng." }];
    const el = mount(<FaqPane faqs={faqs} />);
    expect(el.querySelector("h2")?.textContent).toBe("Câu hỏi thường gặp");
    expect(el.querySelector("details summary")?.textContent).toContain("Bao lâu bảo trì một lần?");
    expect(el.querySelector("details")?.textContent).toContain("Dùng nhiều thì ba tháng.");
    expect(el.innerHTML).not.toMatch(/type-title/);
    act(() => root!.render(<FaqPane faqs={[]} />));
    expect(el.innerHTML).toBe("");
  });
});

describe("thông tin và cơ sở (giao diện mới)", () => {
  const pages = [{ id: "p1", href: "/chinh-sach-bao-hanh", label: "Chính sách bảo hành" }];
  const branches = [
    { id: "b1", slug: "ho-chi-minh", name: "Văn phòng TP.HCM", address: "12 Nguyễn Huệ", phone: "0900 000 001", image: { src: "/b.jpg", alt: "Văn phòng" } },
    { id: "b2", slug: "ha-noi", name: "Kho Hà Nội" },
  ];

  it("một h1; chính sách là danh sách liên kết; cơ sở có tên, địa chỉ, điện thoại và liên kết sang trang chi tiết", () => {
    const el = mount(<InfoHubRex pages={pages} branches={branches} />);
    expectClean(el);
    expect(el.querySelector("h1")?.textContent).toBe("Thông tin về ELC");
    expect(el.querySelector("a[href='/chinh-sach-bao-hanh']")?.textContent).toContain("Chính sách bảo hành");
    expect(el.querySelector("a[href='/thong-tin/ho-chi-minh']")?.textContent).toContain("Văn phòng TP.HCM");
    expect(el.textContent).toContain("12 Nguyễn Huệ");
    expect(el.querySelector("a[href='tel:0900000001']")?.textContent).toBe("0900 000 001");
    expect(el.querySelector("#ha-noi")).toBeTruthy(); // neo cho ScrollToActiveBranch
  });

  it("bấm điện thoại hoặc Zalo của cơ sở được ghi lượt đúng kênh", () => {
    expect(clickedChannels(mount(<InfoHubRex pages={pages} branches={branches} />), "a[href^='tel:'], a[href*='zalo.me']")).toEqual(["hotline", "zalo"]);
  });

  it("không có chính sách hoặc cơ sở: nói rõ trống, không vẽ danh sách rỗng", () => {
    const el = mount(<InfoHubRex pages={[]} branches={[]} />);
    expect(el.textContent).toContain("Chưa có thông tin nào");
    expect(el.textContent).toContain("Chưa có cơ sở nào");
    expect(el.querySelector("ul")).toBeNull();
  });

  it("chi tiết cơ sở: h1 là tên, liên hệ là danh sách định nghĩa, bản đồ có title, mô tả trong <article>", () => {
    const el = mount(
      <BranchDetailRex
        name="Văn phòng TP.HCM"
        directory={[]}
        current="/thong-tin/a"
        image={{ src: "/b.jpg", alt: "Văn phòng", caption: "Mặt tiền" }}
        address="12 Nguyễn Huệ"
        phone="0900 000 001"
        email="a@elc.vn"
        mapSrc="https://maps.example/embed"
        body={{ html: "<p>Mô tả cơ sở</p>", toc: [] }}
      />,
    );
    expect(el.querySelectorAll("h1")).toHaveLength(1);
    expect(el.querySelector("h1")?.textContent).toBe("Văn phòng TP.HCM");
    expect(el.querySelector("dl")?.textContent).toContain("12 Nguyễn Huệ");
    expect(el.querySelector("a[href='tel:0900000001']")).toBeTruthy();
    expect(el.querySelector("a[href='mailto:a@elc.vn']")).toBeTruthy();
    expect(el.querySelector("iframe")?.getAttribute("title")).toBe("Bản đồ Văn phòng TP.HCM");
    expect(el.querySelector("article")?.textContent).toContain("Mô tả cơ sở");
    expect(el.querySelector("figcaption")?.textContent).toBe("Mặt tiền");
  });

  it("chi tiết cơ sở thiếu liên hệ: không vẽ dl rỗng", () => {
    const el = mount(<BranchDetailRex name="Kho" directory={[]} current="/thong-tin/kho" />);
    expect(el.querySelector("dl")).toBeNull();
    expect(el.querySelector("iframe")).toBeNull();
  });
});
