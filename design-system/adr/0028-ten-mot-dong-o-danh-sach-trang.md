# ADR-0028: mỗi mục trong danh sách trang một dòng
- **Trạng thái:** Accepted (chủ dự án, 2026-12-27, elc-temp#424)
- **Ngày:** 2026-12-27 · **Người quyết:** chủ dự án

## Bối cảnh
Tiêu đề dự án, dịch vụ, tin xuống 2–3 dòng trong sidebar. Phần lớn tiêu đề dự án mở đầu giống nhau ("Điện máy ELC hoàn thành hệ thống …"), nên chỉ cắt một dòng thì các mục không phân biệt được.

## Quyết định
1. Sidebar và card "Các trang khác": mỗi mục một dòng, dài thì cắt "…". Thay phần "tối đa 3 dòng" của ADR-0022.
2. Riêng nhóm Dự án: bỏ phần mở đầu lặp lại trước khi hiện (`shared/lib/short-project-title.ts`). Phần còn lại dưới 5 từ thì giữ nguyên tên.
3. Tên đầy đủ vẫn ở `title` và tên đọc cho trình đọc màn hình.

## Lý do và phương án đã loại
- Ô "tên ngắn" trong database: tách sang elc-temp#427.
- Bỏ phần mở đầu ở mọi nhóm: tin kiểu "Lắp đặt máy lạnh … cần lưu ý gì" sẽ mất nghĩa.

## Hệ quả
- Kiểu mở đầu mới phải thêm vào hàm.
