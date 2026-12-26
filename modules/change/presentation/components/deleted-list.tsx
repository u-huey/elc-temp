"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/shared/components/rex/ui/button";
import { Item, ItemActions, ItemContent, ItemDescription, ItemGroup, ItemTitle } from "@/shared/components/rex/ui/item";

import type { DeletedKind, DeletedRow } from "../../application/deletedKinds";
import { restoreDeletedAction } from "../deleted";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

const day = new Intl.DateTimeFormat("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Ho_Chi_Minh" });

export function DeletedList({ kind, rows, waiting }: { kind: DeletedKind; rows: DeletedRow[]; waiting: string[] }) {
  const router = useRouter();
  const [busyId, setBusyId] = useState<string | null>(null);
  const [, startTransition] = useTransition();

  const restore = (row: DeletedRow) => {
    setBusyId(row.id);
    startTransition(async () => {
      const res = await restoreDeletedAction(kind, row.id);
      setBusyId(null);
      if (res.error) return void toast.error(`Chưa khôi phục được: ${res.error}`);
      toast.success(res.pending ? "Đã gửi yêu cầu khôi phục, chờ duyệt." : `Đã khôi phục “${row.name}”`);
      router.refresh();
    });
  };

  return (
    <ItemGroup className="gap-2">
      {rows.map((row) => (
        <Item key={row.id} variant="muted" className="min-w-0 flex-wrap @sm:flex-nowrap">
          <ItemContent className="min-w-0 gap-0.5">
            <ItemTitle className="line-clamp-2 w-full font-normal [overflow-wrap:anywhere]">{row.name}</ItemTitle>
            <ItemDescription className="text-xs">Xoá ngày {day.format(new Date(row.deletedAt))}</ItemDescription>
          </ItemContent>
          <ItemActions className="basis-full justify-end @sm:ml-auto @sm:basis-auto">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className={FOCUS}
              disabled={busyId !== null || waiting.includes(row.id)}
              onClick={() => restore(row)}
            >
              {busyId === row.id ? "Đang khôi phục…" : waiting.includes(row.id) ? "Đang chờ duyệt" : "Khôi phục"}
            </Button>
          </ItemActions>
        </Item>
      ))}
    </ItemGroup>
  );
}
