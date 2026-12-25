import { Globe, Link, Phone, type LucideProps } from "lucide-react";

import { BrandIcon, isBrand } from "@/shared/components/rex/patterns/brand-icon";
import { cn } from "@/shared/lib/utils";

const ICONS: Record<string, React.ElementType> = {
  phone: Phone,
  website: Globe,
};

export function ContactIcon({ type, className, size = 14, ...props }: LucideProps & { type: string }) {
  const Icon = ICONS[type] ?? Link;

  return (
    <span style={{ width: size, height: size }} className={cn("inline-flex items-center justify-center shrink-0 aspect-square", className)}>
      {isBrand(type) ? <BrandIcon name={type} className="size-full" /> : <Icon className="size-full" {...props} />}
    </span>
  );
}
