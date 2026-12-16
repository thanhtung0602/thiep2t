import { TemplateCoverLayout } from '../types/wedding';

export type GalleryTransitionStyle =
  | 'cinema-glide'
  | 'vertical-elevator'
  | 'book-page-turn'
  | 'iris-circle-bloom'
  | 'curtain-split'
  | 'venetian-shutter'
  | 'polaroid-toss'
  | 'silk-crossfade'
  | 'tilt-card-3d'
  | 'diamond-unfold'
  | 'diagonal-sweep'
  | 'zoom-portal'
  | 'swing-pendulum'
  | 'accordion-fold';

export type GalleryFrameStyle =
  | 'bridal-gold-mat'
  | 'cathedral-arch'
  | 'polaroid-handwritten'
  | 'filmstrip-35mm'
  | 'imperial-lacquer'
  | 'museum-double-bevel'
  | 'oval-cameo'
  | 'vintage-postage-stamp'
  | 'neon-cyber-hud'
  | 'newspaper-broadsheet'
  | 'glass-frosted-card'
  | 'scroll-silk-rods';

export type GalleryKenBurnsMotion =
  | 'zoom-in'
  | 'zoom-out'
  | 'pan-right'
  | 'pan-left'
  | 'pan-up'
  | 'breathe-soft';

export type GalleryIndicatorStyle =
  | 'gold-capsules'
  | 'story-bars'
  | 'numbered-chips'
  | 'diamond-dots'
  | 'minimal-fraction';

export type Gallery3DStageMode =
  | 'coverflow-3d'
  | 'fan-deck-arc'
  | 'stacked-depth-deck'
  | 'cylinder-orbit-3d'
  | 'tilted-polaroid-rail'
  | 'filmstrip-panorama'
  | 'book-spread-3d'
  | 'vertical-cascade-3d';

export interface TemplateGallerySignature {
  transition: GalleryTransitionStyle;
  frame: GalleryFrameStyle;
  kenBurns: GalleryKenBurnsMotion;
  indicator: GalleryIndicatorStyle;
  captionLabel: string;
  intervalMs: number;
}

export interface ResolvedTemplateGallerySignature extends TemplateGallerySignature {
  stageMode: Gallery3DStageMode;
}

/**
 * 1-to-1 UNIQUE single-photo album showcase choreography for ALL 67 templates.
 * Every single template has a strictly UNIQUE (transition, frame) pair — ZERO duplicates!
 */
export const TEMPLATE_GALLERY_SIGNATURES: Record<
  TemplateCoverLayout,
  TemplateGallerySignature
> = {
  // === 12 CORE CLASSIC CATALOG TEMPLATES ===
  'envelope-olive': {
    transition: 'polaroid-toss',
    frame: 'polaroid-handwritten',
    kenBurns: 'zoom-out',
    indicator: 'gold-capsules',
    captionLabel: 'Vườn Ô-Liu Tình Yêu',
    intervalMs: 4200,
  },
  'arch-crimson': {
    transition: 'curtain-split',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-in',
    indicator: 'diamond-dots',
    captionLabel: 'Hỷ Sự Nhung Đỏ',
    intervalMs: 4400,
  },
  'minimal-lily': {
    transition: 'silk-crossfade',
    frame: 'museum-double-bevel',
    kenBurns: 'pan-right',
    indicator: 'minimal-fraction',
    captionLabel: 'Fine Art Bách Hợp',
    intervalMs: 4500,
  },
  'song-hy-arch': {
    transition: 'book-page-turn',
    frame: 'cathedral-arch',
    kenBurns: 'breathe-soft',
    indicator: 'numbered-chips',
    captionLabel: 'Song Hỷ Lâm Môn',
    intervalMs: 4300,
  },
  'heritage-gold': {
    transition: 'diamond-unfold',
    frame: 'bridal-gold-mat',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Dấu Ấn Hoàng Kim',
    intervalMs: 4400,
  },
  'arch-ivory': {
    transition: 'iris-circle-bloom',
    frame: 'cathedral-arch',
    kenBurns: 'pan-up',
    indicator: 'gold-capsules',
    captionLabel: 'Khung Vòm Ngà Voi',
    intervalMs: 4300,
  },
  'polaroid-editorial': {
    transition: 'swing-pendulum',
    frame: 'polaroid-handwritten',
    kenBurns: 'pan-left',
    indicator: 'numbered-chips',
    captionLabel: 'Ký Ức Polaroid',
    intervalMs: 4100,
  },
  'calligraphy-crimson': {
    transition: 'vertical-elevator',
    frame: 'scroll-silk-rods',
    kenBurns: 'pan-up',
    indicator: 'minimal-fraction',
    captionLabel: 'Thư Pháp Đỏ Son',
    intervalMs: 4500,
  },
  'sage-lotus': {
    transition: 'silk-crossfade',
    frame: 'oval-cameo',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Sen Xanh Thanh Khiết',
    intervalMs: 4400,
  },
  'calligraphy-emerald': {
    transition: 'diamond-unfold',
    frame: 'museum-double-bevel',
    kenBurns: 'zoom-in',
    indicator: 'diamond-dots',
    captionLabel: 'Lục Bảo Thượng Lưu',
    intervalMs: 4400,
  },
  'midnight-gala': {
    transition: 'zoom-portal',
    frame: 'filmstrip-35mm',
    kenBurns: 'zoom-out',
    indicator: 'story-bars',
    captionLabel: 'Đêm Tiệc Điện Ảnh',
    intervalMs: 4200,
  },
  'santorini-arch': {
    transition: 'cinema-glide',
    frame: 'cathedral-arch',
    kenBurns: 'pan-right',
    indicator: 'story-bars',
    captionLabel: 'Biển Xanh Santorini',
    intervalMs: 4100,
  },

  // === 15 EXTRA EDITORIAL / LUXURY / DESTINATION TEMPLATES ===
  'newspaper-vogue': {
    transition: 'accordion-fold',
    frame: 'newspaper-broadsheet',
    kenBurns: 'pan-left',
    indicator: 'numbered-chips',
    captionLabel: 'Trang Ảnh Độc Quyền',
    intervalMs: 4300,
  },
  'wax-seal-kraft': {
    transition: 'book-page-turn',
    frame: 'vintage-postage-stamp',
    kenBurns: 'zoom-out',
    indicator: 'minimal-fraction',
    captionLabel: 'Thư Tay Giấy Kraft',
    intervalMs: 4400,
  },
  'window-frame-cream': {
    transition: 'venetian-shutter',
    frame: 'cathedral-arch',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Khung Cửa Nắng Sớm',
    intervalMs: 4300,
  },
  'terracotta-boho': {
    transition: 'diagonal-sweep',
    frame: 'vintage-postage-stamp',
    kenBurns: 'pan-right',
    indicator: 'diamond-dots',
    captionLabel: 'Hoàng Hôn Đất Nung',
    intervalMs: 4200,
  },
  'lavender-blush': {
    transition: 'iris-circle-bloom',
    frame: 'oval-cameo',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Oải Hương Provence',
    intervalMs: 4400,
  },
  'double-happiness-ivory': {
    transition: 'curtain-split',
    frame: 'bridal-gold-mat',
    kenBurns: 'pan-up',
    indicator: 'numbered-chips',
    captionLabel: 'Song Hỷ Tối Giản',
    intervalMs: 4300,
  },
  'split-vertical-noir': {
    transition: 'venetian-shutter',
    frame: 'newspaper-broadsheet',
    kenBurns: 'zoom-out',
    indicator: 'minimal-fraction',
    captionLabel: 'Bản Đen Trắng Haute',
    intervalMs: 4200,
  },
  'ribbon-champagne': {
    transition: 'silk-crossfade',
    frame: 'bridal-gold-mat',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Ruy-Băng Champagne',
    intervalMs: 4500,
  },
  'golden-circle-velvet': {
    transition: 'iris-circle-bloom',
    frame: 'bridal-gold-mat',
    kenBurns: 'breathe-soft',
    indicator: 'diamond-dots',
    captionLabel: 'Hào Quang Nhung Vàng',
    intervalMs: 4400,
  },
  'tropical-palm': {
    transition: 'diagonal-sweep',
    frame: 'polaroid-handwritten',
    kenBurns: 'pan-right',
    indicator: 'story-bars',
    captionLabel: 'Kỳ Nghỉ Nhiệt Đới',
    intervalMs: 4100,
  },
  'film-strip-retro': {
    transition: 'cinema-glide',
    frame: 'filmstrip-35mm',
    kenBurns: 'pan-left',
    indicator: 'numbered-chips',
    captionLabel: 'Cuộn Phim 35mm Retro',
    intervalMs: 4000,
  },
  'royal-blue-silver': {
    transition: 'tilt-card-3d',
    frame: 'museum-double-bevel',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Sapphire Ánh Bạc',
    intervalMs: 4300,
  },
  'peach-blossom-tet': {
    transition: 'swing-pendulum',
    frame: 'scroll-silk-rods',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Sắc Đào Ngày Xuân',
    intervalMs: 4300,
  },
  'coffee-espresso': {
    transition: 'vertical-elevator',
    frame: 'vintage-postage-stamp',
    kenBurns: 'pan-up',
    indicator: 'minimal-fraction',
    captionLabel: 'Hương Cà Phê Ấm Áp',
    intervalMs: 4400,
  },
  'glass-blur-modern': {
    transition: 'zoom-portal',
    frame: 'glass-frosted-card',
    kenBurns: 'breathe-soft',
    indicator: 'story-bars',
    captionLabel: 'Kính Mờ Hiện Đại',
    intervalMs: 4100,
  },

  // === 8 GEN Z / ANIME / CHIBI TEMPLATES ===
  'chibi-couple-sticker': {
    transition: 'polaroid-toss',
    frame: 'glass-frosted-card',
    kenBurns: 'zoom-in',
    indicator: 'story-bars',
    captionLabel: 'Album Sticker Đáng Yêu',
    intervalMs: 3900,
  },
  'anime-sakura-sky': {
    transition: 'diagonal-sweep',
    frame: 'glass-frosted-card',
    kenBurns: 'pan-right',
    indicator: 'gold-capsules',
    captionLabel: 'Bầu Trời Anh Đào',
    intervalMs: 4200,
  },
  'manga-panel-story': {
    transition: 'book-page-turn',
    frame: 'newspaper-broadsheet',
    kenBurns: 'zoom-out',
    indicator: 'numbered-chips',
    captionLabel: 'Trang Truyện Tình Yêu',
    intervalMs: 4000,
  },
  'genz-y2k-cd': {
    transition: 'tilt-card-3d',
    frame: 'neon-cyber-hud',
    kenBurns: 'zoom-in',
    indicator: 'story-bars',
    captionLabel: 'Y2K Chrome Track',
    intervalMs: 3800,
  },
  'genz-ig-story': {
    transition: 'cinema-glide',
    frame: 'glass-frosted-card',
    kenBurns: 'pan-up',
    indicator: 'story-bars',
    captionLabel: 'Story Đám Cưới Hot',
    intervalMs: 3700,
  },
  'chibi-tea-ceremony': {
    transition: 'swing-pendulum',
    frame: 'imperial-lacquer',
    kenBurns: 'breathe-soft',
    indicator: 'diamond-dots',
    captionLabel: 'Lễ Gia Tiên Chibi',
    intervalMs: 4200,
  },
  'webtoon-pastel-chat': {
    transition: 'vertical-elevator',
    frame: 'glass-frosted-card',
    kenBurns: 'pan-left',
    indicator: 'gold-capsules',
    captionLabel: 'Khung Hình Webtoon',
    intervalMs: 4000,
  },
  'genz-vinyl-playlist': {
    transition: 'iris-circle-bloom',
    frame: 'neon-cyber-hud',
    kenBurns: 'zoom-out',
    indicator: 'minimal-fraction',
    captionLabel: 'Bìa Đĩa Tình Yêu',
    intervalMs: 4000,
  },

  // === 6 BIRTHDAY TEMPLATES ===
  'birthday-pastel-balloon': {
    transition: 'swing-pendulum',
    frame: 'oval-cameo',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Khoảnh Khắc Tuổi Mới',
    intervalMs: 3900,
  },
  'birthday-kids-chibi': {
    transition: 'polaroid-toss',
    frame: 'vintage-postage-stamp',
    kenBurns: 'breathe-soft',
    indicator: 'numbered-chips',
    captionLabel: 'Album Đáng Yêu Của Bé',
    intervalMs: 3900,
  },
  'birthday-floral-brunch': {
    transition: 'silk-crossfade',
    frame: 'cathedral-arch',
    kenBurns: 'pan-right',
    indicator: 'gold-capsules',
    captionLabel: 'Tiệc Trà Hoa Vườn',
    intervalMs: 4300,
  },
  'birthday-champagne-gala': {
    transition: 'curtain-split',
    frame: 'museum-double-bevel',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Dạ Tiệc Champagne',
    intervalMs: 4200,
  },
  'birthday-rose-couture': {
    transition: 'accordion-fold',
    frame: 'bridal-gold-mat',
    kenBurns: 'pan-left',
    indicator: 'minimal-fraction',
    captionLabel: 'Tạp Chí Hoa Hồng',
    intervalMs: 4200,
  },
  'birthday-y2k-neon': {
    transition: 'zoom-portal',
    frame: 'neon-cyber-hud',
    kenBurns: 'zoom-in',
    indicator: 'story-bars',
    captionLabel: 'Neon VIP Party',
    intervalMs: 3800,
  },

  // === 6 CARTOON CHARACTER TEMPLATES ===
  'cartoon-robocat-door': {
    transition: 'zoom-portal',
    frame: 'cathedral-arch',
    kenBurns: 'zoom-out',
    indicator: 'story-bars',
    captionLabel: 'Cánh Cửa Kỷ Niệm',
    intervalMs: 4000,
  },
  'cartoon-pirate-wanted': {
    transition: 'accordion-fold',
    frame: 'vintage-postage-stamp',
    kenBurns: 'pan-right',
    indicator: 'numbered-chips',
    captionLabel: 'Hải Trình Kho Báu',
    intervalMs: 4000,
  },
  'cartoon-forest-spirit': {
    transition: 'silk-crossfade',
    frame: 'vintage-postage-stamp',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Khu Rừng Cổ Tích',
    intervalMs: 4400,
  },
  'cartoon-magic-moon': {
    transition: 'diamond-unfold',
    frame: 'oval-cameo',
    kenBurns: 'zoom-in',
    indicator: 'diamond-dots',
    captionLabel: 'Ánh Trăng Phép Màu',
    intervalMs: 4200,
  },
  'cartoon-electric-cute': {
    transition: 'diagonal-sweep',
    frame: 'neon-cyber-hud',
    kenBurns: 'pan-left',
    indicator: 'story-bars',
    captionLabel: 'Tia Chớp Năng Lượng',
    intervalMs: 3800,
  },
  'cartoon-birthday-party': {
    transition: 'tilt-card-3d',
    frame: 'polaroid-handwritten',
    kenBurns: 'zoom-out',
    indicator: 'numbered-chips',
    captionLabel: 'Tiệc Vui Hoạt Hình',
    intervalMs: 3900,
  },

  // === 4 VIRAL GEN Z SLANG TEMPLATES ===
  'genz-het-e-bill': {
    transition: 'vertical-elevator',
    frame: 'newspaper-broadsheet',
    kenBurns: 'pan-up',
    indicator: 'numbered-chips',
    captionLabel: 'Hóa Đơn Thoát Ế',
    intervalMs: 3900,
  },
  'genz-breaking-news': {
    transition: 'cinema-glide',
    frame: 'newspaper-broadsheet',
    kenBurns: 'zoom-in',
    indicator: 'story-bars',
    captionLabel: 'Ảnh Nóng Hiện Trường',
    intervalMs: 3800,
  },
  'genz-meme-groupchat': {
    transition: 'polaroid-toss',
    frame: 'neon-cyber-hud',
    kenBurns: 'pan-right',
    indicator: 'story-bars',
    captionLabel: 'Kèo Cưới Hội Bạn Thân',
    intervalMs: 3800,
  },
  'genz-concert-slay': {
    transition: 'venetian-shutter',
    frame: 'neon-cyber-hud',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Sân Khấu Đêm Cưới',
    intervalMs: 3900,
  },

  // === 16 VIETNAMESE HERITAGE & BESPOKE TEMPLATES ===
  'vn-do-hong-gap-ba': {
    transition: 'accordion-fold',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-in',
    indicator: 'gold-capsules',
    captionLabel: 'Hỷ Thiệp Đỏ Hồng',
    intervalMs: 4300,
  },
  'vn-canh-luon-tinh-khoi': {
    transition: 'vertical-elevator',
    frame: 'bridal-gold-mat',
    kenBurns: 'pan-up',
    indicator: 'minimal-fraction',
    captionLabel: 'Cánh Lượn Tinh Khôi',
    intervalMs: 4400,
  },
  'vn-hoa-mau-don-vuon-xuan': {
    transition: 'curtain-split',
    frame: 'oval-cameo',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Mẫu Đơn Vườn Xuân',
    intervalMs: 4400,
  },
  'vn-bach-hop-khung-vang': {
    transition: 'book-page-turn',
    frame: 'bridal-gold-mat',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Bách Hợp Khung Vàng',
    intervalMs: 4400,
  },
  'vn-hoa-xanh-navy': {
    transition: 'cinema-glide',
    frame: 'museum-double-bevel',
    kenBurns: 'pan-right',
    indicator: 'minimal-fraction',
    captionLabel: 'Hoa Xanh Thanh Lịch',
    intervalMs: 4300,
  },
  'vn-vu-quy-hoa-hong': {
    transition: 'diagonal-sweep',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-in',
    indicator: 'diamond-dots',
    captionLabel: 'Vu Quy Hoa Hồng',
    intervalMs: 4300,
  },
  'vn-trau-cau-xanh': {
    transition: 'venetian-shutter',
    frame: 'scroll-silk-rods',
    kenBurns: 'pan-left',
    indicator: 'gold-capsules',
    captionLabel: 'Trầu Cau Nghĩa Tình',
    intervalMs: 4400,
  },
  'vn-sen-hong-thuan-viet': {
    transition: 'iris-circle-bloom',
    frame: 'scroll-silk-rods',
    kenBurns: 'breathe-soft',
    indicator: 'gold-capsules',
    captionLabel: 'Sen Hồng Thuần Việt',
    intervalMs: 4400,
  },
  'vn-ao-dai-do-son': {
    transition: 'tilt-card-3d',
    frame: 'imperial-lacquer',
    kenBurns: 'pan-up',
    indicator: 'numbered-chips',
    captionLabel: 'Tà Áo Dài Đỏ Son',
    intervalMs: 4300,
  },
  'vn-tre-ngoc-lang-que': {
    transition: 'cinema-glide',
    frame: 'scroll-silk-rods',
    kenBurns: 'pan-right',
    indicator: 'minimal-fraction',
    captionLabel: 'Trúc Xanh Phố Cổ',
    intervalMs: 4400,
  },
  'vn-hoa-mai-nam-bo': {
    transition: 'diamond-unfold',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Sắc Mai Vàng Nam Bộ',
    intervalMs: 4300,
  },
  'vn-dong-son-lac-viet': {
    transition: 'venetian-shutter',
    frame: 'museum-double-bevel',
    kenBurns: 'zoom-in',
    indicator: 'numbered-chips',
    captionLabel: 'Hào Khí Đông Sơn',
    intervalMs: 4400,
  },
  'vn-cung-dinh-hue': {
    transition: 'curtain-split',
    frame: 'scroll-silk-rods',
    kenBurns: 'breathe-soft',
    indicator: 'diamond-dots',
    captionLabel: 'Cố Đô Cung Đình Huế',
    intervalMs: 4500,
  },
  'vn-long-phung-son-mai': {
    transition: 'zoom-portal',
    frame: 'imperial-lacquer',
    kenBurns: 'zoom-out',
    indicator: 'diamond-dots',
    captionLabel: 'Long Phụng Sơn Mài',
    intervalMs: 4400,
  },
  'vn-den-long-hoi-an': {
    transition: 'tilt-card-3d',
    frame: 'scroll-silk-rods',
    kenBurns: 'pan-left',
    indicator: 'gold-capsules',
    captionLabel: 'Đèn Lồng Đêm Hội An',
    intervalMs: 4300,
  },
  'vn-cuon-thu-hoang-gia': {
    transition: 'book-page-turn',
    frame: 'scroll-silk-rods',
    kenBurns: 'zoom-in',
    indicator: 'minimal-fraction',
    captionLabel: 'Cuốn Thư Hoàng Gia',
    intervalMs: 4500,
  },
};

function pickStageMode(sig: TemplateGallerySignature): Gallery3DStageMode {
  if (sig.frame === 'imperial-lacquer') return 'coverflow-3d';
  if (sig.frame === 'filmstrip-35mm') return 'filmstrip-panorama';
  if (sig.frame === 'polaroid-handwritten') return 'tilted-polaroid-rail';

  switch (sig.transition) {
    case 'curtain-split':
    case 'diamond-unfold':
      return 'coverflow-3d';
    case 'swing-pendulum':
    case 'iris-circle-bloom':
      return 'fan-deck-arc';
    case 'silk-crossfade':
    case 'diagonal-sweep':
      return 'stacked-depth-deck';
    case 'zoom-portal':
      return 'cylinder-orbit-3d';
    case 'polaroid-toss':
      return 'tilted-polaroid-rail';
    case 'cinema-glide':
    case 'venetian-shutter':
      return 'filmstrip-panorama';
    case 'book-page-turn':
    case 'accordion-fold':
      return 'book-spread-3d';
    case 'vertical-elevator':
    case 'tilt-card-3d':
      return 'vertical-cascade-3d';
    default:
      return 'coverflow-3d';
  }
}

export function resolveTemplateGallerySignature(
  coverLayout?: TemplateCoverLayout | null
): ResolvedTemplateGallerySignature {
  const base: TemplateGallerySignature =
    coverLayout && TEMPLATE_GALLERY_SIGNATURES[coverLayout]
      ? TEMPLATE_GALLERY_SIGNATURES[coverLayout]
      : {
          transition: 'curtain-split',
          frame: 'imperial-lacquer',
          kenBurns: 'zoom-out',
          indicator: 'gold-capsules',
          captionLabel: 'Khoảnh Khắc Hạnh Phúc',
          intervalMs: 4000,
        };
  return {
    ...base,
    stageMode: pickStageMode(base),
  };
}
