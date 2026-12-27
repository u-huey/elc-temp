import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next/image", () => ({ default: (p: { src: string; alt?: string }) => <img alt={p.alt ?? ""} src={p.src} /> }));

import { ListingPager } from "../listing-pager";

const hrefs = (current: number, total: number) => [...renderToStaticMarkup(<ListingPager current={current} total={total} href={(p) => `/x?trang=${p}`} />).matchAll(/href="\/x\?trang=(\d+)"/g)].map((m) => Number(m[1]));

describe("ListingPager", () => {
  it("giữa danh sách: trang trước, đầu, lân cận, cuối, trang sau", () => {
    expect(hrefs(5, 10)).toEqual([4, 1, 4, 5, 6, 10, 6]);
  });

  it("trang đầu và trang cuối không có nút đi quá; một trang thì không vẽ", () => {
    expect(hrefs(1, 3)).toEqual([1, 2, 3, 2]);
    expect(hrefs(3, 3)).toEqual([2, 1, 2, 3]);
    expect(hrefs(1, 1)).toEqual([]);
  });
});
