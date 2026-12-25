# ADR-0020: bỏ app `v2/`, chỉ còn một app
- **Trạng thái:** Accepted (2026-12-25) · **Ngày:** 2026-12-25 · **Người quyết:** chủ dự án (duyệt bằng việc merge PR)

## Bối cảnh
Giao diện mới đã nằm trong app gốc và là mặc định (admin 12/12, khách 13/12). `v2/` đóng băng từ 2026-12-08.

## Quyết định
Xoá `v2/` và `v2-ci`. Giao diện chỉ phát triển trong app gốc: `shared/components/rex/`, `shared/styles/rex.css`. Thay ADR-0007 và cột `v2/` của ADR-0019.

## Lý do và phương án đã loại
Giữ `v2/` làm mẫu: hai nguồn token và component gây đọc nhầm; git đã giữ lịch sử.

## Hệ quả
Mất các chốt chặn trong `v2/scripts/` (chúng không quét app gốc). Lấy lại từ `f2cabc19` khi làm #168.
