"use client";

import { CatalogPageEditor } from "@/modules/catalog/presentation/components/catalog-page-editor";
import type { CatalogPage } from "@/modules/catalog/domain";
import type { HpPage } from "@/modules/hp-page/domain";
import { HpPageEditor } from "@/modules/hp-page/presentation/components/hp-page-editor";
import type { News } from "@/modules/news/domain/types";
import { NewsEditor } from "@/modules/news/presentation/components/news-editor";
import type { Page } from "@/modules/page/domain";
import { PageEditor } from "@/modules/page/presentation/components/page-editor";

import { keepBlanks } from "../../application/draft";
import { editChangeAction } from "../actions";

export type ContentOptions = {
  categories: { id: string; name: string }[];
  brands: { id: string; name: string }[];
  attributes: { code: string; name: string; options: string[] }[];
};

export function ContentResubmit({
  entityType,
  changeId,
  version,
  isCreate,
  draft,
  options,
}: {
  entityType: string;
  changeId: string;
  version: number;
  isCreate: boolean;
  draft: Record<string, unknown> & { id: string };
  options: ContentOptions;
}) {
  const send = (input: object) =>
    editChangeAction(changeId, version, entityType === "news" ? input : keepBlanks(draft, input));
  const resubmit = { changeId, isCreate, send };

  if (entityType === "news") {
    const news = { ...draft, images: draft.images ?? [] } as unknown as News;
    return <NewsEditor news={news} categories={options.categories} canDelete={false} resubmit={resubmit} />;
  }
  if (entityType === "page") {
    return <PageEditor page={draft as unknown as Page} canDelete={false} resubmit={resubmit} />;
  }
  if (entityType === "catalog_page") {
    return <CatalogPageEditor page={draft as unknown as CatalogPage} resubmit={resubmit} />;
  }
  const page = {
    ...draft,
    attributeCode: draft.attributeCode ?? null,
    attributeValues: draft.attributeValues ?? [],
    categoryIds: draft.categoryIds ?? [],
    brandIds: draft.brandIds ?? [],
  } as unknown as HpPage;
  return <HpPageEditor page={page} options={options} canDelete={false} resubmit={resubmit} />;
}
