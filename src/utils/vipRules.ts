import { ALL_SEED_CARDS, FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { ThemeId, WeddingCardData } from '../types/wedding';

export function shouldShowWatermark(
  card: Pick<WeddingCardData, 'isVip' | 'hideBranding'>
): boolean {
  return !(Boolean(card.isVip) && Boolean(card.hideBranding));
}

/**
 * Returns true only when rendering an official catalog preview / built-in seed card
 * (NOT a real customer card or edited draft where empty fields must stay blank/neutral).
 */
export function isCatalogDemoCard(
  card: Pick<WeddingCardData, 'slug'>,
  isCatalogPreview?: boolean,
  isPreview?: boolean
): boolean {
  if (isCatalogPreview) return true;
  if (isPreview) return false;
  return Boolean(card.slug && ALL_SEED_CARDS[card.slug]);
}

export const VIP_ONLY_THEME_IDS = new Set<ThemeId>([
  'royal-crimson',
  'midnight-velvet',
  'monochrome-noir',
  'genz-y2k-pop',
]);

const LEGACY_VIP_TEMPLATE_NAMES = new Set<string>(
  [
    'Tạp Chí Ảnh Polaroid - Kem',
    'Chữ Vàng Nền Đỏ - Tối Giản',
    'Truyền thống Đỏ Nhung & Vàng Son',
    'Dạ tiệc Đêm Sao & Vàng Kim',
    'Tạp Chí Đen Trắng Hiện Đại',
    'Gen Z Y2K Neon & Hologram',
  ].map((n) => n.trim().toLowerCase())
);

const FREE_EXEMPT_ROYAL_LAYOUTS = new Set<string>([
  'vn-do-hong-gap-ba',
  'vn-vu-quy-hoa-hong',
  'vn-ao-dai-do-son',
  'vn-hoa-mai-nam-bo',
  'vn-do-ruou-khung-da-giac-hoa-hong',
]);

const FREE_EXEMPT_ROYAL_NAMES = new Set<string>(
  [
    'Hồng Nhung Gập Ba - Hạnh Phúc Viên Mãn',
    'Vu Quy Hoa Hồng Đỏ - Thiệp Gập Song Hỷ',
    'Áo Dài Đỏ Son - Bố Cục Hai Cột Cổ Điển',
    'Vu Quy Hoa Mai Vàng - Rộn Ràng Nam Bộ',
    'Hoa Hồng Đỏ Rượu — Khung Đa Giác Vàng Hồng',
  ].map((n) => n.trim().toLowerCase())
);

export function isVipOnlyTheme(themeId?: ThemeId | string | null): boolean {
  if (!themeId || typeof themeId !== 'string') return false;
  return VIP_ONLY_THEME_IDS.has(themeId.trim().toLowerCase() as ThemeId);
}

export function isVipTemplateName(templateName?: string | null): boolean {
  if (!templateName || typeof templateName !== 'string') return false;
  const normalized = templateName.trim().toLowerCase();
  if (LEGACY_VIP_TEMPLATE_NAMES.has(normalized)) return true;
  return FULL_TEMPLATE_CATALOG.some(
    (tpl) => tpl.isVip && tpl.name.trim().toLowerCase() === normalized
  );
}

export function getCardVipRestriction(
  card: Pick<
    WeddingCardData,
    'templateName' | 'themeId' | 'hideBranding' | 'music' | 'gallery' | 'customDesign'
  >,
  options?: { ignoreHideBranding?: boolean }
): string | null {
  if (isVipTemplateName(card.templateName)) {
    return `mẫu thiệp VIP "${card.templateName.trim()}"`;
  }
  const coverLayout = card.customDesign?.coverLayout?.trim().toLowerCase() || '';
  const normalizedName = card.templateName?.trim().toLowerCase() || '';
  const normalizedThemeId = (card.themeId || '').trim().toLowerCase();
  const isFreeExemptRoyal =
    normalizedThemeId === 'royal-crimson' &&
    (FREE_EXEMPT_ROYAL_NAMES.has(normalizedName) ||
      (Boolean(coverLayout) && FREE_EXEMPT_ROYAL_LAYOUTS.has(coverLayout)));

  if (isVipOnlyTheme(normalizedThemeId) && !isFreeExemptRoyal) {
    return 'phong cách màu VIP';
  }
  if (!options?.ignoreHideBranding && Boolean(card.hideBranding)) {
    return 'tính năng xóa logo thương hiệu';
  }
  if (Boolean(card.music?.customAudioUrl) || card.music?.trackId === 'custom') {
    return 'nhạc nền MP3 tải lên riêng';
  }
  if (Array.isArray(card.gallery) && card.gallery.length > 6) {
    return 'album hơn 6 ảnh cưới';
  }
  if (card.customDesign?.vipVideoUrl?.trim()) {
    return 'nhúng Video Pre-Wedding VIP';
  }
  if (card.customDesign?.vipEffect && card.customDesign.vipEffect !== 'auto') {
    return 'hiệu ứng rơi độc quyền VIP';
  }
  if (
    Array.isArray(card.customDesign?.vipDressCode?.colors) &&
    card.customDesign.vipDressCode.colors.length > 0
  ) {
    return 'bảng màu Dress Code VIP';
  }
  if (card.customDesign?.vipPasscode?.trim()) {
    return 'khóa thiệp riêng tư bằng mã PIN VIP';
  }
  return null;
}
