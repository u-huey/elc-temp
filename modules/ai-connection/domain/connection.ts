export interface AiConnection {
  id: string;
  clientName: string;
  redirectHost: string;
  scopes: string[];
  userName: string;
  role: string;
  mine: boolean;
  createdAt: string;
  lastUsedAt: string | null;
}

const isDate = (value: unknown): value is string => typeof value === "string" && !Number.isNaN(Date.parse(value));
const text = (value: unknown) => (typeof value === "string" ? value : "");

function parseConnection(value: unknown): AiConnection | null {
  const row = value as Record<string, unknown> | null;
  if (!row || typeof row.id !== "string" || typeof row.redirect_host !== "string" || !isDate(row.created_at)) return null;
  return {
    id: row.id,
    clientName: text(row.client_name),
    redirectHost: row.redirect_host,
    scopes: Array.isArray(row.scopes) ? row.scopes.filter((scope) => typeof scope === "string") : [],
    userName: text(row.user_name),
    role: text(row.role),
    mine: row.mine === true,
    createdAt: row.created_at,
    lastUsedAt: isDate(row.last_used_at) ? row.last_used_at : null,
  };
}

export function parseConnections(body: unknown): AiConnection[] | null {
  const items = (body as { items?: unknown } | null)?.items ?? [];
  if (!body || !Array.isArray(items)) return null;
  const connections = items.map(parseConnection);
  return connections.every((connection) => connection !== null) ? connections : null;
}
