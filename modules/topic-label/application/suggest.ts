import { mentionedIn } from "@/modules/news/application/newsTopic";

import { BRAND, SPACE, SYSTEM, TOPIC, type TopicLabelOption } from "../domain";

const TOPICS: [string, string[]][] = [
  ["ma-loi", ["mã lỗi", "báo lỗi"]],
  ["ve-sinh-bao-tri", ["vệ sinh", "bảo trì", "bảo dưỡng", "sửa chữa"]],
  ["tiet-kiem-dien", ["tiết kiệm điện", "tiền điện", "tốn điện"]],
  ["nha-thong-minh", ["nhà thông minh", "smarthome", "smart home"]],
  ["khong-khi-suc-khoe", ["không khí", "khí tươi", "sức khỏe", "sức khoẻ", "bụi mịn", "co2", "độ ẩm", "nấm mốc"]],
  ["thiet-ke-thi-cong", ["thiết kế", "thi công", "lắp đặt"]],
  ["chon-mua", ["nên mua", "nên chọn", "cách chọn", "chọn mua", "so sánh", "giá bao nhiêu", "bảng giá", "báo giá", "loại nào"]],
  ["su-dung", ["cách dùng", "sử dụng", "chế độ", "remote", "điều khiển"]],
];

const SPACES: [string, string[]][] = [
  ["nha-o", ["nhà ở", "biệt thự", "nhà phố", "chung cư", "căn hộ", "phòng ngủ", "phòng khách", "gia đình"]],
  ["van-phong", ["văn phòng"]],
  ["nha-hang-cafe", ["nhà hàng", "cafe", "cà phê", "tiệc cưới"]],
  ["khach-san", ["khách sạn", "resort"]],
  ["cua-hang", ["cửa hàng", "showroom"]],
  ["giai-tri-the-thao", ["gym", "phòng tập", "karaoke", "vui chơi", "giải trí", "thể thao"]],
  ["truong-y-te", ["trường học", "trường mầm non", "giáo dục", "bệnh viện", "phòng khám", "y tế"]],
  ["nha-xuong", ["nhà xưởng", "nhà máy", "công nghiệp"]],
];

export interface Subject {
  title: string;
  place?: string;
  brands?: string[];
  systems?: string[];
}

export function suggestTopicLabels({ title, place = "", brands = [], systems = [] }: Subject, options: TopicLabelOption[]): string[] {
  const inTitle = mentionedIn(title);
  const inBrands = mentionedIn([title, ...brands].join(" , "));
  const inPlace = mentionedIn(`${title} , ${place}`);
  const topic = TOPICS.find(([, words]) => words.some(inTitle));
  const wanted = [
    ...systems.map((slug) => SYSTEM + slug),
    ...options.filter((o) => o.value.startsWith(BRAND) && inBrands(o.name)).map((o) => o.value),
    ...(topic ? [TOPIC + topic[0]] : []),
    ...SPACES.filter(([, words]) => words.some(inPlace)).map(([space]) => SPACE + space),
  ];
  return [...new Set(wanted)].filter((label) => options.some((o) => o.value === label));
}
