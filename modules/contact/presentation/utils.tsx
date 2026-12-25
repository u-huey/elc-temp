import Image from "next/image";
import { Globe, Link, Mail, MessageCircle, Music2, Phone, SquarePlay, type LucideProps } from "lucide-react";

import { cn } from "@/shared/lib/utils";

const ICONS: Record<string, React.ElementType> = {
  phone: Phone,
  email: Mail,
  facebook: MessageCircle,
  messenger: MessageCircle,
  tiktok: Music2,
  youtube: SquarePlay,
  website: Globe,
};

export function ContactIcon({ type, className, ...props }: LucideProps & { type: string }) {
  const Icon = ICONS[type] ?? Link;

  return (
    <span className={cn("inline-flex items-center justify-center shrink-0 aspect-square", className)}>
      {type === "zalo" ? (
        <Image src="/images/home/brand/zalo.png" alt="" width={24} height={24} unoptimized className="size-full" />
      ) : (
        <Icon className="size-full" {...props} />
      )}
    </span>
  );
}
