-- ============================================================================
-- [DEPRECATED — DO NOT RUN IN PRODUCTION]
-- Tệp này chỉ giữ lại làm tài liệu tham khảo lịch sử (legacy reference).
-- KHÔNG chạy tệp SQL này trực tiếp lên cơ sở dữ liệu production!
-- Schema chuẩn (PostgreSQL & SQLite) được khởi tạo và migrate tự động trong
-- `server/db.ts` (gồm `consumed_bank_transactions`, `user_template_purchases`,
-- `music_config_json`, `token_version` và đầy đủ các chỉ mục runtime).
-- ============================================================================
-- Cưới Online — Nền tảng Tạo Thiệp Cưới Điện Tử Tự Động (SaaS)
-- Database Schema: PostgreSQL 15+ (Tương thích Supabase / Neon / AWS RDS)
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- ----------------------------------------------------------------------------
-- 1. ENUM TYPES
-- ----------------------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE auth_provider_enum AS ENUM ('email', 'google', 'zalo');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE plan_tier_enum AS ENUM ('free', 'vip');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE rsvp_status_enum AS ENUM ('attending', 'declined');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE guest_side_enum AS ENUM ('groom', 'bride');
EXCEPTION WHEN duplicate_object THEN null; END $$;

DO $$ BEGIN
  CREATE TYPE order_status_enum AS ENUM ('pending', 'paid', 'expired', 'refunded');
EXCEPTION WHEN duplicate_object THEN null; END $$;

-- Helper trigger function for updated_at
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ----------------------------------------------------------------------------
-- 2. USERS & ACCOUNTS
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name         VARCHAR(120) NOT NULL,
  email             VARCHAR(180) UNIQUE NOT NULL,
  phone             VARCHAR(20) UNIQUE,
  password_hash     TEXT, -- NULL nếu đăng nhập bằng Google / Zalo OAuth
  auth_provider     auth_provider_enum NOT NULL DEFAULT 'email',
  avatar_url        TEXT,
  plan_tier         plan_tier_enum NOT NULL DEFAULT 'free',
  vip_activated_at  TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TRIGGER trg_users_updated_at
  BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 3. ROYALTY-FREE MUSIC LIBRARY (Kho nhạc không dính bản quyền)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS royalty_free_tracks (
  id                VARCHAR(64) PRIMARY KEY,
  title             VARCHAR(160) NOT NULL,
  artist            VARCHAR(120) NOT NULL,
  mood              VARCHAR(100) NOT NULL,
  license_type      VARCHAR(100) NOT NULL DEFAULT 'Public Domain / Royalty-Free',
  audio_url         TEXT, -- URL CDN/S3 nếu dùng file MP3/OGG chuẩn
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order        SMALLINT NOT NULL DEFAULT 0
);

-- ----------------------------------------------------------------------------
-- 4. WEDDING TEMPLATES CATALOG (27+ mẫu thiệp)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS templates (
  id                VARCHAR(64) PRIMARY KEY,
  slug              VARCHAR(120) UNIQUE NOT NULL,
  name              VARCHAR(160) NOT NULL,
  subtitle          TEXT NOT NULL,
  category          VARCHAR(40) NOT NULL, -- 'modern' | 'traditional' | 'floral' | 'luxury-dark' | 'destination'
  category_label    VARCHAR(80) NOT NULL,
  cover_layout      VARCHAR(64) NOT NULL,
  theme_id          VARCHAR(40) NOT NULL,
  tags              TEXT[] NOT NULL DEFAULT '{}',
  preview_image_url TEXT NOT NULL,
  badge             VARCHAR(32),
  is_vip            BOOLEAN NOT NULL DEFAULT FALSE,
  default_preset    JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order        INTEGER NOT NULL DEFAULT 0,
  is_active         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ----------------------------------------------------------------------------
-- 5. WEDDING CARDS (Thiệp cưới chính — Truy cập công khai qua /cuoi/:slug)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wedding_cards (
  id                    UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id               UUID REFERENCES users(id) ON DELETE SET NULL,
  template_id           VARCHAR(64) REFERENCES templates(id) ON DELETE SET NULL,
  slug                  VARCHAR(140) UNIQUE NOT NULL,
  theme_id              VARCHAR(40) NOT NULL DEFAULT 'modern-ivory',
  template_name         VARCHAR(160) NOT NULL,

  -- Trạng thái gói & xuất bản
  is_vip                BOOLEAN NOT NULL DEFAULT FALSE,
  hide_branding         BOOLEAN NOT NULL DEFAULT FALSE,
  is_published          BOOLEAN NOT NULL DEFAULT FALSE,
  published_at          TIMESTAMPTZ,

  -- Thông tin Chú Rể & Nhà Trai
  groom_full_name       VARCHAR(120) NOT NULL,
  groom_short_name      VARCHAR(60) NOT NULL,
  groom_role_title      VARCHAR(60) NOT NULL DEFAULT 'Trưởng Nam',
  groom_father_name     VARCHAR(120) NOT NULL,
  groom_mother_name     VARCHAR(120) NOT NULL,
  groom_family_address  TEXT NOT NULL,
  groom_avatar_url      TEXT,

  -- Thông tin Cô Dâu & Nhà Gái
  bride_full_name       VARCHAR(120) NOT NULL,
  bride_short_name      VARCHAR(60) NOT NULL,
  bride_role_title      VARCHAR(60) NOT NULL DEFAULT 'Thứ Nữ',
  bride_father_name     VARCHAR(120) NOT NULL,
  bride_mother_name     VARCHAR(120) NOT NULL,
  bride_family_address  TEXT NOT NULL,
  bride_avatar_url      TEXT,

  -- Ảnh bìa & Ngày cưới
  hero_photo_url        TEXT NOT NULL,
  wedding_date_display  VARCHAR(120) NOT NULL,
  wedding_time_display  VARCHAR(30) NOT NULL,
  lunar_date_display    VARCHAR(140) NOT NULL,
  target_iso_date       TIMESTAMPTZ NOT NULL,

  -- Câu chuyện tình yêu
  love_story_title      VARCHAR(180) NOT NULL,
  love_story_text       TEXT NOT NULL,

  -- Cấu hình Nhạc nền (Kho nhạc hoặc file tải lên lưu trên S3/R2/Storage)
  music_enabled         BOOLEAN NOT NULL DEFAULT TRUE,
  music_track_id        VARCHAR(64) NOT NULL DEFAULT 'canon-ivory',
  music_track_title     VARCHAR(160) NOT NULL,
  custom_audio_url      TEXT,
  custom_file_name      VARCHAR(180),

  created_at            TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wedding_cards_slug ON wedding_cards(slug);
CREATE INDEX IF NOT EXISTS idx_wedding_cards_user_id ON wedding_cards(user_id);

CREATE TRIGGER trg_wedding_cards_updated_at
  BEFORE UPDATE ON wedding_cards
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ----------------------------------------------------------------------------
-- 6. WEDDING EVENTS (Nghi lễ: Lễ Vu Quy, Lễ Thành Hôn, Tiệc Cưới)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wedding_events (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id             UUID NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
  title               VARCHAR(120) NOT NULL,
  event_time          VARCHAR(30) NOT NULL,
  event_date_display  VARCHAR(100) NOT NULL,
  lunar_date_display  VARCHAR(100),
  venue_name          VARCHAR(180) NOT NULL,
  address             TEXT NOT NULL,
  map_url             TEXT,
  sort_order          SMALLINT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_wedding_events_card_id ON wedding_events(card_id);

-- ----------------------------------------------------------------------------
-- 7. WEDDING DAY TIMELINE (Lịch trình chi tiết theo giờ trong ngày cưới)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wedding_timeline_items (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id             UUID NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
  time_label          VARCHAR(20) NOT NULL,
  title               VARCHAR(200) NOT NULL,
  icon                VARCHAR(24) NOT NULL DEFAULT 'none',
  sort_order          SMALLINT NOT NULL DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_timeline_card_id ON wedding_timeline_items(card_id);

-- ----------------------------------------------------------------------------
-- 8. WEDDING GALLERY PHOTOS (Album ảnh cưới)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wedding_photos (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id             UUID NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
  image_url           TEXT NOT NULL,
  caption             VARCHAR(200),
  sort_order          SMALLINT NOT NULL DEFAULT 0,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_photos_card_id ON wedding_photos(card_id);

-- ----------------------------------------------------------------------------
-- 9. VIETQR BANK ACCOUNTS (Hộp mừng cưới Chú rể & Cô dâu)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS wedding_bank_accounts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id             UUID NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
  side                guest_side_enum NOT NULL,
  bank_id             VARCHAR(20) NOT NULL, -- VCB, TCB, MB, BIDV, ACB...
  bank_name           VARCHAR(120) NOT NULL,
  account_number      VARCHAR(40) NOT NULL,
  account_holder      VARCHAR(120) NOT NULL,
  UNIQUE (card_id, side)
);

-- ----------------------------------------------------------------------------
-- 10. GUEST RSVP SUBMISSIONS (Xác nhận tham dự)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rsvp_submissions (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id             UUID NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
  guest_name          VARCHAR(120) NOT NULL,
  phone               VARCHAR(30),
  status              rsvp_status_enum NOT NULL DEFAULT 'attending',
  guest_count         SMALLINT NOT NULL DEFAULT 1 CHECK (guest_count BETWEEN 0 AND 10),
  side                guest_side_enum NOT NULL DEFAULT 'groom',
  note                TEXT,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_rsvp_card_id ON rsvp_submissions(card_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 11. GUESTBOOK WISHES (Sổ lưu bút chúc phúc)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS guestbook_wishes (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  card_id             UUID NOT NULL REFERENCES wedding_cards(id) ON DELETE CASCADE,
  author_name         VARCHAR(120) NOT NULL,
  relationship        VARCHAR(120) DEFAULT 'Khách mời thân thiết',
  message             TEXT NOT NULL,
  is_approved         BOOLEAN NOT NULL DEFAULT TRUE,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_wishes_card_id ON guestbook_wishes(card_id, created_at DESC);

-- ----------------------------------------------------------------------------
-- 12. VIP ORDERS & VIETQR PAYMENTS (Thanh toán nâng cấp VIP 199.000đ)
-- ----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS vip_orders (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id             UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  card_id             UUID REFERENCES wedding_cards(id) ON DELETE SET NULL,
  amount_vnd          INTEGER NOT NULL DEFAULT 199000 CHECK (amount_vnd >= 0),
  payment_method      VARCHAR(30) NOT NULL DEFAULT 'vietqr',
  transfer_content    VARCHAR(40) UNIQUE NOT NULL, -- Vd: VIP8F2A1C để đối soát webhook ngân hàng
  status              order_status_enum NOT NULL DEFAULT 'pending',
  paid_at             TIMESTAMPTZ,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vip_orders_user_id ON vip_orders(user_id);

-- ----------------------------------------------------------------------------
-- 13. ROW LEVEL SECURITY (RLS) POLICIES (Dành cho Supabase / PostgreSQL)
-- ----------------------------------------------------------------------------
ALTER TABLE wedding_cards ENABLE ROW LEVEL SECURITY;
ALTER TABLE rsvp_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE guestbook_wishes ENABLE ROW LEVEL SECURITY;

-- Khách vãng lai chỉ được xem thiệp đã xuất bản
CREATE POLICY "Public can view published wedding cards"
  ON wedding_cards FOR SELECT
  USING (is_published = TRUE OR auth.uid() = user_id);

-- Chủ sở hữu toàn quyền chỉnh sửa thiệp của mình
CREATE POLICY "Owners manage own wedding cards"
  ON wedding_cards FOR ALL
  USING (auth.uid() = user_id);

-- Khách mời có thể gửi RSVP & lời chúc công khai
CREATE POLICY "Public can submit RSVP"
  ON rsvp_submissions FOR INSERT
  WITH CHECK (TRUE);

-- Chỉ chủ thiệp mới xem/xuất được danh sách số điện thoại RSVP
CREATE POLICY "Owners view RSVPs for own cards"
  ON rsvp_submissions FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM wedding_cards wc
      WHERE wc.id = rsvp_submissions.card_id AND wc.user_id = auth.uid()
    )
  );

-- Sổ lưu bút: khách có thể đọc lời chúc đã duyệt & gửi lời chúc mới
CREATE POLICY "Public can read approved wishes"
  ON guestbook_wishes FOR SELECT
  USING (is_approved = TRUE);

CREATE POLICY "Public can post guestbook wishes"
  ON guestbook_wishes FOR INSERT
  WITH CHECK (TRUE);
