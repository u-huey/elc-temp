// What the router answers for one request: 03-thiet-ke.md, "Quyết định cho một request".
import type { StaticRoutes } from "./static-routes";
import { isExternal, routeKey, withQuery, type RoutingTable } from "./table";

export type Verdict =
  | { decision: 308; target: string }
  | { decision: 410 }
  | { decision: 404 }
  | { decision: "pass"; reason: "static" | "live" | "unknown" }
  | { decision: "pass"; reason: "target-not-found"; wanted: string };

// Scanners' paths: answered without rendering a page, and only after the table (ADR 0003).
export const isProbe = (key: string): boolean => {
  const path = key.toLowerCase();
  if (path.startsWith("/.well-known/")) return false;
  return /\.(?:php|env)$/.test(path) || path.includes("/.git/") || path.startsWith("/wp-");
};

export const inTable = (table: RoutingTable, key: string) =>
  table.live.has(key) || table.redirects.has(key) || table.gone.has(key);

// A redirect is only worth sending to somewhere that answers.
function reaches(table: RoutingTable, statics: StaticRoutes, target: string): boolean {
  if (isExternal(target)) return true;
  const key = routeKey(target.split(/[?#]/)[0]);
  return table.live.has(key) || statics.has(key);
}

export function decide(table: RoutingTable, statics: StaticRoutes, pathname: string, search: string): Verdict {
  const key = routeKey(pathname);
  if (statics.has(key)) return { decision: "pass", reason: "static" };

  if (table.live.has(key)) return { decision: "pass", reason: "live" };
  const target = table.redirects.get(key);
  if (target !== undefined) {
    if (!reaches(table, statics, target)) return { decision: "pass", reason: "target-not-found", wanted: target };
    return { decision: 308, target: withQuery(target, search) };
  }
  if (table.gone.has(key)) return { decision: 410 };
  if (isProbe(key)) return { decision: 404 };
  return { decision: "pass", reason: "unknown" };
}

/** Redirect sources and gone rows that a static route hides. */
export function shadowed(table: RoutingTable, statics: StaticRoutes): string[] {
  return [...table.redirects.keys(), ...table.gone].filter((key) => statics.has(key));
}
