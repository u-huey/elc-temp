"use client";

import Image from "next/image";
import { useEffect, useState, type CSSProperties } from "react";

import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle } from "@/shared/components/rex/ui/dialog";
import { isMobileDevice } from "@/shared/lib/zalo-message";

const ZALO_HOST = /^(www\.)?zalo\.me$/;
const FINDER = 7;
const VERSION = 5;
const VERSION_BYTES = 44;
const LOGO_CLEARANCE = 0.17;

export function ZaloQrDialog() {
  const [qr, setQr] = useState<{ dots: string; size: number; x: number; y: number }>();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onClick = async (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link || !ZALO_HOST.test(link.hostname) || isMobileDevice() || event.metaKey || event.ctrlKey || event.shiftKey) return;
      event.preventDefault();
      const from = link.getBoundingClientRect();
      const x = from.left + from.width / 2 - window.innerWidth / 2;
      const y = from.top + from.height / 2 - window.innerHeight / 2;
      try {
        const { create } = await import("qrcode");
        const version = link.href.length <= VERSION_BYTES ? VERSION : undefined;
        const { size, data } = create(link.href, { errorCorrectionLevel: "H", version }).modules;
        setQr({ dots: dotPath(data, size), size, x, y });
        setOpen(true);
      } catch {
        window.location.assign(link.href);
      }
    };
    window.addEventListener("click", onClick, true);
    void import("qrcode").catch(() => {});
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent
        showCloseButton={false}
        style={{ "--from-x": `${qr?.x ?? 0}px`, "--from-y": `${qr?.y ?? 0}px` } as CSSProperties}
        className="qr-pop w-80 justify-items-center gap-4 data-closed:animate-none data-open:animate-none sm:max-w-80"
      >
        <DialogTitle className="sr-only">Nhắn Zalo cho ELC</DialogTitle>
        {qr && <QrCode dots={qr.dots} size={qr.size} />}
        <DialogDescription className="qr-late text-center text-balance">Mở Zalo trên điện thoại, quét mã để nhắn ELC.</DialogDescription>
        <DialogClose className="sr-only rounded-full text-sm focus-visible:not-sr-only focus-visible:px-3 focus-visible:py-1 focus-visible:outline-2 focus-visible:outline-ring">Đóng</DialogClose>
      </DialogContent>
    </Dialog>
  );
}

function QrCode({ dots, size }: { dots: string; size: number }) {
  const corners = [[0, 0], [size - FINDER, 0], [0, size - FINDER]];
  return (
    <div className="relative w-full max-w-64 rounded-lg bg-white p-3 text-black">
      <svg role="img" aria-label="Mã QR Zalo" viewBox={`0 0 ${size} ${size}`} className="aspect-square h-auto w-full" fill="currentColor">
        <path d={dots} />
        {corners.map(([x, y]) => (
          <g key={`${x}-${y}`}>
            <rect x={x + 0.5} y={y + 0.5} width={6} height={6} rx={2} fill="none" stroke="currentColor" strokeWidth={1} />
            <rect x={x + 2} y={y + 2} width={3} height={3} rx={1} />
          </g>
        ))}
      </svg>
      <Image src="/logo/elc-mark.svg" alt="" width={56} height={56} unoptimized className="absolute top-1/2 left-1/2 h-auto w-1/4 -translate-x-1/2 -translate-y-1/2 brightness-0" />
    </div>
  );
}

function dotPath(data: Uint8Array, size: number) {
  const inFinder = (x: number, y: number) =>
    (x < FINDER && y < FINDER) || (x >= size - FINDER && y < FINDER) || (x < FINDER && y >= size - FINDER);
  const underLogo = (x: number, y: number) => Math.hypot(x + 0.5 - size / 2, y + 0.5 - size / 2) < size * LOGO_CLEARANCE;
  let path = "";
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (data[y * size + x] && !inFinder(x, y) && !underLogo(x, y)) path += `M${x + 0.1} ${y + 0.5}a.4 .4 0 1 0 .8 0a.4 .4 0 1 0-.8 0`;
    }
  }
  return path;
}
