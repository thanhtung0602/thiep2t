import { WeddingCardData } from '../types/wedding';
import { buildCardPreset, EXTRA_CARDS_BY_SLUG } from './extraTemplates';
import { GENZ_CARDS_BY_SLUG } from './extraTemplatesGenZ';
import { GENZ_SLANG_CARDS_BY_SLUG } from './genzSlangTemplates';
import { BIRTHDAY_CARDS_BY_SLUG } from './birthdayTemplates';
import { CARTOON_CARDS_BY_SLUG } from './cartoonTemplates';

const GIA_KHANH_QUYNH_ANH = buildCardPreset({
  slug: 'gia-khanh-quynh-anh',
  templateName: 'Song Hỷ Đỏ Kem - Khung Vòm',
  themeId: 'royal-crimson',
  isVip: true,
  groomFull: 'Nguyễn Gia Khánh',
  groomShort: 'Gia Khánh',
  groomFather: 'Ông Nguyễn Mạnh Dũng',
  groomMother: 'Bà Trần Thị Thu Thảo',
  groomAddress: 'Phố Lạch Tray, Ngô Quyền, Hải Phòng',
  brideFull: 'Lê Quỳnh Anh',
  brideShort: 'Quỳnh Anh',
  brideFather: 'Ông Lê Văn Thắng',
  brideMother: 'Bà Phạm Ngọc Mai',
  brideAddress: 'Phố Điện Biên Phủ, Hồng Bàng, Hải Phòng',
  heroPhotoUrl: '/images/vn-wedding/couple-aodai-ivory.webp',
  dateDisplay: 'Chủ Nhật, 14 Tháng 03, 2027',
  timeDisplay: '11:00',
  lunarDisplay: 'Ngày 07 Tháng Hai năm Đinh Mùi',
  isoDate: '2027-03-14T11:00:00+07:00',
  storyTitle: 'Ngày Chung Đôi Đất Cảng',
  storyText:
    'Từ những chiều dạo bước bên hồ Tam Bạc, hai gia đình Hải Phòng nay chính thức kết thông gia trong ngày Song Hỷ rộn ràng.',
  venueName: 'Mercure Hải Phòng',
  venueAddress: '12 Lạch Tray, Ngô Quyền, Hải Phòng',
  mapQuery: 'Mercure Hai Phong',
});

const QUANG_DUY_HA_LINH = buildCardPreset({
  slug: 'quang-duy-ha-linh',
  templateName: 'Đỏ Son Họa Tiết Hạc Vàng',
  themeId: 'royal-crimson',
  isVip: true,
  groomFull: 'Đào Quang Duy',
  groomShort: 'Quang Duy',
  groomFather: 'Ông Đào Văn Hùng',
  groomMother: 'Bà Ngô Thị Hạnh',
  groomAddress: 'Phường Suối Hoa, TP. Bắc Ninh',
  brideFull: 'Trần Hà Linh',
  brideShort: 'Hà Linh',
  brideFather: 'Ông Trần Minh Tâm',
  brideMother: 'Bà Nguyễn Thị Nga',
  brideAddress: 'Phường Tiền An, TP. Bắc Ninh',
  heroPhotoUrl: '/images/vn-wedding/couple-studio-ivory.webp',
  dateDisplay: 'Thứ Bảy, 20 Tháng 03, 2027',
  timeDisplay: '11:30',
  lunarDisplay: 'Ngày 13 Tháng Hai năm Đinh Mùi',
  isoDate: '2027-03-20T11:30:00+07:00',
  storyTitle: 'Lương Duyên Kinh Bắc',
  storyText:
    'Lễ thành hôn mang đậm nét truyền thống Việt với sắc đỏ son và họa tiết chim hạc cát tường chúc phúc trăm năm.',
  venueName: 'Trung tâm Tiệc cưới Kinh Bắc Palace',
  venueAddress: 'Đường Lý Thái Tổ, TP. Bắc Ninh',
  mapQuery: 'Bac Ninh City',
});

const THANH_TUNG_NGOC_DIEP = buildCardPreset({
  slug: 'thanh-tung-ngoc-diep',
  templateName: 'Tạp Chí Polaroid - Ảnh Nghiêng',
  themeId: 'modern-ivory',
  isVip: true,
  groomFull: 'Lê Thanh Tùng',
  groomShort: 'Thanh Tùng',
  groomFather: 'Ông Lê Quang Huy',
  groomMother: 'Bà Đỗ Thu Thủy',
  groomAddress: 'Phường Thảo Điền, TP. Thủ Đức, TP.HCM',
  brideFull: 'Võ Ngọc Diệp',
  brideShort: 'Ngọc Diệp',
  brideFather: 'Ông Võ Minh Hoàng',
  brideMother: 'Bà Trần Bích Ngọc',
  brideAddress: 'Quận Phú Nhuận, TP.HCM',
  heroPhotoUrl: '/images/vn-wedding/couple-dalat-pine.webp',
  dateDisplay: 'Thứ Bảy, 03 Tháng 04, 2027',
  timeDisplay: '18:00',
  lunarDisplay: 'Ngày 27 Tháng Hai năm Đinh Mùi',
  isoDate: '2027-04-03T18:00:00+07:00',
  storyTitle: 'Khung Hình Polaroid Sài Gòn',
  storyText:
    'Mỗi tấm ảnh Polaroid nhỏ xinh là một dấu mốc không thể quên của hai đứa giữa thành phố rực rỡ ánh đèn.',
  venueName: 'Chloe Gallery Living',
  venueAddress: '06 Phan Văn Chương, Phú Mỹ Hưng, Quận 7, TP.HCM',
  mapQuery: 'Chloe Gallery District 7',
  isEvening: true,
});

export const LEGACY_SEED_CARDS: Record<string, WeddingCardData> = {
  ...GENZ_SLANG_CARDS_BY_SLUG,
  ...CARTOON_CARDS_BY_SLUG,
  ...BIRTHDAY_CARDS_BY_SLUG,
  [GIA_KHANH_QUYNH_ANH.slug]: GIA_KHANH_QUYNH_ANH,
  [QUANG_DUY_HA_LINH.slug]: QUANG_DUY_HA_LINH,
  [THANH_TUNG_NGOC_DIEP.slug]: THANH_TUNG_NGOC_DIEP,
  ...EXTRA_CARDS_BY_SLUG,
  ...GENZ_CARDS_BY_SLUG,
};

export function getLegacySeedCard(slug: string): WeddingCardData | undefined {
  return LEGACY_SEED_CARDS[slug];
}
