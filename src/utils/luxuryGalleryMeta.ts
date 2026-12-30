import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { TemplateItem } from '../types/wedding';

export type LuxuryCategoryId =
  | 'all'
  | 'traditional'
  | 'modern'
  | 'luxury'
  | 'floral'
  | 'minimal'
  | 'photo'
  | 'vip'
  | 'free';

export type LuxuryColorFilter =
  | 'all'
  | 'ivory-gold'
  | 'crimson'
  | 'botanical-blue'
  | 'pastel-blush'
  | 'dark-gala'
  | 'vibrant-pop';

export type LuxuryLayoutFilter =
  | 'all'
  | 'arch-heritage'
  | 'editorial-minimal'
  | 'photo-cinema'
  | 'creative-fold';

export type LuxuryStyleFilter =
  | 'all'
  | 'traditional'
  | 'modern'
  | 'floral'
  | 'luxury-dark'
  | 'destination'
  | 'genz-anime';

export type LuxuryCardTypeFilter = 'all' | 'wedding' | 'birthday';
export type LuxuryTierFilter = 'all' | 'free' | 'vip';
export type LuxurySortOption = 'featured' | 'newest' | 'popular' | 'name-asc';

export interface LuxuryTemplateMetadata {
  code: string;
  catalogIndex: number;
  colorGroup: Exclude<LuxuryColorFilter, 'all'>;
  layoutGroup: Exclude<LuxuryLayoutFilter, 'all'>;
  hasWeddingPhoto: boolean;
  isMinimal: boolean;
  isFloral: boolean;
  isLuxury: boolean;
  isBirthday: boolean;
  isNew: boolean;
  popularityScore: number;
  displayCategory: string;
}

export const LUXURY_CATEGORY_TABS: { id: LuxuryCategoryId; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'traditional', label: 'Truyền thống' },
  { id: 'modern', label: 'Hiện đại' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'floral', label: 'Hoa lá' },
  { id: 'minimal', label: 'Tối giản' },
  { id: 'photo', label: 'Có ảnh cưới' },
  { id: 'vip', label: 'Thiệp VIP' },
  { id: 'free', label: 'Thiệp Free' },
];

export const LUXURY_COLOR_OPTIONS: {
  id: LuxuryColorFilter;
  label: string;
  swatch: string;
}[] = [
  { id: 'all', label: 'Tất cả màu', swatch: 'linear-gradient(135deg,#F7F4ED,#C6A35B)' },
  { id: 'ivory-gold', label: 'Kem & Vàng', swatch: '#DFC79A' },
  { id: 'crimson', label: 'Đỏ Son', swatch: '#A61C28' },
  { id: 'botanical-blue', label: 'Xanh Lá / Biển', swatch: '#52796F' },
  { id: 'pastel-blush', label: 'Hồng Pastel', swatch: '#E8A8B8' },
  { id: 'dark-gala', label: 'Đen / Dạ Tiệc', swatch: '#1F2433' },
  { id: 'vibrant-pop', label: 'Sắc Màu Trẻ Trung', swatch: '#EC4899' },
];

export const LUXURY_LAYOUT_OPTIONS: { id: LuxuryLayoutFilter; label: string }[] = [
  { id: 'all', label: 'Mọi bố cục' },
  { id: 'arch-heritage', label: 'Khung vòm & Di sản' },
  { id: 'editorial-minimal', label: 'Tạp chí & Tối giản' },
  { id: 'photo-cinema', label: 'Toàn ảnh & Điện ảnh' },
  { id: 'creative-fold', label: 'Xếp gập & Sáng tạo' },
];

export const LUXURY_STYLE_OPTIONS: { id: LuxuryStyleFilter; label: string }[] = [
  { id: 'all', label: 'Mọi phong cách' },
  { id: 'traditional', label: 'Truyền thống Việt' },
  { id: 'modern', label: 'Hiện đại' },
  { id: 'floral', label: 'Sân vườn & Hoa lá' },
  { id: 'luxury-dark', label: 'Dạ tiệc Luxury' },
  { id: 'destination', label: 'Biển & Du lịch' },
  { id: 'genz-anime', label: 'Gen Z • Chibi • Anime' },
];

export const LUXURY_SORT_OPTIONS: { id: LuxurySortOption; label: string }[] = [
  { id: 'featured', label: 'Nổi bật' },
  { id: 'newest', label: 'Mới nhất' },
  { id: 'popular', label: 'Được yêu thích' },
  { id: 'name-asc', label: 'Tên A-Z' },
];

function inferColorGroup(tpl: TemplateItem): Exclude<LuxuryColorFilter, 'all'> {
  const layout = tpl.coverLayout;
  const theme = tpl.themeId;
  if (
    layout.includes('navy') ||
    layout.includes('santorini') ||
    layout.includes('royal-blue') ||
    layout.includes('trau-cau') ||
    layout.includes('sage') ||
    layout.includes('olive') ||
    layout.includes('tropical') ||
    layout.includes('tre-ngoc') ||
    layout.includes('luc-bao') ||
    theme === 'ocean-azure' ||
    theme === 'garden-floral'
  ) {
    return 'botanical-blue';
  }
  if (
    layout.includes('crimson') ||
    layout.includes('do-hong') ||
    layout.includes('do-ruou') ||
    layout.includes('vu-quy') ||
    layout.includes('ao-dai') ||
    layout.includes('song-hy') ||
    theme === 'royal-crimson'
  ) {
    return 'crimson';
  }
  if (
    layout.includes('mau-don') ||
    layout.includes('sen-hong') ||
    layout.includes('hong-dao') ||
    layout.includes('lavender') ||
    layout.includes('peach') ||
    layout.includes('rose') ||
    layout.includes('sakura') ||
    theme === 'lotus-pastel' ||
    theme === 'anime-sakura'
  ) {
    return 'pastel-blush';
  }
  if (
    theme === 'midnight-velvet' ||
    theme === 'monochrome-noir' ||
    layout.includes('midnight') ||
    layout.includes('noir') ||
    layout.includes('son-mai') ||
    layout.includes('cung-dinh')
  ) {
    return 'dark-gala';
  }
  if (theme === 'genz-y2k-pop' || theme === 'chibi-pastel') {
    return 'vibrant-pop';
  }
  return 'ivory-gold';
}

function inferLayoutGroup(tpl: TemplateItem): Exclude<LuxuryLayoutFilter, 'all'> {
  const layout = tpl.coverLayout;
  if (
    layout.includes('arch') ||
    layout.includes('dong-son') ||
    layout.includes('cung-dinh') ||
    layout.includes('cuon-thu') ||
    layout.includes('duyen-tram-nam') ||
    layout.includes('heritage')
  ) {
    return 'arch-heritage';
  }
  if (
    layout.includes('minimal') ||
    layout.includes('newspaper') ||
    layout.includes('split-vertical') ||
    layout.includes('window-frame') ||
    layout.includes('glass-blur')
  ) {
    return 'editorial-minimal';
  }
  if (
    layout.includes('film') ||
    layout.includes('polaroid') ||
    layout.includes('midnight') ||
    layout.includes('golden-circle') ||
    layout.includes('coffee') ||
    layout.includes('ribbon')
  ) {
    return 'photo-cinema';
  }
  return 'creative-fold';
}

const META_MAP = new Map<string, LuxuryTemplateMetadata>();

FULL_TEMPLATE_CATALOG.forEach((tpl, idx) => {
  const textBlob = `${tpl.name} ${tpl.subtitle} ${tpl.tags.join(' ')} ${tpl.coverLayout}`.toLowerCase();
  const isBirthday = tpl.category === 'birthday';
  const isFloral =
    tpl.category === 'floral' ||
    /hoa|sen|mẫu đơn|bách hợp|đào|mai|vườn|lá|sakura|lavender|botanical|palm|trầu cau/.test(
      textBlob
    );
  const isMinimal =
    tpl.category === 'modern' ||
    /tối giản|minimal|tinh khôi|kem sữa|monochrome|glass|trắng/.test(textBlob);
  const isLuxury =
    tpl.category === 'luxury-dark' ||
    Boolean(tpl.isVip) ||
    /luxury|hoàng gia|dạ tiệc|sơn mài|cung đình|champagne|vàng/.test(textBlob);
  const hasWeddingPhoto =
    !isBirthday &&
    Boolean(tpl.previewImage) &&
    !/cartoon-/.test(tpl.coverLayout);
  const isNew = tpl.badge === 'Mới' || tpl.coverLayout.startsWith('vn-');
  const popularityScore =
    (tpl.badge === 'Phổ biến' || tpl.badge === 'Bán chạy' ? 40 : 0) +
    (tpl.badge === 'Mới' ? 30 : 0) +
    (tpl.isVip ? 18 : 12) +
    Math.max(0, FULL_TEMPLATE_CATALOG.length - idx);

  const displayCategory =
    tpl.categoryLabel === 'Phong cách cổ điển' ||
    tpl.categoryLabel === 'Phong cách đơn giản' ||
    tpl.categoryLabel === 'Phong cách hiện đại' ||
    tpl.categoryLabel === 'Kính mờ tinh khôi' ||
    tpl.categoryLabel === 'Tranh minh họa cổ tích' ||
    tpl.coverLayout === 'vn-hoang-gia-do-ruou' ||
    tpl.coverLayout === 'vn-luc-bao-vang-dong' ||
    tpl.coverLayout === 'vn-hong-dao-anh-nhu' ||
    tpl.coverLayout === 'vn-hien-dai-ky-uc-film' ||
    tpl.coverLayout === 'vn-hien-dai-bo-bien-xanh' ||
    tpl.coverLayout === 'vn-hien-dai-dia-than-tinh-yeu' ||
    tpl.coverLayout === 'vn-canh-luon-tinh-khoi' ||
    tpl.coverLayout === 'vn-kinh-mo-rung-thong' ||
    tpl.coverLayout === 'vn-kinh-mo-hoang-hon' ||
    tpl.coverLayout === 'vn-doi-thien-nga-rococo' ||
    tpl.coverLayout === 'vn-lua-trang-hoa-bi' ||
    tpl.coverLayout === 'vn-thiep-giay-lua-ngoc-trai' ||
    tpl.coverLayout === 'vn-thiep-olive-dia-than' ||
    tpl.coverLayout === 'vn-nhung-do-hop-nhan-3d' ||
    tpl.coverLayout === 'vn-vuon-hong-nang-mai' ||
    tpl.coverLayout === 'vn-vom-hoa-hong-dao-anh-kim' ||
    tpl.coverLayout === 'vn-thach-anh-ngoc-trai-cam-thach' ||
    tpl.coverLayout === 'vn-do-ruou-khung-da-giac-hoa-hong' ||
    tpl.coverLayout === 'vn-no-lua-trang-co-hoa-toi-gian' ||
    tpl.coverLayout === 'vn-bao-cuoi-the-wedding-post' ||
    tpl.coverLayout === 'vn-hong-phan-co-dau-mau-nuoc' ||
    tpl.coverLayout === 'vn-hong-dao-hoa-anemone-luc-giac' ||
    tpl.coverLayout === 'vn-kraft-day-day-we-say-yes' ||
    tpl.coverLayout === 'vn-khien-hoang-gia-tua-rua-lua' ||
    tpl.coverLayout === 'vn-ngoc-trai-anh-nang-save-our-date' ||
    tpl.coverLayout === 'vn-lua-nang-nhan-kim-cuong' ||
    tpl.coverLayout === 'vn-so-tay-ve-tay-lets-get-married' ||
    tpl.coverLayout === 'vn-o-liu-nhung-do-italian-old-money' ||
    tpl.coverLayout === 'vn-to-duyen-xanh-hoa-rum-lua'
      ? tpl.categoryLabel
      : isBirthday
        ? 'Sinh nhật'
        : tpl.category === 'traditional'
          ? 'Truyền thống'
          : tpl.category === 'luxury-dark'
            ? 'Luxury'
            : tpl.category === 'floral'
              ? 'Hoa lá'
              : tpl.category === 'modern'
                ? 'Hiện đại'
                : tpl.category === 'destination'
                  ? 'Biển & Du lịch'
                  : 'Gen Z & Sáng tạo';

  META_MAP.set(tpl.id, {
    code: `T2T-${String(idx + 1).padStart(3, '0')}`,
    catalogIndex: idx,
    colorGroup: inferColorGroup(tpl),
    layoutGroup: inferLayoutGroup(tpl),
    hasWeddingPhoto,
    isMinimal,
    isFloral,
    isLuxury,
    isBirthday,
    isNew,
    popularityScore,
    displayCategory,
  });
});

export function getLuxuryTemplateMeta(tpl: TemplateItem): LuxuryTemplateMetadata {
  const existing = META_MAP.get(tpl.id);
  if (existing) return existing;
  return {
    code: 'T2T-000',
    catalogIndex: 999,
    colorGroup: 'ivory-gold',
    layoutGroup: 'editorial-minimal',
    hasWeddingPhoto: true,
    isMinimal: true,
    isFloral: false,
    isLuxury: Boolean(tpl.isVip),
    isBirthday: tpl.category === 'birthday',
    isNew: false,
    popularityScore: 10,
    displayCategory: tpl.categoryLabel,
  };
}

export function matchesLuxuryCategory(
  tpl: TemplateItem,
  category: LuxuryCategoryId
): boolean {
  if (category === 'all') return true;
  const meta = getLuxuryTemplateMeta(tpl);
  switch (category) {
    case 'traditional':
      return tpl.category === 'traditional';
    case 'modern':
      return tpl.category === 'modern';
    case 'luxury':
      return meta.isLuxury;
    case 'floral':
      return meta.isFloral;
    case 'minimal':
      return meta.isMinimal;
    case 'photo':
      return meta.hasWeddingPhoto;
    case 'vip':
      return Boolean(tpl.isVip);
    case 'free':
      return !tpl.isVip;
    default:
      return true;
  }
}

export const FAVORITE_TEMPLATES_STORAGE_KEY = 'thiep2t_favorite_templates_v1';

export function readFavoriteTemplateIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(FAVORITE_TEMPLATES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is string => typeof id === 'string')
      : [];
  } catch {
    return [];
  }
}

export function writeFavoriteTemplateIds(ids: string[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(FAVORITE_TEMPLATES_STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Ignore storage quota errors
  }
}
