import { toSnakeCaseBody } from "@/shared/lib/go-api";

import type { AttributeValueInput, ProductOptionInput, ProductVariantInput } from "../domain";

function toGoOptionsPayload(options: ProductOptionInput[] | undefined) {
  if (!options) return undefined;
  return options.map((o) => ({ name: o.name, values: o.values }));
}

function toGoVariantsPayload(variants: ProductVariantInput[] | undefined) {
  if (!variants) return undefined;
  return variants.map((v) => ({
    mpn: v.mpn,
    sku: v.sku || undefined,
    gtin: v.gtin || undefined,
    is_default: v.isDefault ?? false,
    is_component_only: v.isComponentOnly ?? false,
    stock_status: v.stockStatus,
    original_price: v.originalPrice,
    sale_price: v.salePrice ?? undefined,
    discount_percent: v.discountPercent ?? 0,
    weight: v.weight ?? undefined,
    is_active: v.isActive ?? true,
    order_index: v.orderIndex ?? 0,
    option_selections: (v.optionSelections ?? []).map((s) => ({
      option_name: s.optionName,
      value: s.value,
    })),
    components: (v.components ?? []).map((c) => ({
      component_index: c.componentIndex,
      quantity: c.quantity,
      role: c.role || undefined,
    })),
  }));
}
function toGoAttributeValuesPayload(values: AttributeValueInput[] | undefined) {
  if (!values) return undefined;
  return values
    .filter(
      (v) =>
        (v.valueText ?? "") !== "" ||
        v.valueNumber != null ||
        v.valueBoolean != null ||
        (v.valueOptions && v.valueOptions.length > 0),
    )
    .map((v) => ({
      attribute_definition_id: v.attributeDefinitionId,
      value_text: v.valueText ?? undefined,
      value_number: v.valueNumber ?? undefined,
      value_boolean: v.valueBoolean ?? undefined,
      value_options: v.valueOptions ?? undefined,
    }));
}

interface ProductBodyInput {
  options?: ProductOptionInput[];
  variants?: ProductVariantInput[];
  attributeValues?: AttributeValueInput[];
}

export function toProductBody({ options, variants, attributeValues, ...rest }: ProductBodyInput & object) {
  return {
    ...toSnakeCaseBody(rest),
    options: toGoOptionsPayload(options),
    variants: toGoVariantsPayload(variants),
    attribute_values: toGoAttributeValuesPayload(attributeValues),
  };
}
