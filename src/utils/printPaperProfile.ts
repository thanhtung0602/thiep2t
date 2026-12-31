import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { TemplateCoverLayout, ThemeId, WeddingCardData } from '../types/wedding';
import { isBirthdayCard } from './cardDesignSystem';
import { resolveCardFontCss } from './fontCatalog';
import {
  extractYmdHmFromIso,
  formatYmdToViDateDisplay,
  resolveFeaturedWeddingEvent,
} from './weddingDateSync';

export type PrintPaperSizeId = '12x17' | 'a6' | '13x18';
export type PrintLayoutMode = '3-sheets' | 'bifold' | 'envelope';
export type PrintInkMode = 'original' | 'paper-saving';
export type PrintHostSide = 'groom-first' | 'bride-first';
export type PrintPdfImposition = 'exact-card' | 'a4-2up';

export type PrintFrameStyle =
  | 'hexagon'
  | 'capsule-arch'
  | 'newspaper'
  | 'minimal-fine'
  | 'polygon-gold'
  | 'marble-emerald'
  | 'garden-editorial'
  | 'velvet-arch'
  | 'couture-arch'
  | 'olive-botanical'
  | 'royal-songhy'
  | 'classic-double';

export type PrintEmblemType = 'song-hy' | 'rings' | 'monogram' | 'newspaper-crest';

export interface PrintPaperSizeSpec {
  id: PrintPaperSizeId;
  label: string;
  shortLabel: string;
  widthMm: number;
  heightMm: number;
  widthPx300: number;
  heightPx300: number;
}

export const PRINT_PAPER_SIZES: Record<PrintPaperSizeId, PrintPaperSizeSpec> = {
  '12x17': {
    id: '12x17',
    label: '12 × 17 cm (Chuẩn thiệp cưới VN)',
    shortLabel: '12 × 17 cm',
    widthMm: 120,
    heightMm: 170,
    widthPx300: 1417,
    heightPx300: 2008,
  },
  a6: {
    id: 'a6',
    label: 'A6 (10.5 × 14.8 cm — Nhỏ gọn)',
    shortLabel: 'A6 (10.5×14.8)',
    widthMm: 105,
    heightMm: 148,
    widthPx300: 1240,
    heightPx300: 1748,
  },
  '13x18': {
    id: '13x18',
    label: '13 × 18 cm (Bespoke Cao Cấp)',
    shortLabel: '13 × 18 cm',
    widthMm: 130,
    heightMm: 180,
    widthPx300: 1535,
    heightPx300: 2126,
  },
};

export interface PrintCardOptions {
  paperSize: PrintPaperSizeId;
  layoutMode: PrintLayoutMode;
  inkMode: PrintInkMode;
  hostSide: PrintHostSide;
  pdfImposition: PrintPdfImposition;
  showCoverPhoto: boolean;
  showOnlineQr: boolean;
  showCropMarks: boolean;
  customGuestName: string;
}

export const DEFAULT_PRINT_CARD_OPTIONS: PrintCardOptions = {
  paperSize: '12x17',
  layoutMode: '3-sheets',
  inkMode: 'original',
  hostSide: 'groom-first',
  pdfImposition: 'exact-card',
  showCoverPhoto: true,
  showOnlineQr: true,
  showCropMarks: true,
  customGuestName: '',
};

export interface PrintPaperProfile {
  layoutKey: string;
  styleLabel: string;
  isDark: boolean;
  paperBg: string;
  paperBgSecondary: string;
  paperBgImageUrl?: string;
  inkPrimary: string;
  inkSecondary: string;
  inkMuted: string;
  accentColor: string;
  goldFoilColor: string;
  borderColor: string;
  frameStyle: PrintFrameStyle;
  emblemType: PrintEmblemType;
  cornerOrnamentUrl?: string;
  coverIllustrationUrl?: string;
  headingFont: string;
  scriptFont: string;
  bodyFont: string;
  saveTheDateHeading: string;
}

const DEFAULT_HEADING_FONT = '"Cormorant Garamond", "Playfair Display", Georgia, serif';
const DEFAULT_SCRIPT_FONT = '"Great Vibes", "Dancing Script", cursive';
const DEFAULT_BODY_FONT = '"Be Vietnam Pro", "Montserrat", sans-serif';

const LAYOUT_PROFILES: Partial<Record<TemplateCoverLayout, Omit<PrintPaperProfile, 'layoutKey' | 'headingFont' | 'scriptFont' | 'bodyFont'>>> = {
  'vn-lua-hong-phan-dau-sap-ruou-vang': {
    styleLabel: 'Giấy Toile Hồng Phấn • Lụa Hồng & Dấu Sáp Thiên Nga VIP',
    isDark: false,
    paperBg: '#F8ECEE',
    paperBgSecondary: '#F4E3E7',
    paperBgImageUrl: '/images/blush-silk-rococo/blush-toile-wallpaper.webp',
    inkPrimary: '#421728',
    inkSecondary: '#5E2D40',
    inkMuted: '#88606E',
    accentColor: '#6E1938',
    goldFoilColor: '#C996A6',
    borderColor: '#D6A9B7',
    frameStyle: 'couture-arch',
    emblemType: 'monogram',
    saveTheDateHeading: "We're Getting Married",
  },
  'vn-vuon-suong-hong-tranh-khac-reu': {
    styleLabel: 'Giấy Cotton Kem Ngà • Tranh Khắc Toile Rêu & Hồng Sương',
    isDark: false,
    paperBg: '#FAF6EE',
    paperBgSecondary: '#F5EFE3',
    paperBgImageUrl: '/images/blush-toile/ivory-cotton-paper.webp',
    inkPrimary: '#2E3326',
    inkSecondary: '#484D3E',
    inkMuted: '#737864',
    accentColor: '#536337',
    goldFoilColor: '#C593A1',
    borderColor: '#D6CCBC',
    frameStyle: 'olive-botanical',
    emblemType: 'monogram',
    saveTheDateHeading: 'Wedding Day',
  },
  'vn-phong-bi-o-liu-giay-kem-editorial': {
    styleLabel: 'Giấy Cotton Trắng Ngà • Phong Bì Ô-Liu & Dấu Sáp Vàng Đồng VIP',
    isDark: false,
    paperBg: '#FAF7F2',
    paperBgSecondary: '#F5F1E9',
    inkPrimary: '#2C2E24',
    inkSecondary: '#4A4D3E',
    inkMuted: '#6E7160',
    accentColor: '#6E774A',
    goldFoilColor: '#B89B5E',
    borderColor: '#CFD2BF',
    frameStyle: 'olive-botanical',
    emblemType: 'monogram',
    saveTheDateHeading: 'Olive Paper Editorial',
  },
  'vn-to-duyen-xanh-hoa-rum-lua': {
    styleLabel: 'Giấy Cotton Kem Sứ • Tơ Duyên Xanh & Hoa Rum Trắng VIP',
    isDark: false,
    paperBg: '#FAFBF7',
    paperBgSecondary: '#F3F6EE',
    paperBgImageUrl: '/images/to-duyen-xanh/ivory-cotton-seamless.webp',
    inkPrimary: '#283E27',
    inkSecondary: '#465643',
    inkMuted: '#6A7A64',
    accentColor: '#5B7547',
    goldFoilColor: '#8CA375',
    borderColor: '#D4DEC9',
    frameStyle: 'olive-botanical',
    emblemType: 'monogram',
    saveTheDateHeading: 'Tơ Duyên Xanh',
  },
  'vn-o-liu-nhung-do-italian-old-money': {
    styleLabel: 'Giấy Toile Chim Hoa • Hương Lụa Ô-Liu & Đỏ Rượu VIP',
    isDark: false,
    paperBg: '#F6F3EB',
    paperBgSecondary: '#FAF7F0',
    paperBgImageUrl: '/images/italian-olive-velvet/italian-toile-seamless.webp',
    inkPrimary: '#2F2A22',
    inkSecondary: '#4C463B',
    inkMuted: '#6E6859',
    accentColor: '#6F1224',
    goldFoilColor: '#6F7A4D',
    borderColor: '#C8C4B2',
    frameStyle: 'olive-botanical',
    emblemType: 'monogram',
    saveTheDateHeading: 'Italian Old Money',
  },
  'vn-so-tay-ve-tay-lets-get-married': {
    styleLabel: "Giấy Cotton Kem Vẽ Tay • Let's Get Married",
    isDark: false,
    paperBg: '#FDFBF4',
    paperBgSecondary: '#FFFDF8',
    paperBgImageUrl: '/images/sketchbook-love/sketch-ivory-cotton.webp',
    inkPrimary: '#4E1D15',
    inkSecondary: '#5B2E24',
    inkMuted: '#8A5A4E',
    accentColor: '#561A14',
    goldFoilColor: '#B89151',
    borderColor: '#D8C7B2',
    frameStyle: 'minimal-fine',
    emblemType: 'monogram',
    saveTheDateHeading: "Let's Get Married",
  },
  'vn-lua-nang-nhan-kim-cuong': {
    styleLabel: 'Lụa Nắng Kem Champagne • Nhẫn Kim Cương Du Hành',
    isDark: false,
    paperBg: '#FAF0E2',
    paperBgSecondary: '#FFFDF8',
    paperBgImageUrl: '/images/lua-nang-ring/lua-nang-silk-paper.webp',
    inkPrimary: '#3B2A1A',
    inkSecondary: '#54402C',
    inkMuted: '#876F52',
    accentColor: '#9C763B',
    goldFoilColor: '#C5A059',
    borderColor: '#DECBA8',
    frameStyle: 'minimal-fine',
    emblemType: 'monogram',
    saveTheDateHeading: 'Lụa Nắng',
  },
  'vn-ngoc-trai-anh-nang-save-our-date': {
    styleLabel: 'Giấy Cotton Trắng Ngọc Trai Ánh Nắng • Save Our Date',
    isDark: false,
    paperBg: '#F6F5F2',
    paperBgSecondary: '#FAF9F6',
    paperBgImageUrl: '/images/save-our-date-pearl/alabaster-sunlit-cotton.webp',
    inkPrimary: '#262321',
    inkSecondary: '#4E453D',
    inkMuted: '#7A6A55',
    accentColor: '#8E6E3B',
    goldFoilColor: '#B89B67',
    borderColor: '#DFD8CC',
    frameStyle: 'minimal-fine',
    emblemType: 'monogram',
    saveTheDateHeading: 'Save Our Date',
  },
  'vn-khien-hoang-gia-tua-rua-lua': {
    styleLabel: 'Giấy Cotton Trắng Ngà & Huy Hiệu Khiên Đỏ • Imperial Crest',
    isDark: false,
    paperBg: '#F8F6F1',
    paperBgSecondary: '#FDFBF7',
    paperBgImageUrl: '/images/vn-wedding/shield-ivory-cotton-bg.webp',
    inkPrimary: '#281E1A',
    inkSecondary: '#4E3D33',
    inkMuted: '#8A6D42',
    accentColor: '#961822',
    goldFoilColor: '#C6A262',
    borderColor: '#D6C4A3',
    frameStyle: 'classic-double',
    emblemType: 'monogram',
    cornerOrnamentUrl: '/images/vn-wedding/shield-cream-tulip-rgba.webp',
    coverIllustrationUrl: '/images/vn-wedding/shield-crimson-tassel-rgba.webp',
    saveTheDateHeading: 'Wedding Invitation',
  },
  'vn-kraft-day-day-we-say-yes': {
    styleLabel: 'Giấy Cotton Kem Hạnh Nhân & Đai Kraft • We Say Yes',
    isDark: false,
    paperBg: '#F5ECE4',
    paperBgSecondary: '#FAF4EE',
    paperBgImageUrl: '/images/vn-wedding/kraft-almond-cotton-bg.webp',
    inkPrimary: '#4F3829',
    inkSecondary: '#6F523E',
    inkMuted: '#91725B',
    accentColor: '#8A654B',
    goldFoilColor: '#B89477',
    borderColor: '#CEB59F',
    frameStyle: 'minimal-fine',
    emblemType: 'monogram',
    cornerOrnamentUrl: '/images/vn-wedding/kraft-pampas-goldleaf-rgba.webp',
    coverIllustrationUrl: '/images/vn-wedding/kraft-couple-backview-rgba.webp',
    saveTheDateHeading: 'We Say Yes',
  },
  'vn-hong-dao-hoa-anemone-luc-giac': {
    styleLabel: 'Giấy Cotton Hồng Đào • Khung Lục Giác',
    isDark: false,
    paperBg: '#FCEEE8',
    paperBgSecondary: '#FFF7F3',
    paperBgImageUrl: '/images/vn-wedding/peach-apricot-cotton-bg.webp',
    inkPrimary: '#4B2825',
    inkSecondary: '#734B45',
    inkMuted: '#9B756D',
    accentColor: '#C23F42',
    goldFoilColor: '#C79479',
    borderColor: '#D6A68E',
    frameStyle: 'hexagon',
    emblemType: 'song-hy',
    cornerOrnamentUrl: '/images/vn-wedding/peach-tulip-stem-accent.webp',
    coverIllustrationUrl: '/images/vn-wedding/peach-anemone-couple-banner.webp',
    saveTheDateHeading: 'Save the Date',
  },
  'vn-bao-cuoi-the-wedding-post': {
    styleLabel: 'Ấn Phẩm Báo Cưới • The Wedding Post',
    isDark: false,
    paperBg: '#F4F1EA',
    paperBgSecondary: '#FAF8F3',
    inkPrimary: '#181715',
    inkSecondary: '#3A3732',
    inkMuted: '#6E6960',
    accentColor: '#8C2D2B',
    goldFoilColor: '#8C2D2B',
    borderColor: '#181715',
    frameStyle: 'newspaper',
    emblemType: 'newspaper-crest',
    cornerOrnamentUrl: '/images/vn-wedding/newspaper-orchid-blossom.webp',
    saveTheDateHeading: 'THE WEDDING POST',
  },
  'vn-no-lua-trang-co-hoa-toi-gian': {
    styleLabel: 'Giấy Mỹ Thuật Trắng Kem • Tối Giản',
    isDark: false,
    paperBg: '#ECE9E2',
    paperBgSecondary: '#F7F5F0',
    inkPrimary: '#1F211E',
    inkSecondary: '#3E423B',
    inkMuted: '#6C7067',
    accentColor: '#5B6857',
    goldFoilColor: '#8A8475',
    borderColor: '#B8B4A8',
    frameStyle: 'minimal-fine',
    emblemType: 'monogram',
    cornerOrnamentUrl: '/images/vn-wedding/ivory-meadow-sprig.webp',
    saveTheDateHeading: 'Wedding Invitation',
  },
  'vn-do-ruou-khung-da-giac-hoa-hong': {
    styleLabel: 'Giấy Nhung Đỏ Rượu • Ép Kim Vàng Hồng',
    isDark: true,
    paperBg: '#470A14',
    paperBgSecondary: '#5B101D',
    inkPrimary: '#FFF9F8',
    inkSecondary: '#F7E5E8',
    inkMuted: '#E2BCC3',
    accentColor: '#E5BC9B',
    goldFoilColor: '#E5BC9B',
    borderColor: '#E5BC9B',
    frameStyle: 'polygon-gold',
    emblemType: 'rings',
    cornerOrnamentUrl: '/images/vn-wedding/burgundy-calla-bouquet.webp',
    saveTheDateHeading: 'Save the Date',
  },
  'vn-thach-anh-ngoc-trai-cam-thach': {
    styleLabel: 'Giấy Cẩm Thạch Ngọc Trai • Ánh Ngọc Bích',
    isDark: false,
    paperBg: '#F7F4EE',
    paperBgSecondary: '#FCFBF7',
    paperBgImageUrl: '/images/vn-wedding/alabaster-marble-bg.jpg',
    inkPrimary: '#1C322D',
    inkSecondary: '#38524C',
    inkMuted: '#687C76',
    accentColor: '#2D6A5F',
    goldFoilColor: '#C5A467',
    borderColor: '#C5A467',
    frameStyle: 'marble-emerald',
    emblemType: 'monogram',
    saveTheDateHeading: 'Save the Date',
  },
  'vn-vuon-hong-nang-mai': {
    styleLabel: 'Giấy Kem Nắng Mai • Cổ Điển Tạp Chí',
    isDark: false,
    paperBg: '#FBF7F0',
    paperBgSecondary: '#FFFDF8',
    inkPrimary: '#3B2E22',
    inkSecondary: '#584738',
    inkMuted: '#887664',
    accentColor: '#8E6E47',
    goldFoilColor: '#C5A87E',
    borderColor: '#C5A87E',
    frameStyle: 'garden-editorial',
    emblemType: 'monogram',
    saveTheDateHeading: 'The Wedding Of',
  },
  'vn-nhung-do-hop-nhan-3d': {
    styleLabel: 'Nhung Đỏ Hoàng Gia • Ép Kim Vàng Champagne',
    isDark: true,
    paperBg: '#4A1220',
    paperBgSecondary: '#380C17',
    inkPrimary: '#FFF9EF',
    inkSecondary: '#F4E8D8',
    inkMuted: '#DFC9AE',
    accentColor: '#D4AF6A',
    goldFoilColor: '#E3C17E',
    borderColor: '#D4AF6A',
    frameStyle: 'velvet-arch',
    emblemType: 'rings',
    saveTheDateHeading: 'The Wedding Of',
  },
  'vn-thiep-giay-lua-ngoc-trai': {
    styleLabel: 'Giấy Lụa Ngọc Trai Couture • Khung Vòm',
    isDark: false,
    paperBg: '#F9F7F3',
    paperBgSecondary: '#FFFFFF',
    inkPrimary: '#2D2722',
    inkSecondary: '#544B43',
    inkMuted: '#857B72',
    accentColor: '#8D7650',
    goldFoilColor: '#C5A467',
    borderColor: '#D8CFC2',
    frameStyle: 'couture-arch',
    emblemType: 'monogram',
    saveTheDateHeading: 'Wedding Invitation',
  },
  'vn-thiep-olive-dia-than': {
    styleLabel: 'Giấy Cotton Xanh Ô-Liu • Botanical',
    isDark: false,
    paperBg: '#F7F3EA',
    paperBgSecondary: '#FCF9F3',
    inkPrimary: '#2C3724',
    inkSecondary: '#47563B',
    inkMuted: '#737E69',
    accentColor: '#475C37',
    goldFoilColor: '#9C8B68',
    borderColor: '#B5BDA9',
    frameStyle: 'olive-botanical',
    emblemType: 'monogram',
    saveTheDateHeading: 'Save the Date',
  },
};

function getThemeFallbackProfile(themeId: ThemeId): Omit<PrintPaperProfile, 'layoutKey' | 'headingFont' | 'scriptFont' | 'bodyFont'> {
  switch (themeId) {
    case 'royal-crimson':
      return {
        styleLabel: 'Truyền Thống Đỏ Nhung • Vàng Son',
        isDark: true,
        paperBg: '#7A161E',
        paperBgSecondary: '#5F0E15',
        inkPrimary: '#FFF9F0',
        inkSecondary: '#F7E7CF',
        inkMuted: '#E4C79F',
        accentColor: '#E5C16A',
        goldFoilColor: '#E5C16A',
        borderColor: '#D8AF56',
        frameStyle: 'royal-songhy',
        emblemType: 'song-hy',
        saveTheDateHeading: 'Thiệp Báo Hỷ',
      };
    case 'midnight-velvet':
      return {
        styleLabel: 'Dạ Tiệc Đêm Sao • Ép Kim Vàng',
        isDark: true,
        paperBg: '#121E36',
        paperBgSecondary: '#0C1527',
        inkPrimary: '#FAF6EE',
        inkSecondary: '#E3DCCA',
        inkMuted: '#B6B4BD',
        accentColor: '#DFBF79',
        goldFoilColor: '#E6CA88',
        borderColor: '#C8A65C',
        frameStyle: 'velvet-arch',
        emblemType: 'rings',
        saveTheDateHeading: 'The Wedding Of',
      };
    case 'garden-floral':
      return {
        styleLabel: 'Giấy Cotton Sân Vườn • Xanh Lá Ô-Liu',
        isDark: false,
        paperBg: '#F6F7F2',
        paperBgSecondary: '#FCFDF9',
        inkPrimary: '#24352A',
        inkSecondary: '#45594B',
        inkMuted: '#738579',
        accentColor: '#4E6B53',
        goldFoilColor: '#B9985A',
        borderColor: '#BDC9BE',
        frameStyle: 'olive-botanical',
        emblemType: 'monogram',
        saveTheDateHeading: 'Save the Date',
      };
    case 'ocean-azure':
      return {
        styleLabel: 'Giấy Mỹ Thuật Xanh Biển • Bờ Biển Xanh',
        isDark: false,
        paperBg: '#F3F7FA',
        paperBgSecondary: '#FAFDFE',
        inkPrimary: '#1A3447',
        inkSecondary: '#3C596E',
        inkMuted: '#6E889B',
        accentColor: '#2B6C94',
        goldFoilColor: '#C09F5D',
        borderColor: '#BCD1DF',
        frameStyle: 'classic-double',
        emblemType: 'monogram',
        saveTheDateHeading: 'Save the Date',
      };
    case 'lotus-pastel':
      return {
        styleLabel: 'Giấy Hồng Sen Pastel • Nhẹ Nhàng',
        isDark: false,
        paperBg: '#FDF3F5',
        paperBgSecondary: '#FFF9FA',
        inkPrimary: '#4F2430',
        inkSecondary: '#734552',
        inkMuted: '#9E7480',
        accentColor: '#B6536E',
        goldFoilColor: '#CFA163',
        borderColor: '#E5BFC9',
        frameStyle: 'capsule-arch',
        emblemType: 'monogram',
        saveTheDateHeading: 'Save the Date',
      };
    case 'monochrome-noir':
      return {
        styleLabel: 'Ấn Phẩm Đen Trắng Tạp Chí • Editorial',
        isDark: false,
        paperBg: '#F6F5F1',
        paperBgSecondary: '#FFFFFF',
        inkPrimary: '#171717',
        inkSecondary: '#3D3D3D',
        inkMuted: '#737373',
        accentColor: '#171717',
        goldFoilColor: '#8C7A5B',
        borderColor: '#262626',
        frameStyle: 'newspaper',
        emblemType: 'newspaper-crest',
        saveTheDateHeading: 'THE WEDDING POST',
      };
    default:
      return {
        styleLabel: 'Giấy Kem Ngà Cao Cấp • Nhũ Vàng Champagne',
        isDark: false,
        paperBg: '#FAF7F1',
        paperBgSecondary: '#FFFDF9',
        inkPrimary: '#2B231E',
        inkSecondary: '#544941',
        inkMuted: '#867A71',
        accentColor: '#A8823A',
        goldFoilColor: '#C5A059',
        borderColor: '#DFD2BD',
        frameStyle: 'classic-double',
        emblemType: 'song-hy',
        saveTheDateHeading: 'Save the Date',
      };
  }
}

export function resolvePrintPaperProfile(
  card: WeddingCardData,
  inkMode: PrintInkMode = 'original'
): PrintPaperProfile {
  const matchedCatalog = FULL_TEMPLATE_CATALOG.find(
    (t) =>
      (card.customDesign?.coverLayout && t.coverLayout === card.customDesign.coverLayout) ||
      t.name === card.templateName ||
      t.slug === card.slug
  );
  const resolvedLayout = (card.customDesign?.coverLayout || matchedCatalog?.coverLayout) as
    | TemplateCoverLayout
    | undefined;

  const base =
    (resolvedLayout && LAYOUT_PROFILES[resolvedLayout]) || getThemeFallbackProfile(card.themeId);

  const customBg = card.customDesign?.customBgColor?.trim();
  const customAccent = card.customDesign?.customAccentColor?.trim();

  const headingFont =
    resolveCardFontCss(card.customDesign?.fontFamily, card.customDesign?.fontStyle) ||
    DEFAULT_HEADING_FONT;
  const scriptFont =
    resolveCardFontCss(card.customDesign?.scriptFontFamily) ||
    DEFAULT_SCRIPT_FONT;
  const bodyFont =
    resolveCardFontCss(card.customDesign?.bodyFontFamily) ||
    DEFAULT_BODY_FONT;

  const originalProfile: PrintPaperProfile = {
    ...base,
    layoutKey: resolvedLayout || card.themeId,
    paperBg: customBg && /^#[0-9a-fA-F]{3,8}$/.test(customBg) ? customBg : base.paperBg,
    accentColor:
      customAccent && /^#[0-9a-fA-F]{3,8}$/.test(customAccent) ? customAccent : base.accentColor,
    headingFont,
    scriptFont,
    bodyFont,
  };

  if (inkMode === 'paper-saving') {
    const safeAccentOnLight = originalProfile.isDark
      ? originalProfile.paperBg.toLowerCase() === '#470a14' ||
        originalProfile.paperBg.toLowerCase() === '#4a1220' ||
        originalProfile.paperBg.toLowerCase() === '#6b121c'
        ? '#7D1B29'
        : '#8B6A2B'
      : originalProfile.accentColor;

    return {
      ...originalProfile,
      isDark: false,
      paperBg: '#FFFDF9',
      paperBgSecondary: '#FAF7F1',
      paperBgImageUrl: undefined,
      inkPrimary: '#261E1A',
      inkSecondary: '#4E433C',
      inkMuted: '#7C7067',
      accentColor: safeAccentOnLight,
      goldFoilColor: '#B58D45',
      borderColor: '#CBB896',
    };
  }

  return originalProfile;
}

export interface PrintWeddingDetails {
  isBirthday: boolean;
  birthdayAge: string;
  storyNote: string;
  groomFull: string;
  groomShort: string;
  groomRole: string;
  groomFather: string;
  groomMother: string;
  groomAddress: string;
  brideFull: string;
  brideShort: string;
  brideRole: string;
  brideFather: string;
  brideMother: string;
  brideAddress: string;
  ceremonyTitle: string;
  ceremonyTime: string;
  ceremonyDate: string;
  ceremonyLunar: string;
  ceremonyVenue: string;
  ceremonyAddress: string;
  banquetTitle: string;
  banquetTime: string;
  banquetDate: string;
  banquetLunar: string;
  banquetVenue: string;
  banquetAddress: string;
  welcomeTime: string;
  dayPadded: string;
  monthPadded: string;
  yearFull: string;
  weekdayVi: string;
  monogram: string;
  onlineUrl: string;
}

const WEEKDAYS_VI = ['Chủ Nhật', 'Thứ Hai', 'Thứ Ba', 'Thứ Tư', 'Thứ Năm', 'Thứ Sáu', 'Thứ Bảy'];

export function extractPrintWeddingDetails(
  card: WeddingCardData,
  hostSide: PrintHostSide
): PrintWeddingDetails {
  const { ymd, hm } = extractYmdHmFromIso(card.targetIsoDate);
  const [yr, mo, dy] = ymd.split('-').map((n) => Number(n));
  const safeDate = new Date(yr || 2027, (mo || 2) - 1, dy || 14);
  const weekdayVi = WEEKDAYS_VI[safeDate.getDay()] || 'Chủ Nhật';
  const dayPadded = String(dy || 14).padStart(2, '0');
  const monthPadded = String(mo || 2).padStart(2, '0');
  const yearFull = String(yr || 2027);

  const fallbackDateDisplay =
    card.weddingDateDisplay?.trim() || formatYmdToViDateDisplay(ymd) || `${weekdayVi}, ${dayPadded}/${monthPadded}/${yearFull}`;

  const events = Array.isArray(card.events) ? card.events : [];
  const featuredBanquet = resolveFeaturedWeddingEvent(events);
  const ceremonyCandidate =
    events.find((e) =>
      hostSide === 'bride-first'
        ? /vu quy/i.test(e.title)
        : /thành hôn|tân hôn/i.test(e.title)
    ) ||
    events.find((e) => /vu quy|thành hôn|tân hôn|gia tiên/i.test(e.title)) ||
    events[0];

  const banquetEvent = featuredBanquet || events[events.length - 1] || ceremonyCandidate;

  const isBirthday = isBirthdayCard(card);
  const birthdayAge = card.customDesign?.birthdayAge?.trim() || 'Happy Birthday';
  const storyNote = card.loveStoryText?.trim() || '';

  const groomFull = card.groom?.fullName?.trim() || card.groom?.shortName?.trim() || (isBirthday ? 'Chủ Nhân Bữa Tiệc' : 'Chú Rể');
  const groomShort = card.groom?.shortName?.trim() || groomFull;
  const brideFull = card.bride?.fullName?.trim() || card.bride?.shortName?.trim() || 'Cô Dâu';
  const brideShort = card.bride?.shortName?.trim() || brideFull;

  const gInitial = groomShort.split(/\s+/).filter(Boolean).pop()?.charAt(0).toUpperCase() || 'G';
  const bInitial = brideShort.split(/\s+/).filter(Boolean).pop()?.charAt(0).toUpperCase() || 'B';

  const banquetTime = banquetEvent?.time?.trim() || card.weddingTimeDisplay?.trim() || hm || '11:30';
  const welcomeTime = (() => {
    const match = banquetTime.match(/(\d{1,2})\s*[:hH]\s*(\d{2})?(?:\s*(AM|PM))?/i);
    if (!match) return '11:00';
    let hour = Number(match[1]);
    const minute = Number(match[2] || 0);
    const meridiem = (match[3] || '').toUpperCase();
    if (meridiem === 'PM' && hour < 12) hour += 12;
    if (meridiem === 'AM' && hour === 12) hour = 0;
    hour = Math.min(23, Math.max(0, hour));
    const safeMin = Math.min(59, Math.max(0, minute));
    const total = Math.max(0, hour * 60 + safeMin - 30);
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  })();

  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://thiep2t.id.vn';

  return {
    isBirthday,
    birthdayAge,
    storyNote,
    groomFull,
    groomShort,
    groomRole: card.groom?.roleTitle?.trim() || 'Trưởng Nam',
    groomFather: card.groom?.fatherName?.trim() || 'Ông Nguyễn Văn ...',
    groomMother: card.groom?.motherName?.trim() || 'Bà Trần Thị ...',
    groomAddress: card.groom?.familyAddress?.trim() || 'Tư gia Nhà Trai',
    brideFull,
    brideShort,
    brideRole: card.bride?.roleTitle?.trim() || 'Thứ Nữ',
    brideFather: card.bride?.fatherName?.trim() || 'Ông Phạm Văn ...',
    brideMother: card.bride?.motherName?.trim() || 'Bà Lê Thị ...',
    brideAddress: card.bride?.familyAddress?.trim() || 'Tư gia Nhà Gái',
    ceremonyTitle: isBirthday
      ? 'TIỆC MỪNG SINH NHẬT'
      : hostSide === 'bride-first'
        ? 'LỄ VU QUY'
        : 'LỄ THÀNH HÔN',
    ceremonyTime: ceremonyCandidate?.time?.trim() || banquetTime || '09:00',
    ceremonyDate: ceremonyCandidate?.date?.trim() || fallbackDateDisplay,
    ceremonyLunar:
      ceremonyCandidate?.lunarDate?.trim() || card.lunarDateDisplay?.trim() || '',
    ceremonyVenue:
      ceremonyCandidate?.venueName?.trim() ||
      (isBirthday
        ? banquetEvent?.venueName?.trim() || 'Địa điểm tổ chức tiệc'
        : hostSide === 'bride-first'
          ? 'Tư gia Nhà Gái'
          : 'Tư gia Nhà Trai'),
    ceremonyAddress:
      ceremonyCandidate?.address?.trim() ||
      (isBirthday
        ? banquetEvent?.address?.trim() || ''
        : hostSide === 'bride-first'
          ? card.bride?.familyAddress?.trim() || ''
          : card.groom?.familyAddress?.trim() || ''),
    banquetTitle:
      banquetEvent?.title?.trim() || (isBirthday ? 'TIỆC SINH NHẬT CHUNG VUI' : 'TIỆC CƯỚI CHUNG VUI'),
    banquetTime,
    banquetDate: banquetEvent?.date?.trim() || fallbackDateDisplay,
    banquetLunar: banquetEvent?.lunarDate?.trim() || card.lunarDateDisplay?.trim() || '',
    banquetVenue:
      banquetEvent?.venueName?.trim() ||
      (isBirthday ? 'Không Gian Tiệc Sinh Nhật' : 'Trung Tâm Hội Nghị & Tiệc Cưới'),
    banquetAddress: banquetEvent?.address?.trim() || '',
    welcomeTime,
    dayPadded,
    monthPadded,
    yearFull,
    weekdayVi,
    monogram: isBirthday
      ? gInitial
      : hostSide === 'bride-first'
        ? `${bInitial} & ${gInitial}`
        : `${gInitial} & ${bInitial}`,
    onlineUrl: `${origin}/cuoi/${card.slug}`,
  };
}
