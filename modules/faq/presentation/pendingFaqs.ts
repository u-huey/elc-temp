"use server";

import { authRepo } from "@/modules/auth/infrastructure/authRepo";
import { getCurrentUser } from "@/modules/auth/server";
import { viewableChangeHref } from "@/modules/change/application/access";
import { getChangeAction, listMyOpenChangesAction } from "@/modules/change/presentation/actions";
import { getOpenChange } from "@/modules/change/presentation/openChange";

import type { FAQOwnerType } from "../domain/types";

type OpenStatus = "pending" | "rejected";
export type FaqChanges = {
  open: Record<string, { status: OpenStatus; href?: string }>;
  order?: { status: OpenStatus; href?: string };
  added: { id: string; status: OpenStatus; question: string; answer: string; orderIndex: number }[];
};

export async function getFaqChangesAction(ownerType: FAQOwnerType, ownerId: string, ids: string[]): Promise<FaqChanges> {
  const user = await getCurrentUser(authRepo);
  const [locks, order, mine] = await Promise.all([
    Promise.all(ids.map(async (id) => [id, await getOpenChange("faq", id)] as const)),
    getOpenChange("faq_order", ownerId),
    listMyOpenChangesAction("faq"),
  ]);
  const added = await Promise.all(
    mine
      .filter((c) => c.action === "create")
      .map(async (c) => {
        const { data } = await getChangeAction(c.id);
        const next = data?.payload as { owner_type?: string; owner_id?: string; question?: string; answer?: string; order_index?: number } | null;
        if (next?.owner_type !== ownerType || next.owner_id !== ownerId) return null;
        return {
          id: c.id,
          status: c.status as OpenStatus,
          question: next.question ?? "",
          answer: next.answer ?? "",
          orderIndex: next.order_index ?? 0,
        };
      }),
  );
  return {
    open: Object.fromEntries(
      locks.flatMap(([id, change]) =>
        change ? [[id, { status: change.status, href: viewableChangeHref(change, user) }]] : [],
      ),
    ),
    order: order ? { status: order.status, href: viewableChangeHref(order, user) } : undefined,
    added: added.filter((a) => a !== null),
  };
}
