import { Suspense } from "react";

import {
  ContactsRex,
  ContactsRexSkeleton,
} from "@/modules/contact/presentation/components/ContactsRex";

export const metadata = { title: "Kênh liên hệ" };

export default async function ContactsAdminPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense fallback={<ContactsRexSkeleton />}>
      <ContactsRex searchParams={searchParams} />
    </Suspense>
  );
}
