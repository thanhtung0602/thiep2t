# Thiết kế Cơ sở Dữ liệu — Cưới Online SaaS

Hệ thống sử dụng **PostgreSQL 15+** (tương thích hoàn toàn với **Supabase**, **Neon**, **AWS RDS**) kết hợp **Object Storage (S3 / Cloudflare R2 / Supabase Storage)** để lưu trữ ảnh cưới độ phân giải cao và file nhạc `.mp3/.m4a` tải từ máy.

## 1. Sơ đồ Thực thể Kết hợp (ER Diagram)

```mermaid
erDiagram
  users ||--o{ wedding_cards : "owns"
  users ||--o{ vip_orders : "places"
  templates ||--o{ wedding_cards : "used_by"
  royalty_free_tracks ||--o{ wedding_cards : "selected_in"

  wedding_cards ||--o{ wedding_events : "has"
  wedding_cards ||--o{ wedding_timeline_items : "has"
  wedding_cards ||--o{ wedding_photos : "contains"
  wedding_cards ||--o{ wedding_bank_accounts : "receives_vietqr"
  wedding_cards ||--o{ rsvp_submissions : "collects"
  wedding_cards ||--o{ guestbook_wishes : "collects"
  wedding_cards ||--o{ vip_orders : "upgraded_by"

  users {
    uuid id PK
    string full_name
    string email UK
    string phone UK
    enum auth_provider
    enum plan_tier
  }

  wedding_cards {
    uuid id PK
    uuid user_id FK
    string slug UK
    string theme_id
    boolean is_vip
    boolean hide_branding
    boolean is_published
    timestamptz target_iso_date
  }

  wedding_events {
    uuid id PK
    uuid card_id FK
    string title
    string event_time
    string venue_name
    text map_url
  }

  wedding_timeline_items {
    uuid id PK
    uuid card_id FK
    string time_label
    string title
    string icon
  }

  wedding_photos {
    uuid id PK
    uuid card_id FK
    text image_url
    smallint sort_order
  }

  wedding_bank_accounts {
    uuid id PK
    uuid card_id FK
    enum side
    string bank_id
    string account_number
    string account_holder
  }

  rsvp_submissions {
    uuid id PK
    uuid card_id FK
    string guest_name
    enum status
    smallint guest_count
    enum side
  }

  guestbook_wishes {
    uuid id PK
    uuid card_id FK
    string author_name
    text message
    boolean is_approved
  }

  vip_orders {
    uuid id PK
    uuid user_id FK
    uuid card_id FK
    int amount_vnd
    string transfer_content UK
    enum status
  }
```

## 2. Chi tiết 10 bảng chuẩn hóa

| Bảng | Vai trò | Khóa & Chỉ mục quan trọng |
| :--- | :--- | :--- |
| `users` | Tài khoản Cô dâu / Chú rể (Email, SĐT, Google, Zalo) & gói `free`/`vip` | `email` UNIQUE, `phone` UNIQUE |
| `templates` | Kho 27+ mẫu thiệp cưới & `default_preset` JSONB | `slug` UNIQUE |
| `royalty_free_tracks` | Kho nhạc đám cưới không dính bản quyền | `id` PK |
| `wedding_cards` | Thực thể trung tâm chứa thông tin 2 họ, ảnh bìa, ảnh đại diện & nhạc nền | `slug` UNIQUE + `idx_wedding_cards_slug` |
| `wedding_events` | Các nghi lễ (*Lễ Vu Quy*, *Lễ Thành Hôn*, *Tiệc Cưới*) & link Google Maps | `card_id` FK (`ON DELETE CASCADE`) |
| `wedding_timeline_items` | Lịch trình chi tiết theo từng mốc giờ (`14:30`, `18:30`, `19:00`...) | `card_id` FK (`ON DELETE CASCADE`) |
| `wedding_photos` | Album ảnh cưới (Gói Cơ Bản kiểm soát tối đa 6 bản ghi ở tầng API, VIP không giới hạn) | `card_id` FK (`ON DELETE CASCADE`) |
| `wedding_bank_accounts` | Tài khoản nhận mừng cưới VietQR cho Nhà Trai (`groom`) & Nhà Gái (`bride`) | `UNIQUE (card_id, side)` |
| `rsvp_submissions` | Xác nhận tham dự từ khách mời (có giới hạn bảo mật RLS: chỉ chủ thiệp xem SĐT) | `idx_rsvp_card_id` |
| `guestbook_wishes` | Lời chúc phúc công khai trong Sổ lưu bút | `idx_wishes_card_id` |
| `vip_orders` | Đơn hàng nâng cấp Gói VIP `199.000đ` đối soát tự động qua mã `transfer_content` VietQR | `transfer_content` UNIQUE |

## 3. Chiến lược lưu trữ Media & Quy mô

- **Ảnh bìa, Ảnh đại diện Cô dâu/Chú rể, Album ảnh & File nhạc MP3 tải từ máy:**
  - Không lưu Base64 trực tiếp vào PostgreSQL để tránh phình dung lượng bảng.
  - Frontend upload trực tiếp lên **Cloudflare R2 / AWS S3 / Supabase Storage** qua Presigned URL, nhận lại CDN URL (`https://cdn.cuoionline.vn/...`) và lưu URL đó vào các cột `hero_photo_url`, `groom_avatar_url`, `bride_avatar_url`, `image_url`, `custom_audio_url`.
- **Tích hợp sẵn sàng trên Frontend:**
  - Xem [schema.sql](file:///e:/wedding_invitation/database/schema.sql) (DDL + Trigger + Row-Level Security)
  - Xem [seed.sql](file:///e:/wedding_invitation/database/seed.sql) (Dữ liệu mẫu)
  - Xem [apiClient.ts](file:///e:/wedding_invitation/src/services/apiClient.ts) (REST API Adapter ánh xạ trực tiếp sang kiểu TypeScript của ứng dụng)
