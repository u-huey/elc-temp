"use client"

import { useEffect, useRef, useState, type ComponentProps } from "react"

import { cn } from "@/shared/lib/utils"

export function StickyWhenFits({ className, ...props }: ComponentProps<"div">) {
  const ref = useRef<HTMLDivElement>(null)
  const [fits, setFits] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const check = () => setFits(el.offsetHeight + (parseFloat(getComputedStyle(el).top) || 0) <= window.innerHeight)
    const observer = new ResizeObserver(check)
    observer.observe(el)
    window.addEventListener("resize", check)
    return () => {
      observer.disconnect()
      window.removeEventListener("resize", check)
    }
  }, [])
  return <div ref={ref} className={cn(fits && "lg:sticky", className)} {...props} />
}
