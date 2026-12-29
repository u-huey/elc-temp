import type { Subject } from "./suggest";
import { suggestTopicLabels } from "./suggest";
import { getTopicLabelOptionsAction } from "../presentation/actions";

export async function fillTopicLabels<T extends { topicLabels?: string[] }>(input: T, subject: () => Subject | Promise<Subject>): Promise<T> {
  if (!input.topicLabels) return input;
  try {
    const options = await getTopicLabelOptionsAction();
    if (options.length === 0) return input;
    const kept = input.topicLabels.filter((label) => options.some((o) => o.value === label));
    return { ...input, topicLabels: kept.length > 0 ? kept : suggestTopicLabels(await subject(), options) };
  } catch (error) {
    console.error("fillTopicLabels error:", error);
    return input;
  }
}
