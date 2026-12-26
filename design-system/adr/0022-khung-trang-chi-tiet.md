# ADR-0022: một khung chung cho trang chi tiết
- **Trạng thái:** Accepted (chủ dự án, 2026-12-27, elc-temp#395 và comment chốt)
- **Ngày:** 2026-12-27 · **Người quyết:** chủ dự án

## Bối cảnh
Năm loại trang chi tiết (dịch vụ, dự án, tin tức, thông tin, cơ sở) đang dựng năm khung khác nhau. Trang đọc dài không có mục lục và không có đường sang trang khác cùng site. Cơ chế tham chiếu: trang docs của Rex (ADR-0012, chỉ học cơ chế).

## Quyết định
1. Một khung `DetailShell` ở `patterns/`; phần riêng của từng loại cắm vào slot. JSON-LD của loại trang ở từng trang, riêng `BreadcrumbList` do khung dựng.
2. **Sidebar trái** (từ 56rem): một danh sách chung cho cả năm loại: Dịch vụ (đủ), Dự án (5 mới nhất, có "Xem tất cả"), Tin tức (5 mới nhất, có "Xem tất cả"), Cơ sở (đủ), Về ELC (đủ). Bài đang xem luôn có mặt và được tô. Dữ liệu lấy từ database. Kèm nút tìm kiếm mở hộp ⌘K sẵn có. Không chứa mục lục.
3. **Mục lục, màn đủ ba cột** (từ `pane3`, 75rem): thẻ riêng bên phải cột đọc, dính khi cuộn.
4. **Mục lục, màn hẹp hơn:** `Collapsible` của shadcn, mặc định đóng, đặt giữa đoạn mở đầu và tiêu đề đầu tiên. Liên kết có sẵn trong HTML từ server.
5. **Điện thoại** (dưới 56rem): danh sách trang nằm trong một khối gập sau bài viết; header và menu không đổi.
6. Bấm mục lục nhảy tới tiêu đề, không bị header che. Không tô theo đoạn đang đọc.
7. Chuyển động theo token 100 đến 350ms, tắt khi giảm chuyển động. Có liên kết bỏ qua danh sách trang.
8. **Một ô tìm:** ở bề rộng có sidebar, ô tìm trên header ẩn; màn hẹp hơn giữ lối tìm của header và menu.
9. **Nền phẳng:** bài viết không nằm trong pane trắng, đặt thẳng trên nền trang (sáng và tối), như trang tài liệu của Rex.
10. Sidebar chỉ tự cuộn khi bài đang xem nằm ngoài vùng nhìn thấy, và mép trên không cắt nửa dòng.

## Lý do và phương án đã loại
- Mục lục lồng dưới trang hiện tại trong sidebar (như Rex): danh sách năm nhóm đã dài, mục lục sẽ bị đẩy khỏi màn hình.
- Scroll-spy: chủ dự án không cần; bỏ được JavaScript chạy theo cuộn.
- Danh sách trang trong menu điện thoại: menu nằm ở layout nên mọi trang phải tải thêm dữ liệu và header đổi theo loại trang.
- Ba cột từ 56rem: cột đọc còn dưới 400px.

## Hệ quả
- Ngưỡng dùng lại `pane2` và `pane3` của ADR-0019, không thêm số mới.
- Mỗi trang chi tiết thêm một lần đọc danh sách dịch vụ, dự án, cơ sở, trang.
- Kiểm: test render server (liên kết mục lục, bài hiện tại), ảnh 390/820/1440/1920, không cuộn ngang.
