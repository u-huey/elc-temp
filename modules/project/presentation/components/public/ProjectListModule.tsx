import { getCategoriesAction } from "@/modules/category/presentation/actions";
import { getProjectTypesAction } from "@/modules/project-type/presentation/actions";
import { ProjectTypeWithCategories } from "@/modules/project-type/domain/types";
import { getProjectsAction,getCategoriesByProjectTypeIdAction } from "@/modules/project/presentation/actions";
import { getServicesAction } from "@/modules/service/presentation/actions";
import { unwrapActionResult } from "@/shared/lib/action-result";
import { Prose } from "@/shared/components/rex/blocks/prose";
import { Breadcrumbs as BreadcrumbsRex } from "@/shared/components/rex/blocks/breadcrumbs";
import { BASE_URL,toJsonLdHtml } from "@/shared/lib/seo-schema";
import { Suspense } from "react";
import { ProjectFilterMobile } from "./ProjectFilterMobile";
import { ProjectFilters } from "./ProjectFilters";
import { primaryImageUrl } from "@/shared/lib/image-asset";
import { ProjectListRex } from "@/shared/components/rex/project/project-list-rex";

interface ProjectListModuleProps {
  projectType?: ProjectTypeWithCategories | null;
  searchParams: { [key: string]: string | string[] | undefined };
}

interface CachedProjectType {
  id: string;
  name: string;
  slug: string;
  categories: {
    id: string;
    name: string;
    slug: string;
  }[];
}

async function getCachedProjectListData(
  projectType: CachedProjectType | null,
  categorySlugs: string[],
  serviceSlugs: string[],
  searchVal: string | undefined,
  conditionParam: string | undefined,
) {
  // Only fetch all published projects separately when filters are active (avoid duplicate query)
  const hasFilters = !!(projectType?.id || categorySlugs.length > 0 || serviceSlugs.length > 0 || searchVal);

  const [
    projectsRaw,
    allProjectTypes,
    allPublishedProjectsRawOrNull,
    allServices,
    projectTypeCategoriesRaw,
    allCategoriesRaw,
  ] = await Promise.all([
    getProjectsAction({
      isPublished: true,
      projectTypeId: projectType?.id || undefined,
      categorySlugs: categorySlugs.length > 0 ? categorySlugs : undefined,
      serviceSlugs: serviceSlugs.length > 0 ? serviceSlugs : undefined,
      search: searchVal,
    }).then(unwrapActionResult),
    getProjectTypesAction().then(unwrapActionResult),
    hasFilters ? getProjectsAction({ isPublished: true }).then(unwrapActionResult) : Promise.resolve(null),
    getServicesAction({ isPublished: true }).then(unwrapActionResult),
    projectType
      ? getCategoriesByProjectTypeIdAction(projectType.id).then(unwrapActionResult)
      : Promise.resolve(null),
    projectType
      ? Promise.resolve([])
      : getCategoriesAction({ includeDeleted: false }).then(unwrapActionResult),
  ]);

  // Reuse projectsRaw when no filters are active (same query, no need to duplicate)
  const allPublishedProjectsRaw = allPublishedProjectsRawOrNull ?? projectsRaw;

  let projects = projectsRaw;

  if (conditionParam) {
    projects = projects.filter((p) =>
      p.categories?.some((c) => c.condition === conditionParam),
    );
  }

  // Sort projects: featured first, then order index
  const sortedProjects = [...projects].sort((a, b) => {
    if (a.isFeatured && !b.isFeatured) return -1;
    if (!a.isFeatured && b.isFeatured) return 1;
    return a.orderIndex - b.orderIndex;
  });

  const activeProjectTypes = allProjectTypes.filter((st) => !st.deletedAt);

  const allPublishedProjects = conditionParam
    ? allPublishedProjectsRaw.filter((p) =>
        p.categories?.some((c) => c.condition === conditionParam),
      )
    : allPublishedProjectsRaw;

  const projectTypeItems = activeProjectTypes.map((st) => {
    const count = allPublishedProjects.filter(
      (p) => p.projectTypeId === st.id,
    ).length;
    return {
      id: st.id,
      name: st.name,
      slug: st.slug || "",
      count,
    };
  });

  // 3. Setup categories for the active service type or all active categories
  let filterCategories: {
    id: string;
    name: string;
    slug: string;
    count: number;
  }[] = [];
  if (projectType) {
    // 1. Get default categories defined on the service type
    const defaultCategories = (projectType.categories || []).map((cat) => ({
      id: cat.id,
      name: cat.name,
      slug: cat.slug || "",
    }));

    // 2. Merge default categories with project-specific ones from the repository
    const categoryMap = new Map<
      string,
      { id: string; name: string; slug: string }
    >();

    // Add default ones first
    defaultCategories.forEach((cat) => {
      categoryMap.set(cat.id, cat);
    });

    // Add project-specific ones fetched from the repo
    if (projectTypeCategoriesRaw) {
      projectTypeCategoriesRaw.forEach((cat) => {
        categoryMap.set(cat.id, cat);
      });
    }

    filterCategories = Array.from(categoryMap.values()).map((cat) => {
      // For category counts, we only count projects within the current projectType
      const count = allPublishedProjects.filter(
        (p) =>
          p.projectTypeId === projectType.id &&
          p.categories?.some((c) => c.id === cat.id),
      ).length;
      return { ...cat, count };
    });
  } else {
    filterCategories = allCategoriesRaw.map((cat) => {
      const count = allPublishedProjects.filter((p) =>
        p.categories?.some((c) => c.id === cat.id),
      ).length;
      return {
        id: cat.id,
        name: cat.name,
        slug: cat.slug || "",
        count,
      };
    });
  }

  // 4. Fetch services for filtering
  const serviceItems = allServices.map((svc) => {
    const count = allPublishedProjects.filter((p) => {
      const matchProjectType = projectType
        ? p.projectTypeId === projectType.id
        : true;
      const matchService = p.services?.some((s) => s.id === svc.id);
      return matchProjectType && matchService;
    }).length;
    return {
      id: svc.id,
      name: svc.title,
      slug: svc.slug || "",
      count,
    };
  });

  return {
    sortedProjects,
    projectTypeItems,
    filterCategories,
    serviceItems,
    currentYear: new Date().getFullYear(),
  };
}

export async function ProjectListModule({
  projectType = null,
  searchParams,
}: ProjectListModuleProps) {
  const categoryParam = searchParams.category;
  const categorySlugs =
    typeof categoryParam === "string"
      ? categoryParam.split(",").filter(Boolean)
      : Array.isArray(categoryParam)
        ? categoryParam
        : [];
  const serviceParam = searchParams.service;
  const serviceSlugs =
    typeof serviceParam === "string"
      ? serviceParam.split(",").filter(Boolean)
      : Array.isArray(serviceParam)
        ? serviceParam
        : [];
  const searchVal =
    typeof searchParams.search === "string"
      ? searchParams.search.trim()
      : undefined;

  const conditionVal =
    typeof searchParams.condition === "string"
      ? searchParams.condition
      : undefined;

  // Prepare simplified projectType for cache helper parameters
  const projectTypeData: CachedProjectType | null = projectType
    ? {
        id: projectType.id,
        name: projectType.name,
        slug: projectType.slug,
        categories: (projectType.categories || []).map((cat) => ({
          id: cat.id,
          name: cat.name,
          slug: cat.slug || "",
        })),
      }
    : null;

  let cachedData: Awaited<ReturnType<typeof getCachedProjectListData>>;
  try {
    cachedData = await getCachedProjectListData(
      projectTypeData,
      categorySlugs,
      serviceSlugs,
      searchVal,
      conditionVal,
    );
  } catch (err) {
    console.error("[ProjectListModule] Failed to load project data:", err);
    cachedData = {
      sortedProjects: [],
      projectTypeItems: [],
      filterCategories: [],
      serviceItems: [],
      currentYear: new Date().getFullYear(),
    };
  }

  const {
    sortedProjects,
    projectTypeItems,
    filterCategories,
    serviceItems,
  } = cachedData;

  // Breadcrumbs items
  const breadcrumbItems = [
    {
      label: "Dự án",
      href: projectType ? "/du-an" : undefined,
      active: !projectType,
    },
    ...(projectType ? [{ label: projectType.name, active: true }] : []),
  ];

  // Dynamic header text
  const pageTitle = searchVal
    ? `Kết quả tìm kiếm cho "${searchVal}"`
    : projectType
      ? `Dự án — ${projectType.name}`
      : "Các công trình dự án ELC đã thực hiện";

  const pageSubtitle = projectType
    ? `Các công trình thiết kế và thi công hệ thống, điều hòa không khí trong không gian kiến trúc ${projectType.name} do ELC thực hiện.`
    : "Tổng hợp các công trình tiêu biểu do đội ngũ ELC trực tiếp tư vấn, thiết kế và thi công lắp đặt cho khách hàng toàn quốc.";

  const heroContent = projectType?.content;

  const itemListSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: pageTitle,
    description: pageSubtitle,
    url: projectType ? `${BASE_URL}/du-an/${projectType.slug}` : `${BASE_URL}/du-an`,
    numberOfItems: sortedProjects.length,
    itemListElement: sortedProjects.map((p, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      url: `${BASE_URL}/du-an/${p.slug}`,
      name: p.title,
      image: primaryImageUrl(p.images),
    })),
  };

  const filterProps = {
    projectTypes: projectTypeItems,
    currentProjectTypeSlug: projectType?.slug || "",
    categories: filterCategories,
    currentCategorySlugs: categorySlugs,
    services: serviceItems,
    currentServiceSlugs: serviceSlugs,
    currentCondition: conditionVal,
  };

  return (
    <ProjectListRex
      title={pageTitle}
      subtitle={pageSubtitle}
      projects={sortedProjects}
      clearHref={projectType ? `/du-an/${projectType.slug}` : "/du-an"}
      image={projectType?.image ? { src: projectType.image, alt: projectType.name } : null}
      filters={
        <Suspense fallback={null}>
          <ProjectFilters {...filterProps} showTitle={false} />
        </Suspense>
      }
      mobileFilters={
        <Suspense fallback={null}>
          <ProjectFilterMobile {...filterProps} />
        </Suspense>
      }
      content={
        heroContent ? <Prose content={heroContent} fallbackAlt={projectType?.name} /> : null
      }
      breadcrumbs={<BreadcrumbsRex items={breadcrumbItems} />}
    >
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdHtml(itemListSchema) }} />
    </ProjectListRex>
  );

}
