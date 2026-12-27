export function DetailFacts({ caption, rows }: { caption?: string; rows: { label: string; value: React.ReactNode }[] }) {
  if (rows.length === 0) return null;
  return (
    <div className="flex min-w-0 flex-col gap-1">
      {caption && <p className="text-xs text-muted-foreground">{caption}</p>}
      <dl className="flex flex-col text-sm">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-1 border-b border-border py-2 last:border-b-0 cards:flex-row cards:gap-4">
            <dt className="shrink-0 text-muted-foreground cards:w-40">{row.label}</dt>
            <dd className="min-w-0 break-words">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
