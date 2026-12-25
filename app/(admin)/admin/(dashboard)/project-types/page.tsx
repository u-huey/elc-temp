import { Suspense } from "react";

import {
  ProjectTypesRex,
  ProjectTypesRexSkeleton,
} from "@/modules/project-type/presentation/components/ProjectTypesRex";

export const metadata = { title: "Loại công trình" };

export default async function ProjectTypesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ProjectTypesRexSkeleton />}>
      <ProjectTypesRex searchParams={searchParams} />
    </Suspense>
  );
}
