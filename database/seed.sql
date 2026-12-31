-- ============================================================================
-- [DEPRECATED — DO NOT RUN IN PRODUCTION]
-- Dữ liệu mẫu cũ chỉ dùng tham khảo lịch sử (không khớp schema production mới).
-- Seed dữ liệu khởi tạo chuẩn được quản lý tự động trong `server/db.ts`.
-- ============================================================================
-- Seed Data mẫu tiếng Việt cho Cưới Online
-- ============================================================================

-- 1. Kho nhạc không dính bản quyền
INSERT INTO royalty_free_tracks (id, title, artist, mood, license_type, sort_order) VALUES
  ('canon-ivory', 'Khúc Nhạc Hôn Lễ (Canon in D Piano)', 'Johann Pachelbel', 'Cổ điển & Sang trọng', 'Public Domain', 1),
  ('bridal-chorus', 'Bước Chân Vào Lễ Đường (Bridal Chorus)', 'Richard Wagner', 'Trang nghiêm & Hạnh phúc', 'Public Domain', 2),
  ('mendelssohn-march', 'Khúc Khải Hoàn Hôn Lễ (Wedding March)', 'Felix Mendelssohn', 'Rộn ràng & Hân hoan', 'Public Domain', 3),
  ('clair-de-lune', 'Ánh Trăng Lãng Mạn (Clair de Lune)', 'Claude Debussy', 'Dạ tiệc & Sâu lắng', 'Public Domain', 4),
  ('autumn-waltz', 'Bản Giao Hưởng Mùa Thu (Acoustic Waltz)', 'Cưới Online Studio', 'Dịu dàng & Thơ mộng', 'Royalty-Free', 5),
  ('eternal-vow', 'Lời Hứa Trăm Năm (Ngũ Cung Nhẹ Nhàng)', 'Hòa tấu Á Đông', 'Truyền thống Việt', 'Royalty-Free', 6),
  ('river-flows', 'Dòng Chảy Tình Yêu (Soft Ballad Piano)', 'Cưới Online Studio', 'Ngọt ngào & Hiện đại', 'Royalty-Free', 7),
  ('garden-serenade', 'Khúc Dạo Đầu Vườn Hồng (Harp & Chimes)', 'Botanical Acoustic', 'Tiệc sân vườn', 'Royalty-Free', 8)
ON CONFLICT (id) DO NOTHING;

-- 2. Thiệp cưới mẫu Hoàng Nam & Minh Anh
INSERT INTO wedding_cards (
  id, user_id, slug, theme_id, template_name, is_vip, hide_branding, is_published, published_at,
  groom_full_name, groom_short_name, groom_role_title, groom_father_name, groom_mother_name, groom_family_address, groom_avatar_url,
  bride_full_name, bride_short_name, bride_role_title, bride_father_name, bride_mother_name, bride_family_address, bride_avatar_url,
  hero_photo_url, wedding_date_display, wedding_time_display, lunar_date_display, target_iso_date,
  love_story_title, love_story_text, music_enabled, music_track_id, music_track_title
)
VALUES (
  '22222222-2222-4222-8222-222222222222',
  NULL,
  'hoang-nam-minh-anh',
  'modern-ivory',
  'Hoa Rum Trắng - Kem Ngà',
  TRUE,
  FALSE,
  TRUE,
  NOW(),
  'Nguyễn Hoàng Nam', 'Hoàng Nam', 'Trưởng Nam', 'Ông Nguyễn Văn Hùng', 'Bà Trần Thị Lan Hương',
  'Số 28 Phố Phan Đình Phùng, Ba Đình, Hà Nội',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80',
  'Phạm Minh Anh', 'Minh Anh', 'Thứ Nữ', 'Ông Phạm Quốc Tuấn', 'Bà Lê Thu Hà',
  'Số 14 Phố Lý Thường Kiệt, Hoàn Kiếm, Hà Nội',
  'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=600&q=80',
  'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1400&q=85',
  'Chủ Nhật, 14 Tháng 02, 2027', '11:00', 'Tức ngày 09 Tháng Giêng năm Đinh Mùi', '2027-02-14T11:00:00+07:00',
  'Từ Một Chiều Thu Hà Nội',
  'Gặp nhau giữa một buổi chiều tháng Mười đầy nắng bên hồ Tây, một lời chào tình cờ đã mở ra hành trình bốn năm đồng hành...',
  TRUE, 'canon-ivory', 'Khúc Nhạc Hôn Lễ (Canon in D Piano)'
)
ON CONFLICT (slug) DO NOTHING;

-- 4. Sự kiện & Lịch trình cho thiệp mẫu
INSERT INTO wedding_events (card_id, title, event_time, event_date_display, lunar_date_display, venue_name, address, map_url, sort_order)
VALUES
  ('22222222-2222-4222-8222-222222222222', 'Lễ Vu Quy', '08:30', 'Chủ Nhật, 14/02/2027', '09/01 Âm lịch', 'Tư gia Nhà Gái', 'Số 14 Phố Lý Thường Kiệt, Hoàn Kiếm, Hà Nội', 'https://maps.google.com/?q=14+Ly+Thuong+Kiet+Hoan+Kiem+Ha+Noi', 1),
  ('22222222-2222-4222-8222-222222222222', 'Lễ Thành Hôn', '10:00', 'Chủ Nhật, 14/02/2027', '09/01 Âm lịch', 'Tư gia Nhà Trai', 'Số 28 Phố Phan Đình Phùng, Ba Đình, Hà Nội', 'https://maps.google.com/?q=28+Phan+Dinh+Phung+Ba+Dinh+Ha+Noi', 2),
  ('22222222-2222-4222-8222-222222222222', 'Tiệc Cưới Chung Vui', '11:30', 'Chủ Nhật, 14/02/2027', '09/01 Âm lịch', 'Khách sạn Sofitel Legend Metropole Hà Nội', 'Số 15 Phố Ngô Quyền, Hoàn Kiếm, Hà Nội', 'https://maps.google.com/?q=Sofitel+Legend+Metropole+Hanoi', 3);

INSERT INTO wedding_timeline_items (card_id, time_label, title, icon, sort_order)
VALUES
  ('22222222-2222-4222-8222-222222222222', '08:00', 'Lễ gia tiên tại nhà gái', 'home', 1),
  ('22222222-2222-4222-8222-222222222222', '09:30', 'Đón dâu', 'car', 2),
  ('22222222-2222-4222-8222-222222222222', '10:15', 'Lễ gia tiên tại nhà trai', 'home', 3),
  ('22222222-2222-4222-8222-222222222222', '11:00', 'Đón khách & chụp ảnh lưu niệm', 'camera', 4),
  ('22222222-2222-4222-8222-222222222222', '11:30', 'Nghi thức thành hôn', 'rings', 5),
  ('22222222-2222-4222-8222-222222222222', '11:45', 'Rót rượu giao bôi và cắt bánh', 'wine', 6),
  ('22222222-2222-4222-8222-222222222222', '12:00', 'Khai tiệc', 'utensils', 7),
  ('22222222-2222-4222-8222-222222222222', '12:45', 'Cô dâu chú rể chúc mừng từng bàn', 'heart', 8),
  ('22222222-2222-4222-8222-222222222222', '14:00', 'Kết thúc tiệc', 'music', 9);

INSERT INTO wedding_bank_accounts (card_id, side, bank_id, bank_name, account_number, account_holder)
VALUES
  ('22222222-2222-4222-8222-222222222222', 'groom', 'VCB', 'Vietcombank', '1029384756', 'NGUYEN HOANG NAM'),
  ('22222222-2222-4222-8222-222222222222', 'bride', 'TCB', 'Techcombank', '19034567891234', 'PHAM MINH ANH')
ON CONFLICT (card_id, side) DO NOTHING;

-- 5. RSVP & Lời chúc mẫu
INSERT INTO rsvp_submissions (card_id, guest_name, phone, status, guest_count, side, note)
VALUES
  ('22222222-2222-4222-8222-222222222222', 'Trần Ngọc Huyền', '0912345678', 'attending', 2, 'bride', 'Mình đi cùng anh xã, có mặt đúng giờ ạ!'),
  ('22222222-2222-4222-8222-222222222222', 'Lê Tuấn Kiệt', '0987654321', 'attending', 1, 'groom', 'Chắc chắn có mặt nâng ly cùng chú rể!');

INSERT INTO guestbook_wishes (card_id, author_name, relationship, message)
VALUES
  ('22222222-2222-4222-8222-222222222222', 'Ngọc Huyền & Minh Đức', 'Bạn thân đại học', 'Chúc hai bạn trăm năm hạnh phúc, luôn giữ mãi nụ cười rạng rỡ như ngày đầu bên nhau nhé!'),
  ('22222222-2222-4222-8222-222222222222', 'Cô Lan & Chú Hùng', 'Đồng nghiệp Cô dâu', 'Chúc mừng hai cháu chính thức về chung một nhà. Chúc cuộc sống hôn nhân luôn ngập tràn tiếng cười.');
