# GAPS: những thứ chưa có trong design-system

## Quy tắc khi gặp thứ không có ở đây
**Dừng. Không tự chế. Ngồi lại với chủ dự án để tạo.** Cụ thể: (1) ghi thứ còn thiếu vào mục "Chờ tạo" dưới đây kèm bối cảnh (trang nào, cần gì); (2) báo chủ dự án; (3) cùng quyết, rồi bổ sung vào `components/patterns/` + `rules/` + ADR nếu là quyết định; (4) chỉ sau đó mới dùng. Làm tạm bằng className ở trang bị CI chặn (`check-reuse`).

## Đã có (v1, đã kiểm)
Token (màu, bo góc, thang chữ, z-index, bóng `shadow-float`, trạng thái màu, chuyển động); Pane, TwoTone, Label, Row/ChoiceRow, StepList, QuoteTable, InView, SiteHeader/SkipLink/SiteFooter; trạng thái LoadingBlock/EmptyState/ErrorState/Busy/FieldMessage/StatusDot; Media (ảnh); Prose (rich-text); Link (liên kết nội tuyến); IntakeForm (mẫu nhận hồ sơ); các component shadcn: button, card, input, badge, separator, toggle(-group), table, select, checkbox, dropdown-menu, tabs, dialog, skeleton.

## Còn thiếu từ đợt nền (kiểm lại 2026-12-25)
Field, phân trang, bảng dữ liệu admin (có phân trang và bấm hàng để mở), toast, tooltip, breadcrumbs, điều hướng điện thoại, trang 404, trang lỗi cho phần công khai, banner cookie đã có trong code. Còn lại:

| Thiếu | Ghi chú |
|---|---|
| Header dính, chọn dòng và cột hành động cho bảng admin | `patterns/data-table.tsx` chưa có |
| Trang lỗi cho admin, đăng nhập, form và `global-error` | mới chỉ có `app/(public)/error.tsx` |
| Trang riêng cho 403, hết phiên, mất mạng | giọng văn theo `rules/voice.md` |
| Kích thước icon Lucide theo bậc chữ | chưa thành luật |
| Nhịp khoảng cách giữa các khối và chiều rộng nội dung tối đa | chưa thành luật |
| Stylesheet in | tùy chọn |
| Favicon đơn giản hóa và nền sáng cho logo ở chế độ tối | chờ logo mới, elc-temp#120 |
| Kiểm dự phòng trên WebView Android thật | xem `rules/browser-support.md` |

## Đã tạo cho trang chi tiết (ADR-0022, elc-temp#395)
| Mẫu | Ghi chú |
|---|---|
| Mục lục trang đọc (`patterns/doc-toc.tsx`) | card cây theo cấp; dính từ `pane3`; card gập mặc định đóng khi hẹp hơn; không tô theo đoạn đang đọc |
| Khung trang chi tiết (`patterns/detail-shell.tsx`, `patterns/site-directory.tsx`) | sidebar chỉ chữ từ `docs`; điện thoại là mỗi nhóm một card gập sau bài |

## Chờ IA hoặc chờ chủ dự án (ngồi lại mới tạo)
Bố cục từng loại trang (xem `ia/page-types.md`); thư viện ảnh/thông số kỹ thuật cho trang sản phẩm; luồng báo giá và hồ sơ nhiều bước; mẫu JSON-LD và metadata theo loại trang; bộ lọc nội dung rich-text (tự thêm `th scope`, chặn thiếu caption); cách hiển thị công trình đã làm (cần ảnh và số liệu thật); trang đồng hành Zalo/Messenger; kiểm trên webview Zalo; dùng GA4 events đã có; hình ảnh minh họa dịch vụ; logo; email/thông báo.

## ADR-0008 xem lại (2026-12-07, chủ dự án yêu cầu)
### Bộ trạng thái: thiếu gì (đề xuất, chờ chủ dự án duyệt trước khi dựng)
Hiện có: đang tải, rỗng, lỗi, lỗi/gợi ý dưới ô, chấm trạng thái (mới/ok/cảnh báo/xấu/trung tính), nút đang gửi.
**Thiếu màu/ngữ nghĩa:** (1) màu **thông tin** (info) tách khỏi `new`; (2) bản **nền nhạt** của ok/warn/bad/info cho thông báo (chấm chỉ là chấm); (3) màu trạng thái đã theo sáng/tối (đã sửa 2026-12-07: trước đó `--status-ok/warn` giữ một giá trị ở nền tối).
**Thiếu trạng thái/khối:** `Alert`/`Banner` cấp trang (thông tin, cảnh báo, lỗi, thành công) · thông báo `Toast` (có sẵn z-toast nhưng chưa có khối) · **thành công** sau gửi form (và `FieldMessage` kiểu success) · **không có kết quả tìm/lọc** (khác rỗng) · **404 / 500 / 403 / hết phiên / mất mạng** (đã ghi `ui-stability.md` D) · **vô hiệu / chỉ đọc** (disabled, readonly) · **tiến trình** (thanh, tải tệp) · **dữ liệu cũ** (hiện cũ trong khi tải lại) · **đang chọn / đang kích hoạt / nhấn** cho dòng, tab, thẻ · **tooltip** (chỉ khi có chữ thay thế trên cảm ứng).
### Luật ổn định UI: bổ sung (đề xuất)
Hiện có CI: CLS, viewport, ô nhập ≥16px, tabindex, z-index, focus bàn phím, giảm chuyển động, phóng 200%, neo trang. **Thêm:** vùng bấm 44px cảm ứng đo thật · `forced-colors`/tương phản cao (đang [chưa đo]) · chế độ in · `prefers-reduced-transparency` (kính) · hướng ngang điện thoại và màn gập · bàn phím ảo che ô nhập (visualViewport) · chống gửi hai lần đo thật · hộp thoại: bẫy focus/Esc/trả focus có CI · cuộn ngang trong bảng có gợi ý (bóng mép) · chữ bị cắt/ellipsis có `title` hoặc cách xem đủ · ảnh lỗi/chặn tải (`onError`) · thời gian phản hồi nhấn (INP) · đa ngôn ngữ/độ dài chữ +40% · số/ngày vi-VN có CI.

### Tiến độ (2026-12-07)
- **Làm xong:** tầng z popover/tooltip (ADR-0011, #126); màu info + nền nhạt, Banner, thành công, không kết quả, tiến trình, chỉ đọc, 404/500, offline (#127); luật môi trường người dùng trong `ui-stability.md` mục F (#128).
- **Chưa làm (cần quyết hoặc thư viện):** `Toast` (dùng `sonner` của shadcn khi cài; z-toast đã sẵn), tooltip/popover thật (khi cài shadcn, theo ADR-0011), 403/hết phiên chưa có route (chỉ có `StatusPage kind`), ảnh lỗi chạy thật (`Media` chưa có `onError`).

### Tiến độ lần 2 (2026-12-07)
- **Làm xong (PR #134):** Toast (sonner), hộp xác nhận nguy hiểm (alert-dialog), tóm tắt lỗi đầu form, trang 403/hết phiên/503/429/hết hạn, đã lưu/đang lưu, lỗi tải tệp.
- **Làm xong (PR #135, chờ merge):** autocomplete, tiêu đề trang, focus bị thanh dính che, phóng 400%, nút icon có nhãn, checklist kiểm tay `rules/manual-testing.md`.
- **Còn lại:** `Media` chưa có `onError` (ảnh lỗi khi chạy thật); tooltip/popover thật chờ cài shadcn; Android thật, Safari/Firefox, VoiceOver/TalkBack: kiểm tay.


### Theo Rex (ADR-0012, 2026-12-08): chưa có, chờ làm
| Thiếu | Ghi chú |
|---|---|
| ~~Token chuyển động mới~~ **xong (ADR-0013, #150)**; kèm bóng ba bậc, viền `edge`, màu phụ, mảnh `Surface` | |
| Header tràn ngang theo hero (ẩn ở màn đầu, trượt vào), thay bản viên thuốc | lát header (issue riêng) |
| Menu điện thoại toàn màn hình, nút ☰ thành X, bẫy focus + `inert` | thay sheet hiện có |
| Nút tìm bung thành hộp (View Transition) + hộp tìm combobox | cần tìm kiếm máy chủ theo mã model để chạy thật |
| Vạch chọn trượt (tab, viên lọc, nền tảng) và accordion điều khiển minh hoạ | khi có trang dùng |
| Trang 404 mới (có đường đi tiếp, hình của ELC) | cần quyết hình 404 |
| `theme-color` hai giá trị, favicon theo chế độ, `::selection`, ảnh `-dark` | mục 9 của luật; ảnh sản phẩm nền trắng cần quy ước cắt nền |
| Giọng trang pháp lý (đơn sắc, một cột hẹp) | chính sách của ELC |
| Bảy chốt chặn CI mới (`audit-motion/hover/nav/search/404`, `check-theme-assets`, đưa `audit-visual` vào) | `rules/interaction-motion.md` mục 11; mỗi cái một lát, kiểm hai chiều |
| Nhóm sản phẩm, chi tiết sản phẩm, bộ lọc, bảng thông số, form báo giá | **Rex không có tham chiếu**; cần chọn nguồn tham chiếu khác |


### Trang chi tiết sản phẩm (2026-12-08, review #144)
| Thiếu | Ghi chú |
|---|---|
| Khối "Dịch vụ đi kèm" (lắp đặt, bảo trì) | dữ liệu `services` có trong fixture; chưa có mẫu nên chưa render, không có mục SectionNav |
| Khối "Câu hỏi thường gặp" (accordion, JSON-LD FAQPage) | dữ liệu `faq` tùy chọn; chưa có mẫu nên chưa render |
