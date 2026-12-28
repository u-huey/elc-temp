import { mapServiceToCardData } from "@/modules/service/domain/mappers";
import type { ServiceWithRelations } from "@/modules/service/domain/types";
import { ServiceZaloButton } from "@/shared/components/rex/blocks/service-zalo-button";
import { MediaCard } from "@/shared/components/rex/patterns/media-card";
import { Badge } from "@/shared/components/rex/ui/badge";

export function ServiceCardRex({ service }: { service: ServiceWithRelations }) {
  const card = mapServiceToCardData(service);
  return (
    <MediaCard
      heading
      href={`/dich-vu/${card.slug}`}
      title={card.title}
      image={card.image ? { src: card.image, alt: card.title } : null}
      sizes="(min-width: 64rem) 24rem, (min-width: 40rem) 50vw, 100vw"
      action={<ServiceZaloButton id={card.id} title={card.title} slug={card.slug} line={card.line} placement="hub-card" className="w-full" />}
    >
      {card.description && <p className="line-clamp-2 text-sm text-muted-foreground">{card.description}</p>}
      {card.badges.length > 0 && (
        <ul aria-label="Điểm nổi bật" className="mt-auto flex flex-wrap gap-1 pt-1">
          {card.badges.map((badge) => (
            <li key={badge}><Badge variant="secondary">{badge}</Badge></li>
          ))}
        </ul>
      )}
    </MediaCard>
  );
}
