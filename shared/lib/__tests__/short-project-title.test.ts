import { describe, expect, it } from "vitest";

import { shortProjectTitle } from "../short-project-title";

describe("tên dự án ở sidebar", () => {
  it.each([
    ["Điện máy ELC hoàn thành hệ thống điều hòa âm trần cassette cho nhà hàng tại Phú Quốc", "Điều hòa âm trần cassette cho nhà hàng tại Phú Quốc"],
    ["Điện máy ELC hoàn thành lắp đặt hệ thống máy lạnh cho shop Dr Sữa", "Máy lạnh cho shop Dr Sữa"],
    ["Điện máy ELC hoàn thành nâng cấp hệ thống điều hòa và khí tươi cho UBND phường", "Điều hòa và khí tươi cho UBND phường"],
    ["Thiết kế và thi công lắp đặt hệ thống cấp khí tươi cho căn hộ Khang Gia", "Cấp khí tươi cho căn hộ Khang Gia"],
    ["Thi công & nghiệm thu hệ thống lọc không khí tại Vista Verde", "Lọc không khí tại Vista Verde"],
    ["Dự án thi công hệ thống điều hòa không khí tại chung cư Estella", "Điều hòa không khí tại chung cư Estella"],
    ["Thi công điều hòa trung tâm VRV tại Villa Mr. Vương", "Điều hòa trung tâm VRV tại Villa Mr. Vương"],
  ])("bỏ phần mở đầu lặp lại: %s", (title, short) => {
    expect(shortProjectTitle(title)).toBe(short);
  });

  it("chữ tách dấu (NFD) vẫn nhận ra", () => {
    expect(shortProjectTitle("Điện máy ELC hoàn thành hệ thống điều hòa cho quán cà phê".normalize("NFD"))).toBe("Điều hòa cho quán cà phê");
  });

  it.each(["Lắp đặt máy lạnh", "Thi công lắp đặt điều hòa", "Hệ thống lọc không khí trung tâm tại The River", "Điện máy ELC", "Dự án 1"])("giữ nguyên tên ngắn hoặc không có phần mở đầu: %s", (title) => {
    expect(shortProjectTitle(title)).toBe(title);
  });
});
