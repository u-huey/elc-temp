import Link from "next/link";

import { buttonVariants } from "@/shared/components/rex/ui/button";
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyTitle } from "@/shared/components/rex/ui/empty";
import { Skeleton } from "@/shared/components/rex/ui/skeleton";
import { cn } from "@/shared/lib/utils";

import { changeListHref, PAGE_SIZE, parseChangeListParams, STATUS_LABEL } from "../../application/changeList";
import { listChangesAction, listMyChangesAction } from "../actions";
import { ChangeStatusFilter } from "./change-status-filter";
import { ChangeTable } from "./change-table";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export async function ChangesRex({
  searchParams,
  mine = false,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  mine?: boolean;
}) {
  const base = mine ? "/admin/my-changes" : "/admin/changes";
  const params = parseChangeListParams(await searchParams, mine ? "all" : "pending");
  const { data, total, error } = await (mine ? listMyChangesAction : listChangesAction)(params);
  const emptyTitle =
    params.status === "all"
      ? "Bạn chưa gửi yêu cầu nào"
      : params.status === "pending"
        ? "Không có yêu cầu nào đang chờ"
        : `Không có yêu cầu ${STATUS_LABEL[params.status].toLowerCase()}`;

  return (
    <>
      <div className="px-3 pt-2 pb-3">
        <h1 className="text-3xl font-normal tracking-tight">{mine ? "Yêu cầu của tôi" : "Chờ duyệt"}</h1>
      </div>
      <section aria-label="Yêu cầu thay đổi" className="@container flex min-w-0 flex-col gap-6 rounded-xl bg-card p-6">
        <ChangeStatusFilter base={base} params={params} withAll={mine} />
        {error ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>Không tải được danh sách</EmptyTitle>
              <EmptyDescription>{error}. Tải lại trang; nếu vẫn lỗi, báo kỹ thuật.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : data.length === 0 ? (
          <Empty>
            <EmptyHeader>
              <EmptyTitle>{emptyTitle}</EmptyTitle>
              <EmptyDescription>Yêu cầu mới sẽ hiện ở đây.</EmptyDescription>
            </EmptyHeader>
            {params.page > 1 && (
              <EmptyContent>
                <Link
                  href={changeListHref(base, { ...params, page: 1 })}
                  className={cn(buttonVariants({ variant: "secondary", size: "sm" }), FOCUS)}
                >
                  Về trang đầu
                </Link>
              </EmptyContent>
            )}
          </Empty>
        ) : (
          <ChangeTable
            rows={data}
            showStatus={mine}
            base={base}
            params={params}
            pagination={{ page: params.page, pageCount: Math.ceil(total / PAGE_SIZE), pageSize: PAGE_SIZE, total }}
          />
        )}
      </section>
    </>
  );
}

export function ChangesRexSkeleton() {
  return (
    <div aria-busy="true" aria-label="Đang tải yêu cầu">
      <div className="px-3 pt-2 pb-3">
        <Skeleton className="h-9 w-56" />
      </div>
      <div className="flex flex-col gap-6 rounded-xl bg-card p-6">
        <Skeleton className="h-8 w-96 max-w-full rounded-full" />
        <div className="flex flex-col gap-4">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-10 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}
