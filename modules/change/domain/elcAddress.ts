const SITE = "https://dienmayelc.com.vn";
const SITE_HOST = new URL(SITE).hostname;
const IMAGE_BUCKET_HOST = "pub-d68f2955d9cf48a697d203e342f5ac2b.r2.dev";
const HAS_START = /^(?:[a-z][a-z0-9+.-]*:|[/#?])/i;
const DISGUISE = /[\\\p{Cc}\p{Cf}]/u;
const HTML_ENTITY = /&(?:#\w+|[a-z]+\d*);/i;
const UNREADABLE = "không đọc được nơi đến";

const isElcHost = (host: string) =>
  host === SITE_HOST || host.endsWith(`.${SITE_HOST}`) || host === IMAGE_BUCKET_HOST;

function mailPlace(href: string): string | null {
  const domains = [...decodeURIComponent(href).matchAll(/@([^\s,;?&]+)/g)].map((match) => match[1].toLowerCase());
  if (domains.length === 0) return UNREADABLE;
  return domains.find((domain) => domain !== SITE_HOST) ?? null;
}

export function outsidePlace(address: string): string | null {
  if (DISGUISE.test(address)) return UNREADABLE;
  const text = address.trim();
  const absolute = /^www\./i.test(text) ? `https://${text}` : text;
  if (HTML_ENTITY.test(text) || !HAS_START.test(absolute) || !URL.canParse(absolute, SITE)) return UNREADABLE;
  const url = new URL(absolute, SITE);
  if (url.protocol === "tel:") return null;
  if (url.protocol === "https:" || url.protocol === "http:") return isElcHost(url.hostname) ? null : url.hostname;
  if (url.protocol !== "mailto:") return url.protocol;
  try {
    return mailPlace(url.href);
  } catch {
    return UNREADABLE;
  }
}
