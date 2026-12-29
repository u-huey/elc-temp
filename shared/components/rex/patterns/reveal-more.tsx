"use client"

import { ChevronDown } from "lucide-react"
import { useId, useState, type ReactNode } from "react"

import { Button } from "@/shared/components/rex/ui/button"
import { cn } from "@/shared/lib/utils"

export function RevealMore({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  return (
    <div className="flex min-w-0 flex-col">
      <div id={id} className={cn("relative w-full min-w-0", !open && "max-h-80 overflow-hidden")}>
        {children}
        {!open && <div aria-hidden className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-background via-background/80 to-transparent" />}
      </div>
      <div className={cn("relative flex items-center gap-3", open ? "mt-4" : "-mt-5")}>
        <span aria-hidden className="h-px flex-1 bg-border" />
        <Button type="button" variant="outline" className="min-h-11 bg-card px-5 shadow-surface" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>
          {open ? "Thu gọn" : "Xem thêm"}
          <ChevronDown aria-hidden data-icon="inline-end" className={cn("transition-transform duration-base motion-reduce:transition-none", open && "rotate-180")} />
        </Button>
        <span aria-hidden className="h-px flex-1 bg-border" />
      </div>
    </div>
  )
}
