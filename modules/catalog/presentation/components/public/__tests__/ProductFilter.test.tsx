import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const push = vi.fn();
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
  usePathname: () => "/san-pham/may-lanh-treo-tuong",
  useSearchParams: () => new URLSearchParams("sort_by=price_asc&page=2"),
}));
vi.mock("@/shared/providers/filter-transition-provider", () => ({
  useFilterTransition: () => ({ isPending: false, startTransition: (run: () => void) => run() }),
}));
vi.mock("next/image", () => ({ default: () => null }));

import { ProductFilterDialogButton } from "../ProductFilterDialogButton";

const select = (code: string, name: string, options: [string, number][]) => ({
  code, name, dataType: "select" as const, options: options.map(([value, count]) => ({ value, count })),
});
const attributes = [
  select("xuat_xu", "Xuất xứ", [["Thái Lan", 34], ["Việt Nam", 9]]),
  select("nhan", "Nhãn năng lượng", [["5 sao", 5]]),
  select("tinh_trang", "Tình trạng sản phẩm", [["Mới", 59]]),
  select("phan_khuc_hp", "Phân khúc công suất (HP)", [["2.5 HP", 11], ["3 HP", 7], ["2 HP", 13], ["1 HP", 14], ["1.5 HP", 14]]),
  {
    code: "btu", name: "Công suất làm lạnh", dataType: "number" as const, unit: "BTU/h", options: [],
    buckets: [{ min: 5000, max: 10000, count: 14 }, { min: 10000, max: 15000, count: 14 }, { min: 15000, max: 20000, count: 13 }],
  },
];
const price = { min: 6550000, max: 41000000, buckets: [{ min: 5000000, max: 10000000, count: 7 }, { min: 10000000, max: 20000000, count: 29 }, { min: 20000000, max: 50000000, count: 23 }] };

let host: HTMLDivElement;
let root: ReturnType<typeof createRoot>;

const click = async (el: Element | undefined) => {
  if (!el) throw new Error("không thấy nút");
  await act(async () => { (el as HTMLElement).click(); });
};
const buttons = () => [...document.body.querySelectorAll("button")];
const button = (text: RegExp) => buttons().find((b) => text.test(b.textContent ?? ""));
const openAll = async () => {
  await click(button(/^Lọc/));
  for (const trigger of buttons().filter((b) => b.dataset.slot === "accordion-trigger" && b.getAttribute("aria-expanded") === "false")) {
    await click(trigger);
  }
};
const text = () => document.querySelector('[role="dialog"]')?.textContent ?? "";

beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  await act(async () => {
    root.render(<ProductFilterDialogButton brands={[]} price={price} attributes={attributes} totalCount={59} />);
  });
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
  push.mockReset();
});

describe("Bộ lọc sản phẩm", () => {
  it("ẩn nhóm mà lựa chọn duy nhất không lọc bớt được gì", async () => {
    await openAll();
    expect(text()).not.toContain("Tình trạng sản phẩm");
  });

  it("giữ nhóm một lựa chọn nếu nó lọc bớt được", async () => {
    await openAll();
    expect(button(/^Nhãn năng lượng/)).toBeDefined();
  });

  it("HP đứng ngay sau giá và thương hiệu, mở sẵn", async () => {
    await click(button(/^Lọc/));
    const triggers = buttons().filter((b) => b.dataset.slot === "accordion-trigger");
    expect(triggers[1].textContent).toMatch(/^Phân khúc công suất/);
    expect(triggers[1].getAttribute("aria-expanded")).toBe("true");
  });

  it("HP tăng dần", async () => {
    await openAll();
    const found = [...text().matchAll(/(\d(?:\.\d)?) HP/g)].map((m) => m[1]);
    expect(found).toEqual(["1", "1.5", "2", "2.5", "3"]);
  });

  it("đơn vị chỉ nêu một lần ở tên nhóm", async () => {
    await openAll();
    expect(button(/^Công suất làm lạnh \(BTU\/h\)/)).toBeDefined();
    expect(buttons().filter((b) => b.dataset.slot !== "accordion-trigger" && /BTU\/h/.test(b.textContent ?? ""))).toEqual([]);
    expect(text()).toContain("10.000 – 15.000");
    expect(text()).not.toContain("₫");
  });

  it("nút chân nói số sản phẩm khi chưa đổi gì, đổi rồi thì là Áp dụng", async () => {
    await openAll();
    expect(button(/^Xem 59 sản phẩm$/)).toBeDefined();
    await click(button(/^10 – 20/));
    expect(button(/^Áp dụng$/)).toBeDefined();
    expect(text()).toContain("Đã chọn 1");
  });

  it("URL sau khi áp dụng giữ nguyên quy ước", async () => {
    await openAll();
    await click(document.querySelector('[role="checkbox"]') ?? button(/^1 HP/));
    await click(button(/^10 – 20|^10\.000\.000\s₫ - /));
    await click(button(/^(Áp dụng|Xác nhận)$/));
    const query = new URL(push.mock.calls[0][0], "http://x").searchParams;
    expect(Object.fromEntries(query)).toEqual({ sort_by: "price_asc", min_price: "10000000", max_price: "20000000", attr_phan_khuc_hp: expect.stringMatching(/HP$/) });
  });
});

describe("Bộ lọc khi đã áp dụng", () => {
  const show = async (props: Partial<Parameters<typeof ProductFilterDialogButton>[0]>) => {
    await act(async () => {
      root.render(<ProductFilterDialogButton brands={[]} price={price} attributes={attributes} totalCount={59} {...props} />);
    });
  };
  const noFacets = { price: { min: 0, max: 0, buckets: [] }, attributes: [], totalCount: 0 };

  it("trang ra 0 kết quả vẫn đếm được lựa chọn và xóa được", async () => {
    await show({ ...noFacets, currentMinPrice: "10000000", currentMaxPrice: "20000000", currentAttrTokens: { phan_khuc_hp: ["1 HP"] } });
    expect(button(/^Lọc/)?.textContent).toBe("Lọc (2)");
    await click(button(/^Lọc/));
    expect(button(/^Xóa lọc$/)?.disabled).toBe(false);
  });

  it("không đếm thuộc tính mà trang đã khóa sẵn", async () => {
    await show({ ...noFacets, lockedCode: "phan_khuc_hp", currentAttrTokens: { phan_khuc_hp: ["1 HP"] } });
    expect(button(/^Lọc/)?.textContent).toBe("Lọc");
  });

  it("bỏ rồi chọn lại cùng giá trị thì vẫn là chưa đổi", async () => {
    await show({ currentAttrTokens: { phan_khuc_hp: ["1 HP", "2 HP"] } });
    await click(button(/^Lọc/));
    const first = () => [...document.querySelectorAll("label")].find((l) => l.textContent?.startsWith("1 HP"))?.querySelector('[role="checkbox"]');
    await click(first() ?? undefined);
    expect(button(/^Áp dụng$/)).toBeDefined();
    await click(first() ?? undefined);
    expect(button(/^Xem 59 sản phẩm$/)).toBeDefined();
  });
});
