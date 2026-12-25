import type { Metadata } from "next";
import { TrackView } from "@/modules/event";
import { ProjectLeadFloatingBar } from "@/modules/inquiry/presentation/components/ProjectLeadFloatingBar";
import { getAdjacentProjectsAction } from "@/modules/project/presentation/actions";
import { ResolvedProjectEntity,resolveProjectPathFromDb } from "@/modules/project/presentation/resolveProjectPath";
import { ProjectWithCategory } from "@/modules/project/domain/types";
import { provinceLabel } from "@/modules/project/domain/provinces";
import { ProjectListModule } from "@/modules/project/presentation/components/public/ProjectListModule";
import { RelatedProjects } from "@/modules/project/presentation/components/public/RelatedProjects";
import { BASE_URL,SEOSchema,toJsonLdHtml } from "@/shared/lib/seo-schema";
import { excerptFromRichText } from "@/shared/lib/rich-text";
import { primaryImageUrl } from "@/shared/lib/image-asset";
import { notFound } from "next/navigation";
import { ProjectDetailRex } from "@/shared/components/rex/project/project-detail-rex";
import { Breadcrumbs as BreadcrumbsRex } from "@/shared/components/rex/blocks/breadcrumbs";
import { Prose } from "@/shared/components/rex/blocks/prose";
import { ShareButton as ShareButtonRex } from "@/shared/components/rex/blocks/share-button";
import { buildFactRows,hasTypedFacts } from "@/modules/project/domain/facts-display";

const SITE_NAME = "Điện máy ELC";

interface ProjectDetailPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

function metadataForEntity(entity: ResolvedProjectEntity, slug: string): Metadata {
  if (!entity) return {};

  const pageUrl = `${BASE_URL}/du-an/${slug}`;
  const alternates = { canonical: pageUrl };

  if (entity.type === "project_type") {
    const projectType = entity.data;
    const title = projectType.metaTitle || `Dự án ${projectType.name} | ${SITE_NAME}`;
    // ProjectType has no body-copy field to excerpt from (unlike Project),
    // so the fallback is a template sentence built from its name.
    const description =
      projectType.metaDescription ||
      `Các công trình thi công hệ thống điều hòa, khí tươi tại phân khúc ${projectType.name} do ${SITE_NAME} thực hiện.`;
    const image = projectType.image || undefined;
    return {
      title,
      description,
      alternates,
      openGraph: {
        type: "website",
        title,
        description,
        url: pageUrl,
        images: image ? [{ url: image }] : undefined,
      },
      twitter: {
        card: "summary_large_image",
        title,
        description,
        images: image ? [image] : undefined,
      },
    };
  }

  const project = entity.data;
  const title = project.metaTitle || `${project.title} | ${SITE_NAME}`;
  const description = project.metaDescription || excerptFromRichText(project.description);
  const image = primaryImageUrl(project.images);
  return {
    title,
    description,
    alternates,
    openGraph: {
      type: "website",
      title,
      description,
      url: pageUrl,
      images: image ? [{ url: image }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

export async function generateMetadata({ params }: ProjectDetailPageProps): Promise<Metadata> {
  const { slug } = await params;
  const entity = await resolveProjectPathFromDb(slug);
  return metadataForEntity(entity, slug);
}

export default async function ProjectDetailPage({
  params,
  searchParams,
}: ProjectDetailPageProps) {
  const { slug } = await params;

  // Resolve the slug via the database slug registry
  const entity = await resolveProjectPathFromDb(slug);

  if (!entity) {
    notFound();
  }

  // Branch depending on entity type
  if (entity.type === "project_type") {
    const resolvedSearchParams = await searchParams;
    return (
      <ProjectListModule
        projectType={entity.data}
        searchParams={resolvedSearchParams}
      />
    );
  }

  if (entity.type === "project") {
    return <ProjectDetailView project={entity.data} />;
  }

  notFound();
}

// Sub-component to render the Project Detail page view
async function ProjectDetailView({
  project,
}: {
  project: ProjectWithCategory;
}) {
  const images = project.images || [];
  const displayCategory =
    project.categories?.[0]?.name || project.projectType?.name || "Dự án";

  const { data: { prev, next } } = await getAdjacentProjectsAction(project.id, project.projectTypeId);

  const projectSchema = SEOSchema.getProject({
    title: project.title,
    slug: project.slug,
    description: excerptFromRichText(project.description),
    images: project.images,
    province: project.facts.province ? provinceLabel(project.facts.province) : undefined,
    serviceTypes: (project.services ?? []).map((s) => s.title),
    brands: project.facts.brands,
  });
  const webPageSchema = SEOSchema.getProjectWebPage({
    slug: project.slug,
    title: project.title,
    dateModified: project.updatedAt,
  });

  const breadcrumbItems = [
    { label: "Dự án", href: "/du-an" },
    ...(project.projectType
      ? [
          {
            label: project.projectType.name,
            href: project.projectType.slug
              ? `/du-an/${project.projectType.slug}`
              : undefined,
          },
        ]
      : []),
    { label: project.title, active: true },
  ];

const facts = hasTypedFacts(project.facts) ? buildFactRows(project) : [];
  return (
    <ProjectDetailRex
      title={project.title}
      titleAlign={project.titleAlign}
      categoryLabel={displayCategory}
      images={images}
      facts={facts}
      body={<Prose content={project.description} fallbackAlt={project.title} />}
      prev={prev ? { title: prev.title, href: `/du-an/${prev.slug}` } : null}
      next={next ? { title: next.title, href: `/du-an/${next.slug}` } : null}
      share={<ShareButtonRex url={`${BASE_URL}/du-an/${project.slug}`} title={project.title} />}
      related={<RelatedProjects projectTypeId={project.projectTypeId} currentProjectId={project.id} />}
      breadcrumbs={<BreadcrumbsRex items={breadcrumbItems} />}
    >
      <TrackView entityType="project" entityId={project.id} entityName={project.title} />
      <ProjectLeadFloatingBar projectId={project.id} entityName={project.title} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdHtml({ "@context": "https://schema.org", "@graph": [projectSchema, webPageSchema] }) }}
      />
    </ProjectDetailRex>
  );
}
