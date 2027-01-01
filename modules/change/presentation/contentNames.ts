import { getAttributeDefinitionsAction } from "@/modules/attribute-definition/presentation/actions";
import { getBrandsAction } from "@/modules/brand/presentation/actions";
import { getProjectsAdminAction } from "@/modules/project/presentation/actions";
import { getServicesAction } from "@/modules/service/presentation/actions";
import { getTopicLabelOptionsAction } from "@/modules/topic-label/presentation/actions";

import type { FieldNames } from "../application/diff";
import type { ChangeData } from "../domain/types";
import { catalogNames } from "./catalogNames";

const byId = (rows: { id: string; name: string }[]) => Object.fromEntries(rows.map((r) => [r.id, r.name]));
const titled = (rows: { id: string; title: string }[]) => Object.fromEntries(rows.map((r) => [r.id, r.title]));

export async function contentNames(data: ChangeData): Promise<FieldNames> {
  const needs = (...keys: string[]) => keys.some((key) => data && key in data);
  const none = { data: [] };
  const [catalog, brands, services, projects, attributes, labels] = await Promise.all([
    catalogNames(),
    needs("brand_ids") ? getBrandsAction({ includeDeleted: true }) : none,
    needs("service_ids", "owner_id") ? getServicesAction({ includeDeleted: true }) : none,
    needs("project_ids") ? getProjectsAdminAction({ includeDeleted: true }) : none,
    needs("attribute_code") ? getAttributeDefinitionsAction({ includeGlobal: true }) : none,
    needs("topic_labels") ? getTopicLabelOptionsAction() : [],
  ]);
  return {
    category_id: catalog.category_ids,
    category_ids: catalog.category_ids,
    project_type_id: catalog.project_type_ids,
    project_type_ids: catalog.project_type_ids,
    group_id: catalog.group_id,
    brand_ids: byId(brands.data),
    service_ids: titled(services.data),
    owner_id: titled(services.data),
    project_ids: titled(projects.data),
    attribute_code: Object.fromEntries(attributes.data.map((a) => [a.code, a.name])),
    topic_labels: Object.fromEntries(labels.map((o) => [o.value, o.name])),
  };
}
