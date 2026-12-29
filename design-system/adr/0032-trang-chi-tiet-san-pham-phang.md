# ADR-0032: trang chi tiết sản phẩm phẳng, hai cột (thay một phần 0017, 0019)
- **Trạng thái:** Accepted (chủ dự án, 2026-12-29, elc-temp#470)
- **Ngày:** 2026-12-29 · **Người quyết:** chủ dự án

## Bối cảnh
Trang chi tiết sản phẩm xếp nhiều pane rời trên nền xám: khối nào cũng nặng như nhau, thông số và mô tả đẩy trang dài, giá và nút trôi mất khi cuộn.

## Quyết định
1. Bỏ pane. Một khung giữa trang, từ `lg` hai cột: trái là ảnh, thông tin, đánh giá; phải là một hộp mua duy nhất, dính khi cuộn nếu cả hộp nằm vừa màn hình (`patterns/sticky-when-fits.tsx`); màn thấp hơn thì hộp cuộn theo trang để hai nút không bị khuất. Dưới `lg`: ảnh, hộp mua, rồi nội dung; không bề mặt card quanh hộp mua.
2. Hộp mua: tên, mã, công suất, thanh đổi công suất liền bo tròn, luôn một hàng (`capacity-rail.tsx`): đủ chỗ thì chia đều, không đủ thì cuộn ngang trong thanh, mức đang xem được đưa vào giữa khi mở, mép còn mục thì mờ dần, khay giá nền xám, Zalo là nút chính, "Gửi bản vẽ" là nút viền nền trong suốt.
3. Thông số đầy đủ và Mô tả chi tiết là hai tab (`ui/tabs`, canh giữa). Cả hai panel `keepMounted` nên chữ luôn nằm trong HTML.
4. Khối dài gập bằng `RevealMore`: nút "Xem thêm" bo tròn nổi giữa đoạn mờ, có đường kẻ hai bên.
5. Ảnh: ảnh nhỏ nằm trong một khay; bỏ nút mũi tên (còn kéo, vuốt, phím trái/phải, ảnh nhỏ).
6. Sản phẩm tương tự và Đã xem dùng đúng card sản phẩm của trang danh sách (`ProductCardRex` kèm "Mua ngay"; hãng, tên, giá; khung ảnh vuông; riêng ở trang này tên không bị cắt dòng). Lắp đặt và dịch vụ dùng `patterns/related-cards.tsx`, không còn nút Zalo riêng.
7. Thứ tự: thông số và mô tả (tab) → Mua và nhận máy → dịch vụ → câu hỏi → đánh giá → tương tự → đã xem → chia sẻ.

## Lý do và phương án đã loại
- Giữ lưới pane: hai cột pane cạnh nhau cao lệch, để khoảng trống và không giữ được hộp mua trong tầm mắt.
- Xếp thông số và mô tả nối tiếp: trang quá dài trên điện thoại.

## Hệ quả (kể cả điểm lệch, rủi ro, cách kiểm)
- Lệch IA brief: "Mua và nhận máy" (mức 2) và dịch vụ nằm sau tab (mức 3, 4).
- "Đã xem" không có hãng, giá gạch và nhãn tồn kho vì `/recently-viewed` không trả các trường đó.
- Mất sự kiện `click_zalo` với `ctaPlacement: product-block`; liên hệ đi qua hộp mua, thanh đáy và nút "Hỏi ELC".
- Lệch `rules/interaction-motion.md` mục 6: nền tab đang chọn không trượt.
- Nút tab cao 29px, dưới mốc 44px cho cảm ứng ở ADR-0022 mục 8.
- Kiểm: test render (thứ tự khối, hai tab có trong HTML, không nút mũi tên), ảnh 390/820/1440, không cuộn ngang.
