import { unstable_cache } from "next/cache";

import { unwrapActionResult } from "@/shared/lib/action-result";

import type { News } from "../domain";
import { getNewsAction } from "../presentation/actions";
import { getTopics } from "./getTopics";
import { topicOf } from "./newsTopic";

const LIMIT = 3;

export type NewsCard = Pick<News, "id" | "slug" | "title" | "images" | "createdAt"> & {
  topicId?: string;
  familyId?: string;
};

export function pickRelatedNews(currentId: string, cards: NewsCard[]): NewsCard[] {
  const current = cards.find((c) => c.id === currentId);
  const closeness = (c: NewsCard) => {
    if (current?.topicId && c.topicId === current.topicId) return 2;
    return current?.familyId && c.familyId === current.familyId ? 1 : 0;
  };
  return cards
    .filter((c) => c.id !== currentId)
    .sort((a, b) => closeness(b) - closeness(a) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, LIMIT);
}

const getNewsCards = unstable_cache(
  async (): Promise<NewsCard[]> => {
    const [news, topics] = await Promise.all([getNewsAction({ isPublished: true }).then(unwrapActionResult), getTopics()]);
    return news.map((n) => {
      const topic = topicOf(n, topics);
      const { id, slug, title, images, createdAt } = n;
      return { id, slug, title, images, createdAt, topicId: topic?.id, familyId: topic?.groupId ?? topic?.id };
    });
  },
  ["news-cards"],
  { revalidate: 300, tags: ["news"] },
);

export async function getRelatedNews({ id }: Pick<News, "id">): Promise<NewsCard[]> {
  return pickRelatedNews(id, await getNewsCards());
}
