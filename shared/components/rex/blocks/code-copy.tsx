"use client";

import { useEffect, useRef } from "react";

const RESET_MS = 1500;
const IDLE = "Chép mã";

export function CodeCopy() {
  const anchor = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const body = anchor.current?.previousElementSibling;
    if (!body) return;
    const onClick = async (event: Event) => {
      const button = (event.target as Element).closest("button.copy-code");
      const block = button?.parentElement;
      if (!button || !block) return;
      try {
        await navigator.clipboard.writeText(block.querySelector("pre")?.textContent ?? "");
      } catch {
        return;
      }
      block.setAttribute("data-copied", "");
      button.setAttribute("aria-label", "Đã chép");
      setTimeout(() => {
        block.removeAttribute("data-copied");
        button.setAttribute("aria-label", IDLE);
      }, RESET_MS);
    };
    body.addEventListener("click", onClick);
    return () => body.removeEventListener("click", onClick);
  }, []);
  return <span ref={anchor} hidden />;
}
