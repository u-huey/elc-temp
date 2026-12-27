"use client";

import { SiZaloHex } from "@icons-pack/react-simple-icons";
import { MessageCircle, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { getDisplayContacts, type Contact } from "@/modules/contact/domain";
import { trackContactClick } from "@/modules/inquiry";
import type { ContactChannel } from "@/modules/inquiry/domain";
import { useLeadFormHref } from "@/modules/inquiry/presentation/components/LeadForm";
import { useServiceZalo } from "@/shared/components/rex/blocks/service-zalo-button";
import { BrandIcon, CallTile, isBrand } from "@/shared/components/rex/patterns/brand-icon";
import { Button, buttonVariants } from "@/shared/components/rex/ui/button";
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

function ChannelIcon({ type }: { type: string }) {
  if (type === "zalo") {
    return (
      <span className="grid size-5 place-items-center rounded-full text-white" style={{ backgroundColor: SiZaloHex }}>
        <BrandIcon name="zalo" className="size-4" />
      </span>
    );
  }
  return isBrand(type) ? <BrandIcon name={type} colored className="size-5" /> : <CallTile round />;
}

function ContactButton({ contact, href, onClick }: { contact: Contact; href: string; onClick: () => void }) {
  const name = NAME[contact.type] ?? contact.type;
  return (
    <a href={href} target={contact.isExternal ? "_blank" : undefined} rel={contact.isExternal ? "noopener noreferrer" : undefined} className={cn(buttonVariants({ variant: "secondary", size: "lg" }), "w-full text-foreground")} onClick={onClick}>
      <span className="flex w-44 items-center gap-2">
        <span className="grid size-6 shrink-0 place-items-center">
          <ChannelIcon type={contact.type} />
        </span>
        {contact.type === "phone" ? `${name} ${formatPhone(contact.value)}` : name}
      </span>
    </a>
  );
}

function Channel({ contact, subject }: { contact: Contact; subject: AskSubjectValue | null }) {
  const channel = TRACKED[contact.type];
  return (
    <ContactButton
      contact={contact}
      href={contact.href}
      onClick={() => {
        if (channel) trackContactClick({ channel, leadType: subject?.kind, entityId: subject?.id, entityName: subject?.name, context: { ...(subject?.kind === "service" && { serviceSlug: subject.slug, serviceLine: subject.line }), ctaPlacement: "ask-sheet" } });
      }}
    />
  );
}

function ServiceZaloAction({ contact, subject }: { contact: Contact; subject: Extract<AskSubjectValue, { kind: "service" }> }) {
  const zalo = useServiceZalo({ id: subject.id, title: subject.name, slug: subject.slug, line: subject.line, briefPrompts: subject.briefPrompts, placement: "ask-sheet" });
  return <ContactButton contact={contact} {...zalo} />;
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
        <DrawerHeader className="relative flex-row items-center justify-center px-14">
          <DrawerTitle>Thông tin liên hệ</DrawerTitle>
          <DrawerClose render={<Button variant="ghost" size="icon" aria-label="Đóng" className="absolute top-3 right-3" />}>
            <X aria-hidden />
          </DrawerClose>
        </DrawerHeader>
        <ul className="flex min-h-0 flex-col gap-2 overflow-y-auto p-4">
          {contacts.map((c) => (
            <li key={c.id}>
              {c.type === "zalo" && subject?.kind === "service" ? <ServiceZaloAction contact={c} subject={subject} /> : <Channel contact={c} subject={subject} />}
            </li>
          ))}
          <li>
            <Link href={leadHref} className={buttonVariants({ size: "lg", className: "w-full" })}>
              Gửi yêu cầu
            </Link>
          </li>
        </ul>
      </DrawerContent>
    </Drawer>
  );
}
