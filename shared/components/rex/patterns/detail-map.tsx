export function DetailMap({ title, src }: { title: string; src: string }) {
  return (
    <div className="aspect-video w-full overflow-hidden rounded-lg bg-muted">
      <iframe title={title} src={src} className="size-full border-0" allowFullScreen loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
    </div>
  );
}
