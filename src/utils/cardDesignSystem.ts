import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { CardSectionKey, TemplateCoverLayout, ThemeId, WeddingCardData } from '../types/wedding';

export function isBirthdayCard(
  card?: Pick<WeddingCardData, 'templateName' | 'customDesign'> | null
): boolean {
  if (!card) return false;
  if (card.customDesign?.cardType === 'birthday') return true;
  if (card.customDesign?.cardType === 'wedding') return false;
  const matched = FULL_TEMPLATE_CATALOG.find((tpl) => tpl.name === card.templateName);
  return matched?.category === 'birthday';
}

export const DEFAULT_SECTION_ORDER: CardSectionKey[] = [
  'countdown',
  'couple',
  'story',
  'events',
  'gallery',
  'rsvp',
  'gift',
];

export const SECTION_LABELS: Record<CardSectionKey, { title: string; subtitle: string }> = {
  countdown: { title: 'Đếm ngược Giờ G', subtitle: 'Đồng hồ đếm ngược ngày cưới' },
  couple: { title: 'Cặp đôi & Hai Gia đình', subtitle: 'Nhà Trai, Nhà Gái & Avatar' },
  story: { title: 'Câu chuyện tình yêu', subtitle: 'Lời nhắn & Chuyện tình đôi lứa' },
  events: { title: 'Thời gian, Bản đồ & Timeline', subtitle: 'Địa điểm cưới & Lịch trình' },
  gallery: { title: 'Album ảnh cưới', subtitle: 'Thư viện ảnh & Lightbox' },
  rsvp: { title: 'Xác nhận RSVP & Lưu bút', subtitle: 'Biểu mẫu khách mời & Lời chúc' },
  gift: { title: 'Hộp mừng cưới VietQR', subtitle: 'Mã QR chuyển khoản 2 bên' },
};

export const BIRTHDAY_SECTION_LABELS: Record<CardSectionKey, { title: string; subtitle: string }> = {
  countdown: { title: 'Đếm ngược Giờ Thổi Nến', subtitle: 'Đồng hồ đếm ngược tiệc sinh nhật' },
  couple: { title: 'Nhân vật chính Sinh nhật', subtitle: 'Chủ tiệc, Cột mốc tuổi & Avatar' },
  story: { title: 'Lời mời & Kỷ niệm', subtitle: 'Lời nhắn gửi bạn bè & người thân' },
  events: { title: 'Thời gian, Địa điểm & Timeline', subtitle: 'Địa điểm tiệc & Lịch trình' },
  gallery: { title: 'Album ảnh kỷ niệm', subtitle: 'Thư viện ảnh sinh nhật & Lightbox' },
  rsvp: { title: 'Xác nhận tham dự & Lời chúc', subtitle: 'Biểu mẫu khách mời & Lưu bút' },
  gift: { title: 'Hộp quà sinh nhật VietQR', subtitle: 'Mã QR nhận quà chúc mừng' },
};

export function getSectionLabel(key: CardSectionKey, isBirthday: boolean) {
  return isBirthday ? BIRTHDAY_SECTION_LABELS[key] : SECTION_LABELS[key];
}

export type CardVisualStyle =
  | 'editorial-newspaper'
  | 'imperial-royal'
  | 'architectural-arch'
  | 'botanical-garden'
  | 'gala-cinema'
  | 'chibi-kawaii'
  | 'anime-manga'
  | 'genz-y2k'
  | 'birthday-party'
  | 'birthday-luxury';

const COVER_LAYOUT_TO_STYLE: Record<TemplateCoverLayout, CardVisualStyle> = {
  // Editorial / Newspaper / Magazine
  'newspaper-vogue': 'editorial-newspaper',
  'polaroid-editorial': 'editorial-newspaper',
  'split-vertical-noir': 'editorial-newspaper',
  'minimal-lily': 'editorial-newspaper',

  // Imperial / Traditional Vietnamese Song Hỷ
  'arch-crimson': 'imperial-royal',
  'song-hy-arch': 'imperial-royal',
  'heritage-gold': 'imperial-royal',
  'calligraphy-crimson': 'imperial-royal',
  'double-happiness-ivory': 'imperial-royal',
  'peach-blossom-tet': 'imperial-royal',
  'chibi-tea-ceremony': 'imperial-royal',

  // Architectural Arch / Mediterranean / Wax Seal
  'arch-ivory': 'architectural-arch',
  'santorini-arch': 'architectural-arch',
  'window-frame-cream': 'architectural-arch',
  'ribbon-champagne': 'architectural-arch',
  'wax-seal-kraft': 'architectural-arch',
  'terracotta-boho': 'architectural-arch',

  // Botanical / Garden / Warm Craft
  'envelope-olive': 'botanical-garden',
  'sage-lotus': 'botanical-garden',
  'calligraphy-emerald': 'botanical-garden',
  'lavender-blush': 'botanical-garden',
  'tropical-palm': 'botanical-garden',
  'coffee-espresso': 'botanical-garden',

  // Gala / Cinema / Glass
  'midnight-gala': 'gala-cinema',
  'golden-circle-velvet': 'gala-cinema',
  'royal-blue-silver': 'gala-cinema',
  'film-strip-retro': 'gala-cinema',
  'glass-blur-modern': 'gala-cinema',

  // Chibi / Gen Z Stickers
  'chibi-couple-sticker': 'chibi-kawaii',
  'genz-ig-story': 'chibi-kawaii',
  'webtoon-pastel-chat': 'chibi-kawaii',

  // Anime & Manga
  'anime-sakura-sky': 'anime-manga',
  'manga-panel-story': 'anime-manga',
  'genz-vinyl-playlist': 'anime-manga',

  // Gen Z Y2K Cyber
  'genz-y2k-cd': 'genz-y2k',

  // Birthday Invitations
  'birthday-pastel-balloon': 'birthday-party',
  'birthday-kids-chibi': 'birthday-party',
  'birthday-floral-brunch': 'birthday-party',
  'birthday-champagne-gala': 'birthday-luxury',
  'birthday-rose-couture': 'birthday-luxury',
  'birthday-y2k-neon': 'birthday-luxury',

  // Cartoon & Anime-Inspired Characters
  'cartoon-robocat-door': 'chibi-kawaii',
  'cartoon-pirate-wanted': 'anime-manga',
  'cartoon-forest-spirit': 'botanical-garden',
  'cartoon-magic-moon': 'anime-manga',
  'cartoon-electric-cute': 'chibi-kawaii',
  'cartoon-birthday-party': 'birthday-party',

  // Viral Gen Z Slang & Trend Templates
  'genz-het-e-bill': 'chibi-kawaii',
  'genz-breaking-news': 'editorial-newspaper',
  'genz-meme-groupchat': 'chibi-kawaii',
  'genz-concert-slay': 'genz-y2k',

  // 10 Traditional Vietnamese Heritage Templates (5 Free + 5 VIP)
  'vn-trau-cau-xanh': 'botanical-garden',
  'vn-sen-hong-thuan-viet': 'architectural-arch',
  'vn-ao-dai-do-son': 'imperial-royal',
  'vn-tre-ngoc-lang-que': 'editorial-newspaper',
  'vn-hoa-mai-nam-bo': 'imperial-royal',
  'vn-dong-son-lac-viet': 'imperial-royal',
  'vn-cung-dinh-hue': 'gala-cinema',
  'vn-long-phung-son-mai': 'gala-cinema',
  'vn-den-long-hoi-an': 'architectural-arch',
  'vn-cuon-thu-hoang-gia': 'imperial-royal',
  'vn-vu-quy-hoa-hong': 'imperial-royal',
  'vn-hoa-xanh-navy': 'architectural-arch',
  'vn-do-hong-gap-ba': 'imperial-royal',
  'vn-canh-luon-tinh-khoi': 'editorial-newspaper',
  'vn-hoa-mau-don-vuon-xuan': 'botanical-garden',
  'vn-bach-hop-khung-vang': 'botanical-garden',
  'vn-duyen-tram-nam': 'architectural-arch',
  'vn-cam-thach-hoang-kim': 'architectural-arch',
  'vn-giay-moc-toi-gian': 'botanical-garden',
  'vn-vuon-hoa-hong-phai': 'botanical-garden',
  'vn-khuynh-diep-suong-mai': 'botanical-garden',
  'vn-nang-som-champagne': 'architectural-arch',
  'vn-suong-tim-oai-huong': 'botanical-garden',
  'vn-thanh-am-xanh-su': 'architectural-arch',
  'vn-hoang-gia-do-ruou': 'imperial-royal',
  'vn-luc-bao-vang-dong': 'gala-cinema',
  'vn-hong-dao-anh-nhu': 'botanical-garden',
  'vn-hien-dai-ky-uc-film': 'editorial-newspaper',
  'vn-hien-dai-bo-bien-xanh': 'editorial-newspaper',
  'vn-hien-dai-dia-than-tinh-yeu': 'editorial-newspaper',
  'vn-kinh-mo-rung-thong': 'gala-cinema',
  'vn-kinh-mo-hoang-hon': 'architectural-arch',
  'vn-doi-thien-nga-rococo': 'architectural-arch',
  'vn-lua-trang-hoa-bi': 'architectural-arch',
  'vn-thiep-giay-lua-ngoc-trai': 'architectural-arch',
  'vn-thiep-olive-dia-than': 'botanical-garden',
  'vn-nhung-do-hop-nhan-3d': 'imperial-royal',
  'vn-vuon-hong-nang-mai': 'botanical-garden',
  'vn-vom-hoa-hong-dao-anh-kim': 'architectural-arch',
  'vn-thach-anh-ngoc-trai-cam-thach': 'botanical-garden',
  'vn-do-ruou-khung-da-giac-hoa-hong': 'imperial-royal',
  'vn-no-lua-trang-co-hoa-toi-gian': 'botanical-garden',
  'vn-bao-cuoi-the-wedding-post': 'editorial-newspaper',
  'vn-hong-phan-co-dau-mau-nuoc': 'botanical-garden',
  'vn-hong-dao-hoa-anemone-luc-giac': 'botanical-garden',
  'vn-kraft-day-day-we-say-yes': 'botanical-garden',
  'vn-khien-hoang-gia-tua-rua-lua': 'imperial-royal',
  'vn-ngoc-trai-anh-nang-save-our-date': 'architectural-arch',
  'vn-lua-nang-nhan-kim-cuong': 'architectural-arch',
  'vn-so-tay-ve-tay-lets-get-married': 'editorial-newspaper',
  'vn-o-liu-nhung-do-italian-old-money': 'botanical-garden',
  'vn-to-duyen-xanh-hoa-rum-lua': 'botanical-garden',
};

const THEME_FALLBACK_STYLE: Record<ThemeId, CardVisualStyle> = {
  'modern-ivory': 'architectural-arch',
  'royal-crimson': 'imperial-royal',
  'garden-floral': 'botanical-garden',
  'midnight-velvet': 'gala-cinema',
  'ocean-azure': 'architectural-arch',
  'lotus-pastel': 'botanical-garden',
  'espresso-brown': 'editorial-newspaper',
  'monochrome-noir': 'editorial-newspaper',
  'anime-sakura': 'anime-manga',
  'chibi-pastel': 'chibi-kawaii',
  'genz-y2k-pop': 'genz-y2k',
};

export function resolveCardVisualStyle(templateName: string, themeId: ThemeId): CardVisualStyle {
  const matched = FULL_TEMPLATE_CATALOG.find((tpl) => tpl.name === templateName);
  if (matched) {
    return COVER_LAYOUT_TO_STYLE[matched.coverLayout];
  }
  return THEME_FALLBACK_STYLE[themeId] || 'architectural-arch';
}

export interface StyleTokens {
  heroVariantLabel: string;
  cardRadiusClass: string;
  familyCardClass: string;
  galleryItemRadiusClass: string;
  badgePillClass: string;
}

export function getStyleTokens(style: CardVisualStyle): StyleTokens {
  switch (style) {
    case 'editorial-newspaper':
      return {
        heroVariantLabel: 'THE WEDDING JOURNAL',
        cardRadiusClass: 'rounded-none',
        familyCardClass: 'rounded-none border-2',
        galleryItemRadiusClass: 'rounded-none',
        badgePillClass: 'rounded-none uppercase tracking-[0.26em]',
      };
    case 'imperial-royal':
      return {
        heroVariantLabel: 'SONG HỶ LÂM MÔN',
        cardRadiusClass: 'rounded-t-[36px] rounded-b-2xl',
        familyCardClass: 'rounded-t-[44px] rounded-b-2xl border-2',
        galleryItemRadiusClass: 'rounded-t-full rounded-b-xl',
        badgePillClass: 'rounded-full uppercase tracking-[0.24em]',
      };
    case 'architectural-arch':
      return {
        heroVariantLabel: 'THE WEDDING ARCHIVE',
        cardRadiusClass: 'rounded-t-[48px] rounded-b-3xl',
        familyCardClass: 'rounded-t-[52px] rounded-b-3xl',
        galleryItemRadiusClass: 'rounded-t-full rounded-b-2xl',
        badgePillClass: 'rounded-full uppercase tracking-[0.24em]',
      };
    case 'botanical-garden':
      return {
        heroVariantLabel: 'GARDEN ROMANCE',
        cardRadiusClass: 'rounded-[32px]',
        familyCardClass: 'rounded-[32px]',
        galleryItemRadiusClass: 'rounded-3xl',
        badgePillClass: 'rounded-full tracking-[0.2em]',
      };
    case 'gala-cinema':
      return {
        heroVariantLabel: 'GALA PREMIERE • NIGHT',
        cardRadiusClass: 'rounded-2xl',
        familyCardClass: 'rounded-2xl backdrop-blur-md',
        galleryItemRadiusClass: 'rounded-xl',
        badgePillClass: 'rounded-full uppercase tracking-[0.28em]',
      };
    case 'chibi-kawaii':
      return {
        heroVariantLabel: 'CHIBI LOVE EDITION ♡',
        cardRadiusClass: 'rounded-3xl',
        familyCardClass: 'rounded-3xl border-2 border-dashed shadow-[4px_4px_0_rgba(244,63,94,0.16)]',
        galleryItemRadiusClass: 'rounded-3xl',
        badgePillClass: 'rounded-full font-bold tracking-wider',
      };
    case 'anime-manga':
      return {
        heroVariantLabel: 'CHAPTER 01 • OUR STORY',
        cardRadiusClass: 'rounded-2xl',
        familyCardClass: 'rounded-2xl border-2 shadow-[4px_4px_0_rgba(236,72,153,0.22)]',
        galleryItemRadiusClass: 'rounded-2xl',
        badgePillClass: 'rounded-lg font-extrabold uppercase tracking-wider',
      };
    case 'genz-y2k':
      return {
        heroVariantLabel: '★ Y2K WEDDING TOUR ★',
        cardRadiusClass: 'rounded-3xl',
        familyCardClass: 'rounded-3xl border border-[#FF3D9A]/50 shadow-[0_0_24px_rgba(255,61,154,0.18)]',
        galleryItemRadiusClass: 'rounded-2xl',
        badgePillClass: 'rounded-full font-bold uppercase tracking-[0.22em]',
      };
    case 'birthday-party':
      return {
        heroVariantLabel: 'HAPPY BIRTHDAY PARTY 🎂',
        cardRadiusClass: 'rounded-[30px]',
        familyCardClass: 'rounded-[30px] border-2 shadow-md',
        galleryItemRadiusClass: 'rounded-2xl',
        badgePillClass: 'rounded-full font-bold uppercase tracking-[0.2em]',
      };
    case 'birthday-luxury':
      return {
        heroVariantLabel: 'BIRTHDAY GALA • VIP EDITION',
        cardRadiusClass: 'rounded-3xl',
        familyCardClass: 'rounded-3xl border backdrop-blur-md',
        galleryItemRadiusClass: 'rounded-2xl',
        badgePillClass: 'rounded-full font-bold uppercase tracking-[0.26em]',
      };
  }
}
