"use client"


import { trackContactClick } from "@/modules/inquiry"
import type { CtaPlacement, TrackingContext } from "@/modules/inquiry/domain"
import { SERVICE_LINES, type ServiceLine } from "@/modules/service/domain/line"
import { buttonVariants, type Button } from "@/shared/components/rex/ui/button"
import { useContacts } from "@/shared/providers/contact-provider"

interface Props {
  id: string
  title: string
  slug: string
  line: ServiceLine
  placement: CtaPlacement
  label?: string
  variant?: React.ComponentProps<typeof Button>["variant"]
  size?: React.ComponentProps<typeof Button>["size"]
  className?: string
}

export function useServiceZalo({ id, title, slug, line, placement }: Pick<Props, "id" | "title" | "slug" | "line" | "placement">) {
  const contacts = useContacts()
  const zalo = contacts.find((c) => c.type === "zalo" && c.isActive) || contacts.find((c) => c.type === "zalo")
  const href = zalo?.href ?? "https://zalo.me/0789978898"
  const context: TrackingContext = { serviceSlug: slug, serviceLine: line, ctaPlacement: placement }
  const onClick = () => trackContactClick({ channel: "zalo", leadType: "service", entityId: id, entityName: title, context })

  return { href, onClick }
}

export function ServiceZaloButton({ label, variant = "default", size, className, ...props }: Props) {
  const { href, onClick } = useServiceZalo(props)
  const info = SERVICE_LINES[props.line]

  return (
    <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClick} className={buttonVariants({ variant, size, className })}>
      {label ?? info.ctaLabel}
    </a>
  )
}
