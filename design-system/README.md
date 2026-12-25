# design-system: nguồn sự thật duy nhất cho frontend ELC

**Mọi việc về giao diện (trang, component, màu, chữ, layout, nội dung giao diện) phải bắt đầu bằng việc đọc thư mục này.** Không có nguồn thứ hai. Nếu code và thư mục này mâu thuẫn, thư mục này đúng, trừ khi có ADR mới được duyệt thay đổi nó.

## Đọc cái nào (ADR-0020)
| | Mã | Token |
|---|---|---|
| Giao diện hiện hành | `shared/components/rex/`, trang trong `app/` | `shared/styles/rex.css` |
| Giao diện cũ (đang xoá, #278, #279) | `shared/components/{ui,molecules,organisms}` | `app/globals.css` |

`v2/` đã xoá (#277). `rules/`, `tokens/`, `DESIGN.md` và ADR cũ còn nhắc `v2/`: đọc là lịch sử, mã lấy được từ git ở `f2cabc19`.

## Đọc theo thứ tự
1. `PRINCIPLES.md`: các nguyên tắc không thương lượng (làm giống Rex về cơ chế và cấu trúc, không chép tài sản và nội dung, ADR-0012; một nguồn duy nhất; token là luật).
2. `DESIGN.md`: bản thiết kế hiện hành (khách hàng, ngôn ngữ thiết kế 17 mục, kiến trúc, quy trình, lát cắt, việc còn mở).
3. `rules/`: luật bắt buộc chi tiết, CI chặn (nhớ `ui-stability.md`: các thứ ngoài kích thước cũng phá UI; `color-balance.md`: ba hàng rào màu, đã chốt theo Rex; **`interaction-motion.md`: hằng số chuyển động và luật tương tác, header, menu, tìm kiếm, hover, 404, sáng/tối, theo Rex, ADR-0012**).
4. `shared/styles/rex.css`: giá trị thật của ngôn ngữ thiết kế. **Đây là file duy nhất định nghĩa màu, bo góc, thang chữ, chuyển động.**
5. `adr/`: lý do của từng quyết định lớn. Muốn đổi quyết định thì viết ADR mới.
6. `shared/components/rex/`: component của giao diện hiện hành.
7. `ia/`: kiến trúc thông tin (trạng thái: chưa xong, xem file).
8. `pending/DECISIONS.md`: những gì đang chờ chủ dự án quyết. **Không tự quyết thay.** `GAPS.md`: những gì chưa có; **gặp thứ không có thì dừng và ngồi lại** (PRINCIPLES mục 7).
9. `research/`: bằng chứng và nghiên cứu (khách hàng, GA4/GSC, cơ chế Rex, bản xem trước HTML). Chỉ để tham khảo, không phải đặc tả.
10. `history/`: nhật ký quyết định theo thời gian. Chỉ để truy vết.

## Trước khi viết một dòng frontend
- Đã đọc mục 1–4 chưa? Chọn component theo `rules/chon-component.md` (ADR-0014): **control đơn lẻ dùng thẳng `components/ui/`** (shadcn đã sửa theo token Rex); **khối ghép** dùng `components/patterns/`. Có sẵn thì dùng, không tự dựng.
- Kiểu dáng lệch Rex: sửa ở `components/ui/` (một nơi, ghi `ui.lock.json`). Khối ghép mới: thêm vào `patterns/`, không viết tại trang; **không** tạo vỏ bọc 1-1 quanh một component `ui/`.
- Các chốt chặn thiết kế (`check-*`, `audit*`) từng ở `v2/scripts/` và chỉ kiểm `v2/`. Chưa có chốt cho giao diện hiện hành; làm lại cùng #168.
- **Mã và token:** `shared/styles/rex.css` là nguồn token; component ở `shared/components/rex/`. Thư mục này chỉ giữ LUẬT và LÝ DO, không giữ bản sao mã.
- Đụng file trong `components/ui/` hoặc `tokens/`: phải cập nhật `ui.lock.json`/ADR, và PR phải nói rõ.

## Quy trình (trích `ELC/CLAUDE.md`)
Issue → branch ngắn → PR nhỏ (`Closes #N`) → agent review đạt → chủ dự án bảo mới squash merge. Việc phát sinh là sub-issue của task đang làm.

## Theo dõi công việc
Theo dõi ở elc-temp#171; dựng lại UI ở #168.

## Trạng thái
Nền móng đã khóa v1 (token, luật). **Bố cục từng trang chưa khóa**: phải rút từ IA, xem `ia/README.md`.
