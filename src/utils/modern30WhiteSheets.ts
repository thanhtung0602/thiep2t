import { ModernSheetAccentId } from '../components/ModernSheetAccents';
import { TemplateCoverLayout } from '../types/wedding';
import {
  SeamlessDividerMotif,
  SeamlessMarginFrame,
  SeamlessPaperTexture,
  SeamlessSheetConfig,
} from './seamlessSheetThemes';

interface WhiteSheetSeed {
  label: string;
  texture: SeamlessPaperTexture;
  marginFrame: SeamlessMarginFrame;
  divider: SeamlessDividerMotif;
  outerBackdropHex: string;
  sheetGradient: string;
  ambientAuraCss: string;
  patternStrokeHex: string;
  accentHex: string;
  softBorderHex: string;
  footerTextHex: string;
  floralWatermarks?: {
    primaryUrl: string;
    secondaryUrl?: string;
    opacity?: number;
  };
  modernAccent?: ModernSheetAccentId;
}

function pureWhiteSheet(s: WhiteSheetSeed): SeamlessSheetConfig {
  return {
    ...s,
    isDark: false,
    purePaperSheet: true,
    softSurfaceBg: '#FFFFFF',
    footerAccentHex: s.accentHex,
  };
}

/**
 * 30 completely distinct modern pure-white / porcelain stationery sheet configurations
 * inspired by the flagship "Hoa Xanh Navy" pure-white unified card architecture.
 *
 * ZERO duplicate decorations:
 * - Only 5 botanical cards use our 5 distinct watercolor floral assets (never duplicated!)
 * - The remaining 25 cards each have their own unique 2026 minimalist architectural/monoline accent!
 */
export const MODERN_30_WHITE_SHEETS: Partial<Record<TemplateCoverLayout, SeamlessSheetConfig>> = {
  // 01. Hoa Xanh Navy — Flagship Pure White & Navy Watercolor
  'vn-hoa-xanh-navy': pureWhiteSheet({
    label: 'Hoa Xanh Navy — Thiệp Trắng Tinh Khôi',
    texture: 'porcelain-minimal',
    marginFrame: 'double-hairline',
    divider: 'botanical-sprig',
    outerBackdropHex: '#E8EEF5',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFFFF 62%, #FBFDFF 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 90% 340px at 88% 0%, rgba(30,58,95,0.035) 0%, transparent 66%)',
    patternStrokeHex: '#CBD5E1',
    accentHex: '#1E3A5F',
    softBorderHex: 'rgba(148, 163, 184, 0.38)',
    footerTextHex: '#1E3A5F',
    floralWatermarks: {
      primaryUrl: '/images/stickers/vn-navy-floral.webp',
      opacity: 0.34,
    },
  }),

  // 02. Vườn Hoa Hồng Phai — Warm Blush-White & Blush Peony Watercolor
  'vn-vuon-hoa-hong-phai': pureWhiteSheet({
    label: 'Vườn Hoa Hồng Phai — Trắng Kem Phấn',
    texture: 'pastel-watercolor',
    marginFrame: 'organic-deckle',
    divider: 'heart-filigree',
    outerBackdropHex: '#F2E7E4',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFBF9 58%, #FDF5F2 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 320px at 14% 8%, rgba(235,182,188,0.14) 0%, transparent 64%)',
    patternStrokeHex: '#E2C3BE',
    accentHex: '#94564E',
    softBorderHex: 'rgba(182, 126, 118, 0.34)',
    footerTextHex: '#7A4C45',
    floralWatermarks: {
      primaryUrl: '/images/covers/floral-blush-peony.webp',
      opacity: 0.25,
    },
  }),

  // 03. Khuynh Diệp Sương Mai — Crisp Sage-White & Eucalyptus Camellia Watercolor
  'vn-khuynh-diep-suong-mai': pureWhiteSheet({
    label: 'Khuynh Diệp Sương Mai — Trắng Thảo Mộc',
    texture: 'botanical-parchment',
    marginFrame: 'botanical-rails',
    divider: 'botanical-sprig',
    outerBackdropHex: '#E2EAE3',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #F9FCF8 56%, #F2F7F1 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 320px at 84% 10%, rgba(146,184,158,0.14) 0%, transparent 64%)',
    patternStrokeHex: '#BED0C2',
    accentHex: '#2E5544',
    softBorderHex: 'rgba(92, 134, 112, 0.34)',
    footerTextHex: '#244537',
    floralWatermarks: {
      primaryUrl: '/images/covers/floral-nordic-sage.webp',
      opacity: 0.26,
    },
  }),

  // 04. Nắng Sớm Champagne — Alabaster White & Champagne Rose Watercolor
  'vn-nang-som-champagne': pureWhiteSheet({
    label: 'Nắng Sớm Champagne — Trắng Ánh Kim',
    texture: 'porcelain-minimal',
    marginFrame: 'editorial-columns',
    divider: 'diamond-hairline',
    outerBackdropHex: '#EFE8DA',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDF8 56%, #FAF4E8 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 320px at 82% 10%, rgba(218,182,110,0.13) 0%, transparent 64%)',
    patternStrokeHex: '#E0CBA2',
    accentHex: '#966F2E',
    softBorderHex: 'rgba(186, 148, 82, 0.36)',
    footerTextHex: '#594224',
    floralWatermarks: {
      primaryUrl: '/images/covers/floral-champagne-rose.webp',
      opacity: 0.24,
    },
  }),

  // 05. Sương Tím Ngọc Trai — Pure Pearl-White & Lilac Crescent Line
  'vn-suong-tim-oai-huong': pureWhiteSheet({
    label: 'Sương Tím Ngọc Trai — Trắng Nguyệt Viên',
    texture: 'porcelain-minimal',
    marginFrame: 'organic-deckle',
    divider: 'crescent-star',
    outerBackdropHex: '#EAE3F2',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FCF9FF 56%, #F6EFFC 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 320px at 18% 12%, rgba(190,162,224,0.12) 0%, transparent 64%)',
    patternStrokeHex: '#D1BCE6',
    accentHex: '#634185',
    softBorderHex: 'rgba(140, 108, 178, 0.32)',
    footerTextHex: '#4E346B',
    modernAccent: 'lilac-crescent-line',
  }),

  // 06. Thanh Âm Xanh Sứ — Porcelain White & White Lily Watercolor
  'vn-thanh-am-xanh-su': pureWhiteSheet({
    label: 'Thanh Âm Xanh Sứ — Trắng Gốm Sứ',
    texture: 'porcelain-minimal',
    marginFrame: 'corner-brackets',
    divider: 'wave-crest',
    outerBackdropHex: '#E0EAF2',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FAFDFE 58%, #F2F7FC 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 320px at 80% 10%, rgba(144,182,216,0.12) 0%, transparent 64%)',
    patternStrokeHex: '#BCCFE2',
    accentHex: '#244B6B',
    softBorderHex: 'rgba(84, 128, 166, 0.34)',
    footerTextHex: '#1F3F5C',
    floralWatermarks: {
      primaryUrl: '/images/stickers/vn-white-lily.webp',
      opacity: 0.28,
    },
  }),

  // 07. Sương Rêu Bắc Âu — Nordic White & Minimalist Eucalyptus Monoline
  'vn-giay-moc-toi-gian': pureWhiteSheet({
    label: 'Sương Rêu Bắc Âu — Tối Giản Bắc Âu',
    texture: 'architectural-linen',
    marginFrame: 'editorial-columns',
    divider: 'botanical-sprig',
    outerBackdropHex: '#E3E9E2',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #F7FAF6 56%, #EFF4EE 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 300px at 84% 0%, rgba(132,162,144,0.1) 0%, transparent 64%)',
    patternStrokeHex: '#C2D0C5',
    accentHex: '#3E5E4F',
    softBorderHex: 'rgba(116, 146, 128, 0.34)',
    footerTextHex: '#2B4237',
    modernAccent: 'eucalyptus-monoline',
  }),

  // 08. Cẩm Thạch Hoàng Kim — Pure White & Golden Marble Veins
  'vn-cam-thach-hoang-kim': pureWhiteSheet({
    label: 'Cẩm Thạch Hoàng Kim — Trắng Vân Vàng',
    texture: 'marble-veins',
    marginFrame: 'double-hairline',
    divider: 'diamond-hairline',
    outerBackdropHex: '#EFEAE0',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDF9 56%, #FBF6EC 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 320px at 20% 14%, rgba(212,184,126,0.12) 0%, transparent 64%)',
    patternStrokeHex: '#DFCAA2',
    accentHex: '#9C783C',
    softBorderHex: 'rgba(186, 152, 92, 0.36)',
    footerTextHex: '#4F3E2A',
    modernAccent: 'marble-gold-veins',
  }),

  // 09. Duyên Trăm Năm — Milk White & Geometric Medallion Hairline
  'vn-duyen-tram-nam': pureWhiteSheet({
    label: 'Duyên Trăm Năm — Trắng Kem Sữa',
    texture: 'porcelain-minimal',
    marginFrame: 'corner-brackets',
    divider: 'imperial-knot',
    outerBackdropHex: '#F0EAE0',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDF9 58%, #FAF4E8 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 80% 10%, rgba(196,158,96,0.1) 0%, transparent 62%)',
    patternStrokeHex: '#D8C39E',
    accentHex: '#8C5E2A',
    softBorderHex: 'rgba(182, 142, 82, 0.36)',
    footerTextHex: '#59412A',
    modernAccent: 'geometric-medallion-dot',
  }),

  // 10. Cánh Lượn Tinh Khôi — Crystal-Clear Frosted Ivory Glass over Blurred Garden Photo
  'vn-canh-luon-tinh-khoi': {
    label: 'Cánh Lượn Tinh Khôi — Kính Mờ Sân Vườn',
    isDark: false,
    purePaperSheet: false,
    texture: 'porcelain-minimal',
    marginFrame: 'organic-deckle',
    divider: 'wave-crest',
    outerBackdropHex: '#ECEAE6',
    sheetGradient: 'linear-gradient(180deg, rgba(255,253,250,0.44) 0%, rgba(252,250,246,0.34) 60%, rgba(248,245,240,0.44) 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 260px at 50% 0%, rgba(255,255,255,0.22) 0%, transparent 64%)',
    patternStrokeHex: '#D8C7A4',
    accentHex: '#8B7344',
    softSurfaceBg: 'rgba(255, 253, 250, 0.48)',
    softBorderHex: 'rgba(255, 255, 255, 0.68)',
    footerTextHex: '#241F1C',
    footerAccentHex: '#8B7344',
    modernAccent: 'scallop-perforation',
  },

  // 11. Mẫu Đơn Hồng Phấn — Pure Rose-White & Subtle Peony Wash Arc
  'vn-hoa-mau-don-vuon-xuan': pureWhiteSheet({
    label: 'Mẫu Đơn Hồng Phấn — Trắng Ánh Hồng',
    texture: 'pastel-watercolor',
    marginFrame: 'organic-deckle',
    divider: 'heart-filigree',
    outerBackdropHex: '#F3E7E8',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFBFB 58%, #FDF3F5 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 320px at 82% 8%, rgba(226,154,172,0.12) 0%, transparent 64%)',
    patternStrokeHex: '#E6C2CA',
    accentHex: '#9E4B5E',
    softBorderHex: 'rgba(196, 126, 142, 0.34)',
    footerTextHex: '#6E3240',
    modernAccent: 'peony-silhouette-wash',
  }),

  // 12. Bách Hợp Trắng — Crisp White & Architectural Octagonal Gold Wire
  'vn-bach-hop-khung-vang': pureWhiteSheet({
    label: 'Bách Hợp Trắng — Khung Đa Giác Trắng Kim',
    texture: 'architectural-linen',
    marginFrame: 'double-hairline',
    divider: 'diamond-hairline',
    outerBackdropHex: '#E8EDE8',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FCFDFB 58%, #F4F7F3 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 18% 8%, rgba(182,150,86,0.09) 0%, transparent 62%)',
    patternStrokeHex: '#CFD8CE',
    accentHex: '#2E4C38',
    softBorderHex: 'rgba(182, 148, 86, 0.36)',
    footerTextHex: '#243B2B',
    modernAccent: 'octagon-gold-wire',
  }),

  // 13. Sen Hồng Tối Giản — Pure White & Single-Stroke Lotus Line Art
  'vn-sen-hong-thuan-viet': pureWhiteSheet({
    label: 'Sen Hồng Tối Giản — Nét Mực Hiện Đại',
    texture: 'porcelain-minimal',
    marginFrame: 'organic-deckle',
    divider: 'heart-filigree',
    outerBackdropHex: '#F2E7EC',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFBFD 58%, #FBF2F6 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 300px at 50% 0%, rgba(214,124,158,0.1) 0%, transparent 62%)',
    patternStrokeHex: '#E4C0CE',
    accentHex: '#A13A62',
    softBorderHex: 'rgba(192, 114, 144, 0.34)',
    footerTextHex: '#6E2542',
    modernAccent: 'lotus-line-art',
  }),

  // 14. Áo Dài Đỏ Son — Crisp White & Modern Vermilion Editorial Side-Bar
  'vn-ao-dai-do-son': pureWhiteSheet({
    label: 'Áo Dài Đỏ Son — Trắng Sứ & Đường Son',
    texture: 'editorial-broadsheet',
    marginFrame: 'editorial-columns',
    divider: 'imperial-knot',
    outerBackdropHex: '#EFE6E6',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDFC 60%, #FAF3F2 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 12% 10%, rgba(158,34,42,0.08) 0%, transparent 60%)',
    patternStrokeHex: '#DEC2C4',
    accentHex: '#8E1D26',
    softBorderHex: 'rgba(158, 42, 52, 0.32)',
    footerTextHex: '#66151C',
    modernAccent: 'vermilion-editorial-bar',
  }),

  // 15. Trúc Xanh Tối Giản — Crisp Ivory-White & Zen Bamboo Ink Lines
  'vn-tre-ngoc-lang-que': pureWhiteSheet({
    label: 'Trúc Xanh Tối Giản — Nét Mực Thiền',
    texture: 'botanical-parchment',
    marginFrame: 'editorial-columns',
    divider: 'bamboo-joint',
    outerBackdropHex: '#E6EAE4',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FAFBF8 58%, #F2F5EF 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 86% 12%, rgba(72,114,88,0.09) 0%, transparent 62%)',
    patternStrokeHex: '#C2CFC3',
    accentHex: '#2D5942',
    softBorderHex: 'rgba(92, 128, 106, 0.34)',
    footerTextHex: '#284034',
    modernAccent: 'bamboo-ink-minimal',
  }),

  // 16. Hoa Rum Trắng — Pure White & Sculptural Calla Lily Monoline
  'minimal-lily': pureWhiteSheet({
    label: 'Hoa Rum Trắng — Tối Giản Tinh Khôi',
    texture: 'porcelain-minimal',
    marginFrame: 'editorial-columns',
    divider: 'editorial-rule',
    outerBackdropHex: '#ECECE8',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FDFDFC 60%, #F7F6F2 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 84% 8%, rgba(140,136,124,0.08) 0%, transparent 62%)',
    patternStrokeHex: '#D4D3CC',
    accentHex: '#3D3B36',
    softBorderHex: 'rgba(148, 144, 134, 0.34)',
    footerTextHex: '#2E2D29',
    modernAccent: 'calla-lily-monoline',
  }),

  // 17. Phong Bì Olive — Crisp White & Mediterranean Olive Branch Monoline
  'envelope-olive': pureWhiteSheet({
    label: 'Phong Bì Olive — Trắng & Nhánh Ô-Liu',
    texture: 'botanical-parchment',
    marginFrame: 'corner-brackets',
    divider: 'botanical-sprig',
    outerBackdropHex: '#E7EAE0',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FCFCF9 58%, #F4F5EE 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 14% 12%, rgba(114,132,92,0.1) 0%, transparent 62%)',
    patternStrokeHex: '#C7CEBC',
    accentHex: '#4F6342',
    softBorderHex: 'rgba(114, 134, 96, 0.34)',
    footerTextHex: '#3C4C32',
    modernAccent: 'olive-branch-minimal',
  }),

  // 18. Tạp Chí Polaroid — Crisp Studio White & Camera Crop Marks
  'polaroid-editorial': pureWhiteSheet({
    label: 'Tạp Chí Polaroid — Trắng Studio Đương Đại',
    texture: 'architectural-linen',
    marginFrame: 'corner-brackets',
    divider: 'editorial-rule',
    outerBackdropHex: '#ECEAE5',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FEFEFC 60%, #F7F4EE 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 50% 0%, rgba(164,140,104,0.08) 0%, transparent 62%)',
    patternStrokeHex: '#D8D1C5',
    accentHex: '#6E5A3E',
    softBorderHex: 'rgba(156, 138, 110, 0.34)',
    footerTextHex: '#3B3228',
    modernAccent: 'polaroid-crop-marks',
  }),

  // 19. Dạ Tiệc Đêm Sao — Modern Porcelain White & Fine-Line Gold Constellation
  'midnight-gala': pureWhiteSheet({
    label: 'Dạ Tiệc Đêm Sao — Sứ Trắng & Xanh Than',
    texture: 'porcelain-minimal',
    marginFrame: 'double-hairline',
    divider: 'crescent-star',
    outerBackdropHex: '#E2E7F0',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FAFBFD 58%, #F0F3F9 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 320px at 50% 0%, rgba(28,44,84,0.06) 0%, transparent 64%)',
    patternStrokeHex: '#BDC8DC',
    accentHex: '#1A2B52',
    softBorderHex: 'rgba(186, 152, 82, 0.42)',
    footerTextHex: '#1A2B52',
    modernAccent: 'celestial-constellation',
  }),

  // 20. Báo Cưới Vogue — Crisp Broadsheet White & Swiss Double Rules
  'newspaper-vogue': pureWhiteSheet({
    label: 'Báo Cưới Vogue — Trắng Đen Hiện Đại',
    texture: 'editorial-broadsheet',
    marginFrame: 'editorial-columns',
    divider: 'editorial-rule',
    outerBackdropHex: '#E8E8E6',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FCFCFB 60%, #F5F5F3 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 280px at 50% 0%, rgba(24,24,27,0.04) 0%, transparent 60%)',
    patternStrokeHex: '#D4D4D8',
    accentHex: '#18181B',
    softBorderHex: 'rgba(39, 39, 42, 0.28)',
    footerTextHex: '#18181B',
    modernAccent: 'swiss-broadsheet-rules',
  }),

  // 21. Thư Tay Hiện Đại & Dấu Sáp — Warm Linen White & Thread Line
  'wax-seal-kraft': pureWhiteSheet({
    label: 'Thư Tay Hiện Đại — Trắng Lanh & Sáp Ấm',
    texture: 'architectural-linen',
    marginFrame: 'organic-deckle',
    divider: 'heart-filigree',
    outerBackdropHex: '#EDE6DC',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FDFBF7 58%, #F6EFE5 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 18% 8%, rgba(168,124,84,0.09) 0%, transparent 62%)',
    patternStrokeHex: '#D8C7B2',
    accentHex: '#7A4C32',
    softBorderHex: 'rgba(156, 114, 82, 0.34)',
    footerTextHex: '#523424',
    modernAccent: 'wax-ribbon-thread',
  }),

  // 22. Cửa Sổ 4 Mùa — Crisp White & Architectural Arch Window Mullions
  'window-frame-cream': pureWhiteSheet({
    label: 'Cửa Sổ 4 Mùa — Trắng Kem Kiến Trúc',
    texture: 'porcelain-minimal',
    marginFrame: 'arch-columns',
    divider: 'diamond-hairline',
    outerBackdropHex: '#EFECE5',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDF9 58%, #F8F3EA 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 300px at 50% 0%, rgba(196,162,102,0.09) 0%, transparent 64%)',
    patternStrokeHex: '#DFD2BD',
    accentHex: '#7C6238',
    softBorderHex: 'rgba(176, 146, 98, 0.36)',
    footerTextHex: '#4F3F26',
    modernAccent: 'arch-window-mullions',
  }),

  // 23. Song Hỷ Đương Đại — Crisp Pure White & Minimalist Geometric 囍 Watermark
  'double-happiness-ivory': pureWhiteSheet({
    label: 'Song Hỷ Đương Đại — Trắng Sứ Tối Giản',
    texture: 'porcelain-minimal',
    marginFrame: 'double-hairline',
    divider: 'imperial-knot',
    outerBackdropHex: '#F0E8E6',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDFC 58%, #FBF4F2 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 84% 12%, rgba(168,36,48,0.07) 0%, transparent 62%)',
    patternStrokeHex: '#E0C4C4',
    accentHex: '#961E2A',
    softBorderHex: 'rgba(176, 86, 94, 0.32)',
    footerTextHex: '#5E1A22',
    modernAccent: 'songhy-editorial-watermark',
  }),

  // 24. Tạp Chí Đen Trắng Chia Đôi — Crisp White & Noir Architectural Rail
  'split-vertical-noir': pureWhiteSheet({
    label: 'Tạp Chí Chia Đôi — Trắng & Đen Kiến Trúc',
    texture: 'editorial-broadsheet',
    marginFrame: 'editorial-columns',
    divider: 'editorial-rule',
    outerBackdropHex: '#E5E5E7',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FAFAFB 60%, #F2F2F4 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 280px at 88% 10%, rgba(24,24,27,0.05) 0%, transparent 60%)',
    patternStrokeHex: '#D1D1D6',
    accentHex: '#27272A',
    softBorderHex: 'rgba(63, 63, 70, 0.28)',
    footerTextHex: '#27272A',
    modernAccent: 'noir-asymmetric-rail',
  }),

  // 25. Cuộn Phim 35mm — Pure White Gallery Sheet & Minimalist Sprocket Edge
  'film-strip-retro': pureWhiteSheet({
    label: 'Cuộn Phim 35mm — Trắng Gallery Điện Ảnh',
    texture: 'architectural-linen',
    marginFrame: 'editorial-columns',
    divider: 'editorial-rule',
    outerBackdropHex: '#E9E6E2',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FDFCFA 60%, #F5F2ED 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 280px at 50% 0%, rgba(92,76,62,0.06) 0%, transparent 60%)',
    patternStrokeHex: '#D4CCC2',
    accentHex: '#4A3C31',
    softBorderHex: 'rgba(116, 98, 82, 0.32)',
    footerTextHex: '#3B3027',
    modernAccent: 'cinema-sprocket-minimal',
  }),

  // 26. Toàn Cảnh Biển Xanh — Crisp Porcelain White & Coastal Horizon Wave
  'glass-blur-modern': pureWhiteSheet({
    label: 'Toàn Cảnh Biển Xanh — Trắng Sứ Đại Dương',
    texture: 'porcelain-minimal',
    marginFrame: 'corner-brackets',
    divider: 'wave-crest',
    outerBackdropHex: '#E0ECF2',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #F9FCFE 58%, #EEF6FB 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 300px at 50% 0%, rgba(44,124,168,0.09) 0%, transparent 64%)',
    patternStrokeHex: '#B8D4E6',
    accentHex: '#1F5C82',
    softBorderHex: 'rgba(62, 126, 166, 0.32)',
    footerTextHex: '#184766',
    modernAccent: 'coastal-horizon-wave',
  }),

  // 27. Hóa Đơn Chốt Đơn Gen Z — Crisp Swiss White Receipt Stationery
  'genz-het-e-bill': pureWhiteSheet({
    label: 'Hóa Đơn Chốt Đơn — Trắng Tối Giản Gen Z',
    texture: 'editorial-broadsheet',
    marginFrame: 'editorial-columns',
    divider: 'editorial-rule',
    outerBackdropHex: '#ECEAE6',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDFB 60%, #F9F6F0 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 280px at 50% 0%, rgba(225,29,72,0.05) 0%, transparent 60%)',
    patternStrokeHex: '#D4D0C8',
    accentHex: '#BE123C',
    softBorderHex: 'rgba(31, 31, 31, 0.25)',
    footerTextHex: '#1F1F1F',
    modernAccent: 'receipt-zigzag-modern',
  }),

  // 28. Nhật Ký Story Gen Z — Crisp White Muji Dot-Grid Journal
  'genz-ig-story': pureWhiteSheet({
    label: 'Nhật Ký Story — Trắng Chấm Lưới Hiện Đại',
    texture: 'porcelain-minimal',
    marginFrame: 'corner-brackets',
    divider: 'heart-filigree',
    outerBackdropHex: '#EBF0F5',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FDFEFF 60%, #F5F8FC 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 280px at 84% 8%, rgba(244,63,94,0.06) 0%, transparent 62%)',
    patternStrokeHex: '#CBD5E1',
    accentHex: '#E11D48',
    softBorderHex: 'rgba(148, 163, 184, 0.34)',
    footerTextHex: '#334155',
    modernAccent: 'journal-grid-dots',
  }),

  // 29. Tiệc Trà Sinh Nhật — Crisp White & Chamomile Tea Sprig
  'birthday-floral-brunch': pureWhiteSheet({
    label: 'Tiệc Trà Sinh Nhật — Trắng Sứ Thảo Mộc',
    texture: 'botanical-parchment',
    marginFrame: 'organic-deckle',
    divider: 'botanical-sprig',
    outerBackdropHex: '#E7ECE4',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FAFDF8 58%, #F2F7EE 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 80% 10%, rgba(114,152,108,0.1) 0%, transparent 62%)',
    patternStrokeHex: '#C4D4BC',
    accentHex: '#3F6642',
    softBorderHex: 'rgba(98, 134, 96, 0.32)',
    footerTextHex: '#2F4D32',
    modernAccent: 'botanical-tea-sprig',
  }),

  // 30. Sinh Nhật Couture — Crisp Pearl White & Champagne Pearl Ribbon Arch
  'birthday-rose-couture': pureWhiteSheet({
    label: 'Sinh Nhật Couture — Trắng Ngọc Trai',
    texture: 'porcelain-minimal',
    marginFrame: 'double-hairline',
    divider: 'diamond-hairline',
    outerBackdropHex: '#F2EAE7',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FFFDFC 58%, #FBF3F0 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 300px at 50% 0%, rgba(198,158,92,0.1) 0%, transparent 62%)',
    patternStrokeHex: '#E2CFC6',
    accentHex: '#9A6B4A',
    softBorderHex: 'rgba(196, 156, 108, 0.36)',
    footerTextHex: '#593D2E',
    modernAccent: 'pearl-ribbon-arch',
  }),

  // ==================== 3 RICH-SATURATION METALLIC GOLD LUXURY SHEETS ====================
  // M1. Hoàng Gia Đỏ Rượu Vang & Vàng Kim (Deep Bordeaux Wine Velvet + Metallic Gold)
  'vn-hoang-gia-do-ruou': {
    label: 'Hoàng Gia Đỏ Rượu Vang & Vàng Kim',
    isDark: true,
    purePaperSheet: true,
    texture: 'silk-brocade',
    marginFrame: 'double-hairline',
    divider: 'imperial-knot',
    outerBackdropHex: '#33050D',
    sheetGradient:
      'linear-gradient(180deg, #620F1D 0%, #4E0A16 48%, #3B0610 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 88% 380px at 50% 8%, rgba(242,209,122,0.22) 0%, transparent 66%), radial-gradient(ellipse 80% 320px at 86% 68%, rgba(216,162,74,0.14) 0%, transparent 64%)',
    patternStrokeHex: '#E6C26E',
    accentHex: '#E8C46A',
    softSurfaceBg: 'rgba(84, 12, 24, 0.65)',
    softBorderHex: 'rgba(232, 196, 106, 0.42)',
    footerTextHex: '#F5DFA9',
    footerAccentHex: '#F8E3A3',
    floralWatermarks: {
      primaryUrl: '/images/covers/floral-champagne-rose.webp',
      opacity: 0.22,
    },
  },

  // M2. Ngọc Lục Bảo & Vàng Đồng Hoàng Kim (Deep Velvet Emerald + Metallic Bronze-Gold)
  'vn-luc-bao-vang-dong': {
    label: 'Ngọc Lục Bảo & Vàng Đồng Hoàng Kim',
    isDark: true,
    purePaperSheet: true,
    texture: 'velvet-starlight',
    marginFrame: 'corner-brackets',
    divider: 'diamond-hairline',
    outerBackdropHex: '#07221A',
    sheetGradient:
      'linear-gradient(180deg, #104234 0%, #0C3429 50%, #08261E 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 88% 380px at 50% 10%, rgba(226,184,104,0.2) 0%, transparent 66%), radial-gradient(ellipse 75% 300px at 14% 72%, rgba(52,168,128,0.14) 0%, transparent 64%)',
    patternStrokeHex: '#DDA95B',
    accentHex: '#E4B76A',
    softSurfaceBg: 'rgba(12, 52, 41, 0.68)',
    softBorderHex: 'rgba(221, 169, 91, 0.42)',
    footerTextHex: '#F2DC9F',
    footerAccentHex: '#F6DF9F',
    floralWatermarks: {
      primaryUrl: '/images/covers/floral-nordic-sage.webp',
      opacity: 0.24,
    },
  },

  // M3. Hồng Đào Đậm & Kem Ánh Nhũ (Deep Coral-Peach + Shimmering Champagne Cream)
  'vn-hong-dao-anh-nhu': {
    label: 'Hồng Đào Đậm & Kem Ánh Nhũ',
    isDark: false,
    purePaperSheet: true,
    texture: 'pastel-watercolor',
    marginFrame: 'organic-deckle',
    divider: 'heart-filigree',
    outerBackdropHex: '#F1D7DC',
    sheetGradient:
      'linear-gradient(180deg, #FFFBF8 0%, #FFF2EB 48%, #FCE3E5 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 88% 360px at 84% 10%, rgba(214,82,108,0.16) 0%, transparent 65%), radial-gradient(ellipse 80% 340px at 16% 62%, rgba(235,172,118,0.16) 0%, transparent 64%)',
    patternStrokeHex: '#DE9AA8',
    accentHex: '#B53852',
    softSurfaceBg: 'rgba(255, 248, 244, 0.84)',
    softBorderHex: 'rgba(196, 86, 108, 0.36)',
    footerTextHex: '#7A1E34',
    footerAccentHex: '#B53852',
    floralWatermarks: {
      primaryUrl: '/images/covers/floral-blush-peony.webp',
      opacity: 0.28,
    },
  },

  // M4. Phong Cách Đơn Giản — Giấy Kem Hoa Màu Nước trên nền Kraft Ấm
  'vn-phong-cach-don-gian': {
    label: 'Phong Cách Đơn Giản',
    isDark: false,
    purePaperSheet: true,
    texture: 'botanical-parchment',
    marginFrame: 'double-hairline',
    divider: 'botanical-sprig',
    outerBackdropHex: '#D3C9B7',
    sheetGradient: 'linear-gradient(180deg, #FBF8F1 0%, #FBF8F1 100%)',
    ambientAuraCss: 'none',
    patternStrokeHex: '#B79B5C',
    accentHex: '#26402F',
    softSurfaceBg: '#FBF8F1',
    softBorderHex: 'rgba(183, 155, 92, 0.5)',
    footerTextHex: '#2A2A24',
    footerAccentHex: '#7A5C1E',
  },

  // Y1. Hiện Đại 01 — Ký Ức Phim Nhựa 35mm
  'vn-hien-dai-ky-uc-film': {
    label: 'Hiện Đại 01 — Ký Ức Phim Nhựa 35mm',
    isDark: false,
    purePaperSheet: true,
    texture: 'modern-film-sprocket',
    marginFrame: 'editorial-columns',
    divider: 'editorial-rule',
    outerBackdropHex: '#E5DDD1',
    sheetGradient: 'linear-gradient(180deg, #F8F5EF 0%, #F4EFE6 55%, #F8F5EF 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 84% 340px at 86% 12%, rgba(200,90,58,0.12) 0%, transparent 64%), radial-gradient(ellipse 76% 360px at 14% 72%, rgba(196,154,108,0.12) 0%, transparent 66%)',
    patternStrokeHex: '#B88469',
    accentHex: '#C85A3A',
    softSurfaceBg: 'rgba(255, 252, 247, 0.88)',
    softBorderHex: 'rgba(200, 90, 58, 0.28)',
    footerTextHex: '#1C1B19',
    footerAccentHex: '#C85A3A',
  },

  // Y2. Hiện Đại 02 — Bờ Biển Xanh Mát
  'vn-hien-dai-bo-bien-xanh': {
    label: 'Hiện Đại 02 — Bờ Biển Xanh Mát',
    isDark: false,
    purePaperSheet: true,
    texture: 'modern-coastal-contours',
    marginFrame: 'corner-brackets',
    divider: 'wave-crest',
    outerBackdropHex: '#D6E4F5',
    sheetGradient: 'linear-gradient(180deg, #FAFCFF 0%, #F1F6FD 54%, #FAFCFF 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 88% 360px at 18% 10%, rgba(30,77,183,0.11) 0%, transparent 65%), radial-gradient(ellipse 80% 380px at 86% 74%, rgba(59,130,246,0.1) 0%, transparent 65%)',
    patternStrokeHex: '#6B97E8',
    accentHex: '#1E4DB7',
    softSurfaceBg: 'rgba(255, 255, 255, 0.9)',
    softBorderHex: 'rgba(30, 77, 183, 0.24)',
    footerTextHex: '#0F234A',
    footerAccentHex: '#1E4DB7',
  },

  // Y3. Hiện Đại 03 — Đĩa Than Tình Yêu
  'vn-hien-dai-dia-than-tinh-yeu': {
    label: 'Hiện Đại 03 — Đĩa Than Tình Yêu',
    isDark: false,
    purePaperSheet: true,
    texture: 'modern-vinyl-grooves',
    marginFrame: 'celestial-thin',
    divider: 'editorial-rule',
    outerBackdropHex: '#DFDCEB',
    sheetGradient: 'linear-gradient(180deg, #F8F7FC 0%, #F1EEF9 54%, #F8F7FC 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 88% 360px at 84% 14%, rgba(107,92,165,0.13) 0%, transparent 66%), radial-gradient(ellipse 80% 380px at 14% 70%, rgba(155,140,214,0.12) 0%, transparent 66%)',
    patternStrokeHex: '#9486C4',
    accentHex: '#6B5CA5',
    softSurfaceBg: 'rgba(255, 255, 255, 0.88)',
    softBorderHex: 'rgba(107, 92, 165, 0.26)',
    footerTextHex: '#1E1B2E',
    footerAccentHex: '#6B5CA5',
  },

  // FG-1. Cánh Lượn Sương Hồng — Crystal-Clear Blush Glass over Blurred Wedding Photo
  'vn-kinh-mo-suong-hong': {
    label: 'Cánh Lượn Sương Hồng — Kính Mờ Anh Đào',
    isDark: false,
    purePaperSheet: false,
    texture: 'pastel-watercolor',
    marginFrame: 'organic-deckle',
    divider: 'heart-filigree',
    outerBackdropHex: '#F3E5E8',
    sheetGradient: 'linear-gradient(180deg, rgba(255,248,250,0.44) 0%, rgba(253,242,245,0.34) 60%, rgba(250,238,242,0.44) 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 260px at 50% 0%, rgba(255,244,247,0.22) 0%, transparent 64%)',
    patternStrokeHex: '#E0B2BE',
    accentHex: '#A85568',
    softSurfaceBg: 'rgba(255, 249, 250, 0.48)',
    softBorderHex: 'rgba(255, 255, 255, 0.68)',
    footerTextHex: '#45242D',
    footerAccentHex: '#A85568',
    modernAccent: 'scallop-perforation',
  },

  // FG-2. Cánh Lượn Rừng Thông — Crystal-Clear Sage Glass over Blurred Da Lat Pine Photo
  'vn-kinh-mo-rung-thong': {
    label: 'Cánh Lượn Rừng Thông — Kính Mờ Xanh Lá',
    isDark: false,
    purePaperSheet: false,
    texture: 'botanical-parchment',
    marginFrame: 'organic-deckle',
    divider: 'botanical-sprig',
    outerBackdropHex: '#E4EDE7',
    sheetGradient: 'linear-gradient(180deg, rgba(246,251,248,0.44) 0%, rgba(240,248,243,0.34) 60%, rgba(245,250,247,0.44) 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 260px at 50% 0%, rgba(244,252,247,0.22) 0%, transparent 64%)',
    patternStrokeHex: '#A7C4B3',
    accentHex: '#385E4B',
    softSurfaceBg: 'rgba(247, 252, 248, 0.48)',
    softBorderHex: 'rgba(255, 255, 255, 0.68)',
    footerTextHex: '#1F352B',
    footerAccentHex: '#385E4B',
    modernAccent: 'scallop-perforation',
  },

  // FG-3. Cánh Lượn Hoàng Hôn — Crystal-Clear Champagne Glass over Blurred Ao Dai Photo
  'vn-kinh-mo-hoang-hon': {
    label: 'Cánh Lượn Hoàng Hôn — Kính Mờ Champagne',
    isDark: false,
    purePaperSheet: false,
    texture: 'marble-veins',
    marginFrame: 'organic-deckle',
    divider: 'wave-crest',
    outerBackdropHex: '#F0E6D6',
    sheetGradient: 'linear-gradient(180deg, rgba(254,250,242,0.46) 0%, rgba(250,244,232,0.36) 60%, rgba(253,249,240,0.46) 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 260px at 50% 0%, rgba(255,250,240,0.24) 0%, transparent 64%)',
    patternStrokeHex: '#D8BE92',
    accentHex: '#9C7232',
    softSurfaceBg: 'rgba(254, 250, 242, 0.50)',
    softBorderHex: 'rgba(255, 255, 255, 0.68)',
    footerTextHex: '#382B1D',
    footerAccentHex: '#9C7232',
    modernAccent: 'scallop-perforation',
  },

  // ART-1. Thư Tình Cổ Tích — Hoa Xanh & Sao Vàng (Full Illustrated Frame Canvas)
  'vn-thu-tinh-hoa-sao': {
    label: 'Thư Tình Cổ Tích — Hoa Xanh & Sao Vàng',
    isDark: false,
    purePaperSheet: true,
    texture: 'botanical-parchment',
    marginFrame: 'organic-deckle',
    divider: 'botanical-sprig',
    outerBackdropHex: '#DCE2CE',
    sheetGradient: 'linear-gradient(180deg, transparent 0%, transparent 100%)',
    ambientAuraCss: 'none',
    patternStrokeHex: '#A8B78E',
    accentHex: '#5D7447',
    softSurfaceBg: 'rgba(248, 244, 234, 0.78)',
    softBorderHex: 'rgba(138, 158, 106, 0.42)',
    footerTextHex: '#36402B',
    footerAccentHex: '#5D7447',
  },

  // ART-2. Ngôi Nhà Cổ Tích — Ren Kem & Nơ Hồng (Full Illustrated Frame Canvas)
  'vn-ngoi-nha-ren-hong': {
    label: 'Ngôi Nhà Cổ Tích — Ren Kem & Nơ Hồng',
    isDark: false,
    purePaperSheet: true,
    texture: 'pastel-watercolor',
    marginFrame: 'organic-deckle',
    divider: 'heart-filigree',
    outerBackdropHex: '#E8E3D2',
    sheetGradient: 'linear-gradient(180deg, transparent 0%, transparent 100%)',
    ambientAuraCss: 'none',
    patternStrokeHex: '#E2B7C4',
    accentHex: '#C46C84',
    softSurfaceBg: 'rgba(251, 246, 236, 0.82)',
    softBorderHex: 'rgba(217, 130, 153, 0.42)',
    footerTextHex: '#523E38',
    footerAccentHex: '#C46C84',
  },

  // ART-3. Đôi Thiên Nga — Khung Rococo Vườn Hồng (Full Illustrated Frame Canvas)
  'vn-doi-thien-nga-rococo': {
    label: 'Đôi Thiên Nga — Khung Rococo Vườn Hồng',
    isDark: false,
    purePaperSheet: true,
    texture: 'porcelain-minimal',
    marginFrame: 'organic-deckle',
    divider: 'heart-filigree',
    outerBackdropHex: '#EAE0D2',
    sheetGradient: 'linear-gradient(180deg, transparent 0%, transparent 100%)',
    ambientAuraCss: 'none',
    patternStrokeHex: '#DBC6A2',
    accentHex: '#9E7940',
    softSurfaceBg: 'rgba(253, 248, 238, 0.78)',
    softBorderHex: 'rgba(182, 146, 86, 0.44)',
    footerTextHex: '#42342A',
    footerAccentHex: '#9E7940',
  },
};
