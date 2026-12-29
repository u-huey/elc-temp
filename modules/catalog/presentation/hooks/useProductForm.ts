import { standardSchemaResolver } from "@hookform/resolvers/standard-schema";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Resolver, useFieldArray, useForm } from "react-hook-form";
import { toast } from "sonner";

import { convertToWebP } from "@/shared/lib/image";
import { uploadImageFile } from "@/shared/lib/upload-image";
import { generateSlug } from "@/shared/lib/helpers";

import { createProductSchema, ProductWithRelations, VARIANT_STOCK_STATUS, CreateProductInput, UpdateProductInput } from "../../domain";
import { mapProductToFormValues, type ProductFormValues } from "../../application/productFormValues";
import { withRevision } from "../../application/productRevision";
import { withoutUnchangedTree } from "../../application/productTree";
import { createProductAction, updateProductAction } from "../actions";
import { resubmitProductAction } from "@/modules/change/presentation/resubmitProduct";

export type { ProductFormValues };

export type Resubmit = { changeId: string; version: number; isCreate: boolean; values: ProductFormValues };


// The single default variant every new product form starts with — see the
// Product doc comment in domain/types.ts.
const DEFAULT_VARIANT: ProductFormValues["variants"][number] = {
  mpn: "",
  sku: "",
  gtin: "",
  isDefault: true,
  isComponentOnly: false,
  stockStatus: VARIANT_STOCK_STATUS.IN_STOCK,
  originalPrice: 0,
  salePrice: null,
  discountPercent: 0,
  weight: null,
  isActive: true,
  orderIndex: 0,
  optionSelections: [],
  components: [],
};

const EMPTY_DEFAULTS: ProductFormValues = {
  name: "",
  nameAlign: "left",
  slug: "",
  description: "",
  images: [],
  isFeatured: false,
  orderIndex: 0,
  categoryId: "",
  brandId: "",
  metaTitle: "",
  metaDescription: "",
  productLineId: null,
  highlights: [],
  topicLabels: [],
  options: [],
  attributeValues: [],
  // Every product needs >=1 variant (the Go backend rejects zero — see
  // elc-go's domain.Product doc comment).
  variants: [DEFAULT_VARIANT],
};

export function useProductForm(
  activeProduct: ProductWithRelations | "new" | null,
  onClose: (result: { changeId?: string; data?: unknown }) => void,
  pendingPayload?: Record<string, unknown>,
  resubmit?: Resubmit
) {
  const saved =
    resubmit?.values ?? (activeProduct && activeProduct !== "new" ? mapProductToFormValues(activeProduct) : EMPTY_DEFAULTS);
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);

  // activeProduct never changes identity across this hook's lifetime —
  // ProductForm (the only caller) is a fresh mount per navigation to
  // /admin/products/new or /admin/products/[id], so computing defaultValues
  // once here (rather than an imperative form.reset() after mount) is both
  // correct and avoids a flash of empty fields on the edit route.
  const form = useForm<ProductFormValues>({
    resolver: standardSchemaResolver(createProductSchema) as unknown as Resolver<ProductFormValues>,
    defaultValues: pendingPayload ? withRevision(saved, pendingPayload) : saved,
  });

  // options/variants — nested manipulation (option values, variant
  // option-selections/components) is handled inline in ProductVariantsTab
  // via form.getValues/setValue; ProductSpecsTab.tsx manages attributeValues
  // similarly (no separate useFieldArray needed there — see its own
  // "sync during render" comment).
  const {
    fields: optionsFields,
    append: appendOption,
    remove: removeOption,
  } = useFieldArray({
    control: form.control,
    name: "options",
  });

  const {
    fields: variantsFields,
    append: appendVariant,
    remove: removeVariant,
  } = useFieldArray({
    control: form.control,
    name: "variants",
  });

  const saveMutation = useMutation({
    mutationFn: async (values: ProductFormValues) => {
      // React Hook Form's field values (description in particular — deeply
      // nested Tiptap JSON with marks/attrs) are plain-looking objects but
      // don't survive Next.js Server Action argument serialization intact:
      // nested attrs silently disappear en route to the server (confirmed
      // by comparing the client-side value against what the action actually
      // receives — deeply nested mark attrs, e.g. a link's href, were
      // missing server-side even though present client-side). A JSON
      // round-trip forces genuinely plain objects/arrays that survive the
      // Server Action boundary intact.
      const plainValues = JSON.parse(JSON.stringify(values)) as ProductFormValues;
      if (resubmit) return resubmitProductAction(resubmit.changeId, resubmit.version, plainValues);
      if (activeProduct && activeProduct !== "new") {
        const pool = activeProduct.hasPendingRevision === undefined;
        return updateProductAction({
          ...(pool ? withoutUnchangedTree(saved, plainValues) : plainValues),
          id: activeProduct.id,
        } as unknown as UpdateProductInput);
      }
      return createProductAction(plainValues as unknown as CreateProductInput);
    },
    onSuccess: (res) => {
      if (res.error) {
        toast.error(res.error);
        return;
      }
      const done = activeProduct === "new" ? "Đã tạo sản phẩm" : "Đã cập nhật sản phẩm";
      const sent = "changeId" in res && res.changeId;
      if (resubmit) toast.success("Đã gửi lại, chờ duyệt.");
      else toast.success(sent ? "Đã gửi, chờ duyệt." : "sentForReview" in res ? "Đã gửi duyệt. Khách vẫn thấy bản cũ." : done);
      onClose(res as { changeId?: string; data?: unknown });
      queryClient.invalidateQueries({ queryKey: ["products"] });
    },
  });

  // Slug = slugify(name) directly — mpn is no longer appended separately.
  // The standard naming convention (2026-07-09, see
  // cmd/rename-products-standard) already puts the manufacturer's MPN
  // inside the product name itself for AC products, so concatenating it
  // again onto the slug just duplicated it.
  //
  // Auto-follows name only while creating a brand-new product, where
  // there's no live URL yet to break. Once a product exists, silently
  // rewriting its slug on every later name edit would change the URL a
  // customer/search-engine may already have — see regenerateSlug for the
  // explicit, confirmed edit-mode equivalent (ProductIdentityCard.tsx).
  const updateAutoSlug = (name: string) => {
    if (activeProduct !== "new") return;
    const finalSlug = generateSlug(name);
    if (finalSlug) {
      form.setValue("slug", finalSlug);
    }
  };

  const regenerateSlug = () => {
    const finalSlug = generateSlug(form.getValues("name"));
    if (finalSlug) {
      form.setValue("slug", finalSlug);
    }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);

    const uploaded: { url: string }[] = [];
    for (const file of Array.from(files)) {
      try {
        const webpFile = await convertToWebP(file);
        const url = await uploadImageFile(webpFile, "products", webpFile.name);
        uploaded.push({ url });
      } catch {
        toast.error(`Lỗi xử lý ảnh: ${file.name}`);
      }
    }

    const currentImages = form.getValues("images") || [];
    form.setValue("images", [...currentImages, ...uploaded]);
    setUploading(false);
    if (uploaded.length > 0) {
      toast.success(`Đã upload ${uploaded.length} ảnh`);
    }
  };

  return {
    form,
    optionsFields,
    appendOption,
    removeOption,
    variantsFields,
    appendVariant,
    removeVariant,
    saveMutation,
    updateAutoSlug,
    regenerateSlug,
    handleUpload,
    uploading,
  };
}
