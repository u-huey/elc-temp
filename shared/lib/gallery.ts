import { isHiddenPhoto } from "@/shared/lib/gallery-hidden";
import { richTextImages } from "@/shared/lib/rich-text-images";

type Group = {
  title: string;
  description: string;
  links: { href: string; label: string }[];
  service?: RegExp;
  alt?: RegExp;
  screens: { file: string; heading: string }[];
};

type GalleryProject = {
  slug?: string | null;
  title?: string;
  images?: { url?: string; alt?: string; caption?: string }[] | null;
  description?: unknown;
  services?: { slug?: string | null }[] | null;
};

const GROUPS: Group[] = [
  {
    title: "Điều hòa trung tâm VRV",
    description: "Một cụm dàn nóng cấp lạnh cho nhiều phòng, mỗi phòng đặt nhiệt độ riêng. ELC thiết kế và thi công VRV Daikin.",
    links: [{ href: "/dich-vu/dieu-hoa-trung-tam", label: "Xem dịch vụ VRV" }],
    service: /^dieu-hoa-trung-tam-vrv/,
    alt: /VRV|dàn nóng|dàn lạnh|cassette|âm trần/i,
    screens: [
      { file: "dieu-hoa-trung-tam-vrv-daikin-dien-may-elc.webp", heading: "Điều hòa trung tâm VRV." },
      { file: "dieu-hoa-vrv-cho-biet-thu-nha-o-dien-may-elc.webp", heading: "VRV cho biệt thự, nhà ở." },
    ],
  },
  {
    title: "Cấp gió tươi thu hồi nhiệt",
    description: "Đưa không khí ngoài trời vào qua bộ lọc và đẩy khí cũ ra. Bộ thu hồi nhiệt giúp giữ lại hơi mát của điều hòa.",
    links: [{ href: "/dich-vu/he-thong-cap-gio-tuoi-thu-hoi-nhiet", label: "Xem dịch vụ cấp gió tươi" }],
    service: /cap-gio-tuoi/,
    alt: /gió tươi|khí tươi|thu hồi nhiệt|Menred|lọc khí|lọc không khí|PM2|ống (gió )?xanh/i,
    screens: [{ file: "he-thong-cap-gio-tuoi-thu-hoi-nhiet-dien-may-elc.webp", heading: "Cấp gió tươi thu hồi nhiệt." }],
  },
  {
    title: "Công trình đã thi công",
    description: "Nơi ELC đã lắp điều hòa và thông gió. Bấm vào ảnh để xem công trình.",
    links: [
      { href: "/du-an", label: "Xem tất cả công trình" },
      { href: "/dich-vu", label: "Xem dịch vụ" },
    ],
    screens: [
      { file: "cong-trinh-dieu-hoa-thong-gio-dien-may-elc.webp", heading: "Công trình đã thi công." },
      { file: "nha-thau-dieu-hoa-thong-gio-tphcm-dien-may-elc.webp", heading: "Điều hòa, thông gió." },
    ],
  },
];

export const SCREEN_DIR = "/images/thu-vien";

function cleanPhotos(project: GalleryProject) {
  return [...(project.images ?? []), ...richTextImages(project.description)].flatMap(({ url, alt, caption }) =>
    url && !isHiddenPhoto(url)
      ? [{ url, subject: alt ?? "", alt: alt || project.title || "", title: caption || project.title || "", href: `/du-an/${project.slug}` }]
      : [],
  );
}

export function galleryGroups(projects: GalleryProject[]) {
  const published = projects.map((project) => ({ services: project.services ?? [], photos: cleanPhotos(project) }));
  const shown = new Set<string>();
  const claim = ({ url }: { url: string }) => !shown.has(url) && Boolean(shown.add(url));
  const remaining = () => {
    const lists = published.map(({ photos }) => photos.filter(({ url }) => !shown.has(url)));
    return [...lists.flatMap((photos) => photos.slice(0, 1)), ...lists.flatMap((photos) => photos.slice(1))];
  };
  return GROUPS.map(({ service, alt, ...group }) => ({
    ...group,
    photos: (service && alt
      ? published
          .filter(({ services }) => services.some(({ slug }) => service.test(slug ?? "")))
          .flatMap(({ photos }) => photos.filter((photo) => alt.test(photo.subject)))
      : remaining()
    ).filter(claim),
  }));
}
