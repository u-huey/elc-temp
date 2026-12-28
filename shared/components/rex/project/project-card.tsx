import { Sparkles } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import type { ProjectWithCategory } from "@/modules/project/domain/types";
import { primaryImageUrl } from "@/shared/lib/image-asset";

export function ProjectCardRex({ project, priority = false }: { project: ProjectWithCategory; priority?: boolean }) {
  const image = primaryImageUrl(project.images);
  return (
    <Link
      href={`/du-an/${project.slug}`}
      className="group flex min-w-0 flex-col gap-3 rounded-xl p-2 transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring"
    >
      <span className="relative block aspect-video w-full overflow-hidden rounded-lg bg-muted">
        {image ? (
          <Image
            src={image}
            alt={project.images?.[0]?.alt?.trim() || project.title}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            className="object-cover"
            priority={priority}
            loading={priority ? "eager" : "lazy"}
          />
        ) : (
          <span aria-hidden="true" className="grid size-full place-items-center text-sm text-muted-foreground">Chưa có ảnh</span>
        )}
        {project.isFeatured && (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-card px-2 py-1 text-xs text-foreground">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Nổi bật
          </span>
        )}
      </span>
      <span className="line-clamp-2 text-sm">{project.title}</span>
    </Link>
  );
}
