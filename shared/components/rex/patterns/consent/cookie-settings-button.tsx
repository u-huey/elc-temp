"use client";

import { openConsentPreferences } from "./use-consent";

export function CookieSettingsButton({ className }: { className?: string }) {
  return (
    <button type="button" onClick={openConsentPreferences} className={className}>
      Cài đặt cookie
    </button>
  );
}
