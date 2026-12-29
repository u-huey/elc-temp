import type { Metadata } from "next";
import { getBranchBySlugAction } from "@/modules/branch/presentation/actions";
import { renderProse } from "@/shared/components/rex/blocks/prose";
import { resolveContentVariablesInDoc } from "@/shared/lib/content-variables";
import { resolveContentVariablesAction } from "@/shared/lib/content-variables-actions";
import { notFound } from "next/navigation";
import { getSiteDirectory } from "@/modules/settings/application/getSiteDirectory";
import { primaryImageUrl } from "@/shared/lib/image-asset";
import { excerptFromRichText } from "@/shared/lib/rich-text";
import { unwrapActionResult } from "@/shared/lib/action-result";
import { BASE_URL,SEOSchema,toJsonLdHtml } from "@/shared/lib/seo-schema";
import { BranchDetailRex } from "@/shared/components/rex/article/branch-detail-rex";

// Helper to control Google Maps zoom level
const getZoomedUrl = (url: string, zoomLevel = "15") => {
  return url.replace(/!4f[\d.]+/, `!4f${zoomLevel}`);
};

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const branch = await getBranchBySlugAction(slug).then(unwrapActionResult);
  if (!branch || !branch.isPublished) return {};

  const title = branch.metaTitle || `${branch.name} | Điện máy ELC`;
  const description =
    branch.metaDescription || excerptFromRichText(await resolveContentVariablesInDoc(branch.description, resolveContentVariablesAction)) || branch.address;
  const image = primaryImageUrl(branch.images);
  const pageUrl = `${BASE_URL}/thong-tin/${slug}`;

  return {
    title,
    description,
    alternates: { canonical: pageUrl },
    openGraph: {
      type: "website",
      title,
      description,
      url: pageUrl,
      images: image ? [{ url: image }] : undefined,
    },
  };
}

export default async function BranchDetail({ params }: Props) {
  const { slug } = await params;
  const branch = await getBranchBySlugAction(slug).then(unwrapActionResult);

  if (!branch || !branch.isPublished) {
    notFound();
  }

  // Organization schema (every page, via layout) already links to this
  // branch as subOrganization[{"@id": ".../thong-tin/<slug>#localbusiness"}]
  // — but SEOSchema.getLocalBusiness(), which is the ONLY place that @id
  // is meant to be declared as an actual LocalBusiness object, had zero
  // call sites anywhere in the repo. Every branch page shipped with a
  // dangling schema reference: Google could see the pointer but never the
  // entity it pointed to. Wiring it here is what makes those references
  // resolve to something real.
  const localBusinessSchema = SEOSchema.getLocalBusiness({
    name: branch.name,
    slug: branch.slug,
    phone: branch.phone,
    email: branch.email,
    address: branch.address,
    wardName: branch.wardName,
    provinceName: branch.provinceName,
    postalCode: branch.postalCode,
    images: branch.images,
    mapsUrl: branch.mapsUrl,
  });

  const embed = branch.mapsEmbed ? branch.mapsEmbed.match(/src="([^"]+)"/)?.[1] || branch.mapsEmbed : undefined;
  const image = primaryImageUrl(branch.images);
  const path = `/thong-tin/${slug}`;
  const directory = await getSiteDirectory({ group: "branches", href: path, title: branch.name });
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdHtml({ "@context": "https://schema.org", ...localBusinessSchema }) }}
      />
      <BranchDetailRex
        name={branch.name}
        updatedAt={branch.updatedAt || branch.createdAt}
        image={image ? { src: image, alt: branch.images[0]?.alt || branch.name, caption: branch.images[0]?.caption?.trim() } : undefined}
        address={branch.address || undefined}
        phone={branch.phone || undefined}
        email={branch.email || undefined}
        mapSrc={embed ? getZoomedUrl(embed, "15") : undefined}
        body={renderProse(await resolveContentVariablesInDoc(branch.description, resolveContentVariablesAction), branch.name)}
        directory={directory}
        current={path}
      />
    </>
  );
}
