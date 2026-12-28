"use client";

import { buttonVariants } from "@/shared/components/rex/ui/button";
import { cn } from "@/shared/lib/utils";
import { useContacts } from "@/shared/providers/contact-provider";
import { trackContactClick } from "@/modules/inquiry";

interface BuyNowButtonProps {
  productId: string;
  productName: string;
  className?: string;
}

export function BuyNowButton({ productId, productName, className }: BuyNowButtonProps) {
  const contacts = useContacts();
  const zaloContact =
    contacts.find((c) => c.type === "zalo" && c.isActive) || contacts.find((c) => c.type === "zalo");

  if (!zaloContact) return null;

  return (
    <a
      href={zaloContact.href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={(e) => {
        e.stopPropagation();
        trackContactClick({ channel: "zalo", leadType: "product", entityId: productId, entityName: productName });
      }}
      className={cn(buttonVariants({ size: "sm" }), className)}
    >
      Mua ngay
    </a>
  );
}
