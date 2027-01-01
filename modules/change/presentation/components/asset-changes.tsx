import { TriangleAlertIcon } from "lucide-react";
import Image from "next/image";

import { Alert, AlertDescription, AlertTitle } from "@/shared/components/rex/ui/alert";
import { Badge } from "@/shared/components/rex/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/shared/components/rex/ui/card";

import type { AssetChange } from "../../application/assetDiff";
import type { Asset } from "../../application/assets";
import { outsidePlace } from "../../domain/elcAddress";

const KIND = { link: "link", image: "ảnh" };
const HOW = { added: "Thêm", removed: "Xoá", retargeted: "Đổi địa chỉ", reworded: "Đổi chữ" };

function Side({ label, asset, showText }: { label?: string; asset: Asset; showText: boolean }) {
  const thumbnail = asset.kind === "image" && !outsidePlace(asset.url);
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {label && <span className="text-xs text-muted-foreground">{label}</span>}
      {showText && asset.text && <span className="break-words">“<bdi>{asset.text}</bdi>”</span>}
      <bdi className="font-mono text-xs break-all">{asset.url}</bdi>
      {thumbnail && (
        <Image unoptimized src={asset.url} alt={asset.text} width={64} height={64} sizes="64px" className="size-16 rounded-sm object-cover" />
      )}
    </div>
  );
}

function AssetItem({ change }: { change: AssetChange }) {
  const { before, after, outside } = change;
  const both = !!before && !!after;
  const sameText = both && before.text === after.text;
  return (
    <li className="flex min-w-0 flex-col gap-2 border-b border-border pb-4 text-sm last:border-b-0 last:pb-0">
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        <Badge variant="secondary" className="font-normal">{HOW[change.how]} {KIND[change.kind]}</Badge>
        {outside && <Badge variant="destructive" className="font-normal">Ngoài ELC</Badge>}
        {outside && <span className="min-w-0 font-mono text-xs break-all">{outside}</span>}
        <span className="min-w-0 break-words text-muted-foreground">{change.field}</span>
      </div>
      {sameText && after.text && <span className="break-words">“<bdi>{after.text}</bdi>”</span>}
      {before && <Side label={both ? "Trước" : undefined} asset={before} showText={!sameText} />}
      {after && <Side label={both ? "Sau" : undefined} asset={after} showText={!sameText} />}
    </li>
  );
}

export function AssetChanges({ changes }: { changes: AssetChange[] }) {
  const outside = changes.flatMap((change) => change.outside ?? []);
  return (
    <>
      {outside.length > 0 && (
        <Alert>
          <TriangleAlertIcon aria-hidden />
          <AlertTitle>{outside.length} địa chỉ thêm hoặc đổi nằm ngoài ELC</AlertTitle>
          <AlertDescription className="min-w-0 break-words">
            Kiểm từng địa chỉ trước khi duyệt: {[...new Set(outside)].join(", ")}.
          </AlertDescription>
        </Alert>
      )}
      <Card>
        <CardHeader>
          <CardTitle>Link và ảnh thay đổi</CardTitle>
        </CardHeader>
        <CardContent>
          {changes.length === 0 ? (
            <p className="text-sm text-muted-foreground">Không có link hay ảnh nào đổi.</p>
          ) : (
            <ul className="flex flex-col gap-4">
              {changes.map((change, i) => (
                <AssetItem key={i} change={change} />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </>
  );
}
