import type { ReactNode } from "react";

import type { BreadcrumbStep } from "@/shared/components/rex/blocks/breadcrumbs";
import { DetailCover } from "@/shared/components/rex/patterns/detail-cover";
import { DetailFacts } from "@/shared/components/rex/patterns/detail-facts";
import { DetailGallery } from "@/shared/components/rex/patterns/detail-gallery";
import { DetailSection } from "@/shared/components/rex/patterns/detail-section";
import { DetailShell } from "@/shared/components/rex/patterns/detail-shell";
import { DocBody } from "@/shared/components/rex/patterns/doc-toc";
import { MonoLabel } from "@/shared/components/rex/patterns/mono-label";
import type { DirectoryGroup } from "@/shared/components/rex/patterns/site-directory";
import type { TocItem } from "@/shared/lib/doc-toc";

export function ProjectDetailRex({
  title,
  updatedAt,
  crumbs,
  categoryLabel,
  images,
  facts,
  body,
  share,
  related,
  directory,
  current,
}: {
  title: string;
  updatedAt?: string;
  crumbs: BreadcrumbStep[];
  categoryLabel: string;
  images: { url: string; alt?: string | null; caption?: string | null }[];
  facts: { label: string; value: string }[];
  body: { html: string; toc: TocItem[] };
  share?: ReactNode;
  related?: ReactNode;
  directory: DirectoryGroup[];
  current: string;
}) {
  const [cover, ...gallery] = images;
  return (
    <DetailShell
      crumbs={crumbs}
      title={title}
      updatedAt={updatedAt}
      cover={
        <>
          <MonoLabel>Danh mục: {categoryLabel}</MonoLabel>
          {cover && <DetailCover src={cover.url} alt={cover.alt || title} caption={cover.caption?.trim()} />}
          <DetailFacts caption="Thông tin dự án" rows={facts} />
        </>
      }
      actions={share}
      toc={body.toc}
      directory={directory}
      current={current}
      after={
        <>
          {gallery.length > 0 && (
            <DetailSection title="Thêm hình ảnh">
              <DetailGallery images={gallery.map((image, i) => ({ url: image.url, alt: image.alt || `${title} - ảnh ${i + 2}`, caption: image.caption }))} />
            </DetailSection>
          )}
          {related}
        </>
      }
    >
      <DocBody title={title} html={body.html} toc={body.toc} />
    </DetailShell>
  );
}
