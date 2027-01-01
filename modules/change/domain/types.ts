export type ChangeStatus = "pending" | "rejected" | "applied" | "withdrawn";
export type ChangeAction = "create" | "update" | "delete" | "restore" | "archive" | "unarchive";

export interface OpenChange {
  id: string;
  status: "pending" | "rejected";
  action: ChangeAction;
  requestedByName: string;
  reason: string;
  authors: string[];
  unknown?: boolean;
}

export interface ChangeSummary {
  id: string;
  entityType: string;
  entityId: string;
  action: ChangeAction;
  title: string;
  status: ChangeStatus;
  version: number;
  authors: string[];
  requestedByName: string;
  reason: string;
  canDecide: boolean;
  viaAi: boolean;
  createdAt: string;
  updatedAt: string;
}

export type ChangeData = Record<string, unknown> | null;

interface ChangeEvent {
  event: string;
  actorName: string;
  reason: string;
  at: string;
  viaAi: boolean;
}

export interface ChangeDetail extends ChangeSummary {
  before: ChangeData;
  payload: ChangeData;
  events: ChangeEvent[];
}
