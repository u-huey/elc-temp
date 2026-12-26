import { viewableChangeHref } from "../application/access";
import { getOpenChange } from "./openChange";

export async function editLock(entityType: string, entityId: string | null, user: { id: string; canApprove?: boolean }) {
  const openChange = entityId ? await getOpenChange(entityType, entityId) : null;
  return {
    openChange,
    changeHref: viewableChangeHref(openChange, user),
    lockKey: `${openChange?.id}:${openChange?.status}`,
  };
}
