# Geo Science – Website

Website giới thiệu doanh nghiệp của **Công ty TNHH Geo Science**. Công ty cung cấp thiết bị và giải pháp quan trắc
địa kỹ thuật, môi trường và kết cấu công trình. Website có hai ngôn ngữ (Tiếng Việt / English). Toàn bộ nội dung
(sản phẩm, dự án, dịch vụ, tin tức, menu, thông tin công ty) được quản lý trong trang quản trị.

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4
- **CMS và API:** Payload CMS 3, chạy chung trong ứng dụng Next.js
- **Cơ sở dữ liệu:** PostgreSQL 17 (chạy bằng Docker)

## Yêu cầu

- Node.js 22.23 trở lên, hoặc 24.22 trở lên
- pnpm 9 trở lên
- Docker, để chạy PostgreSQL

## Chạy trên máy

```bash
# 1. Khởi động PostgreSQL (cổng 5433, user/mật khẩu/database đều là "payload")
docker compose up -d

# 2. Cài đặt
cd app
cp .env.example .env   # rồi đổi PAYLOAD_SECRET, CRON_SECRET, PREVIEW_SECRET thành chuỗi ngẫu nhiên
pnpm install

# 3. Nạp nội dung Geo Science (chỉ chạy khi database đang trống)
pnpm seed:geoscience

# 4. Chạy
pnpm dev
```

Sau khi chạy xong:

| Địa chỉ | |
|---|---|
| http://localhost:3000/vi | Website tiếng Việt |
| http://localhost:3000/en | Website tiếng Anh |
| http://localhost:3000/admin | Trang quản trị (lần đầu vào sẽ được yêu cầu tạo tài khoản admin) |

Next.js cache menu và thông tin công ty. Vì vậy, sau khi nạp lại nội dung bằng script seed, hãy xóa thư mục
`app/.next/dev/cache` rồi khởi động lại `pnpm dev`.

## Các lệnh

Chạy trong thư mục `app/`.

| Lệnh | Tác dụng |
|---|---|
| `pnpm dev` | Chạy môi trường phát triển |
| `pnpm build` / `pnpm start` | Build và chạy bản production |
| `pnpm seed:geoscience` | Nạp nội dung thật của Geo Science. Chỉ chạy khi database trống |
| `pnpm seed:geoscience:force` | **Xóa toàn bộ** trang, sản phẩm, dự án, dịch vụ, tin tức, đối tác, form, media rồi nạp lại |
| `pnpm media:folders` | Xếp ảnh và tệp trong thư viện media vào thư mục theo nơi sử dụng. Chạy lại nhiều lần cũng an toàn |
| `pnpm generate:types` | Sinh lại `src/payload-types.ts` sau khi sửa collection, global hoặc block |
| `pnpm generate:importmap` | Sinh lại import map của trang quản trị sau khi thêm component tùy biến |

## Deploy lên Vercel

Trên Vercel, dữ liệu nằm ở Postgres của Neon, còn ảnh và tệp nằm ở Vercel Blob. Ở máy, khi không có
`BLOB_READ_WRITE_TOKEN`, ảnh vẫn lưu trên ổ đĩa như cũ. Lúc build, Vercel chạy `pnpm run ci` (khai báo trong
`app/vercel.json`). Lệnh này chạy migration trong `app/src/migrations` để tạo hoặc cập nhật bảng, rồi mới build Next.js.

**Lần đầu:**

1. Trên vercel.com, chọn **Add New → Project** rồi import repo GitHub này. Đặt **Root Directory** là `app`.
2. Trong project vừa tạo, vào **Storage**:
   - Thêm **Neon** (Postgres). Vercel tự thêm biến `DATABASE_URL`.
   - Thêm **Blob**. Vercel tự thêm biến `BLOB_READ_WRITE_TOKEN`.
3. Vào **Settings → Environment Variables**, thêm `PAYLOAD_SECRET`, `CRON_SECRET` và `PREVIEW_SECRET`. Mỗi biến là
   một chuỗi ngẫu nhiên dài, khác với chuỗi dùng ở máy.
4. Deploy. Lần build này sẽ tạo bảng trong database Neon, và website lúc này còn trống.
5. Nạp nội dung vào Neon và Blob, chạy từ máy trong thư mục `app/`. Lấy hai giá trị từ trang Environment Variables
   của project:
   ```bash
   NODE_ENV=production DATABASE_URL="<DATABASE_URL của Neon>" BLOB_READ_WRITE_TOKEN="<token Blob>" pnpm seed:geoscience
   NODE_ENV=production DATABASE_URL="<DATABASE_URL của Neon>" BLOB_READ_WRITE_TOKEN="<token Blob>" pnpm media:folders
   ```

   **Phải có `NODE_ENV=production`.** Thiếu nó, Payload chạy ở chế độ dev và tự đồng bộ cấu trúc bảng lên database
   production, rồi ghi một dòng `dev` vào bảng `payload_migrations`. Khi đó lần build sau sẽ dừng ở câu hỏi
   "data loss will occur". Nếu lỡ gặp, xóa dòng có `name = 'dev'` trong `payload_migrations` rồi deploy lại.
6. Bấm **Redeploy**, vì các trang được dựng sẵn lúc build. Sau đó vào `/admin` trên domain Vercel để tạo tài khoản
   quản trị.

**Các lần sau:** push lên GitHub là Vercel tự build lại. Sửa nội dung trong trang quản trị sẽ tự cập nhật website,
không cần deploy lại.

**Khi sửa collection, field hoặc block:** chạy `pnpm payload migrate:create <tên>` để tạo migration mới, rồi commit
file này cùng thay đổi code.

## Nội dung được quản lý ở đâu

Trong trang quản trị, thanh bên trái được nhóm theo công việc:

| Nhóm | Gồm |
|---|---|
| **Sản phẩm & dự án** | Sản phẩm, danh mục sản phẩm, dự án, loại dự án, dịch vụ, hãng và đối tác |
| **Tin tức & trang** | Bài viết, danh mục tin tức, các trang (Trang chủ, Giới thiệu, Liên hệ) |
| **Ảnh & tệp** | Thư viện media, xem theo thư mục |
| **Khách hàng liên hệ** | Yêu cầu khách gửi từ form liên hệ, mẫu form |
| **Cài đặt website** | Thông tin công ty (logo, hotline, địa chỉ, số liệu), menu chính, chân trang |

Logo tải lên ở **Thông tin công ty** được dùng cho cả website và trang quản trị.

## Cấu trúc thư mục

```
app/
├── design-system/MASTER.md     Hệ thống thiết kế: màu, font, khoảng cách, component
├── src/
│   ├── app/(frontend)/[locale]/  Các trang website (vi/en)
│   ├── app/(payload)/            Trang quản trị và API của Payload
│   ├── collections/              Cấu hình dữ liệu: sản phẩm, dự án, dịch vụ, tin tức...
│   ├── SiteSettings/ Header/ Footer/   Cài đặt chung, menu chính, chân trang
│   ├── blocks/                   Các khối dựng trang (giải pháp, sản phẩm, dự án, CTA...)
│   ├── components/               Component dùng chung (thẻ sản phẩm, bộ lọc, AdminNav...)
│   ├── i18n/                     Ngôn ngữ và các chuỗi giao diện cố định
│   ├── scripts/                  Script nạp nội dung và xếp thư mục media
│   ├── proxy.ts                  Thêm tiền tố ngôn ngữ, chuyển hướng 301 từ URL .htm cũ
│   └── payload.config.ts         Cấu hình Payload
docker-compose.yml              PostgreSQL cho môi trường phát triển
```

## Ghi chú

- **Nguồn nội dung:** nội dung lấy từ website cũ geo-science.com.vn và nằm trong
  `app/src/scripts/geoscience-content.json`. Không có số liệu, dự án hay thông số nào được tự bịa ra.
- **Danh mục sản phẩm chưa đầy đủ:** hiện mới có 87 sản phẩm, mỗi danh mục con chỉ lấy tối đa 3 sản phẩm.
  Các sản phẩm còn lại cần nhập thêm trong trang quản trị.
- **Bản tiếng Anh:** website cũ không có bản tiếng Anh cho nội dung, nên tên và mô tả sản phẩm, dự án ở bản tiếng Anh
  tạm hiển thị tiếng Việt. Menu, danh mục và các tiêu đề đã có tiếng Anh.
- **URL cũ:** các địa chỉ dạng `/<slug>.htm` của website cũ được chuyển hướng vĩnh viễn sang trang mới tương ứng.
  Danh sách nằm trong `app/src/utilities/legacyRedirects.ts`.
- **ESLint:** cấu hình hiện tại đang lỗi (vòng tham chiếu trong eslintrc), nên `pnpm lint` chưa chạy được.
