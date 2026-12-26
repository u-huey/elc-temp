"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/rex/ui/alert-dialog";
import { Button } from "@/shared/components/rex/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/shared/components/rex/ui/dialog";
import { Field, FieldError, FieldLabel } from "@/shared/components/rex/ui/field";
import { Textarea } from "@/shared/components/rex/ui/textarea";
import { cn } from "@/shared/lib/utils";

import type { ChangeAction } from "../../domain/types";
import { approveChangeAction, rejectChangeAction } from "../actions";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export function ChangeDecision({
  id,
  version,
  action,
  title,
  blocked = false,
}: {
  id: string;
  version: number;
  action: ChangeAction;
  title: string;
  blocked?: boolean;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [busy, startBusy] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [missing, setMissing] = useState(false);

  const run = (call: () => Promise<{ error: string | null }>, done: string) =>
    startBusy(async () => {
      const { error } = await call();
      setConfirming(false);
      setRejecting(false);
      if (error) toast.error(error);
      else toast.success(done);
      void queryClient.invalidateQueries({ queryKey: ["changes-pending-count"] });
      router.refresh();
    });

  const approve = () => run(() => approveChangeAction(id, version), "Đã duyệt.");
  const reject = () => {
    if (!reason.trim()) return setMissing(true);
    run(() => rejectChangeAction(id, version, reason.trim()), "Đã trả về.");
  };

  return (
    <div className="flex justify-end gap-2 px-3 py-2">
      <Button
        variant="secondary"
        disabled={busy}
        onClick={() => setRejecting(true)}
        className={cn("flex-1 sm:flex-none", FOCUS)}
      >
        Trả về
      </Button>
      <Button
        disabled={busy || blocked}
        onClick={() => (action === "delete" ? setConfirming(true) : approve())}
        className={cn("flex-1 sm:flex-none", FOCUS)}
      >
        {busy ? "Đang gửi…" : "Duyệt"}
      </Button>

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Duyệt xoá “{title}”?</AlertDialogTitle>
            <AlertDialogDescription>Nội dung biến khỏi web ngay khi duyệt.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="secondary" className={FOCUS}>Giữ lại</AlertDialogCancel>
            <Button variant="destructive" disabled={busy} onClick={approve} className={FOCUS}>
              Duyệt xoá
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={rejecting} onOpenChange={setRejecting}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Trả về yêu cầu</DialogTitle>
            <DialogDescription>Người soạn đọc lý do này để sửa.</DialogDescription>
          </DialogHeader>
          <Field data-invalid={missing || undefined}>
            <FieldLabel htmlFor="reject-reason">Cần sửa gì</FieldLabel>
            <Textarea
              id="reject-reason"
              value={reason}
              aria-invalid={missing || undefined}
              onChange={(e) => {
                setReason(e.target.value);
                setMissing(false);
              }}
            />
            {missing && <FieldError>Nhập lý do trả về.</FieldError>}
          </Field>
          <DialogFooter>
            <Button variant="secondary" onClick={() => setRejecting(false)} className={FOCUS}>Đóng</Button>
            <Button disabled={busy} onClick={reject} className={FOCUS}>Trả về</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
