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
