import { getBrandsAction } from "@/modules/brand/presentation/actions";
import { PRODUCT_STATUS, type ProductWithRelations } from "@/modules/catalog/domain";
import { getProductsAction } from "@/modules/catalog/presentation/actions";
import { resolveProductPathFromDb } from "@/modules/catalog/presentation/resolveProductPath";
import { unwrapActionResult } from "@/shared/lib/action-result";

import type { News } from "../domain";
import { getTopics } from "./getTopics";
import { isOffCatalog, linkedProductSlugs, mentionedIn, topicsOf, type Topic } from "./newsTopic";

const LIMIT = 6;

async function linkedProducts(slugs: string[]): Promise<ProductWithRelations[]> {
  const found = await Promise.all(slugs.slice(0, LIMIT).map(resolveProductPathFromDb));
  return found.flatMap((e) => (e?.type === "product" && e.data.status === PRODUCT_STATUS.PUBLISHED ? [e.data] : []));
}

async function topicProducts(topic: Topic, topics: Topic[], brandIds: string[]) {
  const children = topics.filter((t) => t.groupId === topic.id).map((t) => t.id);
  const categoryIds = children.length > 0 ? children : [topic.id];
  return getProductsAction({ categoryIds, brandIds, status: PRODUCT_STATUS.PUBLISHED, limit: LIMIT, offset: 0 });
}

function interleave<T>(lists: T[][]): T[] {
  return Array.from({ length: LIMIT }, (_, i) => lists.flatMap((list) => list.slice(i, i + 1))).flat();
}

async function brandsInTitle(title: string) {
  const [brands, published] = await Promise.all([
    getBrandsAction().then(unwrapActionResult),
    getProductsAction({ status: PRODUCT_STATUS.PUBLISHED, limit: 1 }),
  ]);
  const sold = published.facets.brands;
  return {
    brandIds: sold.filter((b) => mentionedIn(title)(b.name)).map((b) => b.id),
    unsold: isOffCatalog(title, brands.map((b) => b.name), sold.map((b) => b.name)),
  };
}

export async function getNewsProducts(news: News) {
  const topics = await getTopics();
  const about = topicsOf(news, topics);
  const [linked, { brandIds, unsold }] = await Promise.all([
    linkedProducts(linkedProductSlugs(news.content, topics)),
    brandsInTitle(news.title),
  ]);
  const hidden = linked.length === 0 && !news.categoryId && unsold;
  const fills = hidden ? [] : await Promise.all(about.map((t) => topicProducts(t, topics, brandIds)));
  const others = interleave(fills.map((f) => f.data)).filter((p) => !linked.some((l) => l.id === p.id));
  const listing = about.length === 1 && brandIds.length === 0 ? about[0] : undefined;
  return { products: [...linked, ...others].slice(0, LIMIT), topic: listing, total: listing ? (fills[0]?.totalCount ?? 0) : 0 };
}
