"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Pane } from "@/shared/components/rex/patterns/pane";
import { Button } from "@/shared/components/rex/ui/button";
import { Field, FieldLabel } from "@/shared/components/rex/ui/field";
import { Input } from "@/shared/components/rex/ui/input";

import { editChangeAction } from "../actions";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export function NoteResubmit({
  changeId,
  version,
  payload,
}: {
  changeId: string;
  version: number;
  payload: Record<string, unknown> | null;
}) {
  const router = useRouter();
  const [busy, startBusy] = useTransition();
  const [note, setNote] = useState(String(payload?.note ?? ""));

  const send = () =>
    startBusy(async () => {
      const { error } = await editChangeAction(changeId, version, { ...payload, note });
      if (error) return void toast.error(error);
      toast.success("Đã gửi lại, chờ duyệt.");
      router.push(`/admin/changes/${changeId}`);
    });

  return (
    <Pane title="Sửa yêu cầu" description="Chỉ sửa được ghi chú. Gửi lại để người duyệt xem.">
      <div className="flex flex-col gap-4">
        <Field>
          <FieldLabel htmlFor="ghi-chu-gui-lai" className="font-normal text-muted-foreground">Ghi chú</FieldLabel>
          <Input id="ghi-chu-gui-lai" value={note} onChange={(e) => setNote(e.target.value)} />
        </Field>
        <Button disabled={busy} onClick={send} className={`self-end ${FOCUS}`}>
          Gửi lại
        </Button>
      </div>
    </Pane>
  );
}
