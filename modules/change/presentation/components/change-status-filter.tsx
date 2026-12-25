"use client";

import { useRouter } from "next/navigation";

import { ToggleGroup, ToggleGroupItem } from "@/shared/components/rex/ui/toggle-group";

import { changeListHref, STATUS_LABEL, type ChangeListParams } from "../../application/changeList";
import type { ChangeStatus } from "../../domain/types";

const CHIP =
  "h-8 rounded-full px-3.5 font-normal aria-pressed:bg-primary aria-pressed:text-primary-foreground focus-visible:ring-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-focus";

export function ChangeStatusFilter({ base, params }: { base: string; params: ChangeListParams }) {
  const router = useRouter();
  return (
    <ToggleGroup
      aria-label="Lọc theo trạng thái"
      value={[params.status]}
      onValueChange={(v: string[]) => {
        if (v[0]) router.push(changeListHref(base, { status: v[0] as ChangeStatus, page: 1 }), { scroll: false });
      }}
      spacing={2}
      className="flex-wrap"
    >
      {Object.entries(STATUS_LABEL).map(([value, label]) => (
        <ToggleGroupItem key={value} value={value} size="sm" className={CHIP}>
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  );
}
