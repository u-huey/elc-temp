"use client"

import { useEffect, useRef } from "react"

import { revealLine } from "@/shared/lib/reveal-offset"

export function RevealCurrent({ current }: { current: string }) {
  const marker = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const box = marker.current?.parentElement
    const item = box?.querySelector('[aria-current="page"]')
    if (!box || !item) return
    const origin = box.getBoundingClientRect().top - box.scrollTop
    const span = (el: Element) => {
      const { top, bottom } = el.getBoundingClientRect()
      return { top: top - origin, bottom: bottom - origin }
    }
    box.style.paddingBottom = ""
    const start = revealLine([...box.querySelectorAll("p, li")].map((el) => span(el).top), span(item), box.scrollTop, box.clientHeight)
    if (start === null) return
    const missing = start - (box.scrollHeight - box.clientHeight)
    if (missing > 0) box.style.paddingBottom = `${missing}px`
    box.scrollTop = start
  }, [current])
  return <span ref={marker} hidden />
}
