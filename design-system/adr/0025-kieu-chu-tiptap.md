# ADR-0025: một kiểu chữ cho mọi nội dung tiptap
- **Trạng thái:** Accepted (chủ dự án, 2026-12-27, elc-temp#404)
- **Ngày:** 2026-12-27 · **Người quyết:** chủ dự án

## Bối cảnh
Cùng một nội dung hiện ba kiểu: trình soạn admin, trang chi tiết và trang sản phẩm (`/san-pham` còn dùng bộ `typeset` cũ). Đo 83 trang docs của Rex ngày 2026-12-27 ở 390, 820, 1440, sáng và tối: cỡ chữ không đổi theo bề rộng.

## Quyết định
`.rex-prose` là kiểu duy nhất, dùng cho trang công khai và trình soạn admin.
1. Phông Geist. Thân 15px, dòng 1,5, độ đậm 450, chữ mờ. Cột 36rem (trang chi tiết theo cột của ADR-0022).
2. Một độ đậm: tiêu đề, chữ đậm, liên kết chỉ đổi sang màu mực. H2 18px, H3 15px. Không có H4. Tiêu đề hiện đúng cấp trong dữ liệu.
3. Liên kết gạch chân và dấu đầu dòng màu `--faint`, gạch cách 3px.
4. Bảng và khối code: khung `--pane`, viền chuyển sắc, bo 12px, cuộn ngang trong khung. Ô 8×14px, chữ 14px. Code trong dòng bo 4px, màu mực.
5. Hàng đầu in đậm của bảng được coi là hàng tiêu đề ngay khi nạp, để trình soạn và trang công khai hiện giống nhau.

## Loại Rex không có (ELC tự định theo token)
- Trích dẫn: vạch trái 2px `--border`, thụt 16px.
- Đường kẻ: 1px `--border`, cách trên dưới 32px.
- Ảnh trong bài: bo 12px, cách 16px; chú thích 14px mờ.
- Gạch chân, gạch ngang: mặc định của trình duyệt. Danh sách lồng: cách 6px.
- Ô bảng rộng tối thiểu 8rem để bảng nhiều cột còn đọc được trên điện thoại.
- Đoạn trống giữ một dòng, như lúc soạn.

## Khác Rex có chủ ý
- Geist thay Suisse Intl (có phí, ADR-0012 cấm chép); Geist Mono thay phông mono hệ thống (ADR-0003).
- Độ đậm 450 thay 400.
- Tiêu đề trang dòng 1,25 thay 1,15 (dấu tiếng Việt, ADR-0010).
- Chữ tiêu đề cột dùng `--muted-foreground` (xám của Rex không đạt tương phản).

## Hệ quả
- Thay mục 11 của ADR-0022 (một độ đậm 400).
- Trang sản phẩm: thân từ 16px xuống 15px.
- iPhone có thể tự phóng to khi chạm vào ô soạn vì chữ dưới 16px; chưa kiểm trên máy thật.
