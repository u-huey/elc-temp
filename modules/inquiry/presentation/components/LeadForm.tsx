"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MessageSquareText } from "lucide-react";

import { cn } from "@/shared/lib/utils";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/shared/components/rex/ui/button";

type EntityKind = "product" | "project" | "service";

interface LeadFormProps {
  productId?: string;
  projectId?: string;
  serviceId?: string;
  // Name of the product/project/service being viewed — carried along as a
  // query param so the full-screen form can pre-compose a (still editable)
  // message. Omit for a general/no-context inquiry.
  entityName?: string;
  entityKind?: EntityKind;
  triggerLabel?: string;
  triggerVariant?: VariantProps<typeof buttonVariants>["variant"];
  triggerSize?: VariantProps<typeof buttonVariants>["size"];
  showIcon?: boolean;
  className?: string;
}

export function useLeadFormHref({ productId, projectId, serviceId, entityName, entityKind }: Pick<LeadFormProps, "productId" | "projectId" | "serviceId" | "entityName" | "entityKind">) {
  const pathname = usePathname();

  const params = new URLSearchParams();
  if (productId) params.set("productId", productId);
  if (projectId) params.set("projectId", projectId);
  if (serviceId) params.set("serviceId", serviceId);
  if (entityName) params.set("entityName", entityName);
  if (entityKind) params.set("entityKind", entityKind);
  if (pathname) params.set("returnTo", pathname);

  return `/form?${params.toString()}`;
}

// Navigates to the full-screen, one-question-at-a-time consultation form at
// /form (see LeadFormScreen) instead of opening a dialog/drawer.
// At most one of productId/projectId/serviceId should be passed; enforced
// again server-side (see elc-go internal/inquiry/domain's
// chk_inquiry_single_entity).
export function LeadForm({
  productId,
  projectId,
  serviceId,
  entityName,
  entityKind,
  triggerLabel = "Yêu cầu tư vấn / báo giá",
  triggerVariant = "outline",
  triggerSize = "lg",
  showIcon = true,
  className,
}: LeadFormProps) {
  const href = useLeadFormHref({ productId, projectId, serviceId, entityName, entityKind });

  return (
    <Link href={href} className={cn(buttonVariants({ variant: triggerVariant, size: triggerSize }), className)}>
      {showIcon && <MessageSquareText size={18} className="mr-2" />}
      {triggerLabel}
    </Link>
  );
}
