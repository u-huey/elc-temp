import { getProjectsAction } from "@/modules/project/presentation/actions";
import { DetailSection } from "@/shared/components/rex/patterns/detail-section";
import { RelatedCards } from "@/shared/components/rex/patterns/related-cards";
import { primaryImageUrl } from "@/shared/lib/image-asset";

interface RelatedProjectsProps {
  projectTypeId: string | null;
  currentProjectId: string;
  limit?: number;
}

/**
 * Khoi "Du an lien quan" tren trang chi tiet — gom cac du an cung loai cong
 * trinh (projectType), bo du an hien tai, uu tien noi bat roi toi orderIndex.
 */
export async function RelatedProjects({
  projectTypeId,
  currentProjectId,
  limit = 3,
}: RelatedProjectsProps) {
  // Uu tien cac du an cung loai cong trinh.
  const { data: siblings } = await getProjectsAction({
    isPublished: true,
    projectTypeId: projectTypeId || undefined,
  });
  let pool = siblings.filter((p) => p.id !== currentProjectId);

  // Fallback: neu khong co du an cung loai, gom toan bo du an da xuat ban.
  if (pool.length === 0) {
    const { data: all } = await getProjectsAction({ isPublished: true });
    pool = all.filter((p) => p.id !== currentProjectId);
  }

  const related = pool
    .sort((a, b) => {
      if (a.isFeatured && !b.isFeatured) return -1;
      if (!a.isFeatured && b.isFeatured) return 1;
      return a.orderIndex - b.orderIndex;
    })
    .slice(0, limit);

  if (related.length === 0) return null;

  return (
    <DetailSection title="Dự án liên quan">
      <RelatedCards
        items={related.map((project) => {
          const image = primaryImageUrl(project.images);
          return {
            id: project.id,
            href: `/du-an/${project.slug}`,
            title: project.title,
            image: image ? { src: image, alt: "" } : null,
            meta: project.isFeatured ? "Nổi bật" : undefined,
          };
        })}
      />
    </DetailSection>
  );
}
