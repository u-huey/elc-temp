import { TrackView } from "@/modules/event";
import type { FAQ } from "@/modules/faq/domain/types";
import { LeadForm } from "@/modules/inquiry/presentation/components/LeadForm";
import { SERVICE_LINES } from "@/modules/service/domain/line";
import type { ServiceWithRelations } from "@/modules/service/domain/types";
import { ServiceZaloButton } from "@/shared/components/rex/blocks/service-zalo-button";
import { ServiceDirectorCard } from "@/shared/components/rex/blocks/service-director-card";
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
import type { TocItem } from "@/shared/lib/doc-toc";
import { BASE_URL, SEOSchema, toJsonLdHtml } from "@/shared/lib/seo-schema";
import { AskSubject } from "@/shared/providers/ask-subject-provider";

export function ServiceDetailRex({
  service,
  faqs,
  related,
  body = { html: "", toc: [] },
  directory,
  current,
}: {
  service: ServiceWithRelations;
  faqs: FAQ[];
  related: ServiceWithRelations[];
  body?: { html: string; toc: TocItem[] };
  directory: DirectoryGroup[];
  current: string;
}) {
  const image = service.images?.[0];
  const imageAlt = image?.alt?.trim() || `${service.title} - Điện máy ELC`;
  const imageCaption = image?.caption?.trim();
  const pageUrl = `${BASE_URL}/dich-vu/${service.slug}`;
  const imageUrl = image ? (image.url.startsWith("/") ? `${BASE_URL}${image.url}` : image.url) : undefined;
  const updatedAt = new Date(service.updatedAt);
  const hasUpdatedAt = !Number.isNaN(updatedAt.getTime());
  const lineInfo = SERVICE_LINES[service.line];
  const facts = service.labels ?? [];
  const hasBrief = service.briefPrompts.length > 0;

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
      <AskSubject value={{ kind: "service", id: service.id, name: service.title, slug: service.slug, line: service.line, briefPrompts: service.briefPrompts }} />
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
        meta={
          body.html && hasUpdatedAt ? (
            <p className="text-sm text-muted-foreground">
              Cập nhật lần cuối:{" "}
              <time dateTime={updatedAt.toISOString()}>{new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" }).format(updatedAt)}</time>
            </p>
          ) : undefined
        }
        toc={body.toc}
        directory={directory}
        current={current}
        after={
          <>
            <FaqPane faqs={faqs} flat />
            <DetailSection title={hasBrief ? lineInfo.briefHeading : "Nhắn Zalo để được tư vấn và báo giá"}>
              <p className="text-sm text-muted-foreground">Bấm nút bên dưới, nội dung được soạn sẵn, bạn chỉ cần điền và gửi trong Zalo.</p>
              <DetailList items={service.briefPrompts} />
              <div className="flex flex-wrap items-center gap-3">
                <ServiceZaloButton id={service.id} title={service.title} slug={service.slug} line={service.line} briefPrompts={service.briefPrompts} placement="detail-closing" size="lg" />
                <LeadForm serviceId={service.id} entityName={service.title} entityKind="service" triggerLabel="Yêu cầu tư vấn" triggerVariant="ghost" showIcon={false} />
              </div>
            </DetailSection>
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
                    action: <ServiceZaloButton id={card.id} title={card.title} slug={card.slug} line={card.line} briefPrompts={card.briefPrompts} placement="related-card" className="w-full" />,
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
