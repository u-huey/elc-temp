import { Suspense } from "react";

import { ProjectsRex,ProjectsRexSkeleton } from "@/modules/project/presentation/components/ProjectsRex";

export const metadata = { title: "Dự án" };

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ProjectsRexSkeleton />}>
      <ProjectsRex searchParams={searchParams} />
    </Suspense>
  );
}
