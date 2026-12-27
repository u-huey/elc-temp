import Image from "next/image";
import Link from "next/link";

import { mapServiceToCardData } from "@/modules/service/domain/mappers";
import type { ServiceWithRelations } from "@/modules/service/domain/types";
import { ServiceZaloButton } from "@/shared/components/rex/blocks/service-zalo-button";
import { Badge } from "@/shared/components/rex/ui/badge";

export function ServiceCardRex({ service }: { service: ServiceWithRelations }) {
  const card = mapServiceToCardData(service);
  return (
    <article className="group relative flex h-full min-w-0 flex-col gap-3 rounded-xl p-2 transition-colors hover:bg-accent">
      <div className="relative aspect-video w-full overflow-hidden rounded-md bg-muted">
        {card.image ? (
          <Image src={card.image} alt={card.title} fill sizes="(min-width: 64rem) 24rem, (min-width: 40rem) 50vw, 100vw" className="object-cover" />
        ) : (
          <p className="grid size-full place-items-center text-sm text-muted-foreground">Chưa có ảnh</p>
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <h3 className="text-base font-normal tracking-tight">
          <Link href={`/dich-vu/${card.slug}`} className="after:absolute after:inset-0 focus-visible:outline-2 focus-visible:outline-ring">
            {card.title}
          </Link>
        </h3>
        {card.description && <p className="line-clamp-2 text-sm text-muted-foreground">{card.description}</p>}
        {card.badges.length > 0 && (
          <ul aria-label="Điểm nổi bật" className="mt-auto flex flex-wrap gap-1">
            {card.badges.map((badge) => (
              <li key={badge}><Badge variant="secondary">{badge}</Badge></li>
            ))}
          </ul>
        )}
      </div>
      <div className="relative z-10">
        <ServiceZaloButton id={card.id} title={card.title} slug={card.slug} line={card.line} briefPrompts={card.briefPrompts} placement="hub-card" className="w-full" />
      </div>
    </article>
  );
}
