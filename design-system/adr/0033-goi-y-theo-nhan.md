# ADR-0033: gợi ý liên quan theo nhãn
- **Trạng thái:** Accepted (chủ dự án, 2026-12-29)
- **Ngày:** 2026-12-29 · **Người quyết:** chủ dự án

## Bối cảnh
Gợi ý đang đoán từ chữ trong tiêu đề và loại công trình, người không sửa được.

## Quyết định
1. Sản phẩm, dự án, tin, dịch vụ có `topic_labels`: `he:`, `hang:`, `chu-de:`, `khong-gian:`. Từ vựng ở `elc-go/internal/platform/topiclabel`.
2. Sản phẩm suy `he:`, `hang:` từ danh mục và thương hiệu; dịch vụ suy `he:` từ danh mục đã chọn.
3. Xếp theo tổng điểm nhãn trùng: hệ 8 (trùng nhiều hệ vẫn tính một lần), chủ đề 4, hãng 2, không gian 1.
   Bằng điểm: bài tin xếp theo độ trùng từ đặc trưng của tiêu đề rồi mới đến ngày; sản phẩm trong bài tin giữ thứ tự danh mục và xen kẽ loại máy; dự án, dịch vụ mới trước; dịch vụ ở trang sản phẩm giữ thứ tự đã sắp.
4. Không có nhãn trùng thì theo luật cũ; thiếu chỗ thì lấp bằng luật cũ.
5. Lưu tin, dự án, dịch vụ chưa có nhãn thì điền sẵn bằng luật; người sửa được.

## Lý do và phương án đã loại
- Chấm bằng mô hình: khó giải thích và khó sửa một kết quả sai.
- Bảng nhãn riêng: từ vựng cố định, một cột mảng là đủ.

## Hệ quả
- Gỡ hết nhãn mà luật đoán ra được thì lần lưu sau điền lại.
- Dịch vụ cùng danh mục đứng trước dịch vụ cùng mảng ở trang dịch vụ, kể cả khi chưa gán tay.
- Đổi đường dẫn danh mục hay hãng thì nhãn cũ rơi ra ở lần lưu sau.
