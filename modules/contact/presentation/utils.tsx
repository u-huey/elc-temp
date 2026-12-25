import { Globe, Link, Mail, MessageCircle, Music2, Phone, SquarePlay, ThumbsUp, type LucideProps } from "lucide-react";

import { ZaloIcon } from "@/shared/components/rex/patterns/zalo-icon";
import { cn } from "@/shared/lib/utils";

const ICONS: Record<string, React.ElementType> = {
  phone: Phone,
  zalo: ZaloIcon,
  email: Mail,
  facebook: ThumbsUp,
  messenger: MessageCircle,
  tiktok: Music2,
  youtube: SquarePlay,
  website: Globe,
};

export function ContactIcon({ type, className, size = 14, ...props }: LucideProps & { type: string }) {
  const Icon = ICONS[type] ?? Link;

  return (
    <span style={{ width: size, height: size }} className={cn("inline-flex items-center justify-center shrink-0 aspect-square", className)}>
      <Icon className="size-full" {...props} />
    </span>
  );
}
