"use client";

import { ChevronRight, MessageCircle, PhoneForwarded, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { getDisplayContacts, type Contact } from "@/modules/contact/domain";
import { trackContactClick } from "@/modules/inquiry";
import type { ContactChannel } from "@/modules/inquiry/domain";
import { useLeadFormHref } from "@/modules/inquiry/presentation/components/LeadForm";
import { useServiceZalo } from "@/shared/components/rex/blocks/service-zalo-button";
import { BrandIcon, CallTile, isBrand } from "@/shared/components/rex/patterns/brand-icon";
import { Button } from "@/shared/components/rex/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/shared/components/rex/ui/drawer";
import { useIsOverHero } from "@/shared/hooks/use-is-over-hero";
import { formatPhone } from "@/shared/lib/format-phone";
import { cn } from "@/shared/lib/utils";
import { useAskSubject, type AskSubjectValue } from "@/shared/providers/ask-subject-provider";
import { useContacts } from "@/shared/providers/contact-provider";
import { useProductFloating } from "@/shared/providers/product-floating-provider";

const CHANNELS = ["zalo", "phone", "messenger", "facebook", "email"];
const NAME: Record<string, string> = { zalo: "Zalo", phone: "Gọi điện", messenger: "Messenger", facebook: "Facebook", email: "Email" };
const TRACKED: Partial<Record<string, ContactChannel>> = { zalo: "zalo", phone: "hotline", messenger: "messenger" };
const SHEET =
  "[--bleed:0px] [--drawer-inset:0.75rem] data-[swipe-direction=down]:rounded-xl data-[swipe-direction=down]:border sm:data-[swipe-axis=y]:left-auto sm:data-[swipe-axis=y]:w-88";

const ROW = "flex min-h-12 w-full items-center gap-3 px-4 py-2 text-sm text-foreground transition-colors duration-fast hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-focus";

function RowBody({ icon, label, detail }: { icon: React.ReactNode; label: string; detail?: string }) {
  return (
    <>
      <span className="grid size-6 shrink-0 place-items-center">{icon}</span>
      <span>{label}</span>
      {detail && <span className="ml-auto text-muted-foreground">{detail}</span>}
      <ChevronRight aria-hidden className={cn("size-4 shrink-0 text-muted-foreground", !detail && "ml-auto")} />
    </>
  );
}

function ContactRow({ contact, href, onClick }: { contact: Contact; href: string; onClick: () => void }) {
  return (
    <a href={href} target={contact.isExternal ? "_blank" : undefined} rel={contact.isExternal ? "noopener noreferrer" : undefined} className={ROW} onClick={onClick}>
      <RowBody
        icon={isBrand(contact.type) ? <BrandIcon name={contact.type} colored className="size-6" /> : <CallTile />}
        label={NAME[contact.type] ?? contact.type}
        detail={contact.type === "zalo" || contact.type === "phone" ? formatPhone(contact.value) : undefined}
      />
    </a>
  );
}

function Channel({ contact, subject }: { contact: Contact; subject: AskSubjectValue | null }) {
  const channel = TRACKED[contact.type];
  return (
    <ContactRow
      contact={contact}
      href={contact.href}
      onClick={() => {
        if (channel) trackContactClick({ channel, leadType: subject?.kind, entityId: subject?.id, entityName: subject?.name, context: { ...(subject?.kind === "service" && { serviceSlug: subject.slug, serviceLine: subject.line }), ctaPlacement: "ask-sheet" } });
      }}
    />
  );
}

function ServiceZaloRow({ contact, subject }: { contact: Contact; subject: Extract<AskSubjectValue, { kind: "service" }> }) {
  const zalo = useServiceZalo({ id: subject.id, title: subject.name, slug: subject.slug, line: subject.line, briefPrompts: subject.briefPrompts, placement: "ask-sheet" });
  return <ContactRow contact={contact} {...zalo} />;
}

export function AskElc() {
  const contacts = getDisplayContacts(useContacts(), { include: CHANNELS });
  const subject = useAskSubject();
  const pathname = usePathname();
  const { active: productDock } = useProductFloating();
  const overHero = useIsOverHero();
  const leadHref = useLeadFormHref({
    serviceId: subject?.kind === "service" ? subject.id : undefined,
    projectId: subject?.kind === "project" ? subject.id : undefined,
    entityName: subject?.name,
    entityKind: subject?.kind,
  });
  if ((contacts.length === 0 && !subject) || productDock || overHero) return null;

  return (
    <Drawer key={pathname}>
      <DrawerTrigger render={<Button size="lg" className="fixed right-4 bottom-4 z-header rounded-full shadow-lift lg:right-8" />}>
        <MessageCircle aria-hidden />
        Hỏi ELC
      </DrawerTrigger>
      <DrawerContent className={SHEET}>
        <DrawerHeader className="flex-row items-center justify-between gap-3 group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle>Thông tin liên hệ</DrawerTitle>
          <DrawerClose render={<Button variant="ghost" size="icon" aria-label="Đóng" />}>
            <X aria-hidden />
          </DrawerClose>
        </DrawerHeader>
        <ul className="mt-3 flex min-h-0 flex-col divide-y divide-border overflow-y-auto border-t border-border pb-1">
          {contacts.map((c) => (
            <li key={c.id}>
              {c.type === "zalo" && subject?.kind === "service" ? <ServiceZaloRow contact={c} subject={subject} /> : <Channel contact={c} subject={subject} />}
            </li>
          ))}
          <li>
            <Link href={leadHref} className={ROW}>
              <RowBody icon={<PhoneForwarded aria-hidden className="size-5" />} label="Để ELC gọi lại" />
            </Link>
          </li>
        </ul>
      </DrawerContent>
    </Drawer>
  );
}
