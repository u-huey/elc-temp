import type { ChangeData } from "../domain/types";
import type { FieldDiff } from "./diff";

export function faqOrderRows(before: ChangeData, payload: ChangeData): FieldDiff[] {
  const items = (before?.items ?? []) as { id: string; question: string }[];
  const questions = Object.fromEntries(items.map((i) => [i.id, i.question]));
  const numbered = (ids: string[]) => ids.map((id, n) => `${n + 1}. ${questions[id] ?? id}`).join("\n");
  return [
    {
      key: "order",
      label: "Thứ tự",
      before: numbered(items.map((i) => i.id)),
      after: numbered((payload?.ids ?? []) as string[]),
    },
  ];
}
