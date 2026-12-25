// Giao diện admin mới (elc-temp#171): MẶC ĐỊNH BẬT cho mọi quản trị viên từ 12/12. Ai muốn về bản cũ thì có cookie admin_ui=old (theo từng trình duyệt).
export const ADMIN_UI_COOKIE = "admin_ui";
export const ADMIN_UI_NEW = "rex";
export const ADMIN_UI_OLD = "old";

/** Không có cookie, hoặc cookie "rex": bản mới. Chỉ cookie "old" mới ra bản cũ. */
export function isAdminUiNew(cookieValue: string | undefined): boolean {
  return cookieValue !== ADMIN_UI_OLD;
}

export function defaultThemeFor(adminCookie: string | undefined): "system" | "light" {
  return adminCookie === ADMIN_UI_OLD ? "light" : "system";
}
