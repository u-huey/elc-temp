import { getBrandsAction } from "@/modules/brand/presentation/actions";
import { PRODUCT_STATUS, type ProductWithRelations } from "@/modules/catalog/domain";
import { getProductsAction } from "@/modules/catalog/presentation/actions";
import { resolveProductPathFromDb } from "@/modules/catalog/presentation/resolveProductPath";
import { unwrapActionResult } from "@/shared/lib/action-result";

import type { News } from "../domain";
import { getTopics } from "./getTopics";
import { isOffCatalog, linkedProductSlugs, topicOf, type Topic } from "./newsTopic";

const LIMIT = 6;

async function linkedProducts(slugs: string[]): Promise<ProductWithRelations[]> {
  const found = await Promise.all(slugs.slice(0, LIMIT).map(resolveProductPathFromDb));
  return found.flatMap((e) => (e?.type === "product" && e.data.status === PRODUCT_STATUS.PUBLISHED ? [e.data] : []));
}

async function topicProducts(topic: Topic, topics: Topic[]) {
  const children = topics.filter((t) => t.groupId === topic.id).map((t) => t.id);
  const categoryIds = children.length > 0 ? children : [topic.id];
  return getProductsAction({ categoryIds, status: PRODUCT_STATUS.PUBLISHED, limit: LIMIT, offset: 0 });
}

async function isAboutUnsold(title: string) {
  const [brands, sold] = await Promise.all([
    getBrandsAction().then(unwrapActionResult),
    getProductsAction({ status: PRODUCT_STATUS.PUBLISHED, limit: 1 }),
  ]);
  return isOffCatalog(title, brands.map((b) => b.name), sold.facets.brands.map((b) => b.name));
}

export async function getNewsProducts(news: News) {
  const topics = await getTopics();
  const topic = topicOf(news, topics);
  const linked = await linkedProducts(linkedProductSlugs(news.content, topics));
  const hidden = linked.length === 0 && !news.categoryId && (await isAboutUnsold(news.title));
  const fill = topic && !hidden ? await topicProducts(topic, topics) : null;
  const others = (fill?.data ?? []).filter((p) => !linked.some((l) => l.id === p.id));
  return { products: [...linked, ...others].slice(0, LIMIT), topic, total: fill?.totalCount ?? 0 };
}
