import type { Metadata } from "next";
import { getBranchesAction } from "@/modules/branch/presentation/actions";
import { getPagesAction } from "@/modules/page/presentation/actions";
import { sortByOrderIndex } from "@/shared/lib/helpers";
import { ScrollToActiveBranch } from "./ScrollToActiveBranch";
import { unwrapActionResult } from "@/shared/lib/action-result";
import { BASE_URL } from "@/shared/lib/seo-schema";
import { InfoHubRex } from "@/shared/components/rex/article/info-hub-rex";
import { primaryImageUrl } from "@/shared/lib/image-asset";

export const metadata: Metadata = {
  title: "Thông tin liên hệ & chi nhánh | Điện máy ELC",
  description:
    "Địa chỉ văn phòng, showroom, kho bãi kỹ thuật của Điện máy ELC — thông tin liên hệ, bản đồ và giờ làm việc từng chi nhánh.",
  alternates: { canonical: `${BASE_URL}/thong-tin` },
};

async function getCachedInformationData() {
  const allPages = await getPagesAction()
    .then(unwrapActionResult)
    .then((pages) => pages.filter((p) => p.isPublished));
  const allBranches = await getBranchesAction({ isPublished: true }).then(unwrapActionResult);
  return {
    allPages: sortByOrderIndex(allPages ?? []),
    allBranches: sortByOrderIndex(allBranches ?? []),
  };
}

export default async function InformationHub({
  params,
}: {
  params?: Promise<{ slug?: string }>;
}) {
  const resolvedParams = params ? await params : undefined;
  const slug = resolvedParams?.slug;

  const { allPages, allBranches } =
    await getCachedInformationData();

return (
    <main className="p-1.5">
      <ScrollToActiveBranch slug={slug} />
      <InfoHubRex
        pages={allPages.map((p) => ({ id: p.id, href: `/${p.slug}`, label: p.title }))}
        branches={allBranches.map((b) => {
          const image = primaryImageUrl(b.images);
          return {
            id: b.id,
            slug: b.slug,
            name: b.name,
            address: b.address || undefined,
            phone: b.phone || undefined,
            image: image ? { src: image, alt: b.name } : undefined,
          };
        })}
      />
    </main>
  );
}
