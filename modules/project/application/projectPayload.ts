import { toSnakeCaseBody } from "@/shared/lib/go-api";

import type { ProjectFacts } from "../domain";
import type { GoFactsResponse } from "./projectFacts";

function toGoFacts(f: ProjectFacts): GoFactsResponse {
  return {
    province: f.province,
    ward: f.ward,
    completed_precision: f.completedPrecision,
    client_kind: f.clientKind,
    client_consent_at: f.clientConsentAt,
    client_consent_note: f.clientConsentNote,
    indoor_units: f.indoorUnits,
    capacity_hp: f.capacityHp,
    airflow_m3h: f.airflowM3h,
    area_m2: f.areaM2,
    floors: f.floors,
    duration_days: f.durationDays,
    warranty_months: f.warrantyMonths,
    brands: f.brands,
  };
}

function toGoCategoryConditions(
  categories: { id: string; condition: "new" | "used" }[] | undefined,
): { category_id: string; condition: string }[] {
  return (categories ?? []).map((c) => ({ category_id: c.id, condition: c.condition }));
}

export function toProjectBody<T extends { categories?: { id: string; condition: "new" | "used" }[]; facts?: ProjectFacts }>(input: T) {
  const { categories, facts, ...rest } = input;
  return {
    ...toSnakeCaseBody(rest),
    ...(categories !== undefined ? { categories: toGoCategoryConditions(categories) } : {}),
    ...(facts ? { facts: toGoFacts(facts) } : {}),
  };
}
