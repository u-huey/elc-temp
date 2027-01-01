"use client";

import type { ColumnDef } from "@tanstack/react-table";

import { type DataTablePage, DataTable } from "@/shared/components/rex/patterns/data-table";
import { Badge } from "@/shared/components/rex/ui/badge";
import { ItemActions, ItemContent, ItemDescription, ItemTitle } from "@/shared/components/rex/ui/item";
import { formatDateTime } from "@/shared/lib/format";

import { ACTION_LABEL, changeListHref, ENTITY_LABEL, STATUS_LABEL, VIA_AI_LABEL, type ChangeListParams } from "../../application/changeList";
import type { ChangeSummary } from "../../domain/types";

const kind = (c: ChangeSummary) => ENTITY_LABEL[c.entityType] ?? c.entityType;

const columns: ColumnDef<ChangeSummary>[] = [
  {
    id: "noi-dung",
    header: "Nội dung",
    cell: ({ row }) => (
      <span className="flex min-w-0 flex-col">
        <span className="truncate" title={row.original.title}>{row.original.title}</span>
        <span className="truncate text-xs text-muted-foreground">{kind(row.original)}</span>
      </span>
    ),
  },
  {
    id: "hanh-dong",
    header: "Hành động",
    meta: { width: 128 },
    cell: ({ row }) => (
      <Badge variant="secondary" className="font-normal">{ACTION_LABEL[row.original.action]}</Badge>
    ),
  },
  {
    id: "nguoi-gui",
    header: "Người gửi",
    meta: { width: 176 },
    cell: ({ row }) => (
      <span className="flex min-w-0 items-center gap-2">
        <span className="truncate" title={row.original.requestedByName}>{row.original.requestedByName}</span>
        {row.original.viaAi && <Badge variant="outline" className="font-normal">{VIA_AI_LABEL}</Badge>}
      </span>
    ),
  },
  {
    id: "luc",
    header: "Cập nhật",
    meta: { width: 168 },
    cell: ({ row }) => (
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{formatDateTime(row.original.updatedAt)}</span>
    ),
  },
];

const statusColumn: ColumnDef<ChangeSummary> = {
  id: "trang-thai",
  header: "Trạng thái",
  meta: { width: 128 },
  cell: ({ row }) => (
    <Badge variant="outline" className="font-normal">{STATUS_LABEL[row.original.status]}</Badge>
  ),
};

export function ChangeTable({
  rows,
  base,
  params,
  pagination,
  showStatus = false,
}: {
  rows: ChangeSummary[];
  base: string;
  params: ChangeListParams;
  pagination: DataTablePage;
  showStatus?: boolean;
}) {
  return (
    <DataTable
      label="Yêu cầu thay đổi"
      columns={showStatus ? [...columns, statusColumn] : columns}
      data={rows}
      getRowId={(c) => c.id}
      rowHref={(c) => `/admin/changes/${c.id}`}
      rowOpensPage
      pagination={pagination}
      pageHref={(page) => changeListHref(base, { ...params, page })}
      renderItem={(c) => (
        <>
          <ItemContent className="min-w-0 gap-0.5">
            <ItemTitle className="w-full min-w-0 font-normal">
              <span className="truncate" title={c.title}>{c.title}</span>
            </ItemTitle>
            <ItemDescription className="line-clamp-2 text-xs">
              {kind(c)} · {showStatus ? STATUS_LABEL[c.status] : c.requestedByName} · <span className="font-mono">{formatDateTime(c.updatedAt)}</span>
            </ItemDescription>
          </ItemContent>
          <ItemActions>
            {c.viaAi && <Badge variant="outline" className="font-normal">{VIA_AI_LABEL}</Badge>}
            <Badge variant="secondary" className="font-normal">{ACTION_LABEL[c.action]}</Badge>
          </ItemActions>
        </>
      )}
    />
  );
}
