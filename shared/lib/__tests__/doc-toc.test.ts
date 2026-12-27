import { describe, expect, it } from "vitest";

import { addHeadingIds, splitAtFirstHeading } from "../doc-toc";

describe("addHeadingIds", () => {
  it("gắn id không dấu cho H2 và H3, trả mục lục đúng thứ tự", () => {
    const { html, toc } = addHeadingIds('<h2>Điều hòa trung tâm là gì?</h2><p>a</p><h3 style="text-align: center">Ưu &amp; nhược <u>điểm</u></h3>');
    expect(html).toContain('<h2 id="dieu-hoa-trung-tam-la-gi">');
    expect(html).toContain('<h3 id="uu-nhuoc-diem" style="text-align: center">');
    expect(toc).toEqual([
      { id: "dieu-hoa-trung-tam-la-gi", text: "Điều hòa trung tâm là gì?", level: 2 },
      { id: "uu-nhuoc-diem", text: "Ưu & nhược điểm", level: 3 },
    ]);
  });

  it("trùng tên vẫn khác id, kể cả khi tên khác trùng hậu tố hay id của trang", () => {
    const { toc } = addHeadingIds("<h2>Giá</h2><h2>Giá</h2><h2>Giá 2</h2><h2>Main</h2><h2>Nội dung</h2>");
    expect(toc.map((t) => t.id)).toEqual(["gia", "gia-2", "gia-2-2", "main-2", "noi-dung-2"]);
  });

  it("cùng nội dung cho cùng id; giữ id có sẵn; tiêu đề trống không vào mục lục", () => {
    const html = '<h2 id="cu">Có sẵn</h2><h2><br></h2><h3>!!!</h3>';
    const first = addHeadingIds(html);
    expect(first).toEqual(addHeadingIds(html));
    expect(first.html).toContain('<h2 id="cu">');
    expect(first.toc).toEqual([{ id: "cu", text: "Có sẵn", level: 2 }, { id: "muc", text: "!!!", level: 3 }]);
  });
});

describe("splitAtFirstHeading", () => {
  it("tách đoạn mở đầu khỏi phần từ tiêu đề đầu tiên", () => {
    expect(splitAtFirstHeading('<p>Mở<br>đầu <img src="a"></p><h2>Một</h2><p>b</p>')).toEqual(['<p>Mở<br>đầu <img src="a"></p>', "<h2>Một</h2><p>b</p>"]);
  });

  it("tiêu đề nằm trong khối khác thì không cắt đôi khối đó", () => {
    expect(splitAtFirstHeading("<p>a</p><blockquote><h2>Trích</h2></blockquote><h2>Thật</h2>")).toEqual(["<p>a</p><blockquote><h2>Trích</h2></blockquote>", "<h2>Thật</h2>"]);
  });

  it("không có tiêu đề: tất cả là đoạn mở đầu", () => {
    expect(splitAtFirstHeading("<p>a</p>")).toEqual(["<p>a</p>", ""]);
  });
});

describe("tiêu đề cấp 4", () => {
  it("có id, vào mục lục, và là mốc tách đoạn mở đầu", () => {
    const { html, toc } = addHeadingIds("<p>Mở</p><h4>Chi tiết</h4>");
    expect(toc).toEqual([{ id: "chi-tiet", text: "Chi tiết", level: 4 }]);
    expect(splitAtFirstHeading(html)).toEqual(["<p>Mở</p>", '<h4 id="chi-tiet">Chi tiết</h4>']);
  });
});
