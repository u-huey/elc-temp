"use server";

import type { TopicLabelOption } from "../domain";

export async function getTopicLabelOptionsAction(): Promise<TopicLabelOption[]> {
  const url = process.env.GO_API_URL;
  if (!url) return [];
  const res = await fetch(`${url}/topic-labels`, { cache: "no-store" });
  return res.ok ? ((await res.json()) as TopicLabelOption[]) : [];
}
