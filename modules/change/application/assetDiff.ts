import type { ChangeAction, ChangeData } from "../domain/types";
import { outsidePlace } from "../domain/elcAddress";
import { type Asset, collectAssets } from "./assets";
import { fieldLabel } from "./catalogDiff";

export type AssetChange = {
  kind: Asset["kind"];
  field: string;
  how: "added" | "removed" | "retargeted" | "reworded";
  before: Asset | null;
  after: Asset | null;
  outside: string | null;
};

type Row = Record<string, unknown>;
type Draft = { from_path: string; action: string; to_path: string; is_active: boolean; current: { to_path: string; is_active: boolean } | null };

const CONTACT_LINK: Record<string, string> = {
  phone: "tel:",
  email: "mailto:",
  zalo: "https://zalo.me/",
  messenger: "https://m.me/",
  facebook: "https://facebook.com/",
};

function contactAssets(data: Row): Asset[] {
  const value = String(data.value ?? "").trim();
  if (!value) return [];
  const url = value.startsWith("http") ? value : (CONTACT_LINK[String(data.type)] ?? "") + value.replaceAll(" ", "");
  return [{ kind: "link", field: fieldLabel("contact", "value"), url, text: "", single: true }];
}

function assetsOf(entity: string, data: Row): Asset[] {
  return entity === "contact" ? contactAssets(data) : collectAssets(data, (key) => fieldLabel(entity, key));
}

function releaseSides(data: ChangeData): [Asset[], Asset[]] {
  const drafts = (data?.drafts ?? []) as Draft[];
  const target = (draft: Draft, url?: string): Asset[] =>
    url ? [{ kind: "link", field: `Chuyển hướng ${draft.from_path}`, url, text: "", single: true }] : [];
  return [
    drafts.flatMap((draft) => target(draft, draft.current?.is_active ? draft.current.to_path : "")),
    drafts.flatMap((draft) => target(draft, draft.action !== "delete" && draft.is_active ? draft.to_path : "")),
  ];
}

function sides(entity: string, action: ChangeAction, before: ChangeData, payload: ChangeData): [Asset[], Asset[]] {
  if (entity === "redirect_release") return releaseSides(before);
  const now = assetsOf(entity, before ?? {});
  if (action === "delete") return [now, []];
  if (action === "restore") return [[], now];
  const unsent = (key: string, value: unknown) => entity === "product" && value === null && key !== "description";
  const sent = Object.entries(payload ?? {}).filter(([key, value]) => !unsent(key, value));
  const revives = action === "create" && !!before?.deleted_at;
  return [revives ? [] : now, assetsOf(entity, { ...before, ...Object.fromEntries(sent) })];
}

const PAIRS: [AssetChange["how"], (a: Asset, b: Asset) => boolean][] = [
  ["retargeted", (a, b) => a.kind === "link" && a.text !== "" && a.text === b.text],
  ["retargeted", (a, b) => a.url === b.url && a.text === b.text],
  ["retargeted", (a, b) => a.text !== "" && a.text === b.text],
  ["reworded", (a, b) => a.url === b.url],
  ["retargeted", (a, b) => !!a.single && !!b.single],
];

export function assetChanges(entity: string, action: ChangeAction, before: ChangeData, payload: ChangeData): AssetChange[] {
  let [olds, news] = sides(entity, action, before, payload);
  const changes: AssetChange[] = [];
  const add = (how: AssetChange["how"], old: Asset | null, next: Asset | null) => {
    const { kind, field } = (next ?? old)!;
    changes.push({ kind, field, how, before: old, after: next, outside: next && outsidePlace(next.url) });
  };
  for (const [how, same] of PAIRS) {
    olds = olds.filter((old) => {
      const match = news.find((next) => next.kind === old.kind && next.field === old.field && same(old, next));
      if (!match) return true;
      news = news.filter((next) => next !== match);
      if (old.url !== match.url || old.text !== match.text) add(how, old, match);
      return false;
    });
  }
  olds.forEach((old) => add("removed", old, null));
  news.forEach((next) => add("added", null, next));
  return changes.sort((a, b) => Number(!!b.outside) - Number(!!a.outside));
}
