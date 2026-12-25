import { describe, expect, it } from "vitest";

import { ADMIN_UI_NEW, defaultThemeFor, isAdminUiNew } from "../admin-ui";

describe("sáng/tối mặc định: theo máy người xem, không cần nút (13/12)", () => {
  it("khách không có cookie nào: theo máy", () => {
    expect(defaultThemeFor(undefined)).toBe("system");
    expect(defaultThemeFor(ADMIN_UI_NEW)).toBe("system");
  });
  it("chỉ khi cố ý chọn bản cũ (admin_ui=old) mới giữ sáng", () => {
    expect(defaultThemeFor("old")).toBe("light");
  });
});

describe("isAdminUiNew: bản mới là mặc định (12/12)", () => {
  it("không có cookie: bản mới", () => expect(isAdminUiNew(undefined)).toBe(true));
  it('cookie "rex": bản mới', () => expect(isAdminUiNew("rex")).toBe(true));
  it('chỉ cookie "old": bản cũ', () => expect(isAdminUiNew("old")).toBe(false));
  it("giá trị lạ: bản mới (không vô tình ra bản cũ)", () => expect(isAdminUiNew("abc")).toBe(true));
});
