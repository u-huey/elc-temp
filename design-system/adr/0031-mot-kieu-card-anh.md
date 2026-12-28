# ADR-0031: một kiểu card cho mọi chỗ ảnh kèm chữ (thay mục 1 của 0024, một phần 0013)
- **Trạng thái:** Accepted (chủ dự án, 2026-12-28, elc-temp#448, #454)
- **Ngày:** 2026-12-28 · **Người quyết:** chủ dự án

## Bối cảnh
Có ba kiểu thẻ ảnh cùng lúc: card viền với tên gạch chân (khối liên quan), thẻ đổi nền khi rê chuột (trang danh sách), ảnh trần với tên gạch chân (sản phẩm tương tự, đã xem).

## Quyết định
1. Ảnh kèm chữ và bấm được, xếp dạng lưới: dùng `patterns/media-card.tsx`.
2. Bề mặt `--card`, không viền nhìn thấy, không gạch chân; ảnh nằm trong khung đệm 8px; bóng `--shadow-surface`.
3. Khi rê chuột: phóng 1,03 và bóng `--shadow-lift`. Máy bật giảm chuyển động chỉ đổi bóng.
4. Cả card bấm được. Card sản phẩm và dịch vụ giữ giá, nhãn và nút; nút bấm riêng, nằm trên vùng liên kết.
5. Thêm token `--shadow-surface` và `--shadow-lift` trong `shared/styles/rex.css`.

Không áp cho danh sách dạng hàng (`ListingRow`), liên kết chữ, menu và ô (`Pane`).

## Lý do và phương án đã loại
- Viền và gạch chân: nhìn như đoạn chữ có liên kết, không như một mục bấm được.
- Nền xám chỉ hiện khi rê chuột: máy cảm ứng không thấy đâu là một mục.

## Hệ quả (kể cả điểm lệch, rủi ro, cách kiểm)
- Ngoại lệ của luật "một phần tử một việc khi hover" (`rules/interaction-motion.md` mục 5): card ảnh vừa phóng vừa đổi bóng.
- Lệch ADR-0013: card ảnh có bóng (ADR-0013 để thẻ phẳng); `--shadow-surface` chỉ hai lớp; bóng viết bằng `color-mix` như `--shadow-search`, trình duyệt không hiểu thì card chỉ còn chênh màu nền.
- Nút nổi "Hỏi ELC" đã ghi sẵn `shadow-lift` nhưng chưa có token; nay có bóng.
- Viền trong suốt để chế độ `forced-colors` vẫn thấy khung card.
- Ở chế độ tối, bóng lấy từ `--ink` sáng nên thành quầng sáng nhẹ.
- Ảnh trong "Sản phẩm tương tự" và "Đã xem" đổi từ 4:3 sang vuông như trang danh sách.
- Phần còn lại của ADR-0024 giữ nguyên.
