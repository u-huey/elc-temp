import Image from "next/image";

import { Prose } from "@/shared/components/rex/blocks/prose";

import type { FieldDiff } from "../../application/diff";

export function ChangeValue({ row, side }: { row: FieldDiff; side: "before" | "after" }) {
  const doc = row.docs?.[side];
  if (doc) return <Prose content={doc} anchors={false} className="max-w-full overflow-x-auto" />;
  const images = row.images?.[side];
  if (!images?.length) return row[side];
  return (
    <>
      <span className="flex flex-wrap gap-2">
        {images.map((src, i) => (
          <Image key={`${src}:${i}`} unoptimized src={src} alt={`Ảnh ${i + 1}`} width={96} height={96} sizes="96px" className="size-24 rounded-sm object-cover" />
        ))}
      </span>
      {row.key === "images" && <span className="block">{row[side]}</span>}
    </>
  );
}
