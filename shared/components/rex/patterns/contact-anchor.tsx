"use client";

import type { ComponentProps } from "react";

import { trackContactClick } from "@/modules/inquiry";
import type { ContactChannel } from "@/modules/inquiry/domain";

export const TRACKED_CHANNEL: Partial<Record<string, ContactChannel>> = { zalo: "zalo", phone: "hotline", messenger: "messenger" };

export function ContactAnchor({ contactType, ...props }: ComponentProps<"a"> & { contactType: string }) {
  const channel = TRACKED_CHANNEL[contactType];
  return <a {...props} onClick={channel ? () => trackContactClick({ channel }) : undefined} />;
}
