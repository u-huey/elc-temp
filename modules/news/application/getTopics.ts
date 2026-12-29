import { getCategoriesAction } from "@/modules/category/presentation/actions";
import { getGroupsAction } from "@/modules/group/presentation/actions";
import { unwrapActionResult } from "@/shared/lib/action-result";

import type { Topic } from "./newsTopic";

export async function getTopics(): Promise<Topic[]> {
  const [categories, groups] = await Promise.all([
    getCategoriesAction().then(unwrapActionResult),
    getGroupsAction().then(unwrapActionResult),
  ]);
  return [...categories, ...groups].filter((t) => !t.isHidden);
}
