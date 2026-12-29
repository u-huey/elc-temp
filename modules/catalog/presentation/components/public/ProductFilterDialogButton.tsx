"use client";

import { Funnel, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import {
  EMPTY_DRAFT,
  filterParams,
  filterSections,
  selectedCount,
  type FilterDraft,
  type Range,
} from "@/modules/catalog/application/productFilter";
import type { AttributeFacet, BrandFacet, PriceFacet } from "@/modules/catalog/domain";
import { ProductFilterSections } from "@/modules/catalog/presentation/components/public/ProductFilterSections";
import { Button } from "@/shared/components/rex/ui/button";
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/shared/components/rex/ui/drawer";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/components/rex/ui/sheet";
import { useIsMobile } from "@/shared/hooks/use-mobile";
import { useFilterTransition } from "@/shared/providers/filter-transition-provider";

export interface ProductFilterDialogButtonProps {
  brands: BrandFacet[];
  showBrandFacet?: boolean;
  currentBrandIds?: string[];
  price: PriceFacet;
  currentMinPrice?: string;
  currentMaxPrice?: string;
  attributes: AttributeFacet[];
  currentAttrTokens?: Record<string, string[]>;
  currentAttrRanges?: Record<string, Range>;
  totalCount: number;
}

export function ProductFilterDialogButton({
  brands,
  showBrandFacet = true,
  currentBrandIds = [],
  price,
  currentMinPrice = "",
  currentMaxPrice = "",
  attributes,
  currentAttrTokens = {},
  currentAttrRanges = {},
  totalCount,
}: ProductFilterDialogButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { isPending, startTransition } = useFilterTransition();
  const isMobile = useIsMobile();
  const [open, setOpen] = useState(false);

  const applied: FilterDraft = {
    brandIds: currentBrandIds,
    price: [currentMinPrice, currentMaxPrice],
    tokens: currentAttrTokens,
    ranges: currentAttrRanges,
  };
  const [draft, setDraft] = useState(applied);
  const sections = filterSections({ price, brands: showBrandFacet ? brands : [], attributes }, applied, totalCount);
  const countSelected = (value: FilterDraft) => sections.reduce((sum, section) => sum + selectedCount(section, value), 0);
  const appliedCount = countSelected(applied);
  const draftCount = countSelected(draft);
  const query = searchParams.toString();
  const unchanged = filterParams(query, draft) === filterParams(query, applied);

  const handleOpenChange = (next: boolean) => {
    if (next) setDraft(applied);
    setOpen(next);
  };

  const apply = () => {
    startTransition(() => {
      router.push(`${pathname}?${filterParams(query, draft)}`, { scroll: false });
      router.refresh();
    });
    setOpen(false);
  };

  const trigger = (
    <Button type="button" variant="outline" size="sm">
      <Funnel data-icon="inline-start" />
      Lọc{appliedCount > 0 ? ` (${appliedCount})` : ""}
    </Button>
  );
  const title = "Lọc sản phẩm";
  const status = draftCount > 0 ? `Đã chọn ${draftCount}` : "Chưa chọn tiêu chí nào";
  const body = (
    <div className="min-h-0 flex-1 overflow-y-auto px-4">
      <ProductFilterSections sections={sections} draft={draft} onChange={setDraft} />
    </div>
  );
  const actions = (
    <>
      <Button type="button" variant="outline" size="lg" className="min-h-11" disabled={draftCount === 0} onClick={() => setDraft(EMPTY_DRAFT)}>
        Xóa lọc
      </Button>
      <Button type="button" size="lg" className="min-h-11 flex-1" disabled={isPending} onClick={apply}>
        {unchanged ? `Xem ${totalCount} sản phẩm` : "Áp dụng"}
      </Button>
    </>
  );

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={handleOpenChange} showSwipeHandle>
        <DrawerTrigger render={trigger} />
        <DrawerContent>
          <DrawerHeader className="relative border-b p-4 group-data-[swipe-axis=y]/drawer-popup:text-left">
            <DrawerTitle>{title}</DrawerTitle>
            <DrawerDescription aria-live="polite">{status}</DrawerDescription>
            <DrawerClose render={<Button variant="ghost" size="icon" className="absolute top-2 right-2" />}>
              <X />
              <span className="sr-only">Đóng</span>
            </DrawerClose>
          </DrawerHeader>
          {body}
          <DrawerFooter className="flex-row border-t p-4">{actions}</DrawerFooter>
        </DrawerContent>
      </Drawer>
    );
  }

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetTrigger render={trigger} />
      <SheetContent className="gap-0 data-[side=right]:w-full data-[side=right]:sm:max-w-md">
        <SheetHeader className="border-b">
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription aria-live="polite">{status}</SheetDescription>
        </SheetHeader>
        {body}
        <SheetFooter className="flex-row border-t">{actions}</SheetFooter>
      </SheetContent>
    </Sheet>
  );
}
