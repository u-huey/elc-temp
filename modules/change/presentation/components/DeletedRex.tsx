import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { buttonVariants } from "@/shared/components/rex/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "@/shared/components/rex/ui/empty";
import { canWriteContent } from "@/shared/lib/admin-nav";
import { cn } from "@/shared/lib/utils";

import { DELETED_KINDS, type DeletedKind } from "../../application/deletedKinds";
import { getDeletedAction } from "../deleted";
import { getOpenChange } from "../openChange";
import { DeletedList } from "./deleted-list";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export async function DeletedRex({ kind }: { kind: DeletedKind }) {
  const { list: href, listLabel, noun } = DELETED_KINDS[kind];
  const user = await getCurrentUser(authRepo);
  if (!user) redirect("/login");
  if (!canWriteContent(user.role)) redirect(href);
  const list = await getDeletedAction(kind);
  const open = await Promise.all(list.data.map((row) => getOpenChange(kind, row.id)));
  const waiting = list.data.filter((_, i) => open[i]).map((row) => row.id);
  const title = `${listLabel} đã xoá`;

  return (
    <>
      <div className="flex flex-col gap-2 px-3 pt-2 pb-3">
        <Link href={href} className={cn(buttonVariants({ variant: "ghost", size: "sm" }), "-ml-2 w-fit text-muted-foreground", FOCUS)}>
          <ArrowLeftIcon aria-hidden />
          {listLabel}
        </Link>
        <h1 className="text-3xl font-normal tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">Khôi phục phải được duyệt.</p>
      </div>
      <section aria-label={title} className="@container flex min-w-0 flex-col gap-6 rounded-xl bg-card p-6">
        {list.error ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Không tải được danh sách</EmptyTitle>
              <EmptyDescription>{list.error}. Tải lại trang; nếu vẫn lỗi, báo kỹ thuật.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : list.data.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Không có {noun} nào đã xoá</EmptyTitle>
              <EmptyDescription>Mục bị xoá sẽ nằm ở đây để khôi phục khi cần.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <DeletedList kind={kind} rows={list.data} waiting={waiting} />
        )}
      </section>
    </>
  );
}
