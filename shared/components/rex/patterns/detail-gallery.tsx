import Image from "next/image";

export function DetailGallery({ images }: { images: { url: string; alt: string }[] }) {
  return (
    <ul className="flex flex-col gap-4">
      {images.map((image) => (
        <li key={image.url} className="relative aspect-3/2 w-full overflow-hidden rounded-lg bg-muted">
          <Image src={image.url} alt={image.alt} fill sizes="(min-width: 46rem) 46rem, 100vw" className="object-contain" />
        </li>
      ))}
    </ul>
  );
}
