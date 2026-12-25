import type { Metadata } from "next";
import { getBranchBySlugAction } from "@/modules/branch/presentation/actions";
import { Prose } from "@/shared/components/rex/blocks/prose";
import { notFound } from "next/navigation";
import { getPublicLayoutData } from "@/modules/settings";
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

// Lighter than getBranchData below (which also fetches getPublicLayoutData
// for the header/footer) — generateMetadata only needs the branch itself.
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const branch = await getBranchBySlugAction(slug).then(unwrapActionResult);
  if (!branch || !branch.isPublished) return {};

  const title = branch.metaTitle || `${branch.name} | Điện máy ELC`;
  const description =
    branch.metaDescription || excerptFromRichText(branch.description) || branch.address;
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

async function getBranchData(slug: string) {
  const branch = await getBranchBySlugAction(slug).then(unwrapActionResult);
  const { contacts, branches } = await getPublicLayoutData();
  return {
    branch,
    branches,
    contacts,
  };
}

export default async function BranchDetail({ params }: Props) {
  const { slug } = await params;
  const { branch } = await getBranchData(slug);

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
    images: branch.images,
    mapsUrl: branch.mapsUrl,
  });

const embed = branch.mapsEmbed ? branch.mapsEmbed.match(/src="([^"]+)"/)?.[1] || branch.mapsEmbed : undefined;
  const image = primaryImageUrl(branch.images);
  return (
    <main className="p-1.5">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLdHtml({ "@context": "https://schema.org", ...localBusinessSchema }) }}
      />
      <BranchDetailRex
        name={branch.name}
        nameAlign={branch.nameAlign}
        image={image ? { src: image, alt: branch.images[0]?.alt || branch.name } : undefined}
        address={branch.address || undefined}
        phone={branch.phone || undefined}
        email={branch.email || undefined}
        mapSrc={embed ? getZoomedUrl(embed, "15") : undefined}
        description={<Prose content={branch.description} fallbackAlt={branch.name} />}
      />
    </main>
  );
}
