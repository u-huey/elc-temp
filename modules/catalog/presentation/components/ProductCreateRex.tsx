import { redirect } from "next/navigation";

import { getCurrentUser } from "@/modules/auth/server";
import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getAttributeDefinitionsAction } from "@/modules/attribute-definition/presentation/actions";
import { getBrandsAction } from "@/modules/brand/presentation/actions";
import { usesReviewPoolAction } from "@/modules/catalog/presentation/actions";
import { FormLoadError } from "@/modules/catalog/presentation/components/form-load-error";
import { ProductEditor } from "@/modules/catalog/presentation/components/product-editor";
import { ProductCreateForm } from "@/modules/catalog/presentation/components/product-create-form";
import { getCategoriesAction } from "@/modules/category/presentation/actions";
import { getProductLinesAction } from "@/modules/product-line/presentation/actions";
import { canWriteContent } from "@/shared/lib/admin-nav";

const byName = (a: { label: string }, b: { label: string }) => a.label.localeCompare(b.label, "vi");

/** Thêm sản phẩm: tạo bản nháp với phần bắt buộc, rồi sang trang sửa. Vai không có quyền viết thì về danh sách. */
export async function ProductCreateRex() {
  const [user, categories, brands, defs, lines, pool] = await Promise.all([
    getCurrentUser(authRepo),
    getCategoriesAction(),
    getBrandsAction(),
    getAttributeDefinitionsAction({ includeGlobal: true }),
    getProductLinesAction(),
    usesReviewPoolAction(),
  ]);
  if (!user) redirect("/login");
  if (!canWriteContent(user.role)) redirect("/admin/products");
  const listError = categories.error ?? brands.error ?? lines.error ?? defs.error;
  if (listError) return <FormLoadError error={listError} />;

  const options = {
    categories: categories.data.map((c) => ({ value: c.id, label: c.name })).sort(byName),
    brands: brands.data.map((b) => ({ value: b.id, label: b.name })).sort(byName),
    definitions: defs.data,
  };
  if (!pool) return <ProductCreateForm {...options} />;

  return (
    <ProductEditor
      {...options}
      product={null}
      role={user.role}
      canDelete={false}
      lines={lines.data}
      revision={null}
      rejectionReason={null}
    />
  );
}
