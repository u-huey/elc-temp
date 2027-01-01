export const LOGIN_NEXT_COOKIE = "login_next";

const MAX_AGE_SECONDS = 15 * 60;
const MAX_LENGTH = 2000;
const UNSAFE = /[\\\u0000-\u001f\u007f]/;

export function internalPath(value: string | undefined): string | null {
  if (!value || value.length > MAX_LENGTH || UNSAFE.test(value)) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  const { pathname, search } = new URL(value, "http://x");
  return pathname === "/admin" || pathname.startsWith("/admin/") ? pathname + search : null;
}

export function loginDestination(role: string, next: string | undefined): string {
  if (role === "member") return "/";
  return internalPath(next) ?? "/admin";
}

export function loginNextCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV !== "development",
    sameSite: "lax" as const,
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  };
}
