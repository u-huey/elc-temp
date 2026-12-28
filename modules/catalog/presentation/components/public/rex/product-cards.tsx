import { MediaCard } from "@/shared/components/rex/patterns/media-card"

export function ProductCards({ items }: { items: { id: string; slug: string; name: string; image: string | null; price: string }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          <MediaCard product href={`/san-pham/${item.slug}`} title={item.name} image={item.image ? { src: item.image, alt: "" } : null} sizes="(min-width: 1024px) 25vw, 50vw">
            <span className="mt-auto font-mono text-xs text-muted-foreground">{item.price}</span>
          </MediaCard>
        </li>
      ))}
    </ul>
  )
}
