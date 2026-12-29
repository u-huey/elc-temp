import { BRAND, SPACE, SYSTEM, TOPIC } from "../domain";

const WEIGHTS = [
  [SYSTEM, 8],
  [TOPIC, 4],
  [BRAND, 2],
  [SPACE, 1],
] as const;

interface Category {
  id: string;
  slug: string;
}

export const systemLabels = (categoryIds: (string | null | undefined)[], categories: Category[]) =>
  categories.filter((c) => categoryIds.includes(c.id)).map((c) => SYSTEM + c.slug);

export function labelScore(current: string[], other: string[]) {
  const shared = other.filter((label) => current.includes(label));
  return WEIGHTS.reduce((sum, [prefix, weight]) => {
    const hits = shared.filter((label) => label.startsWith(prefix)).length;
    return sum + weight * (prefix === SYSTEM ? Math.min(hits, 1) : hits);
  }, 0);
}

export const newestFirst = <T extends { createdAt: string }>(items: T[]) =>
  [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

export function rankByLabels<T>(current: string[], items: T[], labelsOf: (item: T) => string[]): T[] {
  return items
    .map((item) => ({ item, score: labelScore(current, labelsOf(item)) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .map(({ item }) => item);
}

export function firstUnique<T extends { id: string }>(limit: number, ...lists: T[][]): T[] {
  return [...new Map(lists.flat().map((item) => [item.id, item])).values()].slice(0, limit);
}

interface LabelledProduct {
  categoryId: string;
  topicLabels?: string[];
  brand?: { slug: string } | null;
}

export function productLabels({ categoryId, brand, topicLabels = [] }: LabelledProduct, categories: (Category & { groupId?: string | null })[]) {
  const group = categories.find((c) => c.id === categoryId)?.groupId;
  return [...systemLabels([categoryId, group], categories), ...(brand ? [BRAND + brand.slug] : []), ...topicLabels];
}
