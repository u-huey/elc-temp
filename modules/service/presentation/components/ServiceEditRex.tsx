import { notFound, redirect } from "next/navigation";

import { FormLoadError } from "@/modules/catalog/presentation/components/form-load-error";
import { editLock } from "@/modules/change/presentation/editLock";
import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { getCategoriesAction } from "@/modules/category/presentation/actions";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/shared/components/rex/ui/empty";
import { canDeleteContent } from "@/shared/lib/admin-nav";

import { getServicesAction } from "../actions";
import { ServiceEditor } from "./service-editor";

async function findService(id: string) {
  // Chưa có action lấy một dịch vụ theo id; danh sách ít nên lấy hết rồi tìm.
  const res = await getServicesAction();
  return { error: res.error, data: res.data?.find((s) => s.id === id) ?? null };
}

export async function serviceEditTitle(id: string) {
  const { data } = await findService(id);
  return data ? `Sửa ${data.title}` : "Sửa dịch vụ";
}

/** Thêm (`id` rỗng) hoặc sửa dịch vụ (khuôn Biểu mẫu chi tiết). */
export async function ServiceEditRex({ id }: { id: string | null }) {
  const [user, service, categories] = await Promise.all([
    getCurrentUser(authRepo),
    id ? findService(id) : null,
    getCategoriesAction(),
  ]);
  if (!user) redirect("/login");
  if (service?.error) {
    return (
      <Empty>
        <EmptyHeader>
          <EmptyTitle>Không tải được dịch vụ</EmptyTitle>
          <EmptyDescription>{service.error}. Tải lại trang; nếu vẫn lỗi, báo kỹ thuật.</EmptyDescription>
        </EmptyHeader>
      </Empty>
    );
  }
  if (id && !service?.data) notFound();
  const listError = categories.error;
  if (listError) return <FormLoadError error={listError} />;

  const { openChange, changeHref, lockKey } = await editLock("service", id, user);

  return (
    <ServiceEditor
      // Lưu xong trang tải lại: dựng form mới theo dữ liệu vừa lưu.
      key={`${service?.data?.updatedAt ?? "moi"}:${lockKey}`}
      service={service?.data ?? null}
      openChange={openChange}
      changeHref={changeHref}
      canDelete={!!id && canDeleteContent(user.role)}
      categories={categories.data ?? []}
    />
  );
}
