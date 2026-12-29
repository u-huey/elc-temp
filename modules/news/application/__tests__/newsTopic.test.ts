import { describe, expect, it } from "vitest";

import { linkedProductSlugs, topicsOf, type Topic } from "../newsTopic";

const topics: Topic[] = [
  { id: "g-ml", name: "Máy lạnh", slug: "may-lanh" },
  { id: "c-tt", name: "Máy lạnh treo tường", slug: "may-lanh-treo-tuong", groupId: "g-ml" },
  { id: "c-at", name: "Máy lạnh âm trần đa hướng thổi", slug: "may-lanh-am-tran-da-huong-thoi", groupId: "g-ml" },
  { id: "g-kt", name: "Cấp khí tươi thu hồi nhiệt", slug: "cap-khi-tuoi-thu-hoi-nhiet" },
  { id: "c-gt", name: "Máy lạnh giấu trần nối ống gió", slug: "may-lanh-giau-tran-noi-ong-gio", groupId: "g-ml" },
  { id: "c-ka", name: "Máy cấp khí tươi khử ẩm", slug: "may-cap-khi-tuoi-khu-am", groupId: "g-kt" },
  { id: "c-ro", name: "Máy lọc nước RO", slug: "may-loc-nuoc-ro" },
];

const text = (value: string, href?: string) => ({
  type: "text",
  text: value,
  marks: href ? [{ type: "link", attrs: { href } }] : undefined,
});
const doc = (...nodes: object[]) => ({ type: "doc", content: nodes.map((n) => ({ type: "paragraph", content: [n] })) });
const topic = (title: string, ...nodes: object[]) => topicsOf({ title, content: doc(...nodes) }, topics)[0]?.id;

describe("chủ đề của bài viết", () => {
  it("tiêu đề thắng thân bài", () => {
    expect(topic("Chọn máy lạnh âm trần", text("máy lạnh, máy lạnh, máy lạnh"))).toBe("c-at");
  });

  it("tiêu đề không nhắc gì thì lấy cái được nhắc nhiều nhất trong thân", () => {
    expect(topic("Vì sao buồn ngủ?", text("Máy lạnh. Cấp khí tươi giúp ngủ ngon, khí tươi là cần."))).toBe("g-kt");
  });

  it("tên trùng một phần: tên dài nhất ăn, không đếm thêm cho tên ngắn", () => {
    expect(topic("Bài", text("máy lạnh treo tường, máy lạnh treo tường, máy lạnh"))).toBe("c-tt");
  });

  it("tiêu đề nhắc hai thứ: tên cụ thể hơn (nhiều chữ hơn) thắng, dù thân nói nhiều về cái kia", () => {
    expect(topic("Cấp khí tươi thu hồi nhiệt cho điều hòa", text("máy lạnh, ".repeat(20)))).toBe("g-kt");
  });

  it("ERV, máy lọc không khí là nhóm cấp khí tươi", () => {
    expect(topic("ERV và HRV là gì?")).toBe("g-kt");
    expect(topic("Chọn máy lọc không khí")).toBe("g-kt");
  });

  it("điều hòa được hiểu là máy lạnh", () => {
    expect(topic("Điều Hoà chạy liên tục nhưng không mát")).toBe("g-ml");
  });

  it("chữ trong link quảng bá không tính", () => {
    expect(topic("Bài", text("máy lọc nước RO"), text("máy lạnh treo tường", "/san-pham/may-lanh-treo-tuong"), text("cấp khí tươi", "/dich-vu/x"))).toBe("c-ro");
  });

  it("tên không khớp nửa từ", () => {
    expect(topic("Máy lọc nước ROX")).toBeUndefined();
  });

  it("danh mục admin đã gán được ưu tiên", () => {
    expect(topicsOf({ title: "Máy lạnh", content: null, categoryId: "c-ro" }, topics).map((t) => t.id)).toEqual(["c-ro"]);
  });

  it("bài không nhắc gì", () => {
    expect(topic("Bụi mịn PM2.5 là gì?", text("Bụi mịn rất nhỏ."))).toBeUndefined();
    expect(topicsOf({ title: "Trống", content: null }, topics)).toEqual([]);
  });
});

describe("chủ đề suy rộng", () => {
  const ids = (title: string, ...nodes: object[]) => topicsOf({ title, content: doc(...nodes) }, topics).map((t) => t.id);

  it("tiêu đề nói máy lạnh mà thân nói nhiều về khí tươi thì trộn cả hai", () => {
    expect(ids("Vì sao bật máy lạnh lại buồn ngủ?", text("máy lạnh ".repeat(10)), text("khí tươi, ".repeat(5)))).toEqual(["g-ml", "g-kt"]);
  });

  it("tiêu đề không nói máy lạnh thì khí tươi thay hẳn", () => {
    expect(ids("Vì sao lại buồn ngủ?", text("máy lạnh ".repeat(10)), text("khí tươi, ".repeat(5)))).toEqual(["g-kt"]);
  });

  it("khí tươi chỉ được nhắc lướt thì vẫn là máy lạnh", () => {
    expect(ids("Vệ sinh máy lạnh", text("máy lạnh ".repeat(30)), text("khí tươi, ".repeat(5)))).toEqual(["g-ml"]);
    expect(ids("Vệ sinh máy lạnh", text("khí tươi, ".repeat(4)))).toEqual(["g-ml"]);
  });

  it("nhiều loại máy được nêu thì lấy đủ các loại", () => {
    expect(ids("Máy lạnh treo tường, âm trần và giấu trần khác nhau thế nào?")).toEqual(["c-tt", "c-at", "c-gt"]);
  });

  it("VRV/VRF là âm trần và giấu trần", () => {
    expect(ids("Điều hòa trung tâm là gì? Khi nào dùng VRV/VRF")).toEqual(["c-at", "c-gt"]);
  });

  it("độ ẩm trong tiêu đề là máy khử ẩm, trong thân thì không tính", () => {
    expect(ids("Mùa mưa độ ẩm cao, máy lạnh có đủ?")).toEqual(["g-ml", "c-ka"]);
    expect(ids("Kiểm soát độ ẩm phòng gym")).toEqual(["c-ka"]);
    expect(ids("Chế độ Dry", text("độ ẩm độ ẩm máy lạnh"))).toEqual(["g-ml"]);
  });
});

describe("link sản phẩm trong thân bài", () => {
  it("theo thứ tự xuất hiện, bỏ trùng, bỏ link danh mục và trang hãng khác", () => {
    const content = doc(
      text("b", "/san-pham/b-may"),
      text("danh mục", "/san-pham/may-lanh-treo-tuong"),
      text("a", "https://dienmayelc.com.vn/san-pham/a-may?x=1"),
      text("b lại", "/san-pham/b-may/"),
      text("hãng", "https://www.daikin.com.vn/san-pham/vrv-series"),
      text("dịch vụ", "/dich-vu/x"),
    );
    expect(linkedProductSlugs(content, topics)).toEqual(["b-may", "a-may"]);
  });
});
