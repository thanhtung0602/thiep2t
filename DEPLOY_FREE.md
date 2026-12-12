# Hướng Dẫn Deploy Miễn Phí Chịu Tải Cao (Phương án A)

Kiến trúc gồm 4 dịch vụ miễn phí giúp **Thiệp 2T** phục vụ hàng nghìn khách mở thiệp cùng lúc mà không mất ảnh upload:
1. **Database:** Neon PostgreSQL Free (lưu tài khoản, thiệp, RSVP, lời chúc, đơn VIP).
2. **Kho ảnh & MP3:** Cloudinary Free (không cần thẻ tín dụng, ~25 GB lưu trữ/băng thông mỗi tháng + CDN toàn cầu; hoặc tùy chọn Cloudflare R2).
3. **Backend API:** Render Free hoặc Koyeb Free (đọc cấu hình sẵn trong `render.yaml`).
4. **Frontend SPA + CDN:** Cloudflare Pages Free (băng thông không giới hạn).

---

## Bước 1: Tạo PostgreSQL miễn phí trên Neon
1. Đăng ký tại Neon (`neon.tech`) và tạo 1 project mới (chọn region gần Việt Nam nhất như **Singapore**).
2. Sao chép chuỗi kết nối **Pooled connection** dạng:
   `postgresql://neondb_owner:matkhau@ep-xxxx-pooler.ap-southeast-1.aws.neon.tech/neondb?sslmode=require`
3. Hệ thống ([server/db.ts](server/db.ts)) sẽ tự nhận biết `.neon.tech` / `sslmode=require` để bật SSL và tự tạo toàn bộ bảng khi backend khởi động lần đầu.

---

## Bước 2: Tạo kho lưu ảnh & MP3 miễn phí trên Cloudinary (không cần thẻ)
1. Đăng ký tài khoản miễn phí tại `cloudinary.com` (chọn **Programmable Media**).
2. Vào **Dashboard** (hoặc **Settings -> API Keys**) và sao chép 3 thông số:
   - `CLOUDINARY_CLOUD_NAME` *(Cloud name)*
   - `CLOUDINARY_API_KEY` *(API Key)*
   - `CLOUDINARY_API_SECRET` *(API Secret)*
3. Tùy chọn thêm `CLOUDINARY_FOLDER=thiep2t` để gom toàn bộ ảnh/nhạc vào 1 thư mục gọn gàng.
   *(Nếu muốn dùng Cloudflare R2 thay cho Cloudinary, backend vẫn hỗ trợ tự động qua bộ biến `R2_*`.)*

---

## Bước 3: Deploy Backend API lên Render Free (hoặc Koyeb Free)
1. Đưa mã nguồn lên GitHub (nhớ kiểm tra `.env` và `database/` không bị đẩy lên repo).
2. Trên Render (`render.com`): chọn **New -> Blueprint** và trỏ tới file `render.yaml` có sẵn (hoặc tạo **Web Service** thủ công với `Build Command: npm ci`, `Start Command: node server/index.ts`).
3. Điền các biến môi trường sau:
   - `NODE_ENV=production`
   - `JWT_SECRET=` *(nhấn Generate hoặc chuỗi random >= 64 ký tự)*
   - `CORS_ORIGIN=https://thiep2t.pages.dev,https://thiep2t.vn` *(thay bằng domain Frontend thật của bạn)*
   - `DATABASE_URL=` *(chuỗi Neon ở Bước 1)*
   - `PG_POOL_MAX=10`
   - `CLOUDINARY_CLOUD_NAME=`, `CLOUDINARY_API_KEY=`, `CLOUDINARY_API_SECRET=`, `CLOUDINARY_FOLDER=thiep2t` *(lấy ở Bước 2)*
   - `GOOGLE_CLIENT_ID=` *(nếu dùng đăng nhập Google)*
   - `SEPAY_API_TOKEN=` / `CASSO_API_KEY=` / `VIETQR_WEBHOOK_SECRET=` *(nếu dùng tự động duyệt VIP VietQR)*
   - `TRUST_PROXY=1` *(nếu gắn tên miền riêng backend đi qua Cloudflare Proxy thì đặt `TRUST_PROXY=2` và `CLOUDFLARE_PROXY=true`)*
4. Sau khi deploy xong, mở thử `https://<ten-service>.onrender.com/api/v1/health` — kết quả cần hiện `"ok":true,"db":"postgres","storage":"cloudinary"`.
   - *Mẹo chống ngủ đông trên Render Free:* có thể gắn **UptimeRobot** miễn phí ping `/api/v1/health` mỗi 10–14 phút (lưu ý gói free Render có giới hạn 750 giờ chạy/tháng, đủ cho 1 web service chạy 24/7 suốt cả tháng).

---

## Bước 4: Deploy Frontend lên Cloudflare Pages
1. Vào **Cloudflare Dashboard -> Workers & Pages -> Create -> Pages -> Connect to Git**.
2. Cấu hình build:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
3. Thêm biến môi trường khi build (**Environment variables**):
   - `VITE_API_BASE_URL=https://<ten-service>.onrender.com/api/v1`
4. Sau khi deploy, Cloudflare tự động dùng `wrangler.jsonc` (`not_found_handling: "single-page-application"`) để hỗ trợ toàn bộ đường dẫn `/cuoi/...`, `/create`, `/dashboard` và `public/_headers` để cache vĩnh viễn các file `/assets/*`.
5. Nếu dùng tên miền riêng (ví dụ `thiep2t.vn`), nhớ thêm `https://thiep2t.vn` vào `CORS_ORIGIN` trên Backend và vào mục **Authorized JavaScript origins** của Google Cloud Console.
