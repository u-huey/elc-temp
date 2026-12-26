"use server";

import { toProjectBody } from "@/modules/project/application/projectPayload";
import type { ProjectFacts } from "@/modules/project/domain";

import { editChangeAction } from "./actions";

export async function resubmitProjectAction(
  changeId: string,
  version: number,
  input: { categories?: { id: string; condition: "new" | "used" }[]; facts?: ProjectFacts },
) {
  return editChangeAction(changeId, version, toProjectBody(input));
}
