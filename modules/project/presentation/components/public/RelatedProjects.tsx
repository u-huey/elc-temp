import { getProjectsAction } from "@/modules/project/presentation/actions";
import { Pane } from "@/shared/components/rex/patterns/pane";
import { ProjectCardRex } from "@/shared/components/rex/project/project-card";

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
    <div id="project-detail-related">
      <Pane title="Dự án liên quan">
        <ul className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((project) => (
            <li key={project.id} className="flex min-w-0 flex-col">
              <ProjectCardRex project={project} />
            </li>
          ))}
        </ul>
      </Pane>
    </div>
  );

}
