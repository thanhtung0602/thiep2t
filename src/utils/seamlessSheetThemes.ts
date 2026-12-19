import { TemplateCoverLayout } from '../types/wedding';

export type SeamlessPaperTexture =
  | 'marble-veins'
  | 'silk-brocade'
  | 'botanical-parchment'
  | 'architectural-linen'
  | 'velvet-starlight'
  | 'editorial-broadsheet'
  | 'heritage-lacquer'
  | 'terracotta-artisan'
  | 'pastel-watercolor'
  | 'porcelain-minimal';

export type SeamlessMarginFrame =
  | 'double-hairline'
  | 'corner-brackets'
  | 'arch-columns'
  | 'heritage-fret'
  | 'botanical-rails'
  | 'editorial-columns'
  | 'celestial-thin'
  | 'organic-deckle';

export type SeamlessDividerMotif =
  | 'diamond-hairline'
  | 'botanical-sprig'
  | 'imperial-knot'
  | 'crescent-star'
  | 'editorial-rule'
  | 'wave-crest'
  | 'heart-filigree'
  | 'bamboo-joint';

export interface SeamlessSheetConfig {
  label: string;
  texture: SeamlessPaperTexture;
  marginFrame: SeamlessMarginFrame;
  divider: SeamlessDividerMotif;
  isDark: boolean;
  /** Calm editorial matte color surrounding the vertical sheet on wide desktop screens */
  outerBackdropHex: string;
  /** Continuous vertical sheet surface gradient from top to bottom */
  sheetGradient: string;
  /** Subtle radial atmospheric aura overlays flowing down the continuous sheet */
  ambientAuraCss: string;
  /** Primary SVG vein/filigree stroke color */
  patternStrokeHex: string;
  /** Subtle border / divider hairline color */
  accentHex: string;
  /** Soft inner surface tint for inputs/rsvp forms without harsh detached box borders */
  softSurfaceBg: string;
  /** Soft hairline border for forms/details inside the sheet */
  softBorderHex: string;
  /** Seamless footer text color */
  footerTextHex: string;
  /** Seamless footer accent link color */
  footerAccentHex: string;
}

/**
 * 40 bespoke, non-repetitive continuous monolithic sheet ("Bố Cục Khối Liền") configurations.
 * Every template flows as ONE cohesive, handcrafted stationery scroll from Hero to Footer.
 */
export const SEAMLESS_SHEET_CONFIGS: Partial<Record<TemplateCoverLayout, SeamlessSheetConfig>> = {
  // ==================== GROUP A: 18 VIETNAMESE HERITAGE & BESPOKE TEMPLATES ====================
  'vn-cam-thach-hoang-kim': {
    label: 'Cẩm Thạch Kem Vàng Liền Khối',
    texture: 'marble-veins',
    marginFrame: 'double-hairline',
    divider: 'diamond-hairline',
    isDark: false,
    outerBackdropHex: '#EFE6D6',
    sheetGradient: 'linear-gradient(180deg, #FBF7EE 0%, #FFFDF8 48%, #F5ECDC 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 90% 420px at 18% 12%, rgba(226,206,166,0.28) 0%, transparent 62%), radial-gradient(ellipse 85% 460px at 84% 48%, rgba(222,198,152,0.24) 0%, transparent 60%), radial-gradient(ellipse 90% 440px at 22% 86%, rgba(226,206,166,0.28) 0%, transparent 62%)',
    patternStrokeHex: '#DFCBA6',
    accentHex: '#A78555',
    softSurfaceBg: 'rgba(255, 253, 248, 0.45)',
    softBorderHex: 'rgba(200, 173, 122, 0.5)',
    footerTextHex: '#493C30',
    footerAccentHex: '#A78555',
  },
  'vn-duyen-tram-nam': {
    label: 'Duyên Trăm Năm Kem Sữa Liền Khối',
    texture: 'porcelain-minimal',
    marginFrame: 'corner-brackets',
    divider: 'imperial-knot',
    isDark: false,
    outerBackdropHex: '#F0E7D5',
    sheetGradient: 'linear-gradient(180deg, #FCF8F0 0%, #FFFDF9 50%, #F7EEDB 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 82% 10%, rgba(212,182,126,0.22) 0%, transparent 52%), radial-gradient(circle at 14% 78%, rgba(212,182,126,0.2) 0%, transparent 55%)',
    patternStrokeHex: '#D8C094',
    accentHex: '#9C6B30',
    softSurfaceBg: 'rgba(255, 253, 248, 0.5)',
    softBorderHex: 'rgba(201, 166, 107, 0.45)',
    footerTextHex: '#59412A',
    footerAccentHex: '#8C5E2A',
  },
  'vn-do-hong-gap-ba': {
    label: 'Đỏ Nhung Hỷ Sự Gấm Liền Khối',
    texture: 'silk-brocade',
    marginFrame: 'heritage-fret',
    divider: 'imperial-knot',
    isDark: false,
    outerBackdropHex: '#5D1117',
    sheetGradient: 'linear-gradient(180deg, #FDF6EE 0%, #FFFBF5 52%, #F8E8DC 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 380px at 50% 6%, rgba(168,28,38,0.12) 0%, transparent 62%), radial-gradient(ellipse 75% 420px at 50% 92%, rgba(197,154,78,0.18) 0%, transparent 64%)',
    patternStrokeHex: '#D9A78A',
    accentHex: '#9E1B24',
    softSurfaceBg: 'rgba(255, 251, 246, 0.55)',
    softBorderHex: 'rgba(181, 44, 52, 0.28)',
    footerTextHex: '#5C141A',
    footerAccentHex: '#9E1B24',
  },
  'vn-canh-luon-tinh-khoi': {
    label: 'Cánh Lượn Sứ Trắng Liền Khối',
    texture: 'porcelain-minimal',
    marginFrame: 'arch-columns',
    divider: 'wave-crest',
    isDark: false,
    outerBackdropHex: '#EAE4DA',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FBF9F5 54%, #F2ECE1 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 70% 360px at 50% 0%, rgba(210,185,134,0.2) 0%, transparent 64%), radial-gradient(ellipse 80% 360px at 50% 100%, rgba(210,185,134,0.2) 0%, transparent 64%)',
    patternStrokeHex: '#D8C7A4',
    accentHex: '#B6914B',
    softSurfaceBg: 'rgba(255, 255, 255, 0.62)',
    softBorderHex: 'rgba(198, 163, 91, 0.36)',
    footerTextHex: '#43382E',
    footerAccentHex: '#A6803B',
  },
  'vn-hoa-mau-don-vuon-xuan': {
    label: 'Mẫu Đơn Vườn Xuân Lụa Hồng Liền Khối',
    texture: 'botanical-parchment',
    marginFrame: 'botanical-rails',
    divider: 'botanical-sprig',
    isDark: false,
    outerBackdropHex: '#EEDAD7',
    sheetGradient: 'linear-gradient(180deg, #FDF5F3 0%, #FFFBF9 50%, #F8E8E4 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 86% 14%, rgba(226,154,162,0.22) 0%, transparent 50%), radial-gradient(circle at 12% 72%, rgba(226,154,162,0.2) 0%, transparent 54%)',
    patternStrokeHex: '#E0B4B0',
    accentHex: '#A94D5D',
    softSurfaceBg: 'rgba(255, 251, 249, 0.56)',
    softBorderHex: 'rgba(206, 134, 142, 0.38)',
    footerTextHex: '#5C2A34',
    footerAccentHex: '#A94D5D',
  },
  'vn-bach-hop-khung-vang': {
    label: 'Bách Hợp Xanh Ngọc Liền Khối',
    texture: 'botanical-parchment',
    marginFrame: 'double-hairline',
    divider: 'botanical-sprig',
    isDark: false,
    outerBackdropHex: '#DCE5DA',
    sheetGradient: 'linear-gradient(180deg, #F4F8F2 0%, #FCFDFB 50%, #EAF1E7 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 18% 18%, rgba(132,168,138,0.18) 0%, transparent 54%), radial-gradient(circle at 84% 78%, rgba(198,163,91,0.18) 0%, transparent 56%)',
    patternStrokeHex: '#B9CCB7',
    accentHex: '#4F7256',
    softSurfaceBg: 'rgba(255, 255, 255, 0.56)',
    softBorderHex: 'rgba(108, 146, 114, 0.34)',
    footerTextHex: '#253D2B',
    footerAccentHex: '#8C6B28',
  },
  'vn-trau-cau-xanh': {
    label: 'Trầu Cau Xanh Thuần Việt Liền Khối',
    texture: 'botanical-parchment',
    marginFrame: 'heritage-fret',
    divider: 'bamboo-joint',
    isDark: false,
    outerBackdropHex: '#D8E3D6',
    sheetGradient: 'linear-gradient(180deg, #F6F9F2 0%, #FDFEF9 52%, #EBF2E5 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 80% 18%, rgba(92,138,98,0.18) 0%, transparent 52%), radial-gradient(circle at 16% 80%, rgba(196,158,76,0.16) 0%, transparent 54%)',
    patternStrokeHex: '#AEC4AA',
    accentHex: '#3F6A48',
    softSurfaceBg: 'rgba(255, 255, 252, 0.58)',
    softBorderHex: 'rgba(84, 130, 92, 0.34)',
    footerTextHex: '#25412B',
    footerAccentHex: '#3F6A48',
  },
  'vn-sen-hong-thuan-viet': {
    label: 'Sen Hồng Thuần Việt Sứ Mịn Liền Khối',
    texture: 'pastel-watercolor',
    marginFrame: 'botanical-rails',
    divider: 'botanical-sprig',
    isDark: false,
    outerBackdropHex: '#F0DCE2',
    sheetGradient: 'linear-gradient(180deg, #FEF6F8 0%, #FFFDFD 50%, #F9E9EE 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 400px at 20% 24%, rgba(235,168,188,0.26) 0%, transparent 60%), radial-gradient(ellipse 80% 420px at 82% 76%, rgba(226,188,136,0.2) 0%, transparent 60%)',
    patternStrokeHex: '#E4B8C4',
    accentHex: '#B64F6C',
    softSurfaceBg: 'rgba(255, 253, 254, 0.56)',
    softBorderHex: 'rgba(208, 126, 150, 0.34)',
    footerTextHex: '#592837',
    footerAccentHex: '#B64F6C',
  },
  'vn-ao-dai-do-son': {
    label: 'Áo Dài Đỏ Son Lụa Tơ Liền Khối',
    texture: 'silk-brocade',
    marginFrame: 'double-hairline',
    divider: 'heart-filigree',
    isDark: false,
    outerBackdropHex: '#6E141C',
    sheetGradient: 'linear-gradient(180deg, #FFF8F2 0%, #FFFDF9 52%, #F9EAE0 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 50% 8%, rgba(176,30,42,0.14) 0%, transparent 56%), radial-gradient(circle at 50% 90%, rgba(198,158,82,0.2) 0%, transparent 56%)',
    patternStrokeHex: '#DFB69D',
    accentHex: '#A61C28',
    softSurfaceBg: 'rgba(255, 252, 248, 0.56)',
    softBorderHex: 'rgba(176, 40, 52, 0.3)',
    footerTextHex: '#63151C',
    footerAccentHex: '#A61C28',
  },
  'vn-tre-ngoc-lang-que': {
    label: 'Tre Ngọc Làng Quê Thanh Bình Liền Khối',
    texture: 'heritage-lacquer',
    marginFrame: 'corner-brackets',
    divider: 'bamboo-joint',
    isDark: false,
    outerBackdropHex: '#DCE3D3',
    sheetGradient: 'linear-gradient(180deg, #F7F9F1 0%, #FDFDF8 50%, #ECF1E1 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 14% 22%, rgba(108,144,94,0.18) 0%, transparent 54%), radial-gradient(circle at 86% 74%, rgba(192,162,92,0.18) 0%, transparent 56%)',
    patternStrokeHex: '#B8C8A6',
    accentHex: '#4E7043',
    softSurfaceBg: 'rgba(253, 253, 248, 0.58)',
    softBorderHex: 'rgba(98, 134, 86, 0.34)',
    footerTextHex: '#2B4024',
    footerAccentHex: '#4E7043',
  },
  'vn-hoa-mai-nam-bo': {
    label: 'Hoa Mai Nam Bộ Nắng Xuân Liền Khối',
    texture: 'botanical-parchment',
    marginFrame: 'botanical-rails',
    divider: 'diamond-hairline',
    isDark: false,
    outerBackdropHex: '#EFE2C0',
    sheetGradient: 'linear-gradient(180deg, #FFFBF0 0%, #FFFDF7 52%, #FAF0D4 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 84% 16%, rgba(235,190,74,0.24) 0%, transparent 52%), radial-gradient(circle at 16% 80%, rgba(212,158,52,0.2) 0%, transparent 54%)',
    patternStrokeHex: '#E3CA84',
    accentHex: '#B57B1C',
    softSurfaceBg: 'rgba(255, 253, 246, 0.56)',
    softBorderHex: 'rgba(198, 148, 48, 0.36)',
    footerTextHex: '#593D10',
    footerAccentHex: '#B57B1C',
  },
  'vn-dong-son-lac-viet': {
    label: 'Trống Đồng Lạc Việt Di Sản Liền Khối',
    texture: 'heritage-lacquer',
    marginFrame: 'heritage-fret',
    divider: 'wave-crest',
    isDark: false,
    outerBackdropHex: '#54361D',
    sheetGradient: 'linear-gradient(180deg, #FAF3E3 0%, #FDF9EE 50%, #F1E3C5 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 400px at 50% 10%, rgba(176,120,44,0.2) 0%, transparent 60%), radial-gradient(ellipse 80% 420px at 50% 88%, rgba(142,88,30,0.18) 0%, transparent 62%)',
    patternStrokeHex: '#D1B077',
    accentHex: '#8E5A22',
    softSurfaceBg: 'rgba(253, 249, 238, 0.54)',
    softBorderHex: 'rgba(166, 114, 46, 0.42)',
    footerTextHex: '#4E3114',
    footerAccentHex: '#8E5A22',
  },
  'vn-cung-dinh-hue': {
    label: 'Cung Đình Huế Hoàng Bào Liền Khối',
    texture: 'silk-brocade',
    marginFrame: 'arch-columns',
    divider: 'imperial-knot',
    isDark: true,
    outerBackdropHex: '#1F0C0E',
    sheetGradient: 'linear-gradient(180deg, #3B1015 0%, #2A0B0F 50%, #441319 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 400px at 50% 12%, rgba(214,168,82,0.22) 0%, transparent 60%), radial-gradient(ellipse 80% 420px at 50% 86%, rgba(214,168,82,0.18) 0%, transparent 62%)',
    patternStrokeHex: '#C6994A',
    accentHex: '#E0B96B',
    softSurfaceBg: 'rgba(58, 18, 23, 0.56)',
    softBorderHex: 'rgba(224, 185, 107, 0.36)',
    footerTextHex: '#F9EEDB',
    footerAccentHex: '#E6C278',
  },
  'vn-long-phung-son-mai': {
    label: 'Long Phụng Sơn Mài Huyền Kim Liền Khối',
    texture: 'velvet-starlight',
    marginFrame: 'heritage-fret',
    divider: 'imperial-knot',
    isDark: true,
    outerBackdropHex: '#100A0A',
    sheetGradient: 'linear-gradient(180deg, #1E1311 0%, #150D0C 50%, #241612 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 50% 14%, rgba(218,172,82,0.2) 0%, transparent 56%), radial-gradient(circle at 50% 84%, rgba(168,38,34,0.18) 0%, transparent 58%)',
    patternStrokeHex: '#C89E52',
    accentHex: '#E2BC6D',
    softSurfaceBg: 'rgba(34, 21, 18, 0.58)',
    softBorderHex: 'rgba(226, 188, 109, 0.34)',
    footerTextHex: '#F7EBD5',
    footerAccentHex: '#E2BC6D',
  },
  'vn-den-long-hoi-an': {
    label: 'Đèn Lồng Hội An Phố Cổ Liền Khối',
    texture: 'heritage-lacquer',
    marginFrame: 'corner-brackets',
    divider: 'crescent-star',
    isDark: false,
    outerBackdropHex: '#E5CFA8',
    sheetGradient: 'linear-gradient(180deg, #FCF4E2 0%, #FFFBF0 52%, #F5E3BE 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 22% 16%, rgba(214,132,54,0.2) 0%, transparent 54%), radial-gradient(circle at 82% 76%, rgba(182,58,48,0.14) 0%, transparent 56%)',
    patternStrokeHex: '#D8B27A',
    accentHex: '#A6531E',
    softSurfaceBg: 'rgba(255, 251, 240, 0.56)',
    softBorderHex: 'rgba(186, 114, 52, 0.36)',
    footerTextHex: '#4F2414',
    footerAccentHex: '#A6531E',
  },
  'vn-cuon-thu-hoang-gia': {
    label: 'Cuốn Thư Hoàng Gia Gấm Lụa Liền Khối',
    texture: 'silk-brocade',
    marginFrame: 'arch-columns',
    divider: 'imperial-knot',
    isDark: false,
    outerBackdropHex: '#47251A',
    sheetGradient: 'linear-gradient(180deg, #FFFDF7 0%, #FAF3E2 52%, #F2E3C4 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 75% 380px at 50% 8%, rgba(196,152,70,0.22) 0%, transparent 60%), radial-gradient(ellipse 75% 400px at 50% 90%, rgba(140,28,36,0.12) 0%, transparent 60%)',
    patternStrokeHex: '#D4B272',
    accentHex: '#8E2028',
    softSurfaceBg: 'rgba(255, 253, 247, 0.58)',
    softBorderHex: 'rgba(196, 152, 70, 0.44)',
    footerTextHex: '#5E1A1E',
    footerAccentHex: '#9A6E24',
  },
  'vn-vu-quy-hoa-hong': {
    label: 'Vu Quy Hoa Hồng Lụa Kem Liền Khối',
    texture: 'botanical-parchment',
    marginFrame: 'double-hairline',
    divider: 'heart-filigree',
    isDark: false,
    outerBackdropHex: '#EED6D9',
    sheetGradient: 'linear-gradient(180deg, #FFF7F8 0%, #FFFDFD 50%, #F9E6EA 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 82% 16%, rgba(196,76,98,0.16) 0%, transparent 52%), radial-gradient(circle at 18% 82%, rgba(206,154,96,0.16) 0%, transparent 54%)',
    patternStrokeHex: '#DFB0BA',
    accentHex: '#A6344B',
    softSurfaceBg: 'rgba(255, 252, 253, 0.58)',
    softBorderHex: 'rgba(194, 92, 114, 0.32)',
    footerTextHex: '#5A1F2D',
    footerAccentHex: '#A6344B',
  },
  'vn-hoa-xanh-navy': {
    label: 'Hoa Xanh Navy Sứ Thanh Liền Khối',
    texture: 'architectural-linen',
    marginFrame: 'editorial-columns',
    divider: 'botanical-sprig',
    isDark: false,
    outerBackdropHex: '#D5DEE8',
    sheetGradient: 'linear-gradient(180deg, #F5F8FC 0%, #FCFDFE 52%, #E8EFF7 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 18% 16%, rgba(44,82,130,0.14) 0%, transparent 54%), radial-gradient(circle at 84% 78%, rgba(182,148,86,0.16) 0%, transparent 56%)',
    patternStrokeHex: '#ADC0D6',
    accentHex: '#2A4E7A',
    softSurfaceBg: 'rgba(255, 255, 255, 0.62)',
    softBorderHex: 'rgba(66, 104, 150, 0.3)',
    footerTextHex: '#1D3554',
    footerAccentHex: '#2A4E7A',
  },

  // ==================== GROUP B: 22 CLASSIC, EDITORIAL, FLORAL, DARK & DESTINATION TEMPLATES ====================
  'envelope-olive': {
    label: 'Xanh Olive Địa Trung Hải Liền Khối',
    texture: 'botanical-parchment',
    marginFrame: 'corner-brackets',
    divider: 'botanical-sprig',
    isDark: false,
    outerBackdropHex: '#DEE2D5',
    sheetGradient: 'linear-gradient(180deg, #F7F7F0 0%, #FDFDF9 50%, #ECEFE3 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 80% 20%, rgba(124,136,96,0.18) 0%, transparent 54%), radial-gradient(circle at 20% 80%, rgba(188,162,108,0.16) 0%, transparent 56%)',
    patternStrokeHex: '#BEC6AA',
    accentHex: '#636F4B',
    softSurfaceBg: 'rgba(253, 253, 249, 0.58)',
    softBorderHex: 'rgba(116, 128, 92, 0.34)',
    footerTextHex: '#353C28',
    footerAccentHex: '#636F4B',
  },
  'arch-crimson': {
    label: 'Vòm Đỏ Hoàng Gia Liền Khối',
    texture: 'silk-brocade',
    marginFrame: 'arch-columns',
    divider: 'imperial-knot',
    isDark: false,
    outerBackdropHex: '#65161D',
    sheetGradient: 'linear-gradient(180deg, #FDF6F0 0%, #FFFDF9 50%, #F7E8DE 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 75% 380px at 50% 8%, rgba(148,26,34,0.14) 0%, transparent 60%), radial-gradient(ellipse 75% 400px at 50% 90%, rgba(198,158,82,0.18) 0%, transparent 60%)',
    patternStrokeHex: '#DBB6A4',
    accentHex: '#8E1C24',
    softSurfaceBg: 'rgba(255, 253, 249, 0.56)',
    softBorderHex: 'rgba(164, 42, 50, 0.3)',
    footerTextHex: '#5A1319',
    footerAccentHex: '#8E1C24',
  },
  'minimal-lily': {
    label: 'Bách Hợp Tối Giản Tinh Khôi Liền Khối',
    texture: 'porcelain-minimal',
    marginFrame: 'editorial-columns',
    divider: 'diamond-hairline',
    isDark: false,
    outerBackdropHex: '#EAE7E1',
    sheetGradient: 'linear-gradient(180deg, #FFFFFF 0%, #FAF9F6 54%, #F2EFE9 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 50% 10%, rgba(196,174,132,0.14) 0%, transparent 56%)',
    patternStrokeHex: '#D8D1C5',
    accentHex: '#8D7650',
    softSurfaceBg: 'rgba(255, 255, 255, 0.65)',
    softBorderHex: 'rgba(182, 166, 138, 0.36)',
    footerTextHex: '#332C26',
    footerAccentHex: '#8D7650',
  },
  'song-hy-arch': {
    label: 'Song Hỷ Vòm Truyền Thống Liền Khối',
    texture: 'silk-brocade',
    marginFrame: 'heritage-fret',
    divider: 'imperial-knot',
    isDark: false,
    outerBackdropHex: '#731A20',
    sheetGradient: 'linear-gradient(180deg, #FCF5EC 0%, #FFFDF8 50%, #F6E6D8 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 50% 14%, rgba(176,36,44,0.14) 0%, transparent 54%), radial-gradient(circle at 50% 88%, rgba(206,162,82,0.18) 0%, transparent 56%)',
    patternStrokeHex: '#DFBCA6',
    accentHex: '#9C1D26',
    softSurfaceBg: 'rgba(255, 253, 248, 0.56)',
    softBorderHex: 'rgba(176, 46, 54, 0.3)',
    footerTextHex: '#5E151B',
    footerAccentHex: '#9C1D26',
  },
  'heritage-gold': {
    label: 'Di Sản Ánh Kim Cẩm Thạch Liền Khối',
    texture: 'marble-veins',
    marginFrame: 'double-hairline',
    divider: 'diamond-hairline',
    isDark: false,
    outerBackdropHex: '#E8DFCC',
    sheetGradient: 'linear-gradient(180deg, #FBF6EA 0%, #FFFDF7 48%, #F2E5C9 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 85% 420px at 82% 16%, rgba(212,178,108,0.26) 0%, transparent 60%), radial-gradient(ellipse 85% 440px at 18% 82%, rgba(206,170,98,0.24) 0%, transparent 60%)',
    patternStrokeHex: '#D8BE8C',
    accentHex: '#A67E32',
    softSurfaceBg: 'rgba(255, 253, 247, 0.52)',
    softBorderHex: 'rgba(196, 158, 86, 0.42)',
    footerTextHex: '#4A381D',
    footerAccentHex: '#A67E32',
  },
  'arch-ivory': {
    label: 'Vòm Kiến Trúc Kem Ngà Liền Khối',
    texture: 'architectural-linen',
    marginFrame: 'arch-columns',
    divider: 'wave-crest',
    isDark: false,
    outerBackdropHex: '#EAE3D7',
    sheetGradient: 'linear-gradient(180deg, #FAF7F1 0%, #FFFFFF 52%, #F3ECE0 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 70% 380px at 50% 6%, rgba(204,180,136,0.2) 0%, transparent 60%)',
    patternStrokeHex: '#DBD0BC',
    accentHex: '#9E7F4A',
    softSurfaceBg: 'rgba(255, 255, 255, 0.58)',
    softBorderHex: 'rgba(192, 166, 122, 0.38)',
    footerTextHex: '#453A2E',
    footerAccentHex: '#9E7F4A',
  },
  'polaroid-editorial': {
    label: 'Tạp Chí Polaroid Mỹ Thuật Liền Khối',
    texture: 'editorial-broadsheet',
    marginFrame: 'editorial-columns',
    divider: 'editorial-rule',
    isDark: false,
    outerBackdropHex: '#E6E1D8',
    sheetGradient: 'linear-gradient(180deg, #FAF8F4 0%, #FFFFFF 50%, #F2EEE6 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 18% 20%, rgba(196,178,150,0.18) 0%, transparent 56%)',
    patternStrokeHex: '#D5CEC2',
    accentHex: '#7A6343',
    softSurfaceBg: 'rgba(255, 255, 255, 0.62)',
    softBorderHex: 'rgba(166, 152, 132, 0.36)',
    footerTextHex: '#2F2923',
    footerAccentHex: '#7A6343',
  },
  'calligraphy-crimson': {
    label: 'Thư Pháp Đỏ Son Giấy Dó Liền Khối',
    texture: 'heritage-lacquer',
    marginFrame: 'corner-brackets',
    divider: 'imperial-knot',
    isDark: false,
    outerBackdropHex: '#6A191F',
    sheetGradient: 'linear-gradient(180deg, #FBF4EB 0%, #FFFDF8 50%, #F4E4D4 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 82% 16%, rgba(164,34,42,0.14) 0%, transparent 52%), radial-gradient(circle at 18% 82%, rgba(192,146,72,0.18) 0%, transparent 54%)',
    patternStrokeHex: '#DBB79D',
    accentHex: '#961E26',
    softSurfaceBg: 'rgba(255, 253, 248, 0.56)',
    softBorderHex: 'rgba(172, 46, 54, 0.3)',
    footerTextHex: '#56151B',
    footerAccentHex: '#961E26',
  },
  'sage-lotus': {
    label: 'Hương Sen Xanh Bạc Hà Liền Khối',
    texture: 'botanical-parchment',
    marginFrame: 'botanical-rails',
    divider: 'botanical-sprig',
    isDark: false,
    outerBackdropHex: '#DAE4DC',
    sheetGradient: 'linear-gradient(180deg, #F3F8F4 0%, #FCFEFC 50%, #E7F0E9 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 20% 18%, rgba(124,164,136,0.18) 0%, transparent 54%), radial-gradient(circle at 82% 80%, rgba(212,174,182,0.18) 0%, transparent 56%)',
    patternStrokeHex: '#B6CCB9',
    accentHex: '#4E7A5B',
    softSurfaceBg: 'rgba(255, 255, 255, 0.58)',
    softBorderHex: 'rgba(98, 144, 112, 0.34)',
    footerTextHex: '#25402E',
    footerAccentHex: '#4E7A5B',
  },
  'calligraphy-emerald': {
    label: 'Ngọc Lục Bảo Thư Pháp Liền Khối',
    texture: 'silk-brocade',
    marginFrame: 'double-hairline',
    divider: 'bamboo-joint',
    isDark: false,
    outerBackdropHex: '#183629',
    sheetGradient: 'linear-gradient(180deg, #F3F8F5 0%, #FCFDFC 52%, #E5F0EA 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 380px at 50% 8%, rgba(28,96,68,0.14) 0%, transparent 60%), radial-gradient(ellipse 80% 400px at 50% 90%, rgba(196,158,82,0.18) 0%, transparent 60%)',
    patternStrokeHex: '#A7C6B6',
    accentHex: '#1E6346',
    softSurfaceBg: 'rgba(255, 255, 255, 0.6)',
    softBorderHex: 'rgba(46, 112, 84, 0.32)',
    footerTextHex: '#153B2B',
    footerAccentHex: '#9E7830',
  },
  'midnight-gala': {
    label: 'Dạ Tiệc Nửa Đêm Nhung Sao Liền Khối',
    texture: 'velvet-starlight',
    marginFrame: 'celestial-thin',
    divider: 'crescent-star',
    isDark: true,
    outerBackdropHex: '#070B14',
    sheetGradient: 'linear-gradient(180deg, #111829 0%, #0D1322 50%, #161F35 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 50% 12%, rgba(212,175,95,0.18) 0%, transparent 56%), radial-gradient(circle at 80% 74%, rgba(92,126,198,0.14) 0%, transparent 56%)',
    patternStrokeHex: '#9E8550',
    accentHex: '#DFBE74',
    softSurfaceBg: 'rgba(18, 26, 46, 0.56)',
    softBorderHex: 'rgba(223, 190, 116, 0.3)',
    footerTextHex: '#F4EDE0',
    footerAccentHex: '#DFBE74',
  },
  'santorini-arch': {
    label: 'Vòm Biển Xanh Santorini Liền Khối',
    texture: 'architectural-linen',
    marginFrame: 'arch-columns',
    divider: 'wave-crest',
    isDark: false,
    outerBackdropHex: '#D3E3F0',
    sheetGradient: 'linear-gradient(180deg, #F4F9FD 0%, #FFFFFF 52%, #E5F1FA 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 80% 400px at 50% 10%, rgba(44,120,196,0.14) 0%, transparent 60%)',
    patternStrokeHex: '#A7C8E3',
    accentHex: '#2563A6',
    softSurfaceBg: 'rgba(255, 255, 255, 0.64)',
    softBorderHex: 'rgba(66, 130, 196, 0.3)',
    footerTextHex: '#183C66',
    footerAccentHex: '#2563A6',
  },
  'newspaper-vogue': {
    label: 'Nhật Báo Tình Yêu Vogue Liền Khối',
    texture: 'editorial-broadsheet',
    marginFrame: 'editorial-columns',
    divider: 'editorial-rule',
    isDark: false,
    outerBackdropHex: '#DCD8CF',
    sheetGradient: 'linear-gradient(180deg, #F9F7F2 0%, #FCFAF5 50%, #F1EDE4 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 50% 0%, rgba(164,154,138,0.14) 0%, transparent 58%)',
    patternStrokeHex: '#CCC5B8',
    accentHex: '#3A342E',
    softSurfaceBg: 'rgba(252, 250, 245, 0.6)',
    softBorderHex: 'rgba(72, 64, 56, 0.28)',
    footerTextHex: '#231F1B',
    footerAccentHex: '#7A6343',
  },
  'wax-seal-kraft': {
    label: 'Giấy Kraft Dấu Sáp Thủ Công Liền Khối',
    texture: 'terracotta-artisan',
    marginFrame: 'organic-deckle',
    divider: 'heart-filigree',
    isDark: false,
    outerBackdropHex: '#DFCEB8',
    sheetGradient: 'linear-gradient(180deg, #F6EDE0 0%, #FAF4EA 52%, #ECDEC9 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 80% 18%, rgba(178,132,82,0.2) 0%, transparent 54%), radial-gradient(circle at 18% 82%, rgba(164,98,64,0.16) 0%, transparent 56%)',
    patternStrokeHex: '#D1B692',
    accentHex: '#8C5B32',
    softSurfaceBg: 'rgba(252, 247, 239, 0.56)',
    softBorderHex: 'rgba(154, 108, 66, 0.36)',
    footerTextHex: '#4E341D',
    footerAccentHex: '#8C5B32',
  },
  'window-frame-cream': {
    label: 'Khung Cửa Sổ Kem Sữa Pháp Liền Khối',
    texture: 'architectural-linen',
    marginFrame: 'double-hairline',
    divider: 'diamond-hairline',
    isDark: false,
    outerBackdropHex: '#EBE4D8',
    sheetGradient: 'linear-gradient(180deg, #FCF9F3 0%, #FFFFFF 50%, #F4ECE0 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 50% 14%, rgba(212,186,142,0.18) 0%, transparent 58%)',
    patternStrokeHex: '#DDD1BD',
    accentHex: '#9C7E4D',
    softSurfaceBg: 'rgba(255, 255, 255, 0.6)',
    softBorderHex: 'rgba(190, 166, 126, 0.36)',
    footerTextHex: '#463A2E',
    footerAccentHex: '#9C7E4D',
  },
  'terracotta-boho': {
    label: 'Đất Nung Boho Hoàng Hôn Liền Khối',
    texture: 'terracotta-artisan',
    marginFrame: 'organic-deckle',
    divider: 'crescent-star',
    isDark: false,
    outerBackdropHex: '#E5CEC2',
    sheetGradient: 'linear-gradient(180deg, #FBF2EC 0%, #FFF9F5 50%, #F4E1D6 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 20% 16%, rgba(198,112,78,0.18) 0%, transparent 54%), radial-gradient(circle at 82% 80%, rgba(212,158,108,0.18) 0%, transparent 56%)',
    patternStrokeHex: '#DFB6A2',
    accentHex: '#B35B3A',
    softSurfaceBg: 'rgba(255, 249, 245, 0.58)',
    softBorderHex: 'rgba(186, 102, 72, 0.34)',
    footerTextHex: '#5A2D1C',
    footerAccentHex: '#B35B3A',
  },
  'lavender-blush': {
    label: 'Oải Hương Mơ Màng Liền Khối',
    texture: 'pastel-watercolor',
    marginFrame: 'botanical-rails',
    divider: 'heart-filigree',
    isDark: false,
    outerBackdropHex: '#E6DFEE',
    sheetGradient: 'linear-gradient(180deg, #F9F6FC 0%, #FDFCFE 50%, #EFE8F6 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 82% 16%, rgba(164,132,202,0.2) 0%, transparent 54%), radial-gradient(circle at 18% 82%, rgba(218,162,190,0.18) 0%, transparent 56%)',
    patternStrokeHex: '#D0C0E2',
    accentHex: '#7A5B9C',
    softSurfaceBg: 'rgba(253, 252, 254, 0.6)',
    softBorderHex: 'rgba(138, 108, 174, 0.32)',
    footerTextHex: '#3E2B54',
    footerAccentHex: '#7A5B9C',
  },
  'double-happiness-ivory': {
    label: 'Song Hỷ Ngà Vàng Thanh Nhã Liền Khối',
    texture: 'porcelain-minimal',
    marginFrame: 'heritage-fret',
    divider: 'imperial-knot',
    isDark: false,
    outerBackdropHex: '#EDE4D6',
    sheetGradient: 'linear-gradient(180deg, #FCF8F1 0%, #FFFDF9 50%, #F5EBDC 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 50% 10%, rgba(196,158,86,0.18) 0%, transparent 56%)',
    patternStrokeHex: '#DBC49A',
    accentHex: '#9C7330',
    softSurfaceBg: 'rgba(255, 253, 249, 0.58)',
    softBorderHex: 'rgba(196, 158, 86, 0.38)',
    footerTextHex: '#4E3B21',
    footerAccentHex: '#9C7330',
  },
  'split-vertical-noir': {
    label: 'Haute Couture Đen Trắng Liền Khối',
    texture: 'velvet-starlight',
    marginFrame: 'editorial-columns',
    divider: 'editorial-rule',
    isDark: true,
    outerBackdropHex: '#0A0A0B',
    sheetGradient: 'linear-gradient(180deg, #161618 0%, #111113 50%, #1B1A1D 100%)',
    ambientAuraCss:
      'radial-gradient(ellipse 75% 380px at 50% 8%, rgba(255,255,255,0.06) 0%, transparent 60%)',
    patternStrokeHex: '#5A554E',
    accentHex: '#D6C4A4',
    softSurfaceBg: 'rgba(28, 28, 31, 0.58)',
    softBorderHex: 'rgba(214, 196, 164, 0.28)',
    footerTextHex: '#F4F1EC',
    footerAccentHex: '#D6C4A4',
  },
  'ribbon-champagne': {
    label: 'Ruy Băng Lụa Champagne Liền Khối',
    texture: 'marble-veins',
    marginFrame: 'corner-brackets',
    divider: 'heart-filigree',
    isDark: false,
    outerBackdropHex: '#ECE3D3',
    sheetGradient: 'linear-gradient(180deg, #FBF7EE 0%, #FFFDF9 52%, #F3E8D5 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 22% 18%, rgba(218,188,132,0.24) 0%, transparent 54%), radial-gradient(circle at 80% 80%, rgba(218,188,132,0.22) 0%, transparent 56%)',
    patternStrokeHex: '#DEC79D',
    accentHex: '#B38A46',
    softSurfaceBg: 'rgba(255, 253, 249, 0.56)',
    softBorderHex: 'rgba(198, 163, 91, 0.4)',
    footerTextHex: '#4B3C2B',
    footerAccentHex: '#B38A46',
  },
  'golden-circle-velvet': {
    label: 'Vòng Tròn Hoàng Kim Nhung Tối Liền Khối',
    texture: 'velvet-starlight',
    marginFrame: 'celestial-thin',
    divider: 'crescent-star',
    isDark: true,
    outerBackdropHex: '#0F0B09',
    sheetGradient: 'linear-gradient(180deg, #1E1612 0%, #150F0C 50%, #241A14 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 50% 14%, rgba(218,176,92,0.22) 0%, transparent 56%), radial-gradient(circle at 50% 86%, rgba(196,148,68,0.16) 0%, transparent 58%)',
    patternStrokeHex: '#B89454',
    accentHex: '#E2BE72',
    softSurfaceBg: 'rgba(34, 24, 19, 0.56)',
    softBorderHex: 'rgba(226, 190, 114, 0.32)',
    footerTextHex: '#F7EFE2',
    footerAccentHex: '#E2BE72',
  },
  'coffee-espresso': {
    label: 'Cà Phê Espresso Tạp Chí Liền Khối',
    texture: 'editorial-broadsheet',
    marginFrame: 'double-hairline',
    divider: 'editorial-rule',
    isDark: false,
    outerBackdropHex: '#DDD1C3',
    sheetGradient: 'linear-gradient(180deg, #F8F2EA 0%, #FDFBF7 52%, #EFE5D7 100%)',
    ambientAuraCss:
      'radial-gradient(circle at 80% 16%, rgba(146,108,74,0.16) 0%, transparent 54%), radial-gradient(circle at 18% 82%, rgba(164,126,88,0.14) 0%, transparent 56%)',
    patternStrokeHex: '#CEBCA6',
    accentHex: '#6F4E37',
    softSurfaceBg: 'rgba(253, 251, 247, 0.58)',
    softBorderHex: 'rgba(126, 92, 66, 0.34)',
    footerTextHex: '#3D291C',
    footerAccentHex: '#6F4E37',
  },
};

export const SEAMLESS_SHEET_LAYOUT_COUNT = Object.keys(SEAMLESS_SHEET_CONFIGS).length;

export function getSeamlessSheetConfig(
  coverLayout?: TemplateCoverLayout | null
): SeamlessSheetConfig | null {
  if (!coverLayout) return null;
  return SEAMLESS_SHEET_CONFIGS[coverLayout] || null;
}
