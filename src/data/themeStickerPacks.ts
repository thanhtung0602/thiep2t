import { FULL_TEMPLATE_CATALOG } from './templateCatalog';
import { TemplateCoverLayout, WeddingCardData } from '../types/wedding';
import { CardVisualStyle, resolveCardVisualStyle } from '../utils/cardDesignSystem';

export type HeroCharacterFrame =
  | 'none'
  | 'robocat-door'
  | 'pirate-wanted'
  | 'forest-spirit'
  | 'magic-moon'
  | 'electric-card'
  | 'cartoon-birthday';

export interface ThemeStickerPack {
  id: string;
  label: string;
  heroFrame: HeroCharacterFrame;
  /** Primary transparent die-cut WebP sticker (never replaced when user changes photos) */
  primarySticker?: string;
  /** Secondary transparent die-cut WebP sticker or character seal */
  secondarySticker?: string;
  /** Whether secondarySticker is a rectangular/circular scene photo needing medallion framing */
  secondaryIsMedallion?: boolean;
  /** Sticker shown in Couple / Story / Gift body sections */
  bodySticker?: string;
  /** Secondary body sticker for variety across sections */
  giftSticker?: string;
  /** Short playful caption pill matching the theme */
  accentBadge?: string;
}

export const STICKER_IMG = {
  robocat: '/images/stickers/sticker-robocat.webp',
  robocatDoor: '/images/stickers/sticker-robocat-door.webp',
  pirateHat: '/images/stickers/sticker-pirate-hat.webp',
  forestSpirit: '/images/stickers/sticker-forest-spirit.webp',
  electricMascot: '/images/stickers/sticker-electric-mascot.webp',
  magicMoon: '/images/stickers/sticker-magic-moon.webp',
  bdayRobocat: '/images/stickers/sticker-bday-robocat.webp',
  weddingChibi: '/images/stickers/sticker-wedding-chibi.webp',
  pirateMedallion: '/images/templates/cartoon-pirate.jpg',
} as const;

const COVER_LAYOUT_STICKER_PACKS: Partial<Record<TemplateCoverLayout, ThemeStickerPack>> = {
  'cartoon-robocat-door': {
    id: 'pack-robocat',
    label: 'Mèo Máy Cánh Cửa Hạnh Phúc',
    heroFrame: 'robocat-door',
    primarySticker: STICKER_IMG.robocat,
    secondarySticker: STICKER_IMG.robocatDoor,
    bodySticker: STICKER_IMG.robocat,
    giftSticker: STICKER_IMG.robocatDoor,
    accentBadge: '🔔 Cánh Cửa Hạnh Phúc',
  },
  'cartoon-pirate-wanted': {
    id: 'pack-pirate',
    label: 'Hải Tặc Mũ Rơm WANTED',
    heroFrame: 'pirate-wanted',
    primarySticker: STICKER_IMG.pirateHat,
    secondarySticker: STICKER_IMG.pirateMedallion,
    secondaryIsMedallion: true,
    bodySticker: STICKER_IMG.pirateHat,
    giftSticker: STICKER_IMG.pirateHat,
    accentBadge: '⚓ Đại Hải Trình Tình Yêu',
  },
  'cartoon-forest-spirit': {
    id: 'pack-forest-spirit',
    label: 'Khu Rừng Thần Tiên Ghibli',
    heroFrame: 'forest-spirit',
    primarySticker: STICKER_IMG.forestSpirit,
    secondarySticker: STICKER_IMG.magicMoon,
    bodySticker: STICKER_IMG.forestSpirit,
    giftSticker: STICKER_IMG.forestSpirit,
    accentBadge: '🍃 Khu Rừng Thần Tiên',
  },
  'cartoon-magic-moon': {
    id: 'pack-magic-moon',
    label: 'Ánh Trăng Phép Thuật',
    heroFrame: 'magic-moon',
    primarySticker: STICKER_IMG.magicMoon,
    bodySticker: STICKER_IMG.magicMoon,
    giftSticker: STICKER_IMG.magicMoon,
    accentBadge: '🌙 Ánh Trăng Phép Thuật',
  },
  'cartoon-electric-cute': {
    id: 'pack-electric-cute',
    label: 'Cặp Đôi Điện Quang',
    heroFrame: 'electric-card',
    primarySticker: STICKER_IMG.electricMascot,
    bodySticker: STICKER_IMG.electricMascot,
    giftSticker: STICKER_IMG.electricMascot,
    accentBadge: '⚡ Love Card • HP 9999',
  },
  'cartoon-birthday-party': {
    id: 'pack-cartoon-birthday',
    label: 'Sinh Nhật Mèo Máy & Bánh Kem',
    heroFrame: 'cartoon-birthday',
    primarySticker: STICKER_IMG.bdayRobocat,
    secondarySticker: STICKER_IMG.robocat,
    bodySticker: STICKER_IMG.bdayRobocat,
    giftSticker: STICKER_IMG.robocat,
    accentBadge: '🎂 Tiệc Mèo Máy Vui Nhộn',
  },
  'chibi-tea-ceremony': {
    id: 'pack-chibi-aodai',
    label: 'Chibi Áo Dài Lễ Gia Tiên',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.weddingChibi,
    bodySticker: STICKER_IMG.weddingChibi,
    giftSticker: STICKER_IMG.weddingChibi,
    accentBadge: '囍 Lễ Thành Hôn Áo Dài',
  },
  'chibi-couple-sticker': {
    id: 'pack-chibi-couple',
    label: 'Chibi Cặp Đôi Siêu Cưng',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.weddingChibi,
    secondarySticker: STICKER_IMG.electricMascot,
    bodySticker: STICKER_IMG.weddingChibi,
    giftSticker: STICKER_IMG.electricMascot,
    accentBadge: '♡ Chốt Đơn Trọn Đời',
  },
  'birthday-kids-chibi': {
    id: 'pack-bday-kids',
    label: 'Sinh Nhật Bé Yêu Chibi',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.bdayRobocat,
    bodySticker: STICKER_IMG.bdayRobocat,
    giftSticker: STICKER_IMG.robocat,
    accentBadge: '🎈 Sinh Nhật Bé Yêu',
  },
  'anime-sakura-sky': {
    id: 'pack-anime-sakura',
    label: 'Anime Bầu Trời Anh Đào',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.magicMoon,
    bodySticker: STICKER_IMG.magicMoon,
    giftSticker: STICKER_IMG.magicMoon,
    accentBadge: '🌸 Sakura Anime Edition',
  },
  'genz-ig-story': {
    id: 'pack-ig-story',
    label: 'Gen Z Story Check-in',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.robocat,
    bodySticker: STICKER_IMG.robocat,
    giftSticker: STICKER_IMG.electricMascot,
    accentBadge: '📍 Check-in Ngày Cưới',
  },
  'webtoon-pastel-chat': {
    id: 'pack-webtoon-chat',
    label: 'Webtoon Khung Chat',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.electricMascot,
    bodySticker: STICKER_IMG.electricMascot,
    giftSticker: STICKER_IMG.weddingChibi,
    accentBadge: '💌 Webtoon Tình Đầu',
  },
  'manga-panel-story': {
    id: 'pack-manga-panel',
    label: 'Manga Truyện Tranh',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.pirateHat,
    bodySticker: STICKER_IMG.magicMoon,
    giftSticker: STICKER_IMG.robocat,
    accentBadge: '⚡ Manga Chapter 01',
  },
  'genz-vinyl-playlist': {
    id: 'pack-vinyl-playlist',
    label: 'Playlist Tình Yêu',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.magicMoon,
    bodySticker: STICKER_IMG.magicMoon,
    giftSticker: STICKER_IMG.electricMascot,
    accentBadge: '♪ Now Playing Love',
  },
};

const STYLE_FALLBACK_PACKS: Partial<Record<CardVisualStyle, ThemeStickerPack>> = {
  'imperial-royal': {
    id: 'pack-royal-viet',
    label: 'Hoàng Gia Song Hỷ',
    heroFrame: 'none',
    bodySticker: STICKER_IMG.weddingChibi,
    giftSticker: STICKER_IMG.weddingChibi,
  },
  'chibi-kawaii': {
    id: 'pack-chibi-default',
    label: 'Chibi Kawaii',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.weddingChibi,
    bodySticker: STICKER_IMG.weddingChibi,
    giftSticker: STICKER_IMG.electricMascot,
  },
  'anime-manga': {
    id: 'pack-anime-default',
    label: 'Anime Sakura',
    heroFrame: 'none',
    primarySticker: STICKER_IMG.magicMoon,
    bodySticker: STICKER_IMG.magicMoon,
    giftSticker: STICKER_IMG.magicMoon,
  },
  'birthday-party': {
    id: 'pack-bday-default',
    label: 'Birthday Party',
    heroFrame: 'none',
    bodySticker: STICKER_IMG.bdayRobocat,
    giftSticker: STICKER_IMG.bdayRobocat,
  },
};

export function resolveThemeStickerPack(
  card: Pick<WeddingCardData, 'templateName' | 'themeId'>
): ThemeStickerPack | null {
  const matched = FULL_TEMPLATE_CATALOG.find((tpl) => tpl.name === card.templateName);
  if (matched && COVER_LAYOUT_STICKER_PACKS[matched.coverLayout]) {
    return COVER_LAYOUT_STICKER_PACKS[matched.coverLayout] || null;
  }
  const style = resolveCardVisualStyle(card.templateName, card.themeId);
  return STYLE_FALLBACK_PACKS[style] || null;
}

export function getStickerPackByCoverLayout(
  layout: TemplateCoverLayout
): ThemeStickerPack | undefined {
  return COVER_LAYOUT_STICKER_PACKS[layout];
}
