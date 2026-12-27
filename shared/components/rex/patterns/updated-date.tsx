const DAY = new Intl.DateTimeFormat("vi-VN", { timeZone: "Asia/Ho_Chi_Minh", day: "2-digit", month: "2-digit", year: "numeric" });

export function UpdatedDate({ iso }: { iso?: string | null }) {
  const date = new Date(iso || "");
  if (Number.isNaN(date.getTime())) return null;
  return (
    <p className="text-sm text-muted-foreground">
      Cập nhật <time dateTime={date.toISOString()}>{DAY.format(date)}</time>
    </p>
  );
}
