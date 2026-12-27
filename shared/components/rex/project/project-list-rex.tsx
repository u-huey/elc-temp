import { ListingSection, ListingShell, ReadingColumn } from "@/shared/components/rex/patterns/listing-shell";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import type { ProjectWithCategory } from "@/modules/project/domain/types";
import { Pane } from "@/shared/components/rex/patterns/pane";

import { ProjectCardRex } from "./project-card";

export function ProjectListRex({
  title,
  subtitle,
  projects,
  clearHref,
  filters,
  mobileFilters,
  image,
  content,
  breadcrumbs,
  children,
}: {
  title: string;
  subtitle: string;
  projects: ProjectWithCategory[];
  clearHref: string;
  filters: ReactNode;
  mobileFilters?: ReactNode;
  image?: { src: string; alt: string } | null;
  content?: ReactNode;
  breadcrumbs?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <ListingShell title={title} description={subtitle} crumbs={breadcrumbs}>
      {image && (
        <figure className="relative aspect-21/9 w-full overflow-hidden rounded-lg bg-muted">
          <Image src={image.src} alt={image.alt} fill priority className="object-cover" sizes="(max-width: 1024px) 100vw, 1024px" />
        </figure>
      )}

      <div id="projects-content" className="flex min-w-0 flex-col gap-6">
        <div role="group" aria-label="Bộ lọc dự án" className="hidden min-h-11 lg:block">{filters}</div>
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          {mobileFilters && <div className="flex justify-end lg:hidden">{mobileFilters}</div>}
          {projects.length > 0 ? (
            <ul aria-label="Dự án" className="grid grid-cols-1 -mx-2 gap-x-1 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, i) => (
                <li key={project.id} className="flex min-w-0 flex-col">
                  <ProjectCardRex project={project} priority={i < 6} />
                </li>
              ))}
            </ul>
          ) : (
            <ListingSection title="Chưa có dự án phù hợp" description="Không có công trình nào khớp với bộ lọc hoặc từ khóa bạn chọn.">
              <Link
                href={clearHref}
                className="w-fit rounded-lg bg-accent px-4 py-2 text-sm transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring"
              >
                Xóa tất cả bộ lọc
              </Link>
            </ListingSection>
          )}
        </div>
      </div>

      {content && (
        <ReadingColumn>
          <div id="projects-hero-content">
            <ListingSection title="Về nhóm công trình này">{content}</ListingSection>
          </div>
        </ReadingColumn>
      )}
      {children}
    </ListingShell>
  );
}
