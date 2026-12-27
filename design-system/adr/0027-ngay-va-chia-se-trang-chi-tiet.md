# ADR-0027: ngày và chia sẻ trên trang chi tiết (thay câu cuối mục 4 của 0022)
- **Trạng thái:** Accepted (chủ dự án, 2026-12-27, elc-temp#425, #426)
- **Ngày:** 2026-12-27 · **Người quyết:** chủ dự án

## Bối cảnh
Mỗi loại trang chi tiết ghi ngày một kiểu và một chỗ: cuối bài kiểu "21 tháng 4, 2026", hoặc "Cập nhật lần cuối" giữa trang dịch vụ.

## Quyết định
1. Mọi trang chi tiết hiện một dòng "Cập nhật dd/mm/yyyy" (giờ Việt Nam) ngay dưới tiêu đề, bằng `patterns/updated-date`. Không có ngày cập nhật thì dùng ngày tạo; không có cả hai thì không vẽ.
2. Chia sẻ là một dòng cuối nội dung (elc-temp#426): chữ "Chia sẻ <loại> này" bên trái, icon Lucide `Forward` bên phải, kẻ trên dưới như dòng hỏi đáp; ở trang sản phẩm dòng nằm trong pane nên pane là đường bao. Có ở dịch vụ, dự án, tin tức, sản phẩm. Máy có `navigator.share` (cả điện thoại lẫn máy tính) mở bảng chia sẻ của hệ điều hành, chỉ máy không có mới mở `ShareList`.

## Lý do và phương án đã loại
- Nút icon cạnh ngày: không có chữ, phải đoán.
- Ngày ở cuối bài: người đọc chỉ biết bài cũ hay mới sau khi đã đọc xong.

## Hệ quả
- `DetailShell` nhận `updatedAt`, bỏ slot `meta`.
