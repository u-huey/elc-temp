"use server";

import { revalidatePath, revalidateTag } from "next/cache";

import { getProductByIdAction } from "@/modules/catalog/presentation/actions";
import { authHeaders, toSnakeCaseBody } from "@/shared/lib/go-api";
import { submitToIndexNow } from "@/shared/lib/indexnow";
import { BASE_URL } from "@/shared/lib/seo-schema";

import { CATALOG_ENTITIES, CONTENT_ENTITIES, PAGE_SIZE, type ChangeListParams } from "../application/changeList";
import { ROUTING_ENTITIES } from "../application/redirectDiff";
import type { ChangeDetail, ChangeSummary } from "../domain/types";

const GO_API_URL = process.env.GO_API_URL;

interface GoChange {
  id: string;
  entity_type: string;
  entity_id: string;
  action: ChangeSummary["action"];
  title: string;
  status: ChangeSummary["status"];
  version: number;
  authors: string[];
  requested_by_name: string;
  reason: string;
  can_decide: boolean;
  via?: string;
  created_at: string;
  updated_at: string;
}

interface GoChangeDetail extends GoChange {
  before: ChangeDetail["before"];
  payload: ChangeDetail["payload"];
  events: { event: string; actor_name: string; reason: string; at: string; via?: string }[];
}

function mapChange(row: GoChange): ChangeSummary {
  return {
    id: row.id,
    entityType: row.entity_type,
    entityId: row.entity_id,
    action: row.action,
    title: row.title,
    status: row.status,
    version: row.version,
    authors: row.authors,
    requestedByName: row.requested_by_name,
    reason: row.reason,
    canDecide: row.can_decide,
    viaAi: row.via === "mcp",
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

async function request(path: string, init: RequestInit = {}) {
  if (!GO_API_URL) return { res: null, error: "GO_API_URL is not configured" };
  try {
    const res = await fetch(`${GO_API_URL}${path}`, {
      ...init,
      headers: { "Content-Type": "application/json", ...(await authHeaders()) },
      cache: "no-store",
    });
    if (res.ok) return { res, error: null };
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    return { res, error: body.message || `Máy chủ trả lỗi ${res.status}` };
  } catch (error) {
    console.error("changes request error:", error);
    return { res: null, error: "Không thể kết nối máy chủ" };
  }
}

async function list(query: URLSearchParams) {
  const { res, error } = await request(`/changes?${query}`);
  if (error || !res) return { data: [] as ChangeSummary[], total: 0, error };
  const body = (await res.json()) as { items: GoChange[] | null; total: number };
  return { data: (body.items ?? []).map(mapChange), total: body.total, error: null };
}

function pageQuery({ status, page }: ChangeListParams) {
  const query = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String((page - 1) * PAGE_SIZE) });
  if (status !== "all") query.set("status", status);
  return query;
}

export async function listChangesAction(params: ChangeListParams) {
  return list(pageQuery(params));
}

export async function listMyChangesAction(params: ChangeListParams) {
  const query = pageQuery(params);
  query.set("mine", "true");
  return list(query);
}

export async function listMyOpenChangesAction(entityType: string) {
  const { data } = await list(new URLSearchParams({ mine: "true", entity_type: entityType, limit: "100" }));
  return data.filter((c) => c.status === "pending" || c.status === "rejected");
}

export async function countPendingChangesAction() {
  return (await list(new URLSearchParams({ status: "pending", limit: "1" }))).total;
}

export async function getChangeAction(id: string) {
  const { res, error } = await request(`/changes/${encodeURIComponent(id)}`);
  if (error || !res) return { data: null, error, status: res?.status ?? 0 };
  const row = (await res.json()) as GoChangeDetail;
  const data: ChangeDetail = {
    ...mapChange(row),
    before: row.before,
    payload: row.payload,
    events: row.events.map((e) => ({
      event: e.event,
      actorName: e.actor_name,
      reason: e.reason,
      at: e.at,
      viaAi: e.via === "mcp",
    })),
  };
  return { data, error: null, status: res.status };
}

async function write(id: string, path: string, method: string, body?: object) {
  const { res, error } = await request(`/changes/${encodeURIComponent(id)}${path}`, {
    method,
    body: body && JSON.stringify(body),
  });
  if (!error) revalidatePath("/admin", "layout");
  return { res, error };
}

async function publishProduct(id: string) {
  revalidatePath("/san-pham", "layout");
  revalidatePath("/", "layout");
  const { data } = await getProductByIdAction(id);
  if (data?.slug) {
    submitToIndexNow([`${BASE_URL}/san-pham/${data.slug}`]).catch((err) => console.error("IndexNow product error:", err));
  }
}

function publishCatalog() {
  revalidateTag("categories", { expire: 0 });
  revalidateTag("products", { expire: 0 });
  revalidatePath("/san-pham", "layout");
  revalidatePath("/", "layout");
}

const PUBLIC_PATH: Record<string, string> = { news: "tin-tuc", service: "dich-vu", project: "du-an", branch: "thong-tin" };

async function publishContent(id: string, type: string) {
  revalidateTag("projects", { expire: 0 });
  revalidateTag("news", { expire: 0 });
  publishCatalog();
  const path = PUBLIC_PATH[type];
  if (!path) return;
  const { data } = await getChangeAction(id);
  if (!data || data.action === "delete") return;
  const next = { ...data.before, ...data.payload } as { slug?: string; is_published?: boolean };
  if (next.slug && next.is_published) {
    submitToIndexNow([`${BASE_URL}/${path}/${next.slug}`]).catch((err) => console.error("IndexNow content error:", err));
  }
}

export async function approveChangeAction(id: string, version: number) {
  const { res, error } = await write(id, "/approve", "POST", { version });
  if (!error) {
    const change = (await res?.json().catch(() => null)) as GoChange | null;
    if (change?.entity_type === "product") await publishProduct(change.entity_id);
    else if (change && (CATALOG_ENTITIES.has(change.entity_type) || change.entity_type === "faq_order")) publishCatalog();
    else if (change && CONTENT_ENTITIES.has(change.entity_type)) await publishContent(id, change.entity_type);
    else if (change && ROUTING_ENTITIES.has(change.entity_type)) revalidatePath("/", "layout");
  }
  return { error };
}

export async function rejectChangeAction(id: string, version: number, reason: string) {
  const { error } = await write(id, "/reject", "POST", { version, reason });
  return { error };
}

export async function editChangeAction(id: string, version: number, payload: object | null) {
  const { error } = await write(id, "", "PUT", { version, payload: payload && toSnakeCaseBody(payload) });
  return { error };
}

export async function withdrawChangeAction(id: string) {
  const { error } = await write(id, "/withdraw", "POST");
  return { error };
}
