import Image from "next/image";

export function DetailGallery({ images }: { images: { url: string; alt: string; caption?: string | null }[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {images.map((image) => (
        <li key={image.url}>
          <figure className="flex min-w-0 flex-col gap-2">
            <div className="relative aspect-3/2 w-full overflow-hidden rounded-lg">
              <Image src={image.url} alt={image.alt} fill sizes="(min-width: 46rem) 46rem, 100vw" className="object-contain" />
            </div>
            {image.caption?.trim() && <figcaption className="text-sm text-muted-foreground">{image.caption.trim()}</figcaption>}
          </figure>
        </li>
      ))}
    </ul>
  );
}
