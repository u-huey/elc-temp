export type AttributeDataType = "number" | "text" | "boolean" | "select" | "multiselect";

export interface AttributeDefinition {
  id: string;
  categoryIds: string[];
  code: string;
  name: string;
  // groupLabel sections the admin form / PDP display (e.g. "Dàn lạnh" /
  // "Dàn nóng" / null = chung).
  groupLabel?: string | null;
  dataType: AttributeDataType;
  unit?: string | null;
  // Only meaningful for dataType = "select" | "multiselect".
  options: string[];
  orderIndex: number;
  isRequired: boolean;
  createdAt: string;
  updatedAt: string;
  deletedAt: string | null;
}

export interface CreateAttributeDefinitionInput {
  code: string;
  name: string;
  groupLabel?: string | null;
  dataType: AttributeDataType;
  unit?: string | null;
  options?: string[];
  orderIndex?: number;
  isRequired?: boolean;
  categoryIds?: string[];
}

// code/dataType are immutable after creation (see the Go domain entity's
// Update method doc comment) — changing either would orphan existing
// product_attribute_values rows with a mismatched type/scope.
export interface UpdateAttributeDefinitionInput {
  id: string;
  name?: string;
  groupLabel?: string | null;
  unit?: string | null;
  options?: string[];
  orderIndex?: number;
  isRequired?: boolean;
  categoryIds?: string[];
}

export interface AttributeDefinitionFilter {
  categoryId?: string;
  // IncludeGlobal also returns definitions attached to zero categories
  // (global, applies everywhere) alongside the categoryId filter's matches.
  includeGlobal?: boolean;
  includeDeleted?: boolean;
}
