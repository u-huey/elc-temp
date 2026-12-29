import { unstable_cache } from "next/cache";

import { firstUnique, newestFirst, rankByLabels } from "@/modules/topic-label/application/rank";
import { unwrapActionResult } from "@/shared/lib/action-result";

import type { News } from "../domain";
import { getNewsAction } from "../presentation/actions";
import { getTopics } from "./getTopics";
import { normalize, topicsOf } from "./newsTopic";

const LIMIT = 3;

export type NewsCard = Pick<News, "id" | "slug" | "title" | "images" | "createdAt" | "topicLabels"> & { topicId?: string };

const FILLER = new Set("và là gì của có cho khi tại sao vì nào thế không như các những để hay đang được bao nhiêu một trong cần với nên bạn".split(" "));

function keywords({ title, topicId }: NewsCard): Set<string> {
  const words = normalize(title).match(/[\p{L}\p{N}]+/gu) ?? [];
  const pairs = words.slice(1).flatMap((w, i) => (FILLER.has(w) && FILLER.has(words[i]) ? [] : [`${words[i]} ${w}`]));
  return new Set([...words.filter((w) => !FILLER.has(w)), ...pairs, ...(topicId ? [`topic:${topicId}`] : [])]);
}

export function pickRelatedNews(currentId: string, cards: NewsCard[]): NewsCard[] {
  const terms = new Map(cards.map((c) => [c.id, keywords(c)]));
  const uses = new Map<string, number>();
  for (const set of terms.values()) for (const t of set) uses.set(t, (uses.get(t) ?? 0) + 1);
  const rarity = (t: string) => Math.log(cards.length / uses.get(t)!) ** 2;
  const current = terms.get(currentId) ?? new Set<string>();
  const overlap = (c: NewsCard) => {
    const own = [...terms.get(c.id)!];
    const shared = own.filter((t) => current.has(t)).reduce((sum, t) => sum + rarity(t), 0);
    return shared && shared / Math.sqrt(own.reduce((sum, t) => sum + rarity(t), 0));
  };
  const others = cards.filter((c) => c.id !== currentId);
  const labels = cards.find((c) => c.id === currentId)?.topicLabels ?? [];
  const byWords = others
    .map((card) => ({ card, score: overlap(card) }))
    .sort((a, b) => b.score - a.score || b.card.createdAt.localeCompare(a.card.createdAt))
    .map((r) => r.card);
  return firstUnique(LIMIT, rankByLabels(labels, newestFirst(others), (c) => c.topicLabels ?? []), byWords);
}

const getNewsCards = unstable_cache(
  async (): Promise<NewsCard[]> => {
    const [news, topics] = await Promise.all([getNewsAction({ isPublished: true }).then(unwrapActionResult), getTopics()]);
    return news.map((n) => {
      const { id, slug, title, images, createdAt, topicLabels } = n;
      return { id, slug, title, images, createdAt, topicLabels, topicId: topicsOf(n, topics)[0]?.id };
    });
  },
  ["news-cards"],
  { revalidate: 300, tags: ["news"] },
);

export async function getRelatedNews({ id }: Pick<News, "id">): Promise<NewsCard[]> {
  return pickRelatedNews(id, await getNewsCards());
}
