# ADR-0030: một cách xử lý cho mọi nút Zalo
- **Trạng thái:** Accepted (chủ dự án, 2026-12-28, xem bản thử trong phiên làm việc)
- **Ngày:** 2026-12-28 · **Người quyết:** chủ dự án

## Bối cảnh
Trên máy tính mỗi nút Zalo làm một kiểu: bảng bên phải, popup "Mua ngay", mở trang zalo.me, chép sẵn tin nhắn.

## Quyết định
1. `ZaloQrDialog` ở `patterns/` bắt mọi link `zalo.me`. Máy tính: hiện mã QR của đúng link đó. Điện thoại, tablet: để link `https://zalo.me` tự mở app (đã thử `zalo://` kèm QR dự phòng: trên máy thật không mở được app). Hộp QR một hình dạng ở mọi cỡ màn.
2. Không chép sẵn tin nhắn, không thông báo, trên mọi thiết bị. Lượt bấm vẫn được ghi.
3. Mã QR: chấm tròn, ba góc bo, logo ELC giữa (chừa trống chấm, không đè nền).
4. Hộp phóng ra từ nút vừa bấm, nhún nhẹ, một vệt sáng `--focus` quét chéo; đóng thì thu về nút. Giảm chuyển động thì tắt.
5. Thêm token `--dur-pop: 480ms` cho chuyển động phóng từ nút.

## Phương án đã loại
- Ảnh QR tĩnh: mỗi cơ sở có thể có số khác nhau.
- Sửa từng nút: nút mới hoặc link trong bài viết sẽ lại lệch.

## Hệ quả
- Tin nhắn khách gửi không còn kèm tên sản phẩm hay link.
- Thêm thư viện `qrcode`, chỉ tải khi bấm.
