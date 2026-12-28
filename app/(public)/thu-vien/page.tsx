import type { Metadata } from "next";
import Link from "next/link";

import { getProjectsAction } from "@/modules/project/presentation/actions";
import { Breadcrumbs } from "@/shared/components/rex/blocks/breadcrumbs";
import { ListingSection, ListingShell } from "@/shared/components/rex/patterns/listing-shell";
import { RelatedCards } from "@/shared/components/rex/patterns/related-cards";
import { BASE_URL } from "@/shared/lib/seo-schema";
import { GALLERY_GROUPS } from "./groups";

const DESCRIPTION = "Ảnh công trình điều hòa trung tâm VRV, cấp gió tươi thu hồi nhiệt do ELC thi công, kèm ảnh giao diện website.";

export const metadata: Metadata = {
  title: "Thư viện ảnh công trình VRV, cấp gió tươi | Điện máy ELC",
  description: DESCRIPTION,
  alternates: { canonical: `${BASE_URL}/thu-vien` },
};

export default async function GalleryPage() {
  const { data: projects } = await getProjectsAction({ isPublished: true });
  const findPhoto = (file: string) => {
    for (const project of projects) {
      const url =
        project.images.find((image) => image.url.endsWith(`/${file}`))?.url ??
        JSON.stringify(project.description)?.match(new RegExp(`https://[^"]*/${file}`))?.[0];
      if (url) return { slug: project.slug, url };
    }
  };

  return (
    <ListingShell crumbs={<Breadcrumbs items={[{ label: "Thư viện ảnh" }]} />} title="Thư viện ảnh" description={DESCRIPTION}>
      {GALLERY_GROUPS.map((group) => (
        <ListingSection key={group.title} title={group.title} description={group.description}>
          <ul className="flex flex-wrap gap-x-4 text-sm">
            {group.links.map((link) => (
              <li key={link.href}>
                <Link href={link.href} prefetch={false} className="inline-flex min-h-8 items-center underline underline-offset-4">{link.label}</Link>
              </li>
            ))}
          </ul>
          <RelatedCards
            items={group.photos.flatMap(({ file, caption, alt }) => {
              const found = findPhoto(file);
              return found ? [{ id: file, href: `/du-an/${found.slug}`, title: caption, image: { src: found.url, alt } }] : [];
            })}
          />
        </ListingSection>
      ))}
      <ListingSection title="Giao diện website" description="Trang dienmayelc.com.vn trên máy tính và điện thoại.">
        <RelatedCards
          items={GALLERY_GROUPS.flatMap((group) =>
            group.screens.map(({ file, heading }) => ({
              id: file,
              href: group.links[0].href,
              title: heading.replace(/\.$/, ""),
              image: {
                src: `/images/thu-vien/${file}`,
                alt: `Ảnh ghép giao diện website Điện máy ELC, có dòng chữ “${heading}”`,
              },
            })),
          )}
        />
      </ListingSection>
    </ListingShell>
  );
}
