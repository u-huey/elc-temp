interface HomeLink {
  label: string;
  href: string;
}

export interface HomeEntry {
  title: string;
  text: string;
  links: HomeLink[];
}

export const HOME_ENTRIES: HomeEntry[] = [
  {
    title: "Điều hòa trung tâm VRV/VRF",
    text: "Một cụm dàn nóng nối nhiều dàn lạnh, điều khiển từng khu vực riêng. Phù hợp biệt thự, văn phòng, nhà hàng và cơ sở kinh doanh có nhiều phòng.",
    links: [
      { label: "Dịch vụ điều hòa trung tâm", href: "/dich-vu/dieu-hoa-trung-tam" },
      { label: "VRV cho công trình thương mại", href: "/dich-vu/dieu-hoa-trung-tam-vrv-cho-cong-trinh-thuong-mai-cong-nghiep" },
    ],
  },
  {
    title: "Điều hòa multi và split cho nhà ở",
    text: "Lắp đặt trọn gói máy lạnh treo tường, âm trần, giấu trần nối ống gió, áp trần và tủ đứng, có tư vấn công suất theo từng phòng.",
    links: [
      { label: "Cung cấp và lắp đặt máy lạnh", href: "/dich-vu/cung-cap-lap-dat-cac-dong-may-lanh" },
      { label: "Xem máy lạnh", href: "/san-pham/may-lanh" },
    ],
  },
  {
    title: "Cấp khí tươi thu hồi nhiệt (ERV/HRV)",
    text: "Đưa khí ngoài trời đã lọc vào phòng kín và thu hồi nhiệt từ khí thải, để điều hòa vẫn mát mà không khí trong nhà không bị ngột.",
    links: [
      { label: "Hệ thống cấp gió tươi thu hồi nhiệt", href: "/dich-vu/he-thong-cap-gio-tuoi-thu-hoi-nhiet" },
      { label: "Xem máy cấp khí tươi", href: "/san-pham/cap-khi-tuoi-thu-hoi-nhiet" },
    ],
  },
  {
    title: "Vận hành sau bàn giao",
    text: "Vệ sinh bảo trì định kỳ, sửa chữa, thu cũ đổi mới và cho thuê máy lạnh cho công trình ELC đã làm và cả máy đang dùng.",
    links: [
      { label: "Vệ sinh bảo trì máy lạnh", href: "/dich-vu/ve-sinh-bao-tri-cac-dong-may-lanh" },
      { label: "Sửa chữa máy lạnh", href: "/dich-vu/sua-chua-cac-dong-may-lanh" },
    ],
  },
];

export type PainGroup = {
  title: string;
  text: string;
  links: { label: string; href: string }[];
};

export const PAIN_GROUPS: PainGroup[] = [
  {
    title: "Máy lạnh ồn, chỗ nóng chỗ lạnh, hóa đơn điện cao",
    text: "Phòng này mát phòng kia nóng, máy chạy ồn hay tiền điện cao thường do chọn công suất và bố trí máy chưa đúng từ đầu. ELC tính tải lạnh theo bản vẽ rồi mới chọn máy.",
    links: [{ label: "điều hòa trung tâm VRV", href: "/dich-vu/dieu-hoa-trung-tam" }],
  },
  {
    title: "Nhà bí, bụi, phải mở cửa mới dễ thở",
    text: "Nhà đóng kín thường ngột ngạt. Hệ thống cấp gió tươi thu hồi nhiệt đưa gió ngoài trời đã lọc bụi vào nhà, đẩy khí cũ ra, hơi mát ở lại.",
    links: [{ label: "cấp gió tươi thu hồi nhiệt", href: "/dich-vu/he-thong-cap-gio-tuoi-thu-hoi-nhiet" }],
  },
  {
    title: "Máy hỏng, hết bảo hành, không có người bảo trì",
    text: "Máy hỏng không ai sửa, sửa xong lại hỏng hay không biết máy còn bảo hành không: ELC sửa chữa, vệ sinh và bảo trì, kể cả máy bạn đang dùng sẵn.",
    links: [
      { label: "sửa chữa máy lạnh", href: "/dich-vu/sua-chua-cac-dong-may-lanh" },
      { label: "vệ sinh bảo trì máy lạnh", href: "/dich-vu/ve-sinh-bao-tri-cac-dong-may-lanh" },
      { label: "thu cũ đổi mới", href: "/dich-vu/thu-cu-doi-moi-cac-dong-may-lanh" },
    ],
  },
  {
    title: "Báo giá phát sinh, thợ hẹn không đến, thi công không sạch",
    text: "Giá một đằng làm một nẻo, thợ hẹn rồi không đến hay thi công xong không dọn: ELC báo giá rõ từng khoản trước khi bạn quyết định, rồi thi công theo bản vẽ đã thống nhất.",
    links: [
      { label: "lắp đặt máy lạnh", href: "/dich-vu/cung-cap-lap-dat-cac-dong-may-lanh" },
      { label: "gửi bản vẽ nhận báo giá", href: "/form" },
      { label: "công trình ELC đã làm", href: "/du-an" },
    ],
  },
];
