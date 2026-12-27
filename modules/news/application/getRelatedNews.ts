import { unwrapActionResult } from "@/shared/lib/action-result";

import type { News, NewsFilter } from "../domain";
import { getNewsAction } from "../presentation/actions";

const LIMIT = 3;

export async function getRelatedNews({ id, categoryId }: Pick<News, "id" | "categoryId">): Promise<News[]> {
  const load = (filter: NewsFilter) =>
    getNewsAction({ ...filter, isPublished: true, excludeId: id, limit: LIMIT }).then(unwrapActionResult);
  const [same, any] = await Promise.all([categoryId ? load({ categoryId }) : [], load({})]);
  const others = any.filter((n) => !categoryId || n.categoryId !== categoryId);
  return [...same, ...others].slice(0, LIMIT);
}
