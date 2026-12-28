export const GALLERY_GROUPS = [
  {
    title: "Điều hòa trung tâm VRV",
    description: "Một cụm dàn nóng cấp lạnh cho nhiều phòng, mỗi phòng đặt nhiệt độ riêng. ELC thiết kế và thi công VRV Daikin.",
    links: [{ href: "/dich-vu/dieu-hoa-trung-tam", label: "Xem dịch vụ VRV" }],
    photos: [
      { file: "1778981289793-uw5ql0bhz0j.webp", caption: "Dàn nóng Daikin VRV tại Villa Mr. Vương, Đồng Nai", alt: "Dàn nóng Daikin VRV IV Inverter gắn trên giá đỡ ngoài tường biệt thự màu trắng" },
      { file: "1781623451443-atl9ifm133.webp", caption: "Cẩu dàn nóng cho Nhà hàng Ngọc Sương, Phú Nhuận", alt: "Xe cẩu nâng dàn nóng còn bọc màng bảo vệ vào ban đêm" },
      { file: "1780590371001-3avha4an8lp.webp", caption: "Dàn nóng tại trung tâm Spa, Quận 2", alt: "Cụm dàn nóng Daikin đặt ngoài trời cạnh hai dàn nóng nhỏ" },
    ],
    screens: [
      { file: "dieu-hoa-trung-tam-vrv-daikin-dien-may-elc.webp", heading: "Điều hòa trung tâm VRV." },
      { file: "dieu-hoa-vrv-cho-biet-thu-nha-o-dien-may-elc.webp", heading: "VRV cho biệt thự, nhà ở." },
    ],
  },
  {
    title: "Cấp gió tươi thu hồi nhiệt",
    description: "Đưa không khí ngoài trời vào qua bộ lọc và đẩy khí cũ ra. Bộ thu hồi nhiệt giúp giữ lại hơi mát của điều hòa.",
    links: [{ href: "/dich-vu/he-thong-cap-gio-tuoi-thu-hoi-nhiet", label: "Xem dịch vụ cấp gió tươi" }],
    photos: [
      { file: "1780136266538-63lpggdas9g.webp", caption: "Máy cấp khí tươi cho nhà phố tại An Lạc, Bình Tân", alt: "Máy cấp khí tươi thu hồi nhiệt treo dưới trần bê tông, đã nối ống gió bọc bạc" },
      { file: "1781972107758-r3yg7p2f9w.webp", caption: "Máy Menred cho nhà phố tại Long An", alt: "Máy cấp khí tươi Menred và các ống gió trong ô trần thả đang mở" },
      { file: "1779877647116-wrcwbv32ftg.webp", caption: "Đi ống gió tại văn phòng Hải sản Trọng Đức", alt: "Hai kỹ thuật viên luồn ống gió qua các lỗ mở trên trần" },
    ],
    screens: [{ file: "he-thong-cap-gio-tuoi-thu-hoi-nhiet-dien-may-elc.webp", heading: "Cấp gió tươi thu hồi nhiệt." }],
  },
  {
    title: "Công trình đã thi công",
    description: "Một số nơi ELC đã lắp điều hòa và thông gió. Bấm vào ảnh để xem công trình.",
    links: [
      { href: "/du-an", label: "Xem tất cả công trình" },
      { href: "/dich-vu", label: "Xem dịch vụ" },
    ],
    photos: [
      { file: "1781623283497-qairyxsvl9l.webp", caption: "Nhà hàng Ngọc Sương Bến Thuyền, Phú Nhuận", alt: "Mặt tiền nhà hàng Bến Thuyền sáng đèn biển hiệu vào buổi tối" },
      { file: "1779877090494-cqszcr3k3lb.webp", caption: "Công ty Chế biến Hải sản Trọng Đức, Bà Rịa Vũng Tàu", alt: "Cổng Công ty TNHH Chế biến Hải sản Trọng Đức với tường đá và biển tên" },
      { file: "1778981286781-ebs8ct8sy2.webp", caption: "Villa Mr. Vương, Đồng Nai", alt: "Mặt trước biệt thự một tầng màu trắng, sân trước đang hoàn thiện" },
    ],
    screens: [
      { file: "cong-trinh-dieu-hoa-thong-gio-dien-may-elc.webp", heading: "Công trình đã thi công." },
      { file: "nha-thau-dieu-hoa-thong-gio-tphcm-dien-may-elc.webp", heading: "Điều hòa, thông gió." },
    ],
  },
];

export const SCREEN_DIR = "/images/thu-vien";

export function findPhoto(projects: { slug?: string | null; images?: { url?: string }[] | null; description?: unknown }[], file: string) {
  for (const project of projects) {
    const url =
      project.images?.find((image) => image.url?.endsWith(`/${file}`))?.url ??
      JSON.stringify(project.description)?.match(new RegExp(`https://[^"]*/${file}`))?.[0];
    if (url) return { slug: project.slug, url };
  }
}
