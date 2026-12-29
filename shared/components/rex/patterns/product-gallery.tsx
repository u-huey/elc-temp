"use client"

import { WheelGesturesPlugin } from "embla-carousel-wheel-gestures"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/shared/components/rex/ui/carousel"
import { cn } from "@/shared/lib/utils"

export function ProductGallery({ images, alt }: { images: { url: string; alt?: string | null; caption?: string | null }[]; alt: string }) {
  const [api, setApi] = useState<CarouselApi>()
  const [index, setIndex] = useState(0)
  const [plugins] = useState(() => [WheelGesturesPlugin()])

  const thumbs = useRef<HTMLUListElement>(null)
  useEffect(() => {
    thumbs.current?.children[index]?.scrollIntoView?.({ block: "nearest", inline: "nearest" })
  }, [index])

  useEffect(() => {
    if (!api) return
    const onSelect = () => setIndex(api.selectedScrollSnap())
    api.on("select", onSelect)
    return () => {
      api.off("select", onSelect)
    }
  }, [api])

  const frame = "relative aspect-video w-full overflow-hidden rounded-lg bg-white lg:aspect-4/3"
  if (images.length === 0) return <p className={cn(frame, "grid place-items-center text-sm text-muted-foreground")}>Chưa có ảnh</p>

  return (
    <div className="flex min-w-0 flex-col gap-2">
      <Carousel tabIndex={images.length > 1 ? 0 : undefined} setApi={setApi} opts={{ loop: true, breakpoints: { "(prefers-reduced-motion: reduce)": { duration: 0 } } }} plugins={plugins} aria-label="Ảnh sản phẩm" className="cursor-grab select-none active:cursor-grabbing">
        <CarouselContent>
          {images.map((image, i) => (
            <CarouselItem key={image.url} aria-label={`Ảnh ${i + 1} trên ${images.length}`}>
              <figure className="flex min-w-0 flex-col gap-2">
                <div className={frame}>
                  <Image src={image.url} alt={image.alt || alt} fill preload={i === 0} fetchPriority={i === 0 ? "high" : undefined} loading={i === 0 ? "eager" : undefined} sizes="(min-width: 1024px) 50vw, 100vw" className="object-contain" />
                </div>
                {image.caption?.trim() && <figcaption className="text-center text-sm text-muted-foreground">{image.caption.trim()}</figcaption>}
              </figure>
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>
      {images.length > 1 && (
        <ul ref={thumbs} aria-label="Chọn ảnh" className="mx-auto flex w-fit max-w-full gap-2 overflow-x-auto rounded-xl bg-muted p-2">
          {images.map((image, i) => (
            <li key={image.url} className="shrink-0">
              <button type="button" aria-label={`Xem ảnh ${i + 1}`} aria-pressed={i === index} onClick={() => api?.scrollTo(i)}
                className={cn("relative block h-12 w-16 overflow-hidden rounded-md bg-white opacity-50 transition-opacity duration-fast hover:opacity-100", i === index && "opacity-100 shadow-sm")}>
                <Image src={image.url} alt="" fill sizes="64px" className="object-contain" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
