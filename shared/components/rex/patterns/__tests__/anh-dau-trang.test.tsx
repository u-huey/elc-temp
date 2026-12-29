import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DetailCover } from "../detail-cover";
import { ProductGallery } from "../product-gallery";

const images = [
  { url: "/images/a.webp", alt: "a" },
  { url: "/images/b.webp", alt: "b" },
];

describe("ảnh đầu trang chi tiết được tải ưu tiên", () => {
  it("DetailCover", () => {
    expect(renderToString(<DetailCover src="/images/a.webp" alt="a" />)).toMatch(/<img[^>]*fetchpriority="high"/i);
  });

  it("ProductGallery chỉ ưu tiên ảnh đầu", () => {
    const html = renderToString(<ProductGallery images={images} alt="sản phẩm" />);
    expect(html.match(/<img[^>]*fetchpriority="high"/gi)).toHaveLength(1);
  });
});
