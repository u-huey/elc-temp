import { Suspense } from "react";

import {
  GroupsRex,
  GroupsRexSkeleton,
} from "@/modules/group/presentation/components/GroupsRex";

export const metadata = { title: "Nhóm danh mục" };

export default async function GroupsPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<GroupsRexSkeleton />}>
      <GroupsRex searchParams={searchParams} />
    </Suspense>
  );
}
