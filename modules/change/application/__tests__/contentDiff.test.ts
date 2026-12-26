import { describe, expect, it } from "vitest";

import { catalogRows } from "../catalogDiff";

const names = {
  category_id: { k1: "Treo tường" },
  category_ids: { k1: "Treo tường", k2: "Âm trần" },
  service_ids: { s1: "Lắp đặt", s2: "Bảo trì" },
  project_type_id: { p1: "Nhà xưởng" },
  brand_ids: { b1: "Daikin" },
  project_ids: { j1: "Xưởng A" },
  owner_id: { s1: "Lắp đặt" },
};
const doc = (text: string) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] });
const rows = (...args: Parameters<typeof catalogRows>) => catalogRows(...args).map((r) => [r.label, r.before, r.after]);

describe("xem trước và sau nội dung đợt 4", () => {
  it("tin: id thành tên, căn lề, hiển thị", () => {
    const before = { title: "A", title_align: "left", category_id: null, is_published: false, excerpt: "" };
    const payload = { title: "B", title_align: "center", category_id: "k1", is_published: true, excerpt: "" };
    expect(rows("update", before, payload, names, "news")).toEqual([
      ["Tiêu đề", "A", "B"],
      ["Căn tiêu đề", "Trái", "Giữa"],
      ["Danh mục", "—", "Treo tường"],
      ["Hiển thị trên website", "Không", "Có"],
    ]);
  });

  it("bài viết giữ tài liệu để hiện đúng định dạng", () => {
    const [row] = catalogRows("update", { content: doc("Cũ") }, { content: doc("Mới") }, names, "news");
    expect(row.docs).toEqual({ before: doc("Cũ"), after: doc("Mới") });
  });

  it("ảnh hiện thành ảnh, đổi chú thích cũng tính là đổi", () => {
    const [row] = catalogRows("update", { images: [{ url: "/a.webp" }] }, { images: [{ url: "/a.webp", alt: "Dàn lạnh" }] }, names, "news");
    expect(row.images).toEqual({ before: ["/a.webp"], after: ["/a.webp"] });
    expect(row.after).toContain("Dàn lạnh");
  });

  it("danh sách id đổi thứ tự thì không tính", () => {
    expect(rows("update", { service_ids: ["s1", "s2"] }, { service_ids: ["s2", "s1"] }, names, "project")).toEqual([]);
  });

  it("dự án: danh mục kèm tình trạng, số liệu đọc được", () => {
    const payload = {
      categories: [{ category_id: "k1", condition: "used" }],
      project_type_id: "p1",
      completed_at: "2026-03-05T00:00:00Z",
      facts: { province: "Huế", capacity_hp: 12, client_kind: "business", completed_precision: "month", brands: [], floors: null },
    };
    const out = Object.fromEntries(rows("create", null, payload, names, "project").map((r) => [r[0], r[2]]));
    expect(out).toEqual({
      "Danh mục": "Treo tường (đã qua sử dụng)",
      "Loại công trình": "Nhà xưởng",
      "Ngày hoàn thành": "5/3/2026",
      "Số liệu công trình": "Tỉnh / thành phố: Huế\nTổng công suất (HP): 12\nLoại khách hàng: Doanh nghiệp\nĐộ chính xác của ngày hoàn thành: Chỉ biết tháng/năm",
    });
  });

  it("dịch vụ, trang công suất: mảng, ô hỏi khách, hãng", () => {
    const payload = { line: "thi-cong", brief_fields: [{ key: "a", label: "Diện tích", kind: "number", unit: "m²" }], brand_ids: ["b1"], category_ids: ["k2"] };
    const out = Object.fromEntries(rows("create", null, payload, names, "service").map((r) => [r[0], r[2]]));
    expect(out).toEqual({ "Danh mục": "Âm trần", "Hãng": "Daikin", "Mảng": "Thi công hệ thống", "Thông tin cần khách gửi": "Diện tích (m²) · Số" });
  });

  it("xoá loại công trình liệt kê dự án bị gỡ, câu hỏi ghi trang", () => {
    expect(rows("delete", { name: "Xưởng", project_ids: ["j1"] }, null, names, "project_type")).toEqual([
      ["Tên", "Xưởng", null],
      ["Dự án bị gỡ loại", "Xưởng A", null],
    ]);
    expect(rows("create", null, { owner_type: "service", owner_id: "s1", question: "Q", answer: "A" }, names, "faq")).toEqual([
      ["Thuộc trang", "—", "Lắp đặt"],
      ["Câu hỏi", "—", "Q"],
      ["Câu trả lời", "—", "A"],
    ]);
  });
});

describe("thứ tự đọc", () => {
  it("tiêu đề đứng đầu, bài viết đứng cuối", () => {
    const after = { content: doc("Mới"), excerpt: "x", title: "B" };
    expect(rows("create", null, after, names, "news").map((r) => r[0])).toEqual(["Tiêu đề", "Tóm tắt", "Bài viết"]);
  });
});

describe("thông tin cần khách gửi", () => {
  it("đổi kiểu hoặc lựa chọn thì hiện", () => {
    const before = [{ key: "a", label: "Loại máy", kind: "choice", options: ["Treo tường"] }, { key: "b", label: "Số phòng", kind: "text" }];
    const after = [{ key: "a", label: "Loại máy", kind: "choice", options: ["Treo tường", "Âm trần"] }, { key: "b", label: "Số phòng", kind: "number", unit: "phòng" }];
    expect(rows("update", { brief_fields: before }, { brief_fields: after }, names, "service")).toEqual([
      ["Thông tin cần khách gửi", "Loại máy · Chọn một: Treo tường\nSố phòng · Văn bản ngắn", "Loại máy · Chọn một: Treo tường, Âm trần\nSố phòng (phòng) · Số"],
    ]);
  });
});
