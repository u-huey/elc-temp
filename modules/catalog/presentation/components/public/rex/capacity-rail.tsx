"use client"

import Link from "next/link"
import { useCallback, useEffect, useRef, useState } from "react"

import type { ProductWithRelations } from "@/modules/catalog/domain"
import { buttonVariants } from "@/shared/components/rex/ui/button"
import { cn } from "@/shared/lib/utils"

export function CapacityRail({ siblings }: { siblings: NonNullable<ProductWithRelations["capacitySiblings"]> }) {
  const rail = useRef<HTMLUListElement>(null)
  const [more, setMore] = useState({ left: false, right: false })
  const current = siblings.find((s) => s.isCurrent)?.id

  const measure = useCallback(() => {
    const el = rail.current
    if (el) setMore({ left: el.scrollLeft > 1, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 1 })
  }, [])

  useEffect(() => {
    const el = rail.current
    if (!el) return
    const item = el.querySelector('[aria-current="page"]')
    if (item) {
      const a = item.getBoundingClientRect()
      const b = el.getBoundingClientRect()
      el.scrollLeft += a.left + a.width / 2 - (b.left + b.width / 2)
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    for (const child of el.children) observer.observe(child)
    return () => observer.disconnect()
  }, [current, measure])

  return (
    <div className="min-w-0 rounded-full bg-muted">
      <ul ref={rail} onScroll={measure} className={cn("no-scrollbar flex gap-1 overflow-x-auto scroll-px-12 rounded-full p-1", more.left && "mask-l-from-85%", more.right && "mask-r-from-85%")}>
        {siblings.map((s) => (
          <li key={s.id} className="min-w-fit flex-1">
            <Link href={`/san-pham/${s.slug}`} aria-current={s.isCurrent ? "page" : undefined} className={cn(buttonVariants({ size: "sm", variant: s.isCurrent ? "default" : "ghost" }), "w-full px-2")}>{s.capacityLabel}</Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
