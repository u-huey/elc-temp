"use server";

import { pendingProductValues } from "@/modules/catalog/application/productChange";
import type { ProductFormValues } from "@/modules/catalog/application/productFormValues";
import { toProductBody } from "@/modules/catalog/application/productPayload";
import { withoutUnchangedTree } from "@/modules/catalog/application/productTree";
import { createProductSchema, updateProductSchema } from "@/modules/catalog/domain/validators";

import { editChangeAction, getChangeAction } from "./actions";

type PendingVariant = { mpn: string; cost_price?: number };

export async function resubmitProductAction(changeId: string, version: number, values: ProductFormValues) {
  const { data: change, error } = await getChangeAction(changeId);
  if (!change) return { error: error ?? "Không tải được yêu cầu" };

  let next: Partial<ProductFormValues> = values;
  if (change.action === "update" && !change.payload?.variants) {
    next = withoutUnchangedTree(pendingProductValues("update", change.before, null), values);
  }
  const parsed =
    change.action === "create"
      ? createProductSchema.safeParse(next)
      : updateProductSchema.omit({ id: true }).safeParse(next);
  if (!parsed.success) return { error: parsed.error.issues[0].message };

  const body = toProductBody(parsed.data);
  const costs = new Map(((change.payload?.variants ?? []) as PendingVariant[]).map((v) => [v.mpn, v.cost_price]));
  const variants = body.variants?.map((v) => ({ ...v, cost_price: costs.get(v.mpn) }));
  return editChangeAction(changeId, version, { ...body, variants });
}
