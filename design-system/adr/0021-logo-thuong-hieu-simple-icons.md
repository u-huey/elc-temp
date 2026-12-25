# ADR-0021: Logo thương hiệu lấy từ Simple Icons, icon giao diện vẫn là Lucide

- **Trạng thái:** Accepted · **Ngày:** 2026-12-25 · **Người quyết:** chủ dự án
- **Thay:** mục 2 của ADR-0016 (logo kênh liên hệ là favicon PNG).

## Bối cảnh
Lucide không có logo thương hiệu. Logo kênh liên hệ đang là 6 ảnh PNG lấy từ favicon, độ phân giải thấp, mỗi nơi tự gọi ảnh.

## Quyết định
- Icon giao diện: Lucide.
- Logo thương hiệu: Simple Icons (`@icons-pack/react-simple-icons`), chỉ gọi qua `shared/components/rex/patterns/brand-icon.tsx`.
- Màu hãng (`colored`) chỉ dùng ở danh sách liên hệ và chia sẻ; trên nút thì theo màu chữ. TikTok luôn theo màu chữ vì màu hãng là đen, mất ở chế độ tối.

## Lý do và phương án đã loại
Tự vẽ logo phải tự bảo trì và dễ sai nhận diện. Ảnh PNG không đổi màu được và vỡ nét.

## Hệ quả
Thêm kênh mới: thêm một dòng trong `brand-icon.tsx`. Mã icon của Simple Icons là CC0, nhãn hiệu vẫn thuộc từng hãng. Nút đăng nhập Google giữ logo nhiều màu riêng theo quy định của Google.
