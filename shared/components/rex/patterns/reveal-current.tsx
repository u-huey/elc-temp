"use client"

import { useEffect, useRef } from "react"

import { revealOffset } from "@/shared/lib/reveal-offset"

export function RevealCurrent({ current }: { current: string }) {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const box = marker.current?.parentElement
    const item = box?.querySelector('[aria-current="page"]')
    if (box && item) box.scrollTop += revealOffset(box.getBoundingClientRect(), item.getBoundingClientRect(), 48)
  }, [current])
  return <span ref={marker} hidden />
}
