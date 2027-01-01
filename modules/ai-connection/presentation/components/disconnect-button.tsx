"use client";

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

import { disconnectAction } from "../actions";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export function DisconnectButton({ id, name }: { id: string; name: string }) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const disconnect = () =>
    startTransition(async () => {
      const result = await disconnectAction(id).catch(() => ({ error: "Chưa ngắt được. Kiểm tra mạng rồi thử lại." }));
      setOpen(false);
      if (result.error) toast.error(result.error);
      else toast.success("Đã ngắt kết nối");
    });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <Button variant="secondary" size="sm" className={FOCUS} aria-label={`Ngắt ${name}`} onClick={() => setOpen(true)}>
        Ngắt
      </Button>
      <AlertDialogContent size="sm">
        <AlertDialogHeader>
          <AlertDialogTitle>Ngắt kết nối này?</AlertDialogTitle>
          <AlertDialogDescription className="break-words">
            {name} sẽ không đọc được dữ liệu ELC nữa. Muốn dùng lại thì kết nối lại từ đầu.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant="secondary" className={FOCUS}>Giữ lại</AlertDialogCancel>
          <Button variant="destructive" className={FOCUS} disabled={pending} onClick={disconnect}>
            {pending ? "Đang ngắt" : "Ngắt kết nối"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
