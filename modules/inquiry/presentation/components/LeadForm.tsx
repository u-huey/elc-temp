"use client";

import { usePathname } from "next/navigation";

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
}

export function useLeadFormHref({ productId, projectId, serviceId, entityName, entityKind }: LeadFormProps) {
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
