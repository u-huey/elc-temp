import { authHeaders } from "@/shared/lib/go-api";

import type { ChangeAction, ChangeStatus, OpenChange } from "../domain/types";

interface GoChangeSummary {
  id: string;
  status: ChangeStatus;
  action: ChangeAction;
  requested_by_name: string;
  reason: string;
  authors: string[];
}

const UNKNOWN: OpenChange = { id: "", status: "pending", action: "update", requestedByName: "", authors: [], reason: "", unknown: true };

export async function getOpenChange(entityType: string, entityId: string): Promise<OpenChange | null> {
  const api = process.env.GO_API_URL;
  if (!api) return null;
  try {
    const params = new URLSearchParams({ entity_type: entityType, entity_id: entityId, limit: "1" });
    const res = await fetch(`${api}/changes?${params}`, { headers: await authHeaders(), cache: "no-store" });
    if (res.status === 404) return null;
    if (!res.ok) return UNKNOWN;
    const [row] = ((await res.json()) as { items?: GoChangeSummary[] }).items ?? [];
    if (row?.status !== "pending" && row?.status !== "rejected") return null;
    return { id: row.id, status: row.status, action: row.action, requestedByName: row.requested_by_name, authors: row.authors, reason: row.reason };
  } catch (error) {
    console.error("getOpenChange error:", error);
    return UNKNOWN;
  }
}
