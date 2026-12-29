import type { Metadata } from "next";
// Imported by direct path, NOT from "@/modules/service" — that barrel's
// `export *` also re-exports ServiceManagement (the admin editor,
// TiptapEditor/StarterKit/prosemirror-view and all). Barrel `export *`
// defeats tree-shaking across that many re-export hops, so importing
// ServiceDetailModule through it pulled the whole admin editor into this
// public page's client bundle — confirmed via `next experimental-analyze`
// (2026-09-24): tiptap-shared.ts and its prosemirror-view chain showed up
// as real chunk_parts entries mapped to this route's own client output
// file, not just "listed as available". modules/catalog already avoids
// this (ProductDetailModule is imported by path, never through its
// barrel) — this matches that pattern.
import {
getServiceBySlugAction,
getServicesAction,
} from "@/modules/service/presentation/actions";
import { BASE_URL } from "@/shared/lib/seo-schema";
import { primaryImageUrl } from "@/shared/lib/image-asset";
import { notFound } from "next/navigation";
import { getFAQsAction } from "@/modules/faq";
import { getProjectsAction } from "@/modules/project/presentation/actions";
import { getTopics } from "@/modules/news/application/getTopics";
import { firstUnique, newestFirst, rankByLabels, systemLabels } from "@/modules/topic-label/application/rank";
import { renderProse } from "@/shared/components/rex/blocks/prose";
import { resolveContentVariablesInDoc } from "@/shared/lib/content-variables";
import { resolveContentVariablesAction } from "@/shared/lib/content-variables-actions";
import { getSiteDirectory } from "@/modules/settings/application/getSiteDirectory";
import { ServiceDetailRex } from "@/shared/components/rex/service/service-detail-rex";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  const { data: services } = await getServicesAction({ isPublished: true });
  return services
    .map((s) => s.slug)
    .filter(Boolean)
    .map((slug) => ({ slug }));
}

// ─── Cached fetchers ────────────────────────────────────────────────────────

async function getCachedService(slug: string) {
  return getServiceBySlugAction(slug);
}

// ─── Metadata ────────────────────────────────────────────────────────────────

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = await getCachedService(slug);
  // A service that is not published has no page (the Markdown twin and the routing table say the same).
  if (!service || !service.isPublished) return {};

  const title = service.metaTitle || `${service.title} | Điện máy ELC`;
  const description = service.metaDescription || service.description || undefined;
  const image = primaryImageUrl(service.images);
  const pageUrl = `${BASE_URL}/dich-vu/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      type: "website",
      title,
      description,
      url: pageUrl,
      images: image ? [{ url: image, alt: service.images[0]?.alt || service.title }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: image ? [image] : undefined,
    },
  };
}

// ─── Main page handler ───────────────────────────────────────────────────────

export default async function ServiceSlugPage({ params }: PageProps) {
  const { slug } = await params;

  const service = await getCachedService(slug);
  if (!service || !service.isPublished) notFound();

  const path = `/dich-vu/${slug}`;
  const [{ data: faqs }, { data: published }, directory, topics, { data: projects }] = await Promise.all([
    getFAQsAction("service", service.id),
    getServicesAction({ isPublished: true }),
    getSiteDirectory({ group: "services", href: path, title: service.title, shortTitle: service.shortTitle }),
    getTopics().catch(() => []),
    getProjectsAction({ isPublished: true, serviceSlug: slug, limit: 6 }),
  ]);
  const labelsOf = (s: typeof service) => [...systemLabels(s.categoryIds, topics), ...(s.topicLabels ?? [])];
  const others = published.filter((s) => s.id !== service.id);
  const related = firstUnique(
    3,
    rankByLabels(labelsOf(service), newestFirst(others), labelsOf),
    others.filter((s) => s.line === service.line),
  );
  return (
    <ServiceDetailRex
      service={service}
      faqs={faqs}
      related={related}
      projects={projects}
      body={service.content ? renderProse(await resolveContentVariablesInDoc(service.content, resolveContentVariablesAction), service.title) : undefined}
      directory={directory}
      current={path}
    />
  );
}
