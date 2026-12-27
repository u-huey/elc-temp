export function DetailList({ caption, items }: { caption?: string; items: string[] }) {
  if (items.length === 0) return null;
  return (
    <div className="flex min-w-0 flex-col gap-2">
      {caption && <p className="text-xs text-muted-foreground">{caption}</p>}
      <ul className="flex list-disc flex-col gap-1 pl-5 text-sm marker:text-muted-foreground">
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </div>
  );
}
