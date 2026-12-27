"use client"

import { Forward } from "lucide-react"
import { useState } from "react"

import { ShareList } from "@/shared/components/rex/patterns/share-list"
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/rex/ui/popover"
import { cn } from "@/shared/lib/utils"

const ROW = "flex min-h-12 w-full items-center justify-between gap-4 border-y border-border py-3 text-left text-sm transition-colors duration-fast hover:text-muted-foreground focus-visible:outline-2 focus-visible:outline-ring"

const hasNativeShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function"

export function ShareButton({ url, title, label, className }: { url: string; title: string; label: string; className?: string }) {
  const [open, setOpen] = useState(false)
  const onClick = async (e: React.MouseEvent) => {
    if (!hasNativeShare()) return
    e.preventDefault()
    await navigator.share({ title, url }).catch(() => {})
  }
  return (
    <Popover open={open} onOpenChange={(o) => { if (!hasNativeShare()) setOpen(o) }}>
      <PopoverTrigger render={<button type="button" className={cn(ROW, className)} onClick={onClick} />}>
        <span className="min-w-0">{label}</span>
        <Forward aria-hidden className="size-4 shrink-0 text-muted-foreground" />
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 p-3">
        <ShareList url={url} title={title} />
      </PopoverContent>
    </Popover>
  )
}
