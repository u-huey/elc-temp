import Image from "next/image";

export function DetailCover({ src, alt, caption }: { src: string; alt: string; caption?: string }) {
  return (
    <figure className="flex min-w-0 flex-col gap-2">
      <div className="relative aspect-video w-full overflow-hidden rounded-lg bg-muted">
        <Image src={src} alt={alt} fill preload fetchPriority="high" loading="eager" sizes="(min-width: 46rem) 46rem, 100vw" className="object-cover" />
      </div>
      {caption && <figcaption className="text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  );
}
