# ADR-0024: mục liên quan là card
- **Trạng thái:** Accepted (chủ dự án, 2026-12-27, elc-temp#395); kiểu card ở mục 1 thay bởi 0031
- **Ngày:** 2026-12-27 · **Người quyết:** chủ dự án

## Bối cảnh
ADR-0022 mục 2 để trang chi tiết phẳng, không thẻ nào bọc bài và mục liên quan. Ở khối liên quan, ảnh, tên, mô tả và nút của các mục đứng trần cạnh nhau nên khó thấy đâu là một mục.

## Quyết định
1. Dịch vụ liên quan, Dự án liên quan, Bài viết liên quan dùng chung `patterns/related-cards.tsx`: mỗi mục một card (bề mặt `--card`, viền `--border`, `rounded-xl`), ảnh trên, chữ dưới, cả card là một liên kết, cao bằng nhau trong hàng.
2. Số cột theo container: 1, từ 28rem 2, từ 34rem 3.
3. Card không chứa nút. Liên hệ đi qua nút "Hỏi ELC" (ADR-0023).
4. Trang dịch vụ bỏ khối gửi thông tin cuối bài; danh sách thông tin vẫn nằm trong tin nhắn Zalo soạn sẵn.
5. Trang dự án bỏ khối dự án trước và tiếp theo.

Phần còn lại của ADR-0022 mục 2 giữ nguyên.

## Lý do và phương án đã loại
- Chỉ tăng khoảng cách giữa các mục: vẫn không thấy vùng bấm.
- Giữ nút trong card: lồng điều khiển trong liên kết, hoặc card bấm được một nửa.

## Hệ quả
- Mất hai vị trí đo `detail-closing` và `related-card`.
- Kiểm: test render card, ảnh 390/820/1440, không cuộn ngang từ 360 đến 1920.
