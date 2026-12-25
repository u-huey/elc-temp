import { useEffect, useState } from "react";
import {
  CONSENT_COOKIE_MAX_AGE,
  CONSENT_COOKIE_NAME,
  ConsentState,
  DEFAULT_CONSENT,
  serializeConsentCookie,
  toGtagConsentPayload,
} from "@/shared/lib/consent";

const OPEN_PREFERENCES_EVENT = "elc:open-consent-preferences";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export const openConsentPreferences = () => window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT));

export function useConsent(initialConsent: ConsentState | null) {
  const [saved, setSaved] = useState(initialConsent);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    const open = () => setEditing(true);
    window.addEventListener(OPEN_PREFERENCES_EVENT, open);
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, open);
  }, []);

  const save = (state: ConsentState) => {
    document.cookie = `${CONSENT_COOKIE_NAME}=${serializeConsentCookie(state)}; path=/; max-age=${CONSENT_COOKIE_MAX_AGE}`;
    window.gtag?.("consent", "update", toGtagConsentPayload(state));
    setSaved(state);
    setEditing(false);
  };

  return { asking: saved === null, choice: saved ?? DEFAULT_CONSENT, editing, setEditing, save };
}
