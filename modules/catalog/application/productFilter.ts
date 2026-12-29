import type { AttributeFacet, BrandFacet, NumberBucket, PriceFacet } from "@/modules/catalog/domain";

export type Range = [string, string];
export type FilterDraft = {
  brandIds: string[];
  price: Range;
  tokens: Record<string, string[]>;
  ranges: Record<string, Range>;
};
export type FilterOption = { value: string; label: string; count: number; logoUrl?: string };
export type FilterRange = { min: number; max: number; label: string; count: number };
export type FilterSection =
  | { key: string; title: string; kind: "brand"; options: FilterOption[] }
  | { key: string; title: string; kind: "tokens"; code: string; options: FilterOption[] }
  | { key: string; title: string; kind: "price"; ranges: FilterRange[] }
  | { key: string; title: string; kind: "range"; code: string; ranges: FilterRange[] };

export const EMPTY_DRAFT: FilterDraft = { brandIds: [], price: ["", ""], tokens: {}, ranges: {} };

const HP_KEY = "attr:phan_khuc_hp";
export const OPEN_KEYS = ["price", "brand", HP_KEY];

const MILLION = 1_000_000;
const numberFormat = new Intl.NumberFormat("vi-VN");

function toRanges(buckets: NumberBucket[], scale = 1): FilterRange[] {
  const format = (value: number) => numberFormat.format(value / scale);
  return buckets.map(({ min, max, count }, index) => {
    let label = `${format(min)} – ${format(max)}`;
    if (min === max) label = format(min);
    else if (index === 0) label = `Dưới ${format(max)}`;
    else if (index === buckets.length - 1) label = `Từ ${format(min)}`;
    return { min, max, label, count };
  });
}

const byLeadingNumber = (a: FilterOption, b: FilterOption) =>
  (parseFloat(a.value.replace(",", ".")) || 0) - (parseFloat(b.value.replace(",", ".")) || 0) ||
  a.value.localeCompare(b.value, "vi");

function toOptions(attribute: AttributeFacet): FilterOption[] {
  if (attribute.dataType === "boolean") {
    return ["true", "false"].map((value) => ({
      value,
      label: value === "true" ? "Có" : "Không",
      count: attribute.options.find((option) => option.value === value)?.count ?? 0,
    }));
  }
  return attribute.options.map(({ value, count }) => ({ value, label: value, count })).sort(byLeadingNumber);
}

function attributeSection(attribute: AttributeFacet): FilterSection {
  const { code, name, groupLabel, unit, dataType } = attribute;
  const title = [name, groupLabel?.toLowerCase(), unit && `(${unit})`].filter(Boolean).join(" ");
  const base = { key: `attr:${code}`, title, code };
  if (dataType === "number") return { ...base, kind: "range", ranges: toRanges(attribute.buckets ?? []) };
  return { ...base, kind: "tokens", options: toOptions(attribute).filter((option) => option.count > 0) };
}

export function selectedCount(section: FilterSection, draft: FilterDraft): number {
  if (section.kind === "brand") return draft.brandIds.length;
  if (section.kind === "tokens") return draft.tokens[section.code]?.length ?? 0;
  const range = section.kind === "price" ? draft.price : draft.ranges[section.code];
  return range?.some(Boolean) ? 1 : 0;
}

export function filterSections(
  facets: { price: PriceFacet; brands: BrandFacet[]; attributes: AttributeFacet[] },
  applied: FilterDraft,
  total: number,
): FilterSection[] {
  const brands = facets.brands
    .filter((brand) => brand.count > 0)
    .map(({ id, name, count, logoUrl }) => ({ value: id, label: name, count, logoUrl }));
  const sections: FilterSection[] = [
    { key: "price", title: "Khoảng giá (triệu đồng)", kind: "price", ranges: toRanges(facets.price.buckets, MILLION) },
    { key: "brand", title: "Thương hiệu", kind: "brand", options: brands },
    ...facets.attributes.map(attributeSection).sort((a, b) => Number(b.key === HP_KEY) - Number(a.key === HP_KEY)),
  ];
  return sections.filter((section) => {
    const choices = "ranges" in section ? section.ranges : section.options;
    if (choices.length !== 1) return choices.length > 1;
    return choices[0].count < total || selectedCount(section, applied) > 0;
  });
}

export function filterParams(current: string, draft: FilterDraft): string {
  const params = new URLSearchParams(current);
  for (const key of [...params.keys()]) {
    if (["page", "brand_ids", "min_price", "max_price"].includes(key) || key.startsWith("attr_")) params.delete(key);
  }
  const put = (key: string, value: string) => value && params.set(key, value);
  put("brand_ids", draft.brandIds.join(","));
  put("min_price", draft.price[0]);
  put("max_price", draft.price[1]);
  for (const [code, values] of Object.entries(draft.tokens)) put(`attr_${code}`, values.join(","));
  for (const [code, [min, max]] of Object.entries(draft.ranges)) {
    put(`attr_${code}_min`, min);
    put(`attr_${code}_max`, max);
  }
  return params.toString();
}

export function countSelected(draft: FilterDraft, lockedCode?: string | null): number {
  const tokens = Object.entries(draft.tokens).filter(([code]) => code !== lockedCode);
  return (
    draft.brandIds.length +
    Number(draft.price.some(Boolean)) +
    tokens.reduce((sum, [, values]) => sum + values.length, 0) +
    Object.values(draft.ranges).filter((range) => range.some(Boolean)).length
  );
}

export function sameFilter(a: FilterDraft, b: FilterDraft): boolean {
  const canonical = (draft: FilterDraft) =>
    [...new URLSearchParams(filterParams("", draft))]
      .map(([key, value]) => `${key}=${value.split(",").sort().join(",")}`)
      .sort()
      .join("&");
  return canonical(a) === canonical(b);
}
