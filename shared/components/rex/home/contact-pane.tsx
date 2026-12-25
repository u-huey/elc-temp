"use client";

import { Phone } from "lucide-react";

import { BrandIcon, isBrand } from "@/shared/components/rex/patterns/brand-icon";
import { useContacts } from "@/shared/providers/contact-provider";

// Ô 04 của hero (elc-temp#115): pane liên hệ, nằm dưới ô 03 trong cột phải (ô 03 chữ chạy, ô 04 liên hệ). Mỗi kênh đang bật trong bảng liên hệ (cùng nguồn với chân trang) là một dòng:
// biểu tượng (logo thương hiệu, hoặc ô xanh lá cho điện thoại, ADR-0016), tên, giá trị. Không có dữ liệu thì không vẽ pane.
const CHANNELS = ["zalo", "phone", "messenger", "facebook", "email", "youtube", "tiktok"];
const NAME: Record<string, string> = { zalo: "Zalo", messenger: "Messenger", facebook: "Facebook", youtube: "YouTube", tiktok: "TikTok", email: "Email" };
const formatPhone = (v: string) => (/^\d{10}$/.test(v) ? `${v.slice(0, 4)} ${v.slice(4, 7)} ${v.slice(7)}` : v);

export function ContactPane() {
  const channels = useContacts().filter((c) => c.isActive !== false && CHANNELS.includes(c.type)).sort((a, b) => CHANNELS.indexOf(a.type) - CHANNELS.indexOf(b.type));
  if (!channels.length) return null;
  return (
    <section aria-label="04 hero · liên hệ" className="contact-pane min-w-0 rounded-[14px] bg-pane">
      <ul aria-label="Liên hệ" className="contact-pane__list">
        {channels.map((c) => {
          const hint = c.type === "phone" || c.type === "zalo" ? formatPhone(c.value) : c.value;
          return (
            <li key={c.id}>
              <a href={c.href} className="contact-pane__link" {...(c.isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                {isBrand(c.type) ? <BrandIcon name={c.type} colored size={24} /> : <span aria-hidden className={`contact-pane__tile contact-pane__tile--${c.type}`}><Phone strokeWidth={2} /></span>}
                <span>{c.type === "phone" ? "Gọi điện" : NAME[c.type] ?? c.label ?? c.value}</span>
                {hint ? <small>{hint}</small> : null}
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
