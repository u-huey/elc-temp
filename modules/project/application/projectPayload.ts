import { toSnakeCaseBody } from "@/shared/lib/go-api";

import { EMPTY_FACTS, type ProjectFacts } from "../domain";

export interface GoFactsResponse {
  province: string;
  ward: string;
  completed_precision: ProjectFacts["completedPrecision"];
  client_kind: ProjectFacts["clientKind"];
  client_consent_at: string | null;
  client_consent_note: string;
  indoor_units: number | null;
  capacity_hp: number | null;
  airflow_m3h: number | null;
  area_m2: number | null;
  floors: number | null;
  duration_days: number | null;
  warranty_months: number | null;
  brands: string[] | null;
}

export function mapGoFacts(f: GoFactsResponse | undefined | null): ProjectFacts {
  if (!f) return { ...EMPTY_FACTS };
  return {
    province: f.province ?? "",
    ward: f.ward ?? "",
    completedPrecision: f.completed_precision ?? "unknown",
    clientKind: f.client_kind ?? null,
    clientConsentAt: f.client_consent_at ?? null,
    clientConsentNote: f.client_consent_note ?? "",
    indoorUnits: f.indoor_units ?? null,
    capacityHp: f.capacity_hp ?? null,
    airflowM3h: f.airflow_m3h ?? null,
    areaM2: f.area_m2 ?? null,
    floors: f.floors ?? null,
    durationDays: f.duration_days ?? null,
    warrantyMonths: f.warranty_months ?? null,
    brands: f.brands ?? [],
  };
}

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
