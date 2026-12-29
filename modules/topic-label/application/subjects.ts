import { getTopics } from "@/modules/news/application/getTopics";
import { topicsOf } from "@/modules/news/application/newsTopic";
import { getProjectTypesAction } from "@/modules/project-type/presentation/actions";

import type { Subject } from "./suggest";

interface NewsDraft {
  title?: string;
  content?: unknown;
  categoryId?: string | null;
}

export async function newsSubject({ title = "", content, categoryId }: NewsDraft): Promise<Subject> {
  const systems = topicsOf({ title, content, categoryId }, await getTopics()).map((t) => t.slug);
  return { title, systems };
}

interface ProjectDraft {
  title?: string;
  description?: unknown;
  projectTypeId?: string | null;
  categories?: { id: string }[];
  facts?: { brands: string[] };
}

export async function projectSubject({ title = "", description, projectTypeId, categories = [], facts }: ProjectDraft): Promise<Subject> {
  const [topics, types] = await Promise.all([getTopics(), getProjectTypesAction()]);
  const chosen = topics.filter((t) => categories.some((c) => c.id === t.id));
  const about = chosen.length > 0 ? chosen : topicsOf({ title, content: description }, topics);
  const place = types.data?.find((t) => t.id === projectTypeId)?.name;
  return { title, place, brands: facts?.brands, systems: about.map((t) => t.slug) };
}
