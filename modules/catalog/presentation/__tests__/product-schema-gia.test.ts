import { describe, expect, it, vi } from "vitest";
import type { ProductWithRelations } from "@/modules/catalog/domain";
import { buildProductSchema, type ProductDetailData } from "@/modules/catalog/presentation/product-detail-data";
import { buildCollectionPageSchema } from "@/modules/catalog/presentation/product-list-data";

vi.mock("@/modules/catalog/presentation/actions", () => ({}));

const product = (price: number) =>
  ({ name: "Cảm biến", slug: "cam-bien", images: [], category: { name: "Cảm biến" }, displayPrice: price, variants: [{ isDefault: true, price, originalPrice: price, discountPercent: 0 }] }) as unknown as ProductWithRelations;

const detail = (finalPrice: number, count: number) =>
  ({ finalPrice, aggregate: { count, average: 5 }, reviews: [], relatedProducts: [], attributeGroups: [], images: [], priceValidUntil: "2027-12-31" }) as unknown as ProductDetailData;

const item = (price: number) =>
  (buildCollectionPageSchema({ pageTitle: "Acis", pageUrl: "u", displayProducts: [product(price)], totalCount: 1, priceValidUntil: "2027-12-31" })["@graph"].at(-1) as { mainEntity: { itemListElement: Record<string, unknown>[] } }).mainEntity.itemListElement[0];

describe("Product không giá", () => {
  it("trang danh mục chỉ liệt kê tên và url, không khai Product", () => {
    expect(item(0)).toEqual({ "@type": "ListItem", position: 1, name: "Cảm biến", url: expect.stringContaining("/san-pham/cam-bien") });
  });

  it("trang danh mục giữ Product và Offer khi có giá", () => {
    expect(item(100)).toMatchObject({ item: { "@type": "Product", offers: { price: 100 } } });
  });

  it("trang chi tiết không giá, không đánh giá thì không phát Product", () => {
    expect(buildProductSchema(product(0), detail(0, 0))).toBeNull();
  });

  it("trang chi tiết có giá hoặc có đánh giá vẫn phát Product", () => {
    expect(buildProductSchema(product(100), detail(100, 0))).toMatchObject({ "@type": "Product" });
    expect(buildProductSchema(product(0), detail(0, 2))).toMatchObject({ "@type": "Product" });
  });

  it("sản phẩm liên quan và cùng dòng chỉ là tham chiếu @id, không khai Product lồng", () => {
    const other = { slug: "khac", name: "Khác" };
    const schema = buildProductSchema(
      { ...product(100), capacitySiblings: [{ ...other, isCurrent: false }] } as unknown as ProductWithRelations,
      { ...detail(100, 0), relatedProducts: [other] } as unknown as ProductDetailData,
    );
    const ref = [{ "@id": expect.stringContaining("/san-pham/khac#product") }];
    expect(schema?.isSimilarTo).toStrictEqual(ref);
    expect(schema?.isRelatedTo).toStrictEqual(ref);
  });
});
