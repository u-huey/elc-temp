export interface ConsentRequest {
  clientName: string;
  redirectHost: string;
  scopes: string[];
  expiresAt: string;
}

export interface ScopeText {
  label: string;
  detail: string;
}

const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export const WRITE_SCOPE = "elc.write";

const SCOPE_TEXT: Record<string, ScopeText> = {
  "elc.read": {
    label: "Chỉ đọc",
    detail:
      "Xem báo cáo, sản phẩm, bài viết và yêu cầu chỉnh sửa. Không sửa, không xoá được gì. Không thấy tên, điện thoại, email của khách.",
  },
  [WRITE_SCOPE]: {
    label: "Gửi đề xuất",
    detail: "Gửi đề xuất thay đổi nội dung. Web chỉ đổi khi có người duyệt.",
  },
};

const READ_BESIDE_WRITE: ScopeText = {
  label: "Đọc",
  detail: "Xem báo cáo, sản phẩm, bài viết và yêu cầu chỉnh sửa. Không thấy tên, điện thoại, email của khách.",
};

function scopeText(scope: string): ScopeText {
  return SCOPE_TEXT[scope] ?? { label: scope, detail: "Quyền này trang chưa có mô tả. Hỏi kỹ thuật trước khi cho phép." };
}

export function scopeTexts(scopes: string[]): ScopeText[] {
  const writes = scopes.includes(WRITE_SCOPE);
  return scopes.map((scope) => (writes && scope === "elc.read" ? READ_BESIDE_WRITE : scopeText(scope)));
}

export function isLoopbackHost(host: string): boolean {
  const url = `http://${host}`;
  return URL.canParse(url) && LOOPBACK_HOSTS.has(new URL(url).hostname);
}

export function safeRedirectUrl(value: unknown): string | null {
  if (typeof value !== "string" || !URL.canParse(value)) return null;
  const url = new URL(value);
  if (url.username || url.password) return null;
  const allowed = url.protocol === "https:" || (url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname));
  return allowed ? url.href : null;
}

export function isMcpId(value: unknown): value is string {
  return typeof value === "string" && /^[A-Za-z0-9_-]{1,128}$/.test(value);
}

export function parseConsentRequest(body: unknown): ConsentRequest | null {
  const row = body as Record<string, unknown> | null;
  if (!row || typeof row.redirect_host !== "string" || !row.redirect_host) return null;
  if (!Array.isArray(row.scopes) || !row.scopes.every((scope) => typeof scope === "string")) return null;
  if (typeof row.expires_at !== "string" || Number.isNaN(Date.parse(row.expires_at))) return null;
  return {
    clientName: typeof row.client_name === "string" ? row.client_name : "",
    redirectHost: row.redirect_host,
    scopes: row.scopes,
    expiresAt: row.expires_at,
  };
}
