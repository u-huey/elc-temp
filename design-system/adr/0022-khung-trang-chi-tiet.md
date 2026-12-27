# ADR-0022: một khung chung cho trang chi tiết
- **Trạng thái:** Accepted (chủ dự án, 2026-12-27, elc-temp#395 và comment chốt)
- **Ngày:** 2026-12-27 · **Người quyết:** chủ dự án

## Bối cảnh
Năm loại trang chi tiết (dịch vụ, dự án, tin tức, thông tin, cơ sở) đang dựng năm khung khác nhau. Trang đọc dài không có mục lục và không có đường sang trang khác cùng site. Cơ chế tham chiếu: trang docs của Rex (ADR-0012, chỉ học cơ chế).

## Quyết định
Bố cục và cơ chế theo trang tài liệu của Rex (ADR-0012, đo ngày 2026-12-27), thay lưới pane cho riêng loại trang này.
1. Một khung `DetailShell` ở `patterns/`; phần riêng của từng loại cắm vào slot. JSON-LD của loại trang ở từng trang, riêng `BreadcrumbList` do khung dựng.
2. **Phẳng:** không pane, khung hay thẻ nào bọc bài, hỏi đáp, bài và sản phẩm liên quan. Nền một màu (sáng và tối). Ngoại lệ có chủ ý là card điều hướng (bề mặt `--card`, viền `--border`, bo theo token): mục lục ở mọi cỡ và danh sách trang trên điện thoại. Mục liên quan nay là card, xem ADR-0024.
3. **Một cột chữ** `clamp(38rem, 38rem + (100vw - 90rem) * 0.2667, 46rem)` (đã gồm lề), canh giữa từ 75rem. Sidebar và mục lục nổi ở hai lề, không phải cột lưới.
4. **Tiêu đề** canh trái dạng "Phần cha › Tên bài": phần cha mờ, là liên kết; không có dòng đường dẫn riêng. Đoạn mở đầu ngay dưới. Ngày và nút chia sẻ ở cuối bài.
5. **Sidebar trái** (từ 46rem): một danh sách chung cho cả năm loại: Dịch vụ (đủ), Dự án (5 mới nhất, có "Xem tất cả"), Tin tức (5 mới nhất, có "Xem tất cả"), Cơ sở (đủ), Về ELC (đủ). Chỉ chữ, không nền, mỗi mục một dòng (ADR-0028); bài đang xem luôn có mặt, đậm màu chữ. Kèm nút tìm kiếm mở hộp ⌘K.
6. **Một ô tìm:** ở bề rộng có sidebar, ô tìm trên header ẩn; màn hẹp hơn giữ lối tìm của header và menu.
7. Sidebar chỉ tự cuộn khi bài đang xem nằm ngoài vùng nhìn thấy, và mép trên không cắt nửa dòng.
8. **Mục lục** chỉ hiện khi bài có từ 2 tiêu đề, luôn là card chứa cây theo cấp: gốc là tên bài, dưới là H2, H3, H4 lồng nhau, thụt theo đúng cấp kể cả khi nhảy cấp, nối bằng đường mảnh. Từ `pane3` (75rem): card bên phải rộng 16rem, từ 90rem rộng 18rem, dính khi cuộn, cách cột chữ ít nhất 32px. Hẹp hơn: card gập (`Collapsible`), mặc định đóng, ngay sau đoạn mở đầu (không có đoạn mở đầu thì sau tiêu đề). Liên kết có sẵn trong HTML từ server, vùng bấm từ 44px trên cảm ứng.
9. **Điện thoại** (dưới 46rem): sau bài, mỗi nhóm trang là một card gập riêng mang tên nhóm, mặc định đóng, nhóm của trang đang xem đứng đầu. Sidebar từ 46rem vẫn chỉ là chữ.
10. Cạnh mỗi H2 có liên kết tới mục đó (hiện khi rê chuột hoặc focus; cảm ứng thì luôn hiện). Bấm mục lục nhảy tới tiêu đề, không bị header che. Không tô theo đoạn đang đọc.
11. Thang chữ (một độ đậm 400): tiêu đề 28px, H2 18px, H3 và thân 15px; thân mờ, liên kết và chữ nhấn màu mực. Chuyển màu 100ms, gập mở theo `--dur-sheet`, tắt khi giảm chuyển động. Có liên kết bỏ qua danh sách trang.

Token mới: `--breakpoint-docs: 46rem`, `--detail-measure`, `--detail-side-w: 12.5rem`, `--detail-side-x: clamp(0.5rem, 50vw - 33rem, 4rem)`, `--detail-toc-w` (16rem, từ 90rem là 18rem), `--breakpoint-docs-wide: 90rem` trong `shared/styles/rex.css`.

Khác Rex có chủ ý: chữ mờ dùng `--muted-foreground` (chữ mờ của Rex không đạt tương phản); có mục lục riêng bên phải và liên kết bỏ qua; liên kết cạnh H2 không chép URL.

## Lý do và phương án đã loại
- Mục lục lồng dưới trang hiện tại trong sidebar (như Rex): danh sách năm nhóm đã dài, mục lục sẽ bị đẩy khỏi màn hình.
- Scroll-spy: chủ dự án không cần; bỏ được JavaScript chạy theo cuộn.
- Danh sách trang trong menu điện thoại: menu nằm ở layout nên mọi trang phải tải thêm dữ liệu và header đổi theo loại trang.
- Ba cột từ 56rem: cột đọc còn dưới 400px.

## Hệ quả
- Ngưỡng ba cột dùng lại `pane3` của ADR-0019; thêm ngưỡng `docs` 46rem cho sidebar.
- Mỗi trang chi tiết thêm một lần đọc danh sách dịch vụ, dự án, cơ sở, trang.
- Kiểm: test render server (liên kết mục lục, bài hiện tại), ảnh 390/820/1440/1920, không cuộn ngang.
