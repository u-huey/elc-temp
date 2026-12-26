"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Pane } from "@/shared/components/rex/patterns/pane";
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
import { Field, FieldLabel } from "@/shared/components/rex/ui/field";
import { Textarea } from "@/shared/components/rex/ui/textarea";

import type { Revision, RevisionChange } from "../../application/productRevision";
import { ProductChangeList } from "./product-change-list";
import { approveRevisionAction, discardRevisionAction, rejectRevisionAction } from "../actions";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export function ProductRevisionPane({
  productId,
  revision,
  changes,
  canDecide,
  disabled,
}: {
  productId: string;
  revision: Revision;
  changes: RevisionChange[];
  canDecide: boolean;
  disabled: boolean;
}) {
  const router = useRouter();
  const [pending, startPending] = useTransition();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState("");
  const [discarding, setDiscarding] = useState(false);
  const waiting = revision.status === "pending";

  function decide(action: () => Promise<{ error: string | null }>, done: string) {
    startPending(async () => {
      const res = await action();
      setRejecting(false);
      setDiscarding(false);
      if (res.error) toast.error(res.error);
      else toast.success(done);
      router.refresh();
    });
  }

  return (
    <Pane
      title={waiting ? "Bản sửa chờ duyệt" : "Bản sửa bị trả về"}
      description={
        canDecide
          ? "Khách vẫn thấy bản đang hiện, chưa thấy các thay đổi dưới đây."
          : "Khách vẫn thấy bản đang hiện. Ô nhập bên dưới đang giữ bản sửa này."
      }
    >
      {!waiting && revision.reason && (
        <p className="text-sm text-pretty [overflow-wrap:anywhere]">Lý do: {revision.reason}</p>
      )}
      {changes.length === 0 ? (
        <p className="text-sm text-muted-foreground">Không còn khác gì bản đang hiện.</p>
      ) : (
        <ProductChangeList changes={changes} labels={["Đang hiện", "Bản sửa"]} />
      )}
      {canDecide && waiting && (
        <div className="flex flex-wrap gap-2">
          <Button
            disabled={disabled || pending}
            onClick={() =>
              decide(
                () => approveRevisionAction(productId, revision.id, revision.version),
                "Đã duyệt, website đang hiện bản mới.",
              )
            }
            className={FOCUS}
          >
            Duyệt bản sửa
          </Button>
          <Button variant="secondary" disabled={disabled || pending} onClick={() => setRejecting(true)} className={FOCUS}>
            Trả về
          </Button>
        </div>
      )}

      {!canDecide && (
        <Button variant="secondary" disabled={pending} onClick={() => setDiscarding(true)} className={`w-fit ${FOCUS}`}>
          Huỷ bản sửa
        </Button>
      )}

      <AlertDialog open={discarding} onOpenChange={setDiscarding}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Huỷ bản sửa này?</AlertDialogTitle>
            <AlertDialogDescription>Các thay đổi chưa duyệt và phần đang nhập chưa gửi sẽ bỏ, sản phẩm giữ bản đang hiện.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="secondary" className={FOCUS}>
              Giữ lại
            </AlertDialogCancel>
            <Button
              variant="destructive"
              disabled={pending}
              onClick={() => decide(() => discardRevisionAction(productId), "Đã huỷ bản sửa.")}
              className={FOCUS}
            >
              Huỷ bản sửa
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={rejecting} onOpenChange={setRejecting}>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Trả về bản sửa này?</AlertDialogTitle>
            <AlertDialogDescription>Người sửa sẽ thấy lý do ở đầu trang sửa.</AlertDialogDescription>
          </AlertDialogHeader>
          <Field>
            <FieldLabel htmlFor="ly-do-ban-sua" className="font-normal text-muted-foreground">
              Cần sửa gì
            </FieldLabel>
            <Textarea
              id="ly-do-ban-sua"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className={FOCUS}
            />
          </Field>
          <AlertDialogFooter>
            <AlertDialogCancel variant="secondary" className={FOCUS}>
              Thôi
            </AlertDialogCancel>
            <Button
              disabled={!reason.trim() || pending}
              onClick={() =>
                decide(
                  () => rejectRevisionAction(productId, revision.id, revision.version, reason.trim()),
                  "Đã trả về kèm lý do.",
                )
              }
              className={FOCUS}
            >
              {pending ? "Đang gửi…" : "Trả về"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Pane>
  );
}
