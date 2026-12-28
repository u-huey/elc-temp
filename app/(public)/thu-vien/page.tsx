import type { Metadata } from "next";
import Link from "next/link";

import { getProjectsAction } from "@/modules/project/presentation/actions";
import { Breadcrumbs } from "@/shared/components/rex/blocks/breadcrumbs";
import { ListingSection, ListingShell } from "@/shared/components/rex/patterns/listing-shell";
import { RelatedCards } from "@/shared/components/rex/patterns/related-cards";
import { galleryGroups, SCREEN_DIR } from "@/shared/lib/gallery";
import { BASE_URL } from "@/shared/lib/seo-schema";

const DESCRIPTION = "Ảnh công trình điều hòa trung tâm VRV, cấp gió tươi thu hồi nhiệt do ELC thi công, kèm ảnh giao diện website.";

export const metadata: Metadata = {
  title: "Thư viện ảnh công trình VRV, cấp gió tươi | Điện máy ELC",
  description: DESCRIPTION,
  alternates: { canonical: `${BASE_URL}/thu-vien` },
};

const VISIBLE_PHOTOS = 12;

function Photos({ photos }: { photos: ReturnType<typeof galleryGroups>[number]["photos"] }) {
  const cards = photos.map(({ url, alt, title, href }) => ({ id: url, href, title, image: { src: url, alt } }));
  return (
    <>
      <RelatedCards items={cards.slice(0, VISIBLE_PHOTOS)} />
      {cards.length > VISIBLE_PHOTOS && (
        <details>
          <summary className="min-h-8 cursor-pointer py-1 text-sm underline underline-offset-4">Xem thêm {cards.length - VISIBLE_PHOTOS} ảnh</summary>
          <div className="pt-4">
            <RelatedCards items={cards.slice(VISIBLE_PHOTOS)} />
          </div>
        </details>
      )}
    </>
  );
}

export default async function GalleryPage() {
  const { data: projects } = await getProjectsAction({ isPublished: true });
  const groups = galleryGroups(projects);
  return (
    <ListingShell crumbs={<Breadcrumbs items={[{ label: "Thư viện ảnh" }]} />} title="Thư viện ảnh" description={DESCRIPTION}>
      {groups.map((group) => (
        <ListingSection key={group.title} title={group.title} description={group.description}>
          <ul className="flex flex-wrap gap-x-4 text-sm">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} prefetch={false} className="inline-flex min-h-8 items-center underline underline-offset-4">{link.label}</Link>
              </li>
            ))}
          </ul>
          <Photos photos={group.photos} />
        </ListingSection>
      ))}
      <ListingSection title="Giao diện website" description="Trang dienmayelc.com.vn trên máy tính và điện thoại.">
        <RelatedCards
          items={groups.flatMap((group) =>
            group.screens.map(({ file, heading }) => ({
              id: file,
              href: group.links[0].href,
              title: heading.replace(/\.$/, ""),
              image: {
                src: `${SCREEN_DIR}/${file}`,
                alt: `Ảnh ghép giao diện website Điện máy ELC, có dòng chữ “${heading}”`,
              },
            })),
          )}
        />
      </ListingSection>
    </ListingShell>
  );
}
