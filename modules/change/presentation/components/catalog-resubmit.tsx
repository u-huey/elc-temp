"use client";

import type { AttributeDefinition } from "@/modules/attribute-definition/domain/types";
import { AttributeDetail } from "@/modules/attribute-definition/presentation/components/attribute-detail";
import type { Brand } from "@/modules/brand/domain/types";
import { BrandEditor } from "@/modules/brand/presentation/components/brand-editor";
import type { CategoryWithGroup } from "@/modules/category/domain/types";
import { CategoryEditor } from "@/modules/category/presentation/components/category-editor";
import type { Group } from "@/modules/group/domain/types";
import { GroupEditor } from "@/modules/group/presentation/components/group-editor";

import { editChangeAction } from "../actions";

export function CatalogResubmit({
  entityType,
  changeId,
  version,
  isCreate,
  draft,
  groups,
  categories,
}: {
  entityType: string;
  changeId: string;
  version: number;
  isCreate: boolean;
  draft: Record<string, unknown> & { id: string };
  groups: { value: string; label: string }[];
  categories: { id: string; name: string }[];
}) {
  const resubmit = { changeId, isCreate, send: (input: object) => editChangeAction(changeId, version, input) };

  if (entityType === "brand") {
    return <BrandEditor brand={draft as unknown as Brand} canDelete={false} resubmit={resubmit} />;
  }
  if (entityType === "category") {
    const category = draft as unknown as CategoryWithGroup;
    return <CategoryEditor category={category} groups={groups} linked={null} canDelete={false} resubmit={resubmit} />;
  }
  if (entityType === "category_group") {
    return <GroupEditor group={draft as unknown as Group} childCategories={null} canDelete={false} resubmit={resubmit} />;
  }
  const definition = { ...draft, options: draft.options ?? [], categoryIds: draft.categoryIds ?? [] };
  return (
    <AttributeDetail
      definition={definition as unknown as AttributeDefinition}
      categories={categories}
      closeHref={`/admin/changes/${changeId}`}
      canDelete={false}
      resubmit={resubmit}
    />
  );
}
