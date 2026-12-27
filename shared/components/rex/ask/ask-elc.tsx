"use client";

import { MessageCircle, X } from "lucide-react";
import { usePathname } from "next/navigation";

import { getDisplayContacts, type Contact } from "@/modules/contact/domain";
import { ContactIcon } from "@/modules/contact/presentation/utils";
import { trackContactClick } from "@/modules/inquiry";
import type { ContactChannel } from "@/modules/inquiry/domain";
import { LeadForm } from "@/modules/inquiry/presentation/components/LeadForm";
import { ServiceZaloButton } from "@/shared/components/rex/blocks/service-zalo-button";
import { Button, buttonVariants } from "@/shared/components/rex/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerHeader, DrawerTitle, DrawerTrigger } from "@/shared/components/rex/ui/drawer";
import { useIsOverHero } from "@/shared/hooks/use-is-over-hero";
import { formatPhone } from "@/shared/lib/format-phone";
import { useAskSubject, type AskSubjectValue } from "@/shared/providers/ask-subject-provider";
import { useContacts } from "@/shared/providers/contact-provider";
import { useProductFloating } from "@/shared/providers/product-floating-provider";

const CHANNELS = ["zalo", "phone", "messenger", "facebook", "email"];
const NAME: Record<string, string> = { messenger: "Messenger", facebook: "Facebook", email: "Email" };
const TRACKED: Partial<Record<string, ContactChannel>> = { zalo: "zalo", phone: "hotline", messenger: "messenger" };
const SHEET =
  "[--bleed:0px] [--drawer-inset:0.75rem] data-[swipe-direction=down]:rounded-xl data-[swipe-direction=down]:border sm:data-[swipe-axis=y]:left-auto sm:data-[swipe-axis=y]:w-88";

function Channel({ contact, subject, primary }: { contact: Contact; subject: AskSubjectValue | null; primary?: boolean }) {
  const channel = TRACKED[contact.type];
  const label = contact.type === "zalo" ? "Nhắn Zalo" : contact.type === "phone" ? `Gọi ${formatPhone(contact.value)}` : (NAME[contact.type] ?? contact.type);
  return (
    <a
      href={contact.href}
      target={contact.isExternal ? "_blank" : undefined}
      rel={contact.isExternal ? "noopener noreferrer" : undefined}
      className={buttonVariants({ variant: primary ? (contact.type === "zalo" ? "default" : "outline") : "ghost", size: "lg", className: primary ? "w-full" : "w-full justify-start" })}
      onClick={() => {
        if (channel) trackContactClick({ channel, leadType: subject?.kind, entityId: subject?.id, entityName: subject?.name, context: { ...(subject?.kind === "service" && { serviceSlug: subject.slug, serviceLine: subject.line }), ctaPlacement: "ask-sheet" } });
      }}
    >
      <ContactIcon type={contact.type} size={18} />
      {label}
    </a>
  );
}

export function AskElc() {
  const contacts = getDisplayContacts(useContacts(), { include: CHANNELS });
  const subject = useAskSubject();
  const pathname = usePathname();
  const { active: productDock } = useProductFloating();
  const overHero = useIsOverHero();
  if ((contacts.length === 0 && !subject) || productDock || overHero) return null;

  const primary = contacts.filter((c) => c.type === "zalo" || c.type === "phone");
  const others = contacts.filter((c) => !primary.includes(c));

  return (
    <Drawer key={pathname}>
      <DrawerTrigger render={<Button size="lg" className="fixed right-4 bottom-4 z-header rounded-full shadow-lift lg:right-8" />}>
        <MessageCircle aria-hidden />
        Hỏi ELC
      </DrawerTrigger>
      <DrawerContent className={SHEET}>
        <DrawerHeader className="flex-row items-center justify-between gap-3 group-data-[swipe-axis=y]/drawer-popup:text-left">
          <DrawerTitle>Cứ hỏi, chưa cần mua</DrawerTitle>
          <DrawerClose render={<Button variant="ghost" size="icon" aria-label="Đóng" />}>
            <X aria-hidden />
          </DrawerClose>
        </DrawerHeader>
        <div className="flex min-h-0 flex-col gap-2 overflow-y-auto p-4">
          {primary.map((c) =>
            c.type === "zalo" && subject?.kind === "service" ? (
              <ServiceZaloButton key={c.id} id={subject.id} title={subject.name} slug={subject.slug} line={subject.line} briefPrompts={subject.briefPrompts} placement="ask-sheet" label={<><ContactIcon type="zalo" size={18} />Nhắn Zalo</>} size="lg" className="w-full" />
            ) : (
              <Channel key={c.id} contact={c} subject={subject} primary />
            ),
          )}
          {others.length > 0 && (
            <ul className="flex flex-col">
              {others.map((c) => (
                <li key={c.id}>
                  <Channel contact={c} subject={subject} />
                </li>
              ))}
            </ul>
          )}
          <LeadForm
            serviceId={subject?.kind === "service" ? subject.id : undefined}
            projectId={subject?.kind === "project" ? subject.id : undefined}
            entityName={subject?.name}
            entityKind={subject?.kind}
            triggerLabel="Hoặc để lại số điện thoại"
            triggerVariant="link"
            triggerSize="sm"
            showIcon={false}
          />
        </div>
      </DrawerContent>
    </Drawer>
  );
}
