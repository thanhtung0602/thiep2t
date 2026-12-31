import { CardFontId } from '../types/wedding';

export type CardFontCategory = 'Cổ điển' | 'Thư pháp' | 'Hiện đại' | 'Nghệ thuật' | 'Trẻ trung';

export interface CardFontOption {
  id: CardFontId;
  label: string;
  category: CardFontCategory;
  cssFamily: string;
  sample: string;
  googleSpec?: string;
  /** False for decorative Latin fonts lacking full Vietnamese diacritics */
  vietnameseFull?: boolean;
}

export const CARD_FONT_CATEGORIES: Array<'Tất cả' | CardFontCategory> = [
  'Tất cả',
  'Cổ điển',
  'Thư pháp',
  'Hiện đại',
  'Nghệ thuật',
  'Trẻ trung',
];

export const CARD_FONT_OPTIONS: CardFontOption[] = [
  // === 1. CỔ ĐIỂN & SANG TRỌNG (6 Editorial Luxury Serifs) ===
  {
    id: 'playfair',
    label: 'Playfair Display',
    category: 'Cổ điển',
    cssFamily: '"Playfair Display", Georgia, serif',
    sample: 'Trăm Năm Hạnh Phúc',
  },
  {
    id: 'cormorant',
    label: 'Cormorant Garamond',
    category: 'Cổ điển',
    cssFamily: '"Cormorant Garamond", Georgia, serif',
    sample: 'Ngày Chung Đôi',
  },
  {
    id: 'prata',
    label: 'Prata Editorial',
    category: 'Cổ điển',
    cssFamily: '"Prata", "Playfair Display", Georgia, serif',
    sample: 'Lễ Thành Hôn',
    googleSpec: 'Prata',
  },
  {
    id: 'bodoni-moda',
    label: 'Bodoni Moda Vogue',
    category: 'Cổ điển',
    cssFamily: '"Bodoni Moda", "Playfair Display", Georgia, serif',
    sample: 'Hôn Lễ Hoàng Kim',
    googleSpec: 'Bodoni+Moda:ital,opsz,wght@0,6..96,500;0,6..96,700;1,6..96,500',
  },
  {
    id: 'fraunces',
    label: 'Fraunces Soft',
    category: 'Cổ điển',
    cssFamily: '"Fraunces", "Playfair Display", Georgia, serif',
    sample: 'Chuyện Tình Đôi Ta',
    googleSpec: 'Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,700;1,9..144,500',
  },
  {
    id: 'lora',
    label: 'Lora Thanh Lịch',
    category: 'Cổ điển',
    cssFamily: '"Lora", Georgia, serif',
    sample: 'Hôn Lễ Trang Trọng',
  },
  {
    id: 'cinzel',
    label: 'Cinzel Hoàng Gia (Không dấu VN)',
    category: 'Cổ điển',
    cssFamily: '"Cinzel", "Playfair Display", Georgia, serif',
    sample: 'THE ROYAL WEDDING',
    googleSpec: 'Cinzel:wght@500;700',
    vietnameseFull: false,
  },
  {
    id: 'libre-baskerville',
    label: 'Libre Baskerville',
    category: 'Cổ điển',
    cssFamily: '"Libre Baskerville", Georgia, serif',
    sample: 'Trân Trọng Báo Tin',
    googleSpec: 'Libre+Baskerville:ital,wght@0,400;0,700;1,400',
  },
  {
    id: 'dm-serif',
    label: 'DM Serif Tạp Chí',
    category: 'Cổ điển',
    cssFamily: '"DM Serif Display", "Playfair Display", Georgia, serif',
    sample: 'Hạnh Phúc Trăm Năm',
    googleSpec: 'DM+Serif+Display:ital@0;1',
  },

  // === 2. THƯ PHÁP & LÃNG MẠN (12 Calligraphy & Scripts) ===
  {
    id: 'dancing-script',
    label: 'Dancing Script',
    category: 'Thư pháp',
    cssFamily: '"Dancing Script", "Playfair Display", cursive',
    sample: 'Mãi Bên Nhau',
  },
  {
    id: 'great-vibes',
    label: 'Great Vibes',
    category: 'Thư pháp',
    cssFamily: '"Great Vibes", "Dancing Script", cursive',
    sample: 'Save The Date',
  },
  {
    id: 'alex-brush',
    label: 'Alex Brush (Không dấu VN)',
    category: 'Thư pháp',
    cssFamily: '"Alex Brush", "Dancing Script", cursive',
    sample: 'Save The Date',
    googleSpec: 'Alex+Brush',
    vietnameseFull: false,
  },
  {
    id: 'allura',
    label: 'Allura Couture',
    category: 'Thư pháp',
    cssFamily: '"Allura", "Dancing Script", cursive',
    sample: 'Yêu Thương Vẹn Tròn',
    googleSpec: 'Allura',
  },
  {
    id: 'windsong',
    label: 'WindSong Lụa Mềm',
    category: 'Thư pháp',
    cssFamily: '"WindSong", "Dancing Script", cursive',
    sample: 'Hẹn Ước Chung Đôi',
    googleSpec: 'WindSong:wght@400;500',
  },
  {
    id: 'pacifico',
    label: 'Pacifico Gen Z',
    category: 'Thư pháp',
    cssFamily: '"Pacifico", "Dancing Script", cursive',
    sample: 'Happy Wedding',
  },
  {
    id: 'ms-madi',
    label: 'Ms Madi Lãng Mạn',
    category: 'Thư pháp',
    cssFamily: '"Ms Madi", "Dancing Script", cursive',
    sample: 'Minh Khôi & Thảo Nhi',
    googleSpec: 'Ms+Madi',
  },
  {
    id: 'corinthia',
    label: 'Corinthia Quý Phái',
    category: 'Thư pháp',
    cssFamily: '"Corinthia", "Great Vibes", cursive',
    sample: 'Yêu Thương Trọn Đời',
    googleSpec: 'Corinthia:wght@400;700',
  },
  {
    id: 'sacramento',
    label: 'Sacramento Nét Mảnh (Không dấu VN)',
    category: 'Thư pháp',
    cssFamily: '"Sacramento", "Dancing Script", cursive',
    sample: 'Save The Date',
    googleSpec: 'Sacramento',
    vietnameseFull: false,
  },
  {
    id: 'parisienne',
    label: 'Parisienne Kiểu Pháp (Không dấu VN)',
    category: 'Thư pháp',
    cssFamily: '"Parisienne", "Great Vibes", cursive',
    sample: 'Paris Love Story',
    googleSpec: 'Parisienne',
    vietnameseFull: false,
  },
  {
    id: 'pinyon-script',
    label: 'Pinyon Script Cổ Điển (Không dấu VN)',
    category: 'Thư pháp',
    cssFamily: '"Pinyon Script", "Great Vibes", cursive',
    sample: 'Forever Begins Here',
    googleSpec: 'Pinyon+Script',
    vietnameseFull: false,
  },
  {
    id: 'italianno',
    label: 'Italianno Nghiêng Mềm (Không dấu VN)',
    category: 'Thư pháp',
    cssFamily: '"Italianno", "Great Vibes", cursive',
    sample: 'Forever Love',
    googleSpec: 'Italianno',
    vietnameseFull: false,
  },

  // === 3. HIỆN ĐẠI & TỐI GIẢN (8 Modern Minimal Sans) ===
  {
    id: 'be-vietnam',
    label: 'Be Vietnam Pro',
    category: 'Hiện đại',
    cssFamily: '"Be Vietnam Pro", system-ui, sans-serif',
    sample: 'Trân Trọng Kính Mời',
  },
  {
    id: 'plus-jakarta',
    label: 'Plus Jakarta Sans',
    category: 'Hiện đại',
    cssFamily: '"Plus Jakarta Sans", "Be Vietnam Pro", sans-serif',
    sample: 'THE WEDDING STORY',
    googleSpec: 'Plus+Jakarta+Sans:wght@400;600;700',
  },
  {
    id: 'montserrat',
    label: 'Montserrat',
    category: 'Hiện đại',
    cssFamily: '"Montserrat", "Be Vietnam Pro", sans-serif',
    sample: 'THE WEDDING DAY',
  },
  {
    id: 'lexend',
    label: 'Lexend Tinh Gọn',
    category: 'Hiện đại',
    cssFamily: '"Lexend", "Be Vietnam Pro", sans-serif',
    sample: 'Ngày Hạnh Phúc',
    googleSpec: 'Lexend:wght@400;600;700',
  },
  {
    id: 'space-grotesk',
    label: 'Space Grotesk Bắc Âu',
    category: 'Hiện đại',
    cssFamily: '"Space Grotesk", "Be Vietnam Pro", sans-serif',
    sample: 'NORDIC LOVE 2026',
    googleSpec: 'Space+Grotesk:wght@400;600;700',
  },
  {
    id: 'quicksand',
    label: 'Quicksand Thanh Thoát',
    category: 'Hiện đại',
    cssFamily: '"Quicksand", "Be Vietnam Pro", sans-serif',
    sample: 'Mời Bạn Đến Chung Vui',
    googleSpec: 'Quicksand:wght@400;600;700',
  },
  {
    id: 'josefin-sans',
    label: 'Josefin Sans Thời Trang',
    category: 'Hiện đại',
    cssFamily: '"Josefin Sans", "Be Vietnam Pro", sans-serif',
    sample: 'THE WEDDING INVITATION',
    googleSpec: 'Josefin+Sans:wght@400;600;700',
  },
  {
    id: 'manrope',
    label: 'Manrope Tinh Tế',
    category: 'Hiện đại',
    cssFamily: '"Manrope", "Be Vietnam Pro", sans-serif',
    sample: 'Ngày Chung Đôi Hạnh Phúc',
    googleSpec: 'Manrope:wght@400;600;700',
  },

  // === 4. NGHỆ THUẬT & Á ĐÔNG (4 Artistic & Heritage Display) ===
  {
    id: 'viaoda-libre',
    label: 'Viaoda Libre Á Đông',
    category: 'Nghệ thuật',
    cssFamily: '"Viaoda Libre", "Playfair Display", serif',
    sample: 'Song Hỷ Lâm Môn',
    googleSpec: 'Viaoda+Libre',
  },
  {
    id: 'yeseva-one',
    label: 'Yeseva One Quyến Rũ',
    category: 'Nghệ thuật',
    cssFamily: '"Yeseva One", "Playfair Display", serif',
    sample: 'Đám Cưới Thế Kỷ',
    googleSpec: 'Yeseva+One',
  },
  {
    id: 'philosopher',
    label: 'Philosopher Quý Tộc',
    category: 'Nghệ thuật',
    cssFamily: '"Philosopher", "Playfair Display", serif',
    sample: 'Tiệc Mừng Tân Hôn',
    googleSpec: 'Philosopher:ital,wght@0,400;0,700;1,400',
  },
  {
    id: 'eb-garamond',
    label: 'EB Garamond Thiệp Giấy',
    category: 'Nghệ thuật',
    cssFamily: '"EB Garamond", Georgia, serif',
    sample: 'Trân Trọng Báo Tin',
    googleSpec: 'EB+Garamond:ital,wght@0,500;0,700;1,500',
  },

  // === 5. TRẺ TRUNG & VIẾT TAY (3 Chic & Playful) ===
  {
    id: 'patrick-hand',
    label: 'Patrick Hand Viết Tay',
    category: 'Trẻ trung',
    cssFamily: '"Patrick Hand", "Be Vietnam Pro", cursive',
    sample: 'Chốt Đơn Về Chung Nhà!',
    googleSpec: 'Patrick+Hand',
  },
  {
    id: 'comfortaa',
    label: 'Comfortaa Bo Tròn',
    category: 'Trẻ trung',
    cssFamily: '"Comfortaa", "Be Vietnam Pro", sans-serif',
    sample: 'Về Chung Một Mái Nhà',
    googleSpec: 'Comfortaa:wght@500;700',
  },
  {
    id: 'amatic-sc',
    label: 'Amatic SC Nghệ Sĩ',
    category: 'Trẻ trung',
    cssFamily: '"Amatic SC", "Be Vietnam Pro", cursive',
    sample: 'SAVE THE DATE',
    googleSpec: 'Amatic+SC:wght@700',
  },
];

const loadedFontSpecs = new Set<string>();
let allStudioFontsInjected = false;

function injectGoogleFontLink(id: string, specs: string[]) {
  if (typeof document === 'undefined' || specs.length === 0) return;
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?${specs
    .map((s) => `family=${s}`)
    .join('&')}&display=swap`;
  document.head.appendChild(link);
}

/**
 * Loads an individual custom Google Font on demand when a published card or slot uses it.
 */
export function ensureCardFontLoaded(fontId?: CardFontId) {
  if (!fontId || typeof document === 'undefined') return;
  const found = CARD_FONT_OPTIONS.find((opt) => opt.id === fontId);
  if (!found?.googleSpec || loadedFontSpecs.has(found.googleSpec)) return;
  loadedFontSpecs.add(found.googleSpec);
  injectGoogleFontLink(`thiep2t-font-${found.id}`, [found.googleSpec]);
}

/**
 * Loads all extra Studio decorative fonts in a single batched non-blocking Google Fonts request
 * when the user opens the Studio Font Picker so every live font preview renders immediately.
 */
export function ensureAllStudioFontsLoaded() {
  if (allStudioFontsInjected || typeof document === 'undefined') return;
  allStudioFontsInjected = true;
  const specs = CARD_FONT_OPTIONS.map((opt) => opt.googleSpec).filter(
    (s): s is string => Boolean(s)
  );
  specs.forEach((s) => loadedFontSpecs.add(s));
  injectGoogleFontLink('thiep2t-studio-extra-fonts', specs);
}

export function resolveCardFontCss(
  fontFamily?: CardFontId,
  fallbackStyle?: 'serif' | 'sans' | 'handwriting'
): string | undefined {
  if (fontFamily) {
    const found = CARD_FONT_OPTIONS.find((opt) => opt.id === fontFamily);
    if (found) return found.cssFamily;
  }
  if (fallbackStyle === 'handwriting') {
    return '"Dancing Script", "Playfair Display", cursive';
  }
  if (fallbackStyle === 'sans') {
    return '"Be Vietnam Pro", system-ui, sans-serif';
  }
  if (fallbackStyle === 'serif') {
    return '"Playfair Display", Georgia, serif';
  }
  return undefined;
}
