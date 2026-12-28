import { Sparkles } from "lucide-react";
import type { ProjectWithCategory } from "@/modules/project/domain/types";
import { MediaCard } from "@/shared/components/rex/patterns/media-card";
import { primaryImageUrl } from "@/shared/lib/image-asset";

export function ProjectCardRex({ project, priority = false }: { project: ProjectWithCategory; priority?: boolean }) {
  const image = primaryImageUrl(project.images);
  return (
    <MediaCard
      href={`/du-an/${project.slug}`}
      title={project.title}
      image={image ? { src: image, alt: project.images?.[0]?.alt?.trim() || project.title } : null}
      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
      priority={priority}
      overlay={
        project.isFeatured && (
          <span className="absolute left-2 top-2 flex items-center gap-1 rounded-md bg-card px-2 py-1 text-xs text-foreground">
            <Sparkles className="size-3.5" aria-hidden="true" />
            Nổi bật
          </span>
        )
      }
    />
  );
}
