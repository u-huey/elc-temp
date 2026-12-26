"use client";

import type { ProductLine } from "@/modules/product-line/domain/types";
import { ProductLineDetail } from "@/modules/product-line/presentation/components/product-line-detail";

import { editChangeAction } from "../actions";

export function ProductLineResubmit({
  id,
  version,
  isCreate,
  draft,
  brands,
  categories,
}: {
  id: string;
  version: number;
  isCreate: boolean;
  draft: ProductLine;
  brands: { id: string; name: string }[];
  categories: { id: string; name: string }[];
}) {
  return (
    <ProductLineDetail
      line={draft}
      brands={brands}
      categories={categories}
      closeHref={`/admin/changes/${id}`}
      canDelete={false}
      resubmit={{ isCreate, send: (input) => editChangeAction(id, version, input) }}
    />
  );
}
