import { describe, expect, it } from "vitest";

import { suggestTopicLabels } from "../suggest";

const options = [
  "he:may-lanh",
  "hang:daikin",
  "chu-de:ma-loi",
  "chu-de:chon-mua",
  "khong-gian:nha-o",
  "khong-gian:van-phong",
].map((value) => ({ value, name: value === "hang:daikin" ? "Daikin" : value }));

describe("điền sẵn nhãn", () => {
  it("lấy hãng, một chủ đề và không gian từ tiêu đề", () => {
    const title = "Mã lỗi U4 điều hòa Daikin ở văn phòng, giá sửa";
    expect(suggestTopicLabels({ title, systems: ["may-lanh"] }, options)).toEqual(["he:may-lanh", "hang:daikin", "chu-de:ma-loi", "khong-gian:van-phong"]);
  });

  it("bỏ nhãn không có trong từ vựng và không đoán khi không có dấu hiệu", () => {
    expect(suggestTopicLabels({ title: "Công ty nghỉ lễ", systems: ["tivi"] }, options)).toEqual([]);
  });

  it("lấy không gian từ loại công trình, hãng từ số liệu", () => {
    expect(suggestTopicLabels({ title: "Anh Nam", place: "Biệt thự", brands: ["Daikin"] }, options)).toEqual(["hang:daikin", "khong-gian:nha-o"]);
  });

  it("bài đánh giá không bị coi là chọn mua", () => {
    expect(suggestTopicLabels({ title: "Đánh giá máy lạnh sau một năm" }, options)).toEqual([]);
  });
});
