import { getBrandsAction } from "@/modules/brand/presentation/actions";
import { PRODUCT_STATUS, type ProductWithRelations } from "@/modules/catalog/domain";
import { getProductsAction } from "@/modules/catalog/presentation/actions";
import { resolveProductPathFromDb } from "@/modules/catalog/presentation/resolveProductPath";
import { firstUnique, newestFirst, productLabels, rankByLabels } from "@/modules/topic-label/application/rank";
import { BRAND, SYSTEM } from "@/modules/topic-label/domain";
import { unwrapActionResult } from "@/shared/lib/action-result";

import type { News } from "../domain";
import { getTopics } from "./getTopics";
import { isOffCatalog, linkedProductSlugs, mentionedIn, topicsOf, type Topic } from "./newsTopic";

const LIMIT = 6;
const POOL = 24;

async function linkedProducts(slugs: string[]): Promise<ProductWithRelations[]> {
  const found = await Promise.all(slugs.slice(0, LIMIT).map(resolveProductPathFromDb));
  return found.flatMap((e) => (e?.type === "product" && e.data.status === PRODUCT_STATUS.PUBLISHED ? [e.data] : []));
}

async function topicProducts(topic: Topic, topics: Topic[], brandIds: string[], limit: number) {
  const children = topics.filter((t) => t.groupId === topic.id).map((t) => t.id);
  const categoryIds = children.length > 0 ? children : [topic.id];
  return getProductsAction({ categoryIds, brandIds, status: PRODUCT_STATUS.PUBLISHED, limit, offset: 0 });
}

function interleave<T>(lists: T[][]): T[] {
  return Array.from({ length: Math.max(0, ...lists.map((l) => l.length)) }, (_, i) => lists.flatMap((list) => list.slice(i, i + 1))).flat();
}

async function brandsOf(title: string, labels: string[]) {
  const [brands, published] = await Promise.all([
    getBrandsAction().then(unwrapActionResult),
    getProductsAction({ status: PRODUCT_STATUS.PUBLISHED, limit: 1 }),
  ]);
  const sold = published.facets.brands;
  const labelled = sold.filter((b) => brands.some((brand) => brand.id === b.id && labels.includes(BRAND + brand.slug)));
  return {
    brandIds: (labelled.length > 0 ? labelled : sold.filter((b) => mentionedIn(title)(b.name))).map((b) => b.id),
    unsold: isOffCatalog(title, brands.map((b) => b.name), sold.map((b) => b.name)),
  };
}

export async function getNewsProducts(news: News) {
  const topics = await getTopics();
  const labels = news.topicLabels ?? [];
  const labelled = topics.filter((t) => labels.includes(SYSTEM + t.slug));
  const about = labelled.length > 0 ? labelled : topicsOf(news, topics);
  const [linked, { brandIds, unsold }] = await Promise.all([
    linkedProducts(linkedProductSlugs(news.content, topics)),
    brandsOf(news.title, labels),
  ]);
  const hidden = linked.length === 0 && !news.categoryId && unsold;
  const fills = hidden ? [] : await Promise.all(about.map((t) => topicProducts(t, topics, brandIds, labels.length > 0 ? POOL : LIMIT)));
  const found = interleave(fills.map((f) => f.data));
  const others = [...rankByLabels(labels, newestFirst(found), (p) => productLabels(p, topics)), ...found];
  const listing = about.length === 1 && brandIds.length === 0 ? about[0] : undefined;
  return { products: firstUnique(LIMIT, linked, others), topic: listing, total: listing ? (fills[0]?.totalCount ?? 0) : 0 };
}
