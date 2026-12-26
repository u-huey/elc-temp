"use server";

import { revalidatePath } from "next/cache";

import { authHeaders } from "@/shared/lib/go-api";

import { DELETED_KINDS, type DeletedKind, type DeletedRow } from "../application/deletedKinds";
import { isPending } from "./pending";

interface GoRow {
  id: string;
  name?: string;
  title?: string;
  deleted_at: string | null;
}

async function request(kind: DeletedKind, path: string, method = "GET") {
  const api = process.env.GO_API_URL;
  if (!api || !Object.hasOwn(DELETED_KINDS, kind)) return { res: null, error: "Không gọi được máy chủ" };
  try {
    const res = await fetch(`${api}/${DELETED_KINDS[kind].api}${path}`, { method, headers: await authHeaders(), cache: "no-store" });
    if (res.ok) return { res, error: null };
    const body = (await res.json().catch(() => ({}))) as { message?: string };
    return { res: null, error: body.message || `Máy chủ trả lỗi ${res.status}` };
  } catch (error) {
    console.error("deleted request error:", error);
    return { res: null, error: "Không thể kết nối máy chủ" };
  }
}

export async function getDeletedAction(kind: DeletedKind): Promise<{ data: DeletedRow[]; error: string | null }> {
  const { res, error } = await request(kind, "?include_deleted=true");
  if (!res) return { data: [], error };
  const rows = ((await res.json()) as GoRow[] | null) ?? [];
  const data = rows
    .flatMap((r) => (r.deleted_at ? [{ id: r.id, name: r.name ?? r.title ?? r.id, deletedAt: r.deleted_at }] : []))
    .sort((a, b) => b.deletedAt.localeCompare(a.deletedAt));
  return { data, error: null };
}

export async function restoreDeletedAction(kind: DeletedKind, id: string) {
  const { res, error } = await request(kind, `/${encodeURIComponent(id)}/restore`, "POST");
  if (!res) return { error, pending: false };
  const pending = await isPending(res);
  revalidatePath(DELETED_KINDS[kind].list);
  if (!pending) revalidatePath("/", "layout");
  return { error: null, pending };
}
