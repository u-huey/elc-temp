"use server";

import { isRequestId, safeRedirectUrl } from "../domain/consent";
import { callMcp } from "../infrastructure/mcpApi";
import { FAILURE_TEXT } from "./failureText";

export type Decision = "approve" | "deny";
export type DecisionResult = { redirectUrl: string; error: null } | { redirectUrl: null; error: string };

export async function decideRequestAction(id: string, decision: Decision): Promise<DecisionResult> {
  if (!isRequestId(id) || (decision !== "approve" && decision !== "deny")) {
    return { redirectUrl: null, error: FAILURE_TEXT.gone.detail };
  }
  const { body, failure } = await callMcp("POST", `/requests/${id}/${decision}`);
  if (failure) return { redirectUrl: null, error: FAILURE_TEXT[failure].detail };
  const redirectUrl = safeRedirectUrl((body as { redirect_url?: unknown } | null)?.redirect_url);
  if (!redirectUrl) {
    return { redirectUrl: null, error: "Địa chỉ quay về không an toàn nên trang không mở. Báo kỹ thuật ELC." };
  }
  return { redirectUrl, error: null };
}
