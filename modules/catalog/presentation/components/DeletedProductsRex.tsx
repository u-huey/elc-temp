import { ArrowLeftIcon } from "lucide-react";
import Link from "next/link";
import { redirect } from "next/navigation";

import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { getOpenChange } from "@/modules/change/presentation/openChange";
import { getDeletedProductsAction, usesReviewPoolAction } from "@/modules/catalog/presentation/actions";
import { DeletedProductsList } from "@/modules/catalog/presentation/components/deleted-products-list";
import { buttonVariants } from "@/shared/components/rex/ui/button";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/shared/components/rex/ui/empty";
import { canDeleteContent, canWriteContent } from "@/shared/lib/admin-nav";
import { cn } from "@/shared/lib/utils";

const FOCUS =
  "focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export async function DeletedProductsRex() {
  const [user, list, pool] = await Promise.all([
    getCurrentUser(authRepo),
    getDeletedProductsAction(),
    usesReviewPoolAction(),
  ]);
  if (!user) redirect("/login");
  if (!(pool ? canWriteContent : canDeleteContent)(user.role)) redirect("/admin/products");
  const open = pool ? await Promise.all(list.data.map((p) => getOpenChange("product", p.id))) : [];
  const waiting = list.data.filter((_, i) => open[i]).map((p) => p.id);

  return (
    <>
      <div className="flex flex-col gap-2 px-3 pt-2 pb-3">
        <Link
          href="/admin/products"
          className={cn(
            buttonVariants({ variant: "ghost", size: "sm" }),
            "-ml-2 w-fit text-muted-foreground",
            FOCUS,
          )}
        >
          <ArrowLeftIcon aria-hidden />
          Sản phẩm
        </Link>
        <h1 className="text-3xl font-normal tracking-tight">Sản phẩm đã xoá</h1>
        <p className="text-sm text-muted-foreground">
          {pool && "Khôi phục phải được duyệt. "}Khôi phục thì sản phẩm về lại đúng trạng thái trước khi xoá (đang
          hiện thì hiện lại trên website).
        </p>
      </div>
      <section
        aria-label="Sản phẩm đã xoá"
        className="@container flex min-w-0 flex-col gap-6 rounded-xl bg-card p-6"
      >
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
              <EmptyTitle>Không có sản phẩm nào đã xoá</EmptyTitle>
              <EmptyDescription>Sản phẩm bị xoá sẽ nằm ở đây để khôi phục khi cần.</EmptyDescription>
            </EmptyHeader>
          </Empty>
        ) : (
          <DeletedProductsList rows={list.data} waiting={waiting} />
        )}
      </section>
    </>
  );
}
