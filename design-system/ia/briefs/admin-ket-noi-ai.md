# IA brief: admin "Kết nối AI"
Trạng thái: chủ dự án giao dựng 2027-01-01 (elc-temp#492, #494). Hợp đồng API: elc-go `docs/architecture/mcp/01-adr-0005-mcp.md`. Vai: `user`, `admin`, `super_admin`. Trang noindex.

## Nhiệm vụ
1. Trả lời một ứng dụng AI đang xin quyền: `/admin/ket-noi?request=<id>`.
2. Xem và ngắt các kết nối đang có: `/admin/ket-noi`.

## Trang đồng ý (có `?request=`)
- Trả lời ngay: ai xin, xin gì. Tên miền quay về là tiêu đề của `Pane`. Tên ứng dụng do ứng dụng tự khai nên chỉ là một dòng và ghi rõ điều đó.
- Quyền, dữ liệu đi đâu, hạn: `DetailFacts`. Hai nút: Từ chối, Cho phép.
- Ứng dụng xin `elc.write` (elc-temp#504): thêm một `Checkbox` chưa tích "Cho phép gửi đề xuất thay đổi (chờ người duyệt)" ngay trên hai nút. Không tích thì chỉ cấp quyền đọc.
- Trạng thái (`Empty`): không còn hiệu lực, đang tắt, không đủ quyền, chưa kết nối được máy chủ. Không có nút cho phép ở các trạng thái này.
- Chưa đăng nhập: đăng nhập xong quay lại đúng trang, kể cả khi mở link trong email ở tab khác.

## Trang danh sách (không có `?request=`)
- Trả lời ngay: ứng dụng nào đang đọc được dữ liệu, của ai, dùng lần cuối khi nào.
- Mỗi kết nối là một `Item`: tên miền, quyền, tên tự khai, giờ tạo và giờ dùng cuối; `super_admin` thấy thêm người dùng. Dùng `Item` vì bảng admin chưa có cột hành động (`GAPS.md`).
- Ngắt luôn hỏi lại bằng `AlertDialog`, vì muốn dùng lại phải kết nối từ đầu.
- Dưới danh sách là địa chỉ để dán vào Claude, kèm nút sao chép.
