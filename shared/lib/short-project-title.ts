const OPENING = /^(?:điện máy elc (?:đã )?hoàn thành |(?:dự án )?(?=thiết kế |thi công |lắp đặt |nghiệm thu ))(?:(?:thiết kế|thi công|lắp đặt|nghiệm thu|nâng cấp)(?: và| &)? )*(?:hệ thống )?/iu;

export function shortProjectTitle(title: string): string {
  const full = title.normalize("NFC");
  const rest = full.replace(OPENING, "");
  if (rest === full || rest.split(" ").length < 5) return title;
  return rest.charAt(0).toLocaleUpperCase("vi") + rest.slice(1);
}
