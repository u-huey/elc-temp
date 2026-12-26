import { getCategoriesAction } from "@/modules/category/presentation/actions";
import { getGroupsAction } from "@/modules/group/presentation/actions";
import { getProjectTypesAction } from "@/modules/project-type/presentation/actions";

import type { FieldNames } from "../application/diff";

const byId = (rows: { id: string; name: string }[] | null | undefined) =>
  Object.fromEntries((rows ?? []).map((r) => [r.id, r.name]));

export async function catalogNames(): Promise<FieldNames> {
  const [groups, categories, projectTypes] = await Promise.all([
    getGroupsAction({ includeDeleted: true }),
    getCategoriesAction({ includeDeleted: true }),
    getProjectTypesAction(),
  ]);
  return { group_id: byId(groups.data), category_ids: byId(categories.data), project_type_ids: byId(projectTypes.data) };
}
