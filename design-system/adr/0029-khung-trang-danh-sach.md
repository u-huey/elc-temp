# ADR-0029: một khung chung cho trang danh sách
- **Trạng thái:** Accepted (chủ dự án, 2026-12-27, xem bản thử trong phiên làm việc)
- **Ngày:** 2026-12-27 · **Người quyết:** chủ dự án

## Bối cảnh
Trang danh sách trải hết bề ngang, ba kiểu đầu trang khác nhau và bọc mọi khối trong pane. Trên máy tính dòng tin và dòng cơ sở quá dài; cột lọc dự án trống một mảng.

## Quyết định
1. Một khung `ListingShell` ở `patterns/`: cột giữa, đầu trang canh trái, mục là tiêu đề và đường kẻ, không pane.
2. Lưới thẻ (dịch vụ, dự án, sản phẩm) dùng khung rộng; danh sách chữ (tin, thông tin) và nội dung soạn thảo dài dùng cột đọc.
3. Mọi mục bấm được có một kiểu hover: sáng nền, bo góc. Không gạch chân, không đổi màu chữ.
4. Tin tức 20 bài một trang (`?trang=N`, canonical riêng từng trang), dùng `Pagination`.
5. Máy tính: lọc dự án là hàng nút thả xuống phía trên lưới. Điện thoại giữ nút "Lọc".
6. Xem nhanh theo công suất: mỗi nhóm một hàng, nhãn chỉ ghi số HP, tên đầy đủ ở `aria-label`.

## Lý do và phương án đã loại
- Giữ pane và chỉ thu bề rộng: vẫn nhiều khung lồng nhau.
- Sidebar danh sách trang như trang chi tiết: danh sách đã là trang điều hướng.

## Hệ quả
- Thay phần lưới pane của ADR-0019 cho trang danh sách.
- Trang chi tiết sản phẩm chưa đổi.
