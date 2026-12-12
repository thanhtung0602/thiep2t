import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { ThemeId, WeddingCardData } from '../types/wedding';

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

export function isVipOnlyTheme(themeId?: ThemeId | string | null): boolean {
  if (!themeId) return false;
  return VIP_ONLY_THEME_IDS.has(themeId as ThemeId);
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
  options?: { previewVip?: boolean }
): string | null {
  if (isVipTemplateName(card.templateName)) {
    return `mẫu thiệp VIP "${card.templateName.trim()}"`;
  }
  if (isVipOnlyTheme(card.themeId)) {
    return 'phong cách màu VIP';
  }
  if (options?.previewVip) {
    return 'chế độ giao diện VIP Độc Bản';
  }
  if (Boolean(card.hideBranding)) {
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
