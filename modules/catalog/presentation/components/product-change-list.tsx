import Image from "next/image";

import { Badge } from "@/shared/components/rex/ui/badge";
import { cn } from "@/shared/lib/utils";

import type { RevisionChange } from "../../application/productRevision";

function Side({ label, lines, images }: { label?: string; lines: string[]; images?: string[] }) {
  const empty = !images?.length && lines.length === 0;
  return (
    <div className="flex min-w-0 flex-col gap-1 rounded-lg bg-muted p-3 text-sm">
      {label && <span className="text-muted-foreground">{label}</span>}
      {empty && <span>Để trống</span>}
      {lines.map((line, i) => (
        <p key={i} className="text-pretty [overflow-wrap:anywhere]">
          {line}
        </p>
      ))}
      {!!images?.length && (
        <ul className="flex flex-wrap gap-2">
          {images.map((src, i) => (
            <li key={`${src}:${i}`}>
              <Image unoptimized src={src} alt={`Ảnh ${i + 1}`} width={64} height={64} sizes="64px" className="size-16 rounded-sm object-cover" />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ProductChangeList({ changes, labels }: { changes: RevisionChange[]; labels?: [string, string] }) {
  return (
    <ul className="flex flex-col gap-4">
      {changes.map((c) => (
        <li key={c.label} className="flex flex-col gap-2">
          <h3 className="text-sm font-medium">{c.label}</h3>
          {!!c.removed?.length && (
            <ul className="flex flex-col gap-2">
              {c.removed.map((mpn) => (
                <li key={mpn} className="flex min-w-0 flex-wrap items-center gap-2 text-sm">
                  <Badge variant="destructive" className="font-normal">Bỏ biến thể</Badge>
                  <span className="min-w-0 font-mono break-all">{mpn}</span>
                  <span>Mất giá vốn đã lưu.</span>
                </li>
              ))}
            </ul>
          )}
          <div className={cn("grid gap-2", labels && "sm:grid-cols-2")}>
            {labels && <Side label={labels[0]} lines={c.before} images={c.images?.before} />}
            <Side label={labels?.[1]} lines={c.after} images={c.images?.after} />
          </div>
          {labels && c.note && <p className="text-sm text-muted-foreground">{c.note}</p>}
        </li>
      ))}
    </ul>
  );
}
