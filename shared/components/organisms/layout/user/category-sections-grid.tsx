"use client";

import type { ProductWithRelations } from "@/modules/catalog/domain";

export type CategorySectionData = {
  categoryId: string;
  categoryName: string;
  categorySlug: string;
  groupId: string | null;
  groupName: string | null;
  groupSlug: string | null;
  initialProducts: ProductWithRelations[];
  totalCount: number;
};
