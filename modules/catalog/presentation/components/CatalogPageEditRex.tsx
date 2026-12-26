import { redirect } from "next/navigation";

import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { getCatalogPageAction } from "@/modules/catalog/presentation/actions";
import { editLock } from "@/modules/change/presentation/editLock";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/shared/components/rex/ui/empty";

import { CatalogPageEditor } from "./catalog-page-editor";

const CATALOG_PAGE_ID = "00000000-0000-4000-8000-000000000001";

/** Trang Tất cả sản phẩm (khuôn Biểu mẫu chi tiết, chỉ sửa). */
export async function CatalogPageEditRex() {
  const [user, { data, error }] = await Promise.all([getCurrentUser(authRepo), getCatalogPageAction()]);
  if (!user) redirect("/login");
  if (error) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Không tải được trang</EmptyTitle>
          <EmptyDescription>{error}. Tải lại trang; nếu vẫn lỗi, báo kỹ thuật.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  // Lưu xong trang tải lại: dựng form mới theo dữ liệu vừa lưu.
  const { openChange, changeHref, lockKey } = await editLock("catalog_page", CATALOG_PAGE_ID, user);

  return (
    <CatalogPageEditor
      key={`${data?.updatedAt ?? "moi"}:${lockKey}`}
      page={data}
      openChange={openChange}
      changeHref={changeHref}
    />
  );
}
