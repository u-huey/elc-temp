export type ChangeStatus = "pending" | "rejected" | "applied" | "withdrawn";
export type ChangeAction = "create" | "update" | "delete" | "restore";

export interface OpenChange {
  id: string;
  status: "pending" | "rejected";
  action: ChangeAction;
  requestedByName: string;
}
