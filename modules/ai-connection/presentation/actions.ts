"use server";

import { revalidatePath } from "next/cache";

import { isMcpId, safeRedirectUrl } from "../domain/consent";
import { callMcp } from "../infrastructure/mcpApi";
import { FAILURE_TEXT } from "./failureText";

export type Decision = "approve" | "deny";
export type DecisionResult = { redirectUrl: string; error: null } | { redirectUrl: null; error: string };

export async function decideRequestAction(id: string, decision: Decision, allowWrite = false): Promise<DecisionResult> {
  if (!isMcpId(id) || (decision !== "approve" && decision !== "deny")) {
    return { redirectUrl: null, error: FAILURE_TEXT.gone.detail };
  }
  const { body, failure } = await callMcp(
    "POST",
    `/requests/${id}/${decision}`,
    decision === "approve" && allowWrite === true ? { allow_write: true } : undefined,
  );
  if (failure) return { redirectUrl: null, error: FAILURE_TEXT[failure].detail };
  const redirectUrl = safeRedirectUrl((body as { redirect_url?: unknown } | null)?.redirect_url);
  if (!redirectUrl) {
    return { redirectUrl: null, error: "Địa chỉ quay về không an toàn nên trang không mở. Báo kỹ thuật ELC." };
  }
  return { redirectUrl, error: null };
}

export async function disconnectAction(id: string): Promise<{ error: string | null }> {
  if (!isMcpId(id)) return { error: FAILURE_TEXT.unavailable.detail };
  const { failure } = await callMcp("DELETE", `/connections/${id}`);
  if (failure && failure !== "gone") return { error: FAILURE_TEXT[failure].detail };
  revalidatePath("/admin/ket-noi");
  return { error: null };
}
