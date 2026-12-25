"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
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
import { Button, buttonVariants } from "@/shared/components/rex/ui/button";
import { cn } from "@/shared/lib/utils";

import type { ChangeAction } from "../../domain/types";
import { editChangeAction, withdrawChangeAction } from "../actions";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export function ChangeAuthorActions({
  id,
  version,
  action,
  editable,
}: {
  id: string;
  version: number;
  action: ChangeAction;
  editable: boolean;
}) {
  const router = useRouter();
  const [busy, startBusy] = useTransition();
  const [confirming, setConfirming] = useState(false);
  const removing = action === "delete" || action === "restore";

  const run = (call: () => Promise<{ error: string | null }>, done: string) =>
    startBusy(async () => {
      const { error } = await call();
      setConfirming(false);
      if (error) toast.error(error);
      else toast.success(done);
      router.refresh();
    });

  return (
    <div className="flex justify-end gap-2 px-3 py-2">
      <Button
        variant="ghost"
        disabled={busy}
        onClick={() => setConfirming(true)}
        className={cn("mr-auto text-destructive hover:text-destructive", FOCUS)}
      >
        Rút yêu cầu
      </Button>
      {removing ? (
        <Button
          variant="secondary"
          disabled={busy}
          onClick={() => run(() => editChangeAction(id, version, null), "Đã gửi lại, chờ duyệt.")}
          className={FOCUS}
        >
          Gửi lại
        </Button>
      ) : (
        editable && (
          <Link
            href={`/admin/changes/${id}?sua=1`}
            scroll={false}
            className={cn(buttonVariants({ variant: "secondary" }), FOCUS)}
          >
            Sửa lại
          </Link>
        )
      )}

      <AlertDialog open={confirming} onOpenChange={setConfirming}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Rút yêu cầu này?</AlertDialogTitle>
            <AlertDialogDescription>Người duyệt không thấy nó trong danh sách chờ nữa.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="secondary" className={FOCUS}>Giữ lại</AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={busy}
              onClick={() => run(() => withdrawChangeAction(id), "Đã rút yêu cầu.")}
              className={FOCUS}
            >
              Rút yêu cầu
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
