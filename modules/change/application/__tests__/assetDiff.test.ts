import { describe, expect, it } from "vitest";

import { outsidePlace } from "../../domain/elcAddress";
import { assetChanges } from "../assetDiff";

const link = (text: string, href: string, ...more: object[]) => ({ type: "text", text, marks: [{ type: "link", attrs: { href } }, ...more] });
const doc = (...content: object[]) => ({ type: "doc", content: [{ type: "paragraph", content }] });
const brief = (...args: Parameters<typeof assetChanges>) =>
  assetChanges(...args).map((c) => [c.how, c.kind, c.field, c.before?.url ?? null, c.after?.url ?? null, c.outside]);

describe("link và ảnh đổi", () => {
  it("chỉ đổi đích link, chữ giữ nguyên", () => {
    const before = { content: doc(link("Xem bảng giá", "/bang-gia")) };
    const payload = { content: doc(link("Xem bảng giá", "https://evil.example/gia")) };
    expect(brief("news", "update", before, payload)).toEqual([
      ["retargeted", "link", "Bài viết", "/bang-gia", "https://evil.example/gia", "evil.example"],
    ]);
  });

  it("hai link cùng chữ đổi chéo đích", () => {
    const before = { content: doc(link("tại đây", "/a"), { type: "text", text: " và " }, link("tại đây", "https://evil.example")) };
    const payload = { content: doc(link("tại đây", "https://evil.example"), { type: "text", text: " và " }, link("tại đây", "/a")) };
    const swapped = [
      ["retargeted", "link", "Bài viết", "/a", "https://evil.example", "evil.example"],
      ["retargeted", "link", "Bài viết", "https://evil.example", "/a", null],
    ];
    expect(brief("news", "update", before, payload)).toEqual(swapped);
    const html = (first: string, second: string) => ({ content: `<a href="${first}">tại <b>đây</b></a> <a href="${second}">tại đây</a>` });
    expect(brief("news", "update", html("/a", "https://evil.example"), html("https://evil.example", "/a"))).toEqual(swapped);
  });

  it("link không đổi thì không liệt kê, kể cả khi chữ bị tách vì in đậm", () => {
    const before = { title: "A", content: doc(link("Xem bảng giá", "/gia")) };
    const payload = { title: "B", content: doc(link("Xem ", "/gia"), link("bảng giá", "/gia", { type: "bold" })) };
    expect(brief("news", "update", before, payload)).toEqual([]);
  });

  it("ảnh trong bài, ảnh bìa, bản cắt và link gắn trên ảnh", () => {
    const image = { type: "image", attrs: { src: "https://evil.example/a.png", alt: "Máy" }, marks: [{ type: "link", attrs: { href: "/b" } }] };
    const payload = {
      content: { type: "doc", content: [image] },
      images: [{ url: "https://media.dienmayelc.com.vn/1.webp", alt: "", cropVariants: { "1:1": "https://evil.example/c.png" } }],
    };
    expect(brief("news", "create", null, payload)).toEqual([
      ["added", "image", "Bài viết", null, "https://evil.example/a.png", "evil.example"],
      ["added", "image", "Ảnh", null, "https://evil.example/c.png", "evil.example"],
      ["added", "link", "Bài viết", null, "/b", null],
      ["added", "image", "Ảnh", null, "https://media.dienmayelc.com.vn/1.webp", null],
    ]);
  });

  it("trường URL, mã nhúng và địa chỉ viết trong chữ thuần", () => {
    const before = { maps_url: "https://maps.app.goo.gl/a", maps_embed: '<iframe src="https://www.google.com/a"></iframe>', description: "cũ" };
    const payload = { maps_url: "https://maps.app.goo.gl/b", maps_embed: "<iframe src='//evil.example/x'></iframe>", description: "Xem www.evil.example." };
    expect(brief("branch", "update", before, payload)).toEqual([
      ["retargeted", "link", "Link Google Maps", "https://maps.app.goo.gl/a", "https://maps.app.goo.gl/b", "maps.app.goo.gl"],
      ["added", "link", "Mã nhúng bản đồ", null, "//evil.example/x", "evil.example"],
      ["added", "link", "Giới thiệu", null, "www.evil.example", "www.evil.example"],
      ["removed", "link", "Mã nhúng bản đồ", "https://www.google.com/a", null, null],
    ]);
  });

  it("kênh liên hệ theo đúng link khách bấm, chuyển hướng theo đích", () => {
    expect(brief("contact", "update", { type: "zalo", value: "0900", href: "https://zalo.me/0900" }, { value: "0911" })).toEqual([
      ["retargeted", "link", "Số, địa chỉ", "https://zalo.me/0900", "https://zalo.me/0911", "zalo.me"],
    ]);
    const drafts = [
      { from_path: "/a", action: "upsert", to_path: "https://evil.example", is_active: true, current: { to_path: "/b", is_active: true } },
      { from_path: "/c", action: "delete", to_path: "", is_active: false, current: { to_path: "/d", is_active: true } },
    ];
    expect(brief("redirect_release", "update", { drafts }, { note: "" })).toEqual([
      ["retargeted", "link", "Chuyển hướng /a", "/b", "https://evil.example", "evil.example"],
      ["removed", "link", "Chuyển hướng /c", "/d", null, null],
    ]);
  });

  it("chuyển hướng đang tắt coi như chưa có đích", () => {
    const draft = (now: boolean, next: boolean) => ({
      drafts: [{ from_path: "/a", action: "upsert", to_path: "https://evil.example", is_active: next, current: { to_path: "https://evil.example", is_active: now } }],
    });
    const turn = (now: boolean, next: boolean) => brief("redirect_release", "update", draft(now, next), null).map((c) => [c[0], c[5]]);
    expect(turn(false, true)).toEqual([["added", "evil.example"]]);
    expect(turn(true, false)).toEqual([["removed", null]]);
    expect(turn(false, false)).toEqual([]);
  });

  it("tạo đè lên mục đã xoá: mọi link sẽ hiện lại đều là thêm", () => {
    const before = { deleted_at: "2026-12-01T00:00:00Z", content: doc(link("Xem", "https://evil.example")), images: [{ url: "/cu.webp" }] };
    expect(brief("news", "create", before, { title: "A", content: before.content })).toEqual([
      ["added", "link", "Bài viết", null, "https://evil.example", "evil.example"],
      ["added", "image", "Ảnh", null, "/cu.webp", null],
    ]);
  });

  it("xoá, khôi phục, và trường không gửi", () => {
    const before = { logo_url: "/logo.png", images: [{ url: "/a.webp" }] };
    expect(brief("brand", "delete", before, null).map((c) => c[0])).toEqual(["removed", "removed"]);
    expect(brief("brand", "restore", before, null).map((c) => c[0])).toEqual(["added", "added"]);
    expect(brief("product", "update", before, { name: "B", images: null })).toEqual([]);
    expect(brief("product", "archive", before, null)).toEqual([]);
  });
});

describe("nơi đến", () => {
  it.each(["/dich-vu", "#gia", "https://dienmayelc.com.vn/a", "https://media.dienmayelc.com.vn/a.webp", "tel:0900", "mailto:a@dienmayelc.com.vn"])(
    "trong ELC: %s",
    (url) => expect(outsidePlace(url)).toBeNull(),
  );

  it.each([
    "//evil.example",
    "/\\evil.example",
    "https://dienmayelc.com.vn@evil.example",
    "https://dienmayelc.com.vn.evil.example",
    "https://xdienmayelc.com.vn",
    "https&#58;//evil.example",
    "javascript:alert(1)",
    "java\nscript:alert(1)",
    "/dich-vu\\gia",
    "https://dienmayelc.com.vn\\@evil.example",
    "/\t/evil.example",
    "/dich-vu\n",
    "https://dienmayelc.com.vn/\u0000a",
    "https://dienmayelc.com.vn/\u202egnp.exe",
    "data:text/html,x",
    "evil.example/a",
    "mailto:a@dienmayelc.com.vn?bcc=b@evil.example",
    "mailto:%",
  ])("cảnh báo: %s", (url) => expect(outsidePlace(url)).toBeTruthy());
});
