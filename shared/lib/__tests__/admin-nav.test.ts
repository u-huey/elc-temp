import { describe, expect, it } from "vitest";

import {
  canDeleteContent,
  canWriteContent,
  crumbOf,
  hitHref,
  matchPages,
  navGroupsFor,
  splitMatch,
} from "@/shared/lib/admin-nav";

describe("crumbOf", () => {
  it("Tổng quan chỉ một cấp", () => {
    expect(crumbOf("/admin")).toEqual({ group: null, label: "Tổng quan" });
  });

  it("trang trong nhóm có tên nhóm", () => {
    expect(crumbOf("/admin/brands")).toEqual({
      group: "Sản phẩm",
      label: "Thương hiệu",
    });
  });

  it("kênh liên hệ là cài đặt website, nằm ở Hệ thống", () => {
    expect(crumbOf("/admin/contacts")).toEqual({
      group: "Hệ thống",
      label: "Kênh liên hệ",
    });
  });

  it("trang con lấy mục dài nhất khớp", () => {
    expect(crumbOf("/admin/products/abc")).toEqual({
      group: "Sản phẩm",
      label: "Sản phẩm",
    });
  });

  it("tài khoản không thuộc nhóm", () => {
    expect(crumbOf("/admin/account")).toEqual({
      group: null,
      label: "Tài khoản",
    });
  });
});

describe("navGroupsFor", () => {
  it("user thường không thấy nhóm Quản trị", () => {
    expect(navGroupsFor("user").map((g) => g.label)).not.toContain("Quản trị");
  });

  it("admin thấy Quản lý người dùng và Định tuyến", () => {
    const admin = navGroupsFor("admin").find((g) => g.label === "Quản trị");
    expect(admin?.items.map((i) => i.label)).toEqual([
      "Quản lý người dùng",
      "Ai nhận cảnh báo",
      "Định tuyến",
    ]);
  });
});

describe("matchPages", () => {
  it("ô trống thì không gợi ý gì (như Rex)", () => {
    expect(matchPages("", "admin")).toEqual([]);
  });

  it("gõ không dấu vẫn ra trang có dấu", () => {
    expect(matchPages("thuong hieu", "admin").map((p) => p.label)).toContain(
      "Thương hiệu",
    );
  });

  it("chỉ khớp tên trang, không khớp tên nhóm", () => {
    expect(matchPages("he", "admin").map((p) => p.label)).toEqual(["Kênh liên hệ"]);
  });

  it("không gợi ý trang người đó không vào được", () => {
    expect(matchPages("dinh tuyen", "user")).toEqual([]);
  });
});

describe("hitHref", () => {
  it("sản phẩm mở thẳng trang sửa", () => {
    expect(hitHref({ kind: "product", id: "p1", title: "Daikin FTKF" })).toBe(
      "/admin/products/p1",
    );
  });

  it("loại khác mở trang danh sách kèm ?q=", () => {
    expect(hitHref({ kind: "news", id: "n1", title: "Bảo trì máy lạnh" })).toBe(
      "/admin/news?q=B%E1%BA%A3o%20tr%C3%AC%20m%C3%A1y%20l%E1%BA%A1nh",
    );
  });
});

describe("splitMatch", () => {
  it("tô cả từ khi khớp đầu từ, không phân biệt dấu (như Rex: 'lu' tô 'Lua')", () => {
    expect(splitMatch("Máy lạnh Daikin", "ma")).toEqual([
      { text: "Máy", hit: true },
      { text: " lạnh Daikin", hit: false },
    ]);
  });

  it("không tô khi chỉ khớp giữa từ", () => {
    expect(splitMatch("The River", "he")).toEqual([
      { text: "The River", hit: false },
    ]);
  });

  it("nhiều từ khoá thì tô từng từ", () => {
    expect(splitMatch("Liên hệ thương hiệu", "thuong hieu")).toEqual([
      { text: "Liên hệ ", hit: false },
      { text: "thương", hit: true },
      { text: " ", hit: false },
      { text: "hiệu", hit: true },
    ]);
  });

  it("không khớp thì trả nguyên", () => {
    expect(splitMatch("Daikin", "xyz")).toEqual([
      { text: "Daikin", hit: false },
    ]);
  });
});

describe("canDeleteContent", () => {
  it("khớp quyền content:delete của Go: chỉ admin, super_admin", () => {
    expect(["super_admin", "admin", "user", "member"].map(canDeleteContent)).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });
});

describe("canWriteContent", () => {
  it("khớp quyền content:write của Go: user, admin, super_admin; vai trò lạ thì không", () => {
    expect(["super_admin", "admin", "user", "member", ""].map(canWriteContent)).toEqual([
      true,
      true,
      true,
      false,
      false,
    ]);
  });
});

describe("Chờ duyệt", () => {
  const hrefs = (canApprove?: boolean) => navGroupsFor("admin", canApprove).flatMap((g) => g.items.map((i) => i.href));

  it("chỉ người duyệt thấy", () => {
    expect(hrefs(true)).toContain("/admin/changes");
    expect(hrefs(false)).not.toContain("/admin/changes");
    expect(hrefs(undefined)).not.toContain("/admin/changes");
    expect(matchPages("cho duyet", "super_admin")).toEqual([]);
    expect(matchPages("cho duyet", "super_admin", true).map((p) => p.href)).toEqual(["/admin/changes"]);
  });

  it("Yêu cầu của tôi hiện cho mọi người khi API đã có duyệt", () => {
    expect(hrefs(true)).toContain("/admin/my-changes");
    expect(hrefs(false)).toContain("/admin/my-changes");
    expect(hrefs(undefined)).not.toContain("/admin/my-changes");
  });

  it("breadcrumb trang chi tiết", () => {
    expect(crumbOf("/admin/changes/abc")).toEqual({ group: "Yêu cầu", label: "Chờ duyệt" });
  });
});

describe("crumbOf trang chi tiết yêu cầu", () => {
  it("người không duyệt thấy Yêu cầu của tôi", () => {
    expect(crumbOf("/admin/changes/abc", false)).toEqual({ group: "Yêu cầu", label: "Yêu cầu của tôi" });
  });
});
