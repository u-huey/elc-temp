# ADR-0023: một nút "Hỏi ELC" thay nút nổi "+"
- **Trạng thái:** Accepted (chủ dự án, 2026-12-27, elc-temp#414); mục 3 superseded by 0026
- **Ngày:** 2026-12-27 · **Người quyết:** chủ dự án

## Bối cảnh
Nút "+" không nói nó làm gì. Trang dịch vụ còn hai nút đầu trang, trang dự án có nút tư vấn nổi riêng.

## Quyết định
1. Mọi trang công khai từng có nút "+" có một nút ghi "Hỏi ELC" (icon Lucide `MessageCircle`) ở góc phải dưới.
2. Bấm mở một thẻ (`ui/drawer`) cùng hành vi ở mọi cỡ. Điện thoại: trượt từ đáy, chừa lề, bo góc. Từ `sm`: thẻ ở góc phải dưới.
3. Thẻ tên "Thông tin liên hệ" canh giữa, nút đóng ở góc phải. Các kênh là nút `secondary` cùng cỡ, rộng hết thẻ, xếp dọc, icon màu và chữ canh giữa: Zalo, Hotline (không hiện số), Messenger, Facebook, Email. Cuối là một nút `default` cùng cỡ "Gửi yêu cầu" mở form, giữ đúng dịch vụ hoặc dự án đang xem. Không hứa thời gian trả lời, không câu hỏi mẫu.
4. Trang dịch vụ bỏ hai nút đầu trang; trang dự án bỏ nút tư vấn nổi.
5. Nút không ẩn khi tới chân trang; chân trang chừa đáy. Trên điện thoại, hộp cookie nằm trên nút.

6. Icon mang màu hãng theo ADR-0021 (`colored`, thẻ này là danh sách liên hệ); điện thoại dùng ô xanh `--contact-call` của ADR-0016. Token khai một chỗ ở `html` để dùng được cả ngoài ô 03, 04.

## Lý do và phương án đã loại
- `Popover` cho máy tính và `Drawer` cho điện thoại: hai cây component cho cùng một nội dung.

## Hệ quả
- Vị trí đo mới `ask-sheet`; `detail-hero` không còn phát.
- Mọi `ui/drawer` chạy theo `--dur-sheet` và tắt chuyển động khi giảm chuyển động.
