"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowDownIcon, ArrowUpIcon, PlusIcon, Trash2Icon } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { toast } from "sonner";

import { removedMessage, savedMessage } from "@/modules/change/application/doneMessage";
import { Pane } from "@/shared/components/rex/patterns/pane";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/shared/components/rex/ui/alert-dialog";
import { Button } from "@/shared/components/rex/ui/button";
import { FieldError } from "@/shared/components/rex/ui/field";
import { Input } from "@/shared/components/rex/ui/input";
import { Switch } from "@/shared/components/rex/ui/switch";
import { Textarea } from "@/shared/components/rex/ui/textarea";

import {
  ANSWER_MAX,
  QUESTION_MAX,
  faqIssue,
  isFaqDirty,
  nextOrderIndex,
  swapOrder,
} from "../../application/faqEditing";
import type { FAQ, FAQOwnerType } from "../../domain/types";
import {
  createFAQAction,
  deleteFAQAction,
  getAdminFAQsAction,
  updateFAQAction,
} from "../actions";
import { getFaqChangesAction } from "../pendingFaqs";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

function errorText(e: unknown): string {
  return e instanceof Error ? e.message : "lỗi không rõ";
}

type Draft = { question: string; answer: string; isPublished: boolean };

type RowProps = {
  index: number;
  count: number;
  /** Câu đã lưu; không có nghĩa là câu mới đang soạn. */
  saved?: FAQ;
  busy: boolean;
  onSave: (draft: Draft) => void;
  onMove?: (dir: -1 | 1) => void;
  /** Không truyền thì không có nút xoá (vai không được xoá). */
  onDelete?: () => void;
  change?: { status: "pending" | "rejected"; href?: string };
  neighborLocked?: { up: boolean; down: boolean };
  initial?: Draft;
  submitLabel?: string;
};

const WAITING = { pending: "Đang chờ duyệt", rejected: "Bị trả về" };

function ChangeNote({ status, href }: { status: "pending" | "rejected"; href?: string }) {
  return (
    <p className="flex flex-wrap gap-x-2 text-sm text-muted-foreground">
      <span>{WAITING[status]}</span>
      {href && (
        <Link href={href} className={`underline ${FOCUS}`}>
          Xem yêu cầu
        </Link>
      )}
    </p>
  );
}

/** Một câu hỏi: ô hỏi, ô đáp, công tắc hiện/ẩn, nút lên/xuống/xoá. Lưu riêng từng câu vì FAQ nằm ở API riêng. */
export function FaqRow({
  index,
  count,
  saved,
  busy,
  onSave,
  onMove,
  onDelete,
  change,
  neighborLocked,
  initial,
  submitLabel,
}: RowProps) {
  const id = useId();
  const [draft, setDraft] = useState<Draft>({
    question: saved?.question ?? initial?.question ?? "",
    answer: saved?.answer ?? initial?.answer ?? "",
    isPublished: saved?.isPublished ?? initial?.isPublished ?? true,
  });
  const [touched, setTouched] = useState(false);
  const issue = faqIssue(draft);
  const dirty = saved ? isFaqDirty(draft, saved) : true;

  return (
    <li className="flex flex-col gap-3 rounded-lg bg-muted p-3 @sm:p-4">
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-q`} className="text-sm text-muted-foreground">
          Câu hỏi {index + 1}
        </label>
        <Input
          id={`${id}-q`}
          value={draft.question}
          maxLength={QUESTION_MAX}
          autoFocus={!saved}
          onChange={(e) => setDraft({ ...draft, question: e.target.value })}
          aria-invalid={(touched && !draft.question.trim()) || undefined}
          className={FOCUS}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <label htmlFor={`${id}-a`} className="text-sm text-muted-foreground">
          Câu trả lời
        </label>
        <Textarea
          id={`${id}-a`}
          value={draft.answer}
          maxLength={ANSWER_MAX}
          rows={3}
          onChange={(e) => setDraft({ ...draft, answer: e.target.value })}
          aria-invalid={(touched && !draft.answer.trim()) || undefined}
          className={FOCUS}
        />
        {touched && issue && <FieldError>{issue}</FieldError>}
      </div>
      {change && <ChangeNote {...change} />}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="flex items-center gap-2 text-sm">
          <Switch
            checked={draft.isPublished}
            onCheckedChange={(v) => setDraft({ ...draft, isPublished: v })}
            className={FOCUS}
          />
          Hiện trên trang
        </label>
        <div className="flex flex-wrap items-center gap-1">
          {onMove && (
            <>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`size-9 ${FOCUS}`}
                aria-label={`Đưa câu hỏi ${index + 1} lên`}
                disabled={busy || !!change || index === 0 || neighborLocked?.up}
                onClick={() => onMove(-1)}
              >
                <ArrowUpIcon aria-hidden />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={`size-9 ${FOCUS}`}
                aria-label={`Đưa câu hỏi ${index + 1} xuống`}
                disabled={busy || !!change || index === count - 1 || neighborLocked?.down}
                onClick={() => onMove(1)}
              >
                <ArrowDownIcon aria-hidden />
              </Button>
            </>
          )}
          {onDelete && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className={`size-9 ${FOCUS}`}
              aria-label={
                saved ? `Xoá câu hỏi ${index + 1}` : "Bỏ câu hỏi đang soạn"
              }
              disabled={busy || !!change}
              onClick={onDelete}
            >
              <Trash2Icon aria-hidden />
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            className={FOCUS}
            disabled={busy || !!change || !dirty}
            onClick={() => {
              setTouched(true);
              if (!issue) onSave(draft);
            }}
          >
            {submitLabel ?? (saved ? "Lưu câu này" : "Thêm câu hỏi")}
          </Button>
        </div>
      </div>
    </li>
  );
}

/**
 * Nhóm "Câu hỏi thường gặp" của sản phẩm. FAQ nằm ở API riêng (`/admin/faqs`), nên đứng ngoài form sản phẩm:
 * mỗi câu lưu riêng, không phụ thuộc nút "Lưu thay đổi" của sản phẩm. Hiện cuối trang sản phẩm và làm dữ liệu FAQPage.
 */
export function ProductFaqPane({
  productId,
  canDelete,
  ownerType = "product",
  where = "trang sản phẩm",
}: {
  /** Id của chủ sở hữu (tên cũ `productId` giữ để không đổi chỗ gọi của sản phẩm). */
  productId: string;
  /** Loại trang mà FAQ gắn vào; mặc định sản phẩm. */
  ownerType?: FAQOwnerType;
  /** Cụm "trang …" dùng trong lời mô tả và hộp xác nhận xoá. */
  where?: string;
  /** Go chỉ cho vai có quyền xoá nội dung (quản trị trở lên) xoá FAQ; nhân viên không thấy nút xoá. */
  canDelete: boolean;
}) {
  const queryClient = useQueryClient();
  const queryKey = ["admin-faqs", ownerType, productId];
  const [adding, setAdding] = useState(false);
  const [deleting, setDeleting] = useState<FAQ | null>(null);

  const {
    data: faqs,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey,
    queryFn: async () => {
      const res = await getAdminFAQsAction(ownerType, productId);
      if (res.error) throw new Error(res.error);
      return res.data;
    },
  });

  const ids = (faqs ?? []).map((f) => f.id);
  const changesKey = ["faq-changes", ownerType, productId];
  const changes = useQuery({
    queryKey: [...changesKey, ids],
    queryFn: () => getFaqChangesAction(ownerType, productId, ids),
    enabled: !!faqs,
    keepPreviousData: true,
  });
  const openChanges = changes.data?.open ?? {};
  const added = changes.data?.added ?? [];

  const refresh = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey }),
      queryClient.invalidateQueries({ queryKey: changesKey }),
    ]);
  const fail = (message: string) => toast.error(`Chưa lưu được: ${message}`);

  const create = useMutation({
    mutationFn: (d: Draft) =>
      createFAQAction({
        ownerType,
        ownerId: productId,
        question: d.question.trim(),
        answer: d.answer.trim(),
        orderIndex: nextOrderIndex([...(faqs ?? []), ...added]),
        isPublished: d.isPublished,
      }),
    onSuccess: async (res) => {
      if (res.error) return fail(res.error);
      toast.success(savedMessage(res, "Đã thêm câu hỏi"));
      setAdding(false);
      await refresh();
    },
  });

  const update = useMutation({
    mutationFn: (v: { id: string; draft: Draft }) =>
      updateFAQAction(
        {
          id: v.id,
          question: v.draft.question.trim(),
          answer: v.draft.answer.trim(),
          isPublished: v.draft.isPublished,
        },
        ownerType,
      ),
    onSuccess: async (res) => {
      if (res.error) return fail(res.error);
      toast.success(savedMessage(res, "Đã lưu câu hỏi"));
      await refresh();
    },
  });

  const reorder = useMutation({
    mutationFn: async (updates: { id: string; orderIndex: number }[]) => {
      let waiting = false;
      for (const u of updates) {
        const res = await updateFAQAction(
          { id: u.id, orderIndex: u.orderIndex },
          ownerType,
        );
        if (res.error) throw new Error(res.error);
        waiting ||= "pending" in res;
      }
      return waiting;
    },
    onSuccess: (waiting) => {
      if (waiting) toast.success("Đã gửi, chờ duyệt.");
    },
    onError: (e) => fail(errorText(e)),
    onSettled: refresh,
  });

  const remove = useMutation({
    mutationFn: (id: string) => deleteFAQAction(id, ownerType),
    onSuccess: async (res) => {
      if (res.error) return toast.error(`Chưa xoá được: ${res.error}`);
      toast.success(removedMessage(res, "Đã xoá câu hỏi"));
      setDeleting(null);
      await refresh();
    },
  });

  const busy =
    changes.isFetching ||
    create.isPending ||
    update.isPending ||
    reorder.isPending ||
    remove.isPending;
  const list = faqs ?? [];

  return (
    <div id="faq" className="scroll-mt-3">
      <Pane
        title="Câu hỏi thường gặp"
        description={`Hiện cuối ${where}. Mỗi câu lưu riêng, không cần bấm Lưu thay đổi của trang.`}
        action={
          !adding && !isLoading && !error ? (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={FOCUS}
              onClick={() => setAdding(true)}
            >
              <PlusIcon aria-hidden />
              Thêm câu hỏi
            </Button>
          ) : undefined
        }
      >
        {isLoading ? (
          <p className="text-sm text-muted-foreground" role="status">
            Đang tải câu hỏi…
          </p>
        ) : error ? (
          <div className="flex flex-col items-start gap-2" role="alert">
            <p className="text-sm text-destructive">
              Không tải được câu hỏi: {errorText(error)}
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className={FOCUS}
              onClick={() => refetch()}
            >
              Tải lại
            </Button>
          </div>
        ) : (
          <>
            {list.length === 0 && added.length === 0 && !adding && (
              <p className="text-sm text-muted-foreground">
                Chưa có câu hỏi. Nên có vài câu cụ thể: hợp phòng bao nhiêu m²,
                loại gas, bảo hành.
              </p>
            )}
            <ul className="flex flex-col gap-3">
              {list.map((f, i) => (
                <FaqRow
                  key={`${f.id}-${f.updatedAt}`}
                  index={i}
                  count={list.length}
                  saved={f}
                  busy={busy}
                  onSave={(draft) => update.mutate({ id: f.id, draft })}
                  onMove={(dir) => {
                    const u = swapOrder(list, i, dir);
                    if (u?.some((x) => openChanges[x.id])) return void toast.error("Có câu đang chờ duyệt, chưa đổi thứ tự được.");
                    if (u) reorder.mutate(u);
                  }}
                  onDelete={canDelete ? () => setDeleting(f) : undefined}
                  change={openChanges[f.id]}
                  neighborLocked={{ up: !!openChanges[list[i - 1]?.id], down: !!openChanges[list[i + 1]?.id] }}
                />
              ))}
              {added.map((a) => (
                <li key={a.id} className="flex flex-col gap-1.5 rounded-lg bg-muted p-3 text-sm [overflow-wrap:anywhere] @sm:p-4">
                  <span>{a.question}</span>
                  <span className="whitespace-pre-line text-muted-foreground">{a.answer}</span>
                  <ChangeNote status={a.status} href={`/admin/changes/${a.id}`} />
                </li>
              ))}
              {adding && (
                <FaqRow
                  key="new"
                  index={list.length}
                  count={list.length + 1}
                  busy={busy}
                  onSave={(draft) => create.mutate(draft)}
                  onDelete={() => setAdding(false)}
                />
              )}
            </ul>
          </>
        )}
      </Pane>

      <AlertDialog
        open={deleting !== null}
        onOpenChange={(o) => !o && setDeleting(null)}
      >
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogTitle>Xoá câu hỏi này?</AlertDialogTitle>
            <AlertDialogDescription className="[overflow-wrap:anywhere]">
              “{deleting?.question}” sẽ bị xoá khỏi {where} và không khôi
              phục được.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel variant="secondary" className={FOCUS}>
              Giữ lại
            </AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              className={FOCUS}
              disabled={remove.isPending}
              onClick={(e) => {
                e.preventDefault();
                if (deleting) remove.mutate(deleting.id);
              }}
            >
              Xoá
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
