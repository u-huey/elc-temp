import { URL_STATUS_LABEL, type UrlStatus } from "@/modules/redirect/domain/types";

import type { ChangeData } from "../domain/types";
import type { FieldDiff } from "./diff";

export const ROUTING_ENTITIES = new Set(["redirect_release", "url_decision"]);

export type ReleaseRow = { from: string; action: string; to: string; current: string; note: string; viaAi: boolean };

type Draft = {
  from_path: string;
  action: "upsert" | "delete";
  to_path: string;
  is_active: boolean;
  note: string;
  restored_from: number | null;
  current: { to_path: string; is_active: boolean } | null;
  via?: string;
};

const EMPTY = "—";
const off = (active: boolean) => (active ? "" : " (tắt)");

export function releaseRows(before: ChangeData): ReleaseRow[] {
  return ((before?.drafts ?? []) as Draft[]).map((d) => {
    const remove = d.action === "delete";
    const verb = remove ? "Xoá" : `${d.current ? "Sửa" : "Thêm"}${off(d.is_active)}`;
    return {
      from: d.from_path,
      action: d.restored_from === null ? verb : `${verb} · khôi phục bản ${d.restored_from}`,
      to: remove ? EMPTY : d.to_path,
      current: d.current ? `${d.current.to_path}${off(d.current.is_active)}` : EMPTY,
      note: d.note,
      viaAi: d.via === "mcp",
    };
  });
}

export function urlDecisionRows(before: ChangeData, payload: ChangeData): FieldDiff[] {
  const status = URL_STATUS_LABEL[before?.status as UrlStatus] ?? EMPTY;
  const note = String(before?.note || EMPTY);
  return [
    {
      key: "decision",
      label: "Quyết định",
      before: before?.keep_gone ? `${status} · giữ 410` : status,
      after: payload?.decision === "gone" ? "Gỡ 410" : "Hoàn tác quyết định gỡ",
    },
    { key: "note", label: "Ghi chú", before: note, after: String(payload?.note || note) },
  ];
}
