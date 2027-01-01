import { authHeaders } from "@/shared/lib/go-api";

const TIMEOUT_MS = 10_000;

export type McpFailure = "gone" | "off" | "signed-out" | "forbidden" | "refused" | "unavailable";
export type McpResult = { body: unknown; failure: null } | { body: null; failure: McpFailure };

async function failureOf(res: Response): Promise<McpFailure> {
  if (res.status === 400) return "refused";
  if (res.status === 401) return "signed-out";
  if (res.status === 403) return "forbidden";
  if (res.status === 409 || res.status === 410) return "gone";
  if (res.status === 503) return "off";
  if (res.status !== 404) return "unavailable";
  const body = (await res.json().catch(() => null)) as { code?: unknown } | null;
  return typeof body?.code === "string" ? "gone" : "off";
}

export async function callMcp(method: "GET" | "POST" | "DELETE", path: string, body?: object): Promise<McpResult> {
  const base = process.env.GO_API_URL;
  if (!base) return { body: null, failure: "unavailable" };
  try {
    const res = await fetch(`${base}/admin/mcp${path}`, {
      method,
      headers: { ...(await authHeaders()), ...(body && { "Content-Type": "application/json" }) },
      body: body && JSON.stringify(body),
      cache: "no-store",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      console.warn(`[mcp] ${method} -> ${res.status}`);
      return { body: null, failure: await failureOf(res) };
    }
    return { body: res.status === 204 ? null : await res.json(), failure: null };
  } catch (error) {
    console.warn(`[mcp] ${method} failed:`, error instanceof Error ? error.name : "unknown");
    return { body: null, failure: "unavailable" };
  }
}
