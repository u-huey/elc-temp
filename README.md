# elc-temp

Website dienmayelc.com.vn (Next.js). API và database ở [elc-go](https://github.com/u-huey/elc-go).

## Chạy từ máy trắng

Cần Git và [Bun](https://bun.sh) 1.4. Chạy API trước theo [README của elc-go](https://github.com/u-huey/elc-go#readme).

```sh
git clone https://github.com/u-huey/elc-temp && cd elc-temp
git config core.hooksPath .githooks
printf 'GO_API_URL=http://localhost:8090\nNEXT_PUBLIC_APP_URL=http://localhost:3100\n' > .env.local
bun install --frozen-lockfile
bun dev
```

Mở http://localhost:3100. Đăng nhập ở `/login`, link đăng nhập nằm trong log của API.

Nút đăng nhập Google cần `NEXT_PUBLIC_GOOGLE_CLIENT_ID` trong `.env.local` của web, cùng `GOOGLE_CLIENT_ID` và `GOOGLE_CLIENT_SECRET` trong `.env` của elc-go.

## Đọc tiếp

- [Cách làm việc, kiểm trước PR, rollback](CONTRIBUTING.md)
- [Giao diện và ADR giao diện](design-system/README.md)
- [Kiến trúc](docs/architecture-overview.md)
- [Định tuyến và redirect](docs/redirects.md)
- [Báo lỗ hổng bảo mật](SECURITY.md)
