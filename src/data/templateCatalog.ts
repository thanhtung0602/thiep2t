import { TemplateCoverLayout, TemplateItem, WeddingCardData } from '../types/wedding';
import { buildCardPreset, EXTRA_CARDS_BY_SLUG, EXTRA_TEMPLATE_ITEMS } from './extraTemplates';
import { GENZ_CARDS_BY_SLUG, GENZ_TEMPLATE_ITEMS } from './extraTemplatesGenZ';
import { GENZ_SLANG_CARDS_BY_SLUG, GENZ_SLANG_TEMPLATE_ITEMS } from './genzSlangTemplates';
import {
  VN_TRADITIONAL_CARDS_BY_SLUG,
  VN_TRADITIONAL_TEMPLATE_ITEMS,
} from './vietnameseTraditionalTemplates';
import { BIRTHDAY_CARDS_BY_SLUG, BIRTHDAY_TEMPLATE_ITEMS } from './birthdayTemplates';
import { CARTOON_CARDS_BY_SLUG, CARTOON_TEMPLATE_ITEMS } from './cartoonTemplates';
import {
  DEFAULT_WEDDING_CARD,
  GARDEN_FLORAL_SAMPLE,
  MIDNIGHT_VELVET_SAMPLE,
  OCEAN_AZURE_SAMPLE,
  ROYAL_CRIMSON_SAMPLE,
} from './sampleData';

// Differentiate presets #4 through #10 so every single one of the 27 templates
// has its own unique couple, city, venue, photo, and slug.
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
  heroPhotoUrl:
    '/images/vn-wedding/couple-aodai-ivory.webp',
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
  heroPhotoUrl:
    '/images/vn-wedding/couple-studio-ivory.webp',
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
  heroPhotoUrl:
    '/images/vn-wedding/couple-dalat-pine.webp',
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

const CORE_12_ITEMS: TemplateItem[] = [
  {
    id: 'tpl-envelope-olive',
    slug: 'duc-anh-thao-vy',
    name: 'Phong Bì Xanh Olive - Ảnh Đôi',
    subtitle: 'Phong bì xanh olive mở sáp kèm hai khung ảnh đôi tối giản',
    category: 'floral',
    categoryLabel: 'Sân vườn / Floral',
    tags: ['Hiện đại', 'Phong bì dấu sáp'],
    coverLayout: 'envelope-olive',
    themeId: 'garden-floral',
    previewImage:
      '/images/vn-wedding/couple-garden-sunlight.webp',
    badge: 'Mới',
    isVip: false,
    preset: { ...GARDEN_FLORAL_SAMPLE, templateName: 'Phong Bì Xanh Olive - Ảnh Đôi' },
  },
  {
    id: 'tpl-arch-crimson',
    slug: 'gia-bao-thanh-truc',
    name: 'Vòm Đỏ Nhung - Truyền Thống',
    subtitle: 'Nền đỏ nhung trầm kết hợp khung vòm ảnh cô dâu chú rể cổ điển',
    category: 'traditional',
    categoryLabel: 'Truyền thống Đỏ Vàng',
    tags: ['Cổ điển', 'Đỏ nhung'],
    coverLayout: 'arch-crimson',
    themeId: 'royal-crimson',
    previewImage:
      '/images/vn-wedding/couple-aodai-red.webp',
    badge: 'VIP',
    isVip: true,
    preset: { ...ROYAL_CRIMSON_SAMPLE, templateName: 'Vòm Đỏ Nhung - Truyền Thống' },
  },
  {
    id: 'tpl-minimal-lily',
    slug: 'hoang-nam-minh-anh',
    name: 'Hoa Rum Trắng - Kem Ngà',
    subtitle: 'Nền giấy kem ngà điểm hoa trắng nhẹ nhàng, chữ ký cặp đôi tinh gọn',
    category: 'modern',
    categoryLabel: 'Hiện đại Tối giản',
    tags: ['Tối giản', 'Hoa trắng'],
    coverLayout: 'minimal-lily',
    themeId: 'modern-ivory',
    previewImage:
      '/images/vn-wedding/couple-studio-ivory.webp',
    badge: 'Mới',
    isVip: false,
    preset: { ...DEFAULT_WEDDING_CARD, templateName: 'Hoa Rum Trắng - Kem Ngà' },
  },
  {
    id: 'tpl-song-hy-arch',
    slug: 'gia-khanh-quynh-anh',
    name: 'Song Hỷ Đỏ Kem - Khung Vòm',
    subtitle: 'Bố cục chữ Song Hỷ đỏ son trên nền kem, ảnh cưới khung vòm nổi bật',
    category: 'traditional',
    categoryLabel: 'Truyền thống Đỏ Vàng',
    tags: ['Truyền thống', 'Song Hỷ'],
    coverLayout: 'song-hy-arch',
    themeId: 'royal-crimson',
    previewImage: GIA_KHANH_QUYNH_ANH.heroPhotoUrl,
    badge: 'VIP',
    isVip: true,
    preset: GIA_KHANH_QUYNH_ANH,
  },
  {
    id: 'tpl-heritage-gold',
    slug: 'quang-duy-ha-linh',
    name: 'Đỏ Son Họa Tiết Hạc Vàng',
    subtitle: 'Thiệp đỏ son truyền thống với chữ Song Hỷ và vòng tròn ánh kim',
    category: 'traditional',
    categoryLabel: 'Truyền thống Đỏ Vàng',
    tags: ['Cổ điển', 'Ánh kim'],
    coverLayout: 'heritage-gold',
    themeId: 'royal-crimson',
    previewImage: QUANG_DUY_HA_LINH.heroPhotoUrl,
    badge: 'VIP',
    isVip: true,
    preset: QUANG_DUY_HA_LINH,
  },
  {
    id: 'tpl-polaroid-editorial',
    slug: 'thanh-tung-ngoc-diep',
    name: 'Tạp Chí Polaroid - Ảnh Nghiêng',
    subtitle: 'Bố cục 2 ảnh nghiêng viền vàng trên nền kem kiểu tạp chí hiện đại',
    category: 'modern',
    categoryLabel: 'Hiện đại Tối giản',
    tags: ['Tạp chí', 'Ảnh đôi'],
    coverLayout: 'polaroid-editorial',
    themeId: 'modern-ivory',
    previewImage: THANH_TUNG_NGOC_DIEP.heroPhotoUrl,
    badge: 'Mới',
    isVip: true,
    preset: THANH_TUNG_NGOC_DIEP,
  },
  {
    id: 'tpl-midnight-gala',
    slug: 'minh-khoi-khanh-linh',
    name: 'Dạ Tiệc Đêm Sao - Viền Vàng',
    subtitle: 'Nền xanh đêm tối sang trọng viền khung vàng cho tiệc cưới buổi tối',
    category: 'luxury-dark',
    categoryLabel: 'Dạ tiệc Sang trọng',
    tags: ['Dạ tiệc', 'Đêm sao'],
    coverLayout: 'midnight-gala',
    themeId: 'midnight-velvet',
    previewImage:
      '/images/vn-wedding/couple-aodai-ivory.webp',
    badge: 'VIP',
    isVip: true,
    preset: { ...MIDNIGHT_VELVET_SAMPLE, templateName: 'Dạ Tiệc Đêm Sao - Viền Vàng' },
  },
];

const ALL_TEMPLATE_CANDIDATES: TemplateItem[] = [
  ...VN_TRADITIONAL_TEMPLATE_ITEMS,
  ...GENZ_SLANG_TEMPLATE_ITEMS,
  ...CARTOON_TEMPLATE_ITEMS,
  ...BIRTHDAY_TEMPLATE_ITEMS,
  ...GENZ_TEMPLATE_ITEMS,
  ...CORE_12_ITEMS,
  ...EXTRA_TEMPLATE_ITEMS,
];

/**
 * Curated 6-suite Luxury Wedding Collection:
 * 1 Signature Paper Minimalist Suite (Phong Cách Đơn Giản) +
 * 2 Classical Editorial Suites + 3 High-Saturation Metallic Gold Luxury Suites
 * (Đỏ Rượu Vang Vàng Kim, Xanh Lục Bảo Vàng Đồng, Hồng Đào Đậm Kem Ánh Nhũ).
 */
/**
 * NEWEST-FIRST AUTO-001 REGISTRY:
 * Append every newly added template layout to the END of `NEW_TEMPLATES_CHRONOLOGICAL`.
 * It is reversed automatically and placed at index 0 so the newest template ALWAYS
 * becomes `T2T-001` instead of being pushed to the bottom of the catalog.
 */
const NEW_TEMPLATES_CHRONOLOGICAL: TemplateCoverLayout[] = [
  'vn-nhung-do-hop-nhan-3d',
  'vn-vuon-hong-nang-mai',
  'vn-thach-anh-ngoc-trai-cam-thach',
  'vn-do-ruou-khung-da-giac-hoa-hong',
  'vn-no-lua-trang-co-hoa-toi-gian',
  'vn-bao-cuoi-the-wedding-post',
  'vn-hong-phan-co-dau-mau-nuoc',
  'vn-hong-dao-hoa-anemone-luc-giac',
  'vn-kraft-day-day-we-say-yes',
  'vn-khien-hoang-gia-tua-rua-lua',
  'vn-ngoc-trai-anh-nang-save-our-date',
  'vn-lua-nang-nhan-kim-cuong',
  'vn-so-tay-ve-tay-lets-get-married',
  'vn-o-liu-nhung-do-italian-old-money',
  'vn-to-duyen-xanh-hoa-rum-lua',
];

const LEGACY_CURATED_LAYOUT_ORDER: TemplateCoverLayout[] = [
  'vn-khuynh-diep-suong-mai',
  'vn-nang-som-champagne',
  'vn-hoang-gia-do-ruou',
  'vn-hong-dao-anh-nhu',
  'vn-hien-dai-bo-bien-xanh',
  'vn-hien-dai-dia-than-tinh-yeu',
  'vn-canh-luon-tinh-khoi',
  'vn-kinh-mo-rung-thong',
  'vn-lua-trang-hoa-bi',
  'vn-thiep-giay-lua-ngoc-trai',
  'vn-thiep-olive-dia-than',
];

const CURATED_6_LUXURY_LAYOUT_ORDER: TemplateCoverLayout[] = [
  ...[...NEW_TEMPLATES_CHRONOLOGICAL].reverse(),
  ...LEGACY_CURATED_LAYOUT_ORDER,
];

const CANDIDATES_BY_LAYOUT = new Map<TemplateCoverLayout, TemplateItem>(
  ALL_TEMPLATE_CANDIDATES.map((item) => [item.coverLayout, item])
);

export const FULL_TEMPLATE_CATALOG: TemplateItem[] = CURATED_6_LUXURY_LAYOUT_ORDER.map((layout) =>
  CANDIDATES_BY_LAYOUT.get(layout)
).filter((item): item is TemplateItem => Boolean(item));

/**
 * Dedicated curated list of standalone retail-exclusive bespoke templates (sold individually, e.g. 349k).
 * Adding `isRetailExclusive: true` and `retailPriceVnd` to any future template automatically displays it
 * in the Retail Bespoke Showcase section on the homepage.
 */
export const RETAIL_EXCLUSIVE_TEMPLATES: TemplateItem[] = FULL_TEMPLATE_CATALOG.filter(
  (item) => Boolean(item.isRetailExclusive || (item.retailPriceVnd && item.retailPriceVnd > 0))
);

export const ALL_SEED_CARDS: Record<string, WeddingCardData> = {
  ...VN_TRADITIONAL_CARDS_BY_SLUG,
  ...GENZ_SLANG_CARDS_BY_SLUG,
  ...CARTOON_CARDS_BY_SLUG,
  ...BIRTHDAY_CARDS_BY_SLUG,
  [DEFAULT_WEDDING_CARD.slug]: DEFAULT_WEDDING_CARD,
  [ROYAL_CRIMSON_SAMPLE.slug]: { ...ROYAL_CRIMSON_SAMPLE, isVip: true, hideBranding: true },
  [GARDEN_FLORAL_SAMPLE.slug]: GARDEN_FLORAL_SAMPLE,
  [MIDNIGHT_VELVET_SAMPLE.slug]: { ...MIDNIGHT_VELVET_SAMPLE, isVip: true, hideBranding: true },
  [OCEAN_AZURE_SAMPLE.slug]: OCEAN_AZURE_SAMPLE,
  [GIA_KHANH_QUYNH_ANH.slug]: GIA_KHANH_QUYNH_ANH,
  [QUANG_DUY_HA_LINH.slug]: QUANG_DUY_HA_LINH,
  [THANH_TUNG_NGOC_DIEP.slug]: THANH_TUNG_NGOC_DIEP,
  ...EXTRA_CARDS_BY_SLUG,
  ...GENZ_CARDS_BY_SLUG,
};
