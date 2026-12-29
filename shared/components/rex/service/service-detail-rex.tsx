import { TrackView } from "@/modules/event";
import type { FAQ } from "@/modules/faq/domain/types";
import type { ProjectWithCategory } from "@/modules/project/domain/types";
import { SERVICE_LINES } from "@/modules/service/domain/line";
import type { ServiceWithRelations } from "@/modules/service/domain/types";
import { ServiceDirectorCard } from "@/shared/components/rex/blocks/service-director-card";
import { ShareButton } from "@/shared/components/rex/blocks/share-button";
import { FaqPane } from "@/shared/components/rex/article/faq-pane";
import { DetailCover } from "@/shared/components/rex/patterns/detail-cover";
import { DetailList } from "@/shared/components/rex/patterns/detail-list";
import { DetailSection } from "@/shared/components/rex/patterns/detail-section";
import { DetailShell } from "@/shared/components/rex/patterns/detail-shell";
import { DocBody } from "@/shared/components/rex/patterns/doc-toc";
import { MonoLabel } from "@/shared/components/rex/patterns/mono-label";
import { RelatedCards } from "@/shared/components/rex/patterns/related-cards";
import type { DirectoryGroup } from "@/shared/components/rex/patterns/site-directory";
import { mapServiceToCardData } from "@/modules/service/domain/mappers";
import { primaryImageUrl } from "@/shared/lib/image-asset";
import type { TocItem } from "@/shared/lib/doc-toc";
import { BASE_URL, SEOSchema, toJsonLdHtml } from "@/shared/lib/seo-schema";
import { AskSubject } from "@/shared/providers/ask-subject-provider";

export function ServiceDetailRex({
  service,
  faqs,
  related,
  projects = [],
  body = { html: "", toc: [] },
  directory,
  current,
}: {
  service: ServiceWithRelations;
  faqs: FAQ[];
  related: ServiceWithRelations[];
  projects?: ProjectWithCategory[];
  body?: { html: string; toc: TocItem[] };
  directory: DirectoryGroup[];
  current: string;
}) {
  const image = service.images?.[0];
  const imageAlt = image?.alt?.trim() || `${service.title} - Điện máy ELC`;
  const imageCaption = image?.caption?.trim();
  const pageUrl = `${BASE_URL}/dich-vu/${service.slug}`;
  const imageUrl = image ? (image.url.startsWith("/") ? `${BASE_URL}${image.url}` : image.url) : undefined;
  const lineInfo = SERVICE_LINES[service.line];
  const facts = service.labels ?? [];

  const jsonLd = [
    SEOSchema.getWebPage({
      name: service.metaTitle || service.title,
      url: pageUrl,
      description: service.metaDescription || service.description,
      datePublished: service.createdAt,
      dateModified: service.updatedAt,
      imageUrl,
      aboutId: `${pageUrl}#service`,
    }),
    SEOSchema.getService({
      title: service.title,
      slug: service.slug,
      metaDescription: service.metaDescription,
      description: service.description,
      image: imageUrl ? { url: imageUrl, alt: imageAlt, caption: imageCaption } : null,
    }),
    ...(faqs.length > 0 ? [SEOSchema.getFAQPage(faqs)] : []),
  ];

  return (
    <>
      <TrackView entityType="service" entityId={service.id} entityName={service.title} />
      <AskSubject value={{ kind: "service", id: service.id, name: service.title, slug: service.slug, line: service.line }} />
      {jsonLd.map((schema, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: toJsonLdHtml({ "@context": "https://schema.org", ...schema }) }} />
      ))}

      <DetailShell
        crumbs={[{ label: "Dịch vụ", href: "/dich-vu" }, { label: service.title }]}
        title={service.title}
        lead={service.description}
        cover={
          <>
            <MonoLabel>{lineInfo.label}</MonoLabel>
            {image && <DetailCover src={image.url} alt={imageAlt} caption={imageCaption} />}
            <DetailList caption="Kèm theo dịch vụ" items={facts} />
          </>
        }
        updatedAt={service.updatedAt}
        actions={<ShareButton url={pageUrl} title={service.title} label="Chia sẻ dịch vụ này" />}
        toc={body.toc}
        directory={directory}
        current={current}
        after={
          <>
            {projects.length > 0 && (
              <DetailSection title="Công trình đã thực hiện">
                <RelatedCards
                  items={projects.map((project) => {
                    const src = primaryImageUrl(project.images);
                    return {
                      id: project.id,
                      href: `/du-an/${project.slug}`,
                      title: project.title,
                      image: src ? { src, alt: project.images.find((i) => i.url === src)?.alt || project.title } : null,
                    };
                  })}
                />
              </DetailSection>
            )}
            <FaqPane faqs={faqs} flat />
            <DetailSection title="Người đại diện ELC">
              <ServiceDirectorCard />
            </DetailSection>
            {related.length > 0 && (
              <DetailSection title="Dịch vụ liên quan">
                <RelatedCards
                  items={related.map(mapServiceToCardData).map((card) => ({
                    id: card.id,
                    href: `/dich-vu/${card.slug}`,
                    title: card.title,
                    image: card.image ? { src: card.image, alt: card.title } : null,
                    summary: card.description,
                    tags: card.badges,
                  }))}
                />
              </DetailSection>
            )}
          </>
        }
      >
        <DocBody title={service.title} html={body.html} toc={body.toc} />
      </DetailShell>
    </>
  );
}
