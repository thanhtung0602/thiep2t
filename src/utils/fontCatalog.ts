import { CardFontId } from '../types/wedding';

export interface CardFontOption {
  id: CardFontId;
  label: string;
  category: 'Cổ điển' | 'Thư pháp' | 'Hiện đại';
  cssFamily: string;
  sample: string;
}

export const CARD_FONT_OPTIONS: CardFontOption[] = [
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
    id: 'lora',
    label: 'Lora Thanh Lịch',
    category: 'Cổ điển',
    cssFamily: '"Lora", Georgia, serif',
    sample: 'Hôn Lễ Hoàng Gia',
  },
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
    id: 'pacifico',
    label: 'Pacifico Gen Z',
    category: 'Thư pháp',
    cssFamily: '"Pacifico", "Dancing Script", cursive',
    sample: 'Happy Wedding',
  },
  {
    id: 'be-vietnam',
    label: 'Be Vietnam Pro',
    category: 'Hiện đại',
    cssFamily: '"Be Vietnam Pro", system-ui, sans-serif',
    sample: 'Trân Trọng Kính Mời',
  },
  {
    id: 'montserrat',
    label: 'Montserrat',
    category: 'Hiện đại',
    cssFamily: '"Montserrat", "Be Vietnam Pro", sans-serif',
    sample: 'THE WEDDING DAY',
  },
];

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
