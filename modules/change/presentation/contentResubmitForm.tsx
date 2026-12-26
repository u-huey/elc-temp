import { getAttributeDefinitionsAction } from "@/modules/attribute-definition/presentation/actions";
import { getBrandsAction } from "@/modules/brand/presentation/actions";
import { FormLoadError } from "@/modules/catalog/presentation/components/form-load-error";
import { getCategoriesAction } from "@/modules/category/presentation/actions";
import { getProjectTypesAction } from "@/modules/project-type/presentation/actions";
import { getServicesAction } from "@/modules/service/presentation/actions";

import { catalogDraft } from "../application/draft";
import type { ChangeDetail } from "../domain/types";
import { ContentResubmit, type ContentOptions } from "./components/content-resubmit";

export async function contentResubmitForm(change: ChangeDetail) {
  const none = { data: [], error: null };
  const needs = (...types: string[]) => types.includes(change.entityType);
  const [categories, brands, attributes, projectTypes, services] = await Promise.all([
    needs("news", "hp_page", "service", "project", "project_type") ? getCategoriesAction() : none,
    needs("hp_page") ? getBrandsAction() : none,
    needs("hp_page") ? getAttributeDefinitionsAction() : none,
    needs("project") ? getProjectTypesAction() : { data: [], error: null },
    needs("project") ? getServicesAction() : { data: [], error: null },
  ]);
  const listError = categories.error ?? brands.error ?? attributes.error ?? projectTypes.error ?? services.error;
  if (listError) return <FormLoadError error={listError} />;
  const named = (rows: { id: string; name: string }[]) => rows.map(({ id, name }) => ({ id, name }));
  const options: ContentOptions = {
    categoryRows: categories.data as ContentOptions["categoryRows"],
    projectTypes: projectTypes.data,
    services: services.data,
    categories: named(categories.data),
    brands: named(brands.data),
    attributes: (attributes.data as { code: string; name: string; dataType: string; options?: string[] | null }[])
      .filter((a) => a.dataType === "select" || a.dataType === "multiselect")
      .map((a) => ({ code: a.code, name: a.name, options: a.options ?? [] })),
  };
  return (
    <ContentResubmit
      key={change.version}
      entityType={change.entityType}
      changeId={change.id}
      version={change.version}
      isCreate={change.action === "create"}
      draft={catalogDraft(change.entityId, change.before, change.payload)}
      options={options}
    />
  );
}
