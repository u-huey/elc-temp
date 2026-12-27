# ADR-0026: thẻ "Hỏi ELC" xếp mỗi kênh một dòng
- **Trạng thái:** Accepted (chủ dự án, 2026-12-27, elc-temp#423)
- **Ngày:** 2026-12-27 · **Người quyết:** chủ dự án

## Bối cảnh
Nút `secondary` rộng hết thẻ, icon và chữ nằm trong khối canh giữa: cả cụm trông lệch, bên phải trống.

## Quyết định
Thay mục 3 của ADR-0023:
1. Thẻ tên "Thông tin liên hệ" canh giữa, nút đóng ở góc phải.
2. Mỗi kênh một dòng cao tối thiểu 48px: icon màu sát lề trái, nhãn, mũi tên `ArrowUpRight` bên phải; đường kẻ giữa các dòng. Thứ tự: Zalo, Hotline (không hiện số), Messenger, Facebook, Email.
3. Cuối là nút `default` rộng hết thẻ "Gửi yêu cầu", giữ đúng dịch vụ hoặc dự án đang xem. Không hứa thời gian trả lời, không câu hỏi mẫu.

## Lý do và phương án đã loại
- Lưới icon và 2 cột: chủ dự án xem thử và chọn danh sách.

## Hệ quả
- Thẻ cao hơn một chút vì mỗi dòng 48px; thẻ vẫn cuộn khi màn hình thấp.
- Đo lường và vị trí `ask-sheet` không đổi.
