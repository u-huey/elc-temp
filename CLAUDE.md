# Luật cho AI

Làm theo [CONTRIBUTING.md](CONTRIBUTING.md). Thêm:

- Trình hiện trạng và cách định sửa, chờ đồng ý rồi mới sửa code.
- Không push `main`. Merge theo bước 7 của CONTRIBUTING: PR không deploy thì tự gộp, PR có deploy thì chờ chủ dự án.
- Trước khi mời review, mở tab Review (`tools.rune.open_diff`) đúng phần thay đổi.
- Không viết comment trong code (xem CONTRIBUTING, mục Code).
- Ghi rõ cái gì đã kiểm, cái gì chưa.
- Giải thích bằng lời đơn giản; người dùng phải hiểu được thay đổi.

## Định tuyến URL đã có pattern, bắt buộc tuân theo

Áp dụng khi chạm tới slug, đường dẫn, redirect, 308/410, bảng `urls`, `slug_registry`, `proxy.ts`, route trong `app/`, trigger URL, nginx, sitemap, noindex.

Đọc trước khi sửa: [elc-go `docs/architecture/routing/`](https://github.com/trvux/elc-go/tree/main/docs/architecture/routing) (thiết kế, ba ADR; ADR 0003 sửa một phần thiết kế). Việc theo lát và tiến độ: trvux/elc-temp#64.

1. Một nguồn sự thật: bảng `urls`. Không thêm danh sách URL hay redirect ở nơi khác.
2. Trùng đường dẫn giữa các nội dung do database chặn; route của code thắng trong Next (database không biết route của code). Kiểm ở form hay API chỉ để báo sớm.
3. Đổi dữ liệu: trigger, `NOTIFY`, Go đẩy, Next giữ trong bộ nhớ. Không thêm script định kỳ hay timer.
4. Hỏng thì dùng bản cuối, không hết hạn. Không có bảng thì cho đi tiếp, không trả 410. URL không có trong bảng: Next trả 404; 410 chỉ cho dòng `gone`, hoặc `draft` còn `keep_gone`.
5. Mỗi quyết định giải thích được: header, log, trang kiểm URL.
6. Đổi tiền tố hay route: kèm migration và redirect trong cùng thay đổi.

Từ 1.6 (elc-temp#69): `live.py`, timer và map nginx đã xoá; nginx chỉ chuẩn hoá `/` cuối và www, không thêm luật URL vào nginx. Muốn làm khác: viết ADR mới, chờ chủ dự án duyệt.

## Giao diện: nguồn sự thật là `design-system/`

Mọi việc giao diện bắt đầu bằng đọc `design-system/README.md`, rồi `PRINCIPLES.md`, `DESIGN.md`, `rules/`. Token: `shared/styles/rex.css`. Component: `shared/components/rex/`. Giao diện cũ đang được xoá (#278, #279), không phát triển thêm. `v2/` đã xoá (ADR-0020).

1. Học cơ chế của trang tham chiếu, không sao chép bố cục (`PRINCIPLES.md` mục 1, ADR 0006).
2. Token là luật: không màu viết thẳng, không giá trị Tailwind tùy ý, không icon ngoài Lucide.
3. HTML ngữ nghĩa, kích thước, overflow bắt buộc.
4. Đổi quyết định hay token: viết ADR mới trong `design-system/adr/`, chờ chủ dự án duyệt. Thiếu thứ gì trong `design-system/` thì dừng, ghi vào `GAPS.md` rồi ngồi lại với chủ dự án.
