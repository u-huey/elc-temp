import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/shared/components/rex/ui/pagination";

export function ListingPager({ current, total, href }: { current: number; total: number; href: (page: number) => string }) {
  if (total <= 1) return null;
  const shown = [...new Set([1, current - 1, current, current + 1, total])].filter((p) => p >= 1 && p <= total);
  return (
    <Pagination>
      <PaginationContent>
        {current > 1 && (
          <PaginationItem>
            <PaginationPrevious href={href(current - 1)} />
          </PaginationItem>
        )}
        {shown.map((page, i) => (
          <PaginationItem key={page} className="flex items-center">
            {i > 0 && page - shown[i - 1] > 1 && <PaginationEllipsis />}
            <PaginationLink href={href(page)} isActive={page === current}>
              {page}
            </PaginationLink>
          </PaginationItem>
        ))}
        {current < total && (
          <PaginationItem>
            <PaginationNext href={href(current + 1)} />
          </PaginationItem>
        )}
      </PaginationContent>
    </Pagination>
  );
}
