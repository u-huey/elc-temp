import { describe, expect, it } from "vitest";
import type { Branch } from "@/modules/branch/domain";
import { SEOSchema } from "@/shared/lib/seo-schema";

const office = {
  name: "Trụ sở văn phòng",
  slug: "tru-so-van-phong",
  address: "577/15/8 Vườn Lài, KP2, An Phú Đông",
  wardName: "Phường An Phú Đông",
  provinceName: "Thành phố Hồ Chí Minh",
  postalCode: "71516",
  isPublished: true,
};

const showroom = {
  ...office,
  name: "Showroom",
  slug: "van-phong",
  address: "06 Dương Quảng Hàm, phường An Nhơn, Hồ Chí Minh",
  wardName: "Phường An Nhơn",
  postalCode: "71424",
};

describe("PostalAddress của cơ sở", () => {
  it("LocalBusiness lấy phường, tỉnh, mã bưu chính từ bản ghi cơ sở", () => {
    expect(SEOSchema.getLocalBusiness(office).address).toEqual({
      "@type": "PostalAddress",
      streetAddress: "577/15/8 Vườn Lài, KP2",
      addressLocality: "Phường An Phú Đông",
      addressRegion: "Thành phố Hồ Chí Minh",
      postalCode: "71516",
      addressCountry: "VN",
    });
  });

  it("Organization không lặp phường và thành phố trong streetAddress", () => {
    const org = SEOSchema.getOrganization([showroom as unknown as Branch], []);
    expect(org.address).toMatchObject({ streetAddress: "06 Dương Quảng Hàm", addressLocality: "Phường An Nhơn", postalCode: "71424" });
  });

  it("giữ nguyên địa chỉ khi bản ghi thiếu phường", () => {
    const address = SEOSchema.getLocalBusiness({ ...office, wardName: null, provinceName: null, postalCode: null }).address;
    expect(address.streetAddress).toBe(office.address);
    expect(address.addressLocality).toBeUndefined();
    expect(address.addressRegion).toBe("Thành phố Hồ Chí Minh");
  });
});
