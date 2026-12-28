import { ContactAnchor } from "@/shared/components/rex/patterns/contact-anchor";
import { DetailCover } from "@/shared/components/rex/patterns/detail-cover";
import { DetailFacts } from "@/shared/components/rex/patterns/detail-facts";
import { DetailMap } from "@/shared/components/rex/patterns/detail-map";
import { DetailShell } from "@/shared/components/rex/patterns/detail-shell";
import { DocBody } from "@/shared/components/rex/patterns/doc-toc";
import type { DirectoryGroup } from "@/shared/components/rex/patterns/site-directory";
import type { TocItem } from "@/shared/lib/doc-toc";
import type { ArticleImage } from "./types";

export function BranchDetailRex({
  name,
  updatedAt,
  image,
  address,
  phone,
  email,
  mapSrc,
  body = { html: "", toc: [] },
  directory,
  current,
}: {
  name: string;
  updatedAt?: string;
  image?: ArticleImage;
  address?: string;
  phone?: string;
  email?: string;
  mapSrc?: string;
  body?: { html: string; toc: TocItem[] };
  directory: DirectoryGroup[];
  current: string;
}) {
  const tel = phone?.replace(/\s/g, "");
  const rows: { label: string; value: React.ReactNode }[] = [];
  if (address) rows.push({ label: "Địa chỉ", value: address });
  if (tel) rows.push({ label: "Điện thoại", value: <ContactAnchor contactType="phone" href={`tel:${tel}`} className="font-mono tabular-nums hover:underline">{phone}</ContactAnchor> });
  if (email) rows.push({ label: "Email", value: <a href={`mailto:${email}`} className="hover:underline">{email}</a> });

  return (
    <DetailShell
      crumbs={[{ label: "Thông tin", href: "/thong-tin" }, { label: name }]}
      title={name}
      updatedAt={updatedAt}
      cover={
        <>
          {image && <DetailCover src={image.src} alt={image.alt} caption={image.caption} />}
          <DetailFacts rows={rows} />
          {mapSrc && <DetailMap title={`Bản đồ ${name}`} src={mapSrc} />}
        </>
      }
      toc={body.toc}
      directory={directory}
      current={current}
    >
      <DocBody title={name} html={body.html} toc={body.toc} />
    </DetailShell>
  );
}
