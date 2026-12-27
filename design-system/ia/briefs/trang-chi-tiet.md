# IA brief: khung trang chi tiết
Trạng thái: chủ dự án duyệt 2026-12-27 (elc-temp#395, ADR-0022). Áp thử ở tin tức; bốn loại còn lại áp sau khi duyệt bản xem thử.

## 1. Loại trang
`/dich-vu/[slug]`, `/du-an/[slug]`, `/tin-tuc/[slug]`, `/[slug]`, `/thong-tin/[slug]`. Slug do bảng `urls` quyết.

## 2. Nhiệm vụ của khách
1. Đọc đúng bài vừa tìm thấy (đa số từ Google).
2. Nhảy tới đúng phần cần đọc.
3. Đi tiếp sang dịch vụ, công trình, bài khác hoặc cơ sở.

## 3. Thứ tự khối
Tiêu đề "Phần cha › h1" (câu dẫn, ảnh bìa nếu có); đoạn mở đầu; card mục lục gập (màn hẹp); thân bài; ngày và chia sẻ; phần sau bài (hỏi đáp, sản phẩm, bài liên quan). Sidebar trái, card mục lục và card danh sách trang theo ADR-0022.

## 4. Trạng thái
Dưới 2 tiêu đề H2/H3: không vẽ mục lục. Một nhóm trong sidebar lỗi tải hoặc rỗng: bỏ nhóm đó, bài vẫn đọc được. Bài không tồn tại hoặc chưa đăng: 404.

## 5. SEO
Một h1; `BreadcrumbList` bắt đầu từ "Trang chủ"; JSON-LD, metadata, URL của từng loại không đổi; mọi H2, H3 có id.

## 6. Tiêu chí hoàn thành
- Ở 390, 820, 1440 không cuộn ngang.
- Dùng được bằng bàn phím; nhảy mục lục thì tiêu đề không bị header che.

Bố cục rút từ nhiệm vụ 1 (cột đọc ở giữa), 2 (mục lục), 3 (danh sách trang).
