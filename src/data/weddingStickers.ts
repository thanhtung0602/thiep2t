export type StickerCategory =
  | 'all'
  | 'icons'
  | 'genz'
  | 'cartoon'
  | 'royal'
  | 'floral'
  | 'cute'
  | 'birthday';

export interface WeddingStickerAsset {
  id: string; // e.g. 'sticker:wax-song-hy'
  label: string;
  category: Exclude<StickerCategory, 'all'>;
  dataUri: string;
}

function toSvgUri(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg.trim())}`;
}

export const WEDDING_STICKER_PACK: WeddingStickerAsset[] = [
  // === 0B. ICON RỜI KÉO THẢ TỰ DO (STANDALONE WEDDING & PARTY ICONS) ===
  {
    id: 'sticker:icon-gold-rings',
    label: 'Nhẫn cưới đôi',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 90">
        <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FCE6A6"/><stop offset="50%" stop-color="#C5A059"/><stop offset="100%" stop-color="#9A7426"/></linearGradient></defs>
        <circle cx="40" cy="52" r="24" fill="none" stroke="url(#rg)" stroke-width="8"/>
        <circle cx="70" cy="52" r="24" fill="none" stroke="url(#rg)" stroke-width="8"/>
        <polygon points="70,12 78,24 70,32 62,24" fill="#E0F2FE" stroke="#7DD3FC" stroke-width="2"/>
        <circle cx="70" cy="18" r="2.5" fill="#FFFFFF"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-red-heart',
    label: 'Trái tim đỏ',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs><linearGradient id="rh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FB7185"/><stop offset="100%" stop-color="#E11D48"/></linearGradient></defs>
        <path d="M50 86 C50 86 12 61 12 35 C12 21 23 12 35 12 C42 12 47 16 50 22 C53 16 58 12 65 12 C77 12 88 21 88 35 C88 61 50 86 50 86 Z" fill="url(#rh)" stroke="#FFFFFF" stroke-width="4"/>
        <path d="M26 30 C26 24 31 21 36 22" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.65"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-gold-heart',
    label: 'Trái tim vàng',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <defs><linearGradient id="gh" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#FEF08A"/><stop offset="55%" stop-color="#D4AF37"/><stop offset="100%" stop-color="#9A7426"/></linearGradient></defs>
        <path d="M50 86 C50 86 12 61 12 35 C12 21 23 12 35 12 C42 12 47 16 50 22 C53 16 58 12 65 12 C77 12 88 21 88 35 C88 61 50 86 50 86 Z" fill="url(#gh)" stroke="#FFFBEB" stroke-width="3.5"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-champagne',
    label: 'Ly Champagne',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <g transform="rotate(-14 38 52)">
          <path d="M26 20 H46 L42 52 A6 6 0 0 1 30 52 Z" fill="#FEF08A" stroke="#C5A059" stroke-width="3"/>
          <line x1="36" y1="57" x2="36" y2="82" stroke="#C5A059" stroke-width="3.5"/>
          <line x1="27" y1="82" x2="45" y2="82" stroke="#C5A059" stroke-width="3.5" stroke-linecap="round"/>
        </g>
        <g transform="rotate(14 62 52)">
          <path d="M54 20 H74 L70 52 A6 6 0 0 1 58 52 Z" fill="#FDE68A" stroke="#C5A059" stroke-width="3"/>
          <line x1="64" y1="57" x2="64" y2="82" stroke="#C5A059" stroke-width="3.5"/>
          <line x1="55" y1="82" x2="73" y2="82" stroke="#C5A059" stroke-width="3.5" stroke-linecap="round"/>
        </g>
        <circle cx="50" cy="14" r="3.5" fill="#FACC15"/>
        <circle cx="42" cy="10" r="2" fill="#F472B6"/>
        <circle cx="59" cy="11" r="2.2" fill="#38BDF8"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-sparkles',
    label: 'Lấp lánh vàng',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <path d="M46 10 L53 38 L81 45 L53 52 L46 80 L39 52 L11 45 L39 38 Z" fill="#FDE047" stroke="#C5A059" stroke-width="2.5"/>
        <path d="M78 14 L81 24 L91 27 L81 30 L78 40 L75 30 L65 27 L75 24 Z" fill="#FEF08A"/>
        <path d="M24 64 L27 72 L35 75 L27 78 L24 86 L21 78 L13 75 L21 72 Z" fill="#F59E0B"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-crown',
    label: 'Vương miện VIP',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 85">
        <path d="M14 66 L20 26 L42 46 L55 18 L68 46 L90 26 L96 66 Z" fill="#FACC15" stroke="#9A7426" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="14" y="66" width="82" height="10" rx="5" fill="#C5A059"/>
        <circle cx="20" cy="22" r="4.5" fill="#FEF08A" stroke="#9A7426" stroke-width="2"/>
        <circle cx="55" cy="14" r="5" fill="#FB7185" stroke="#9A7426" stroke-width="2"/>
        <circle cx="90" cy="22" r="4.5" fill="#FEF08A" stroke="#9A7426" stroke-width="2"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-ribbon-bow',
    label: 'Nơ lụa hồng',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 90">
        <path d="M60 40 C42 18 14 20 18 42 C22 58 46 52 60 44 Z" fill="#F9A8D4" stroke="#DB2777" stroke-width="3"/>
        <path d="M60 40 C78 18 106 20 102 42 C98 58 74 52 60 44 Z" fill="#F9A8D4" stroke="#DB2777" stroke-width="3"/>
        <path d="M55 46 L36 78 L48 72 L58 48 Z" fill="#F472B6" stroke="#DB2777" stroke-width="2.5"/>
        <path d="M65 46 L84 78 L72 72 L62 48 Z" fill="#F472B6" stroke="#DB2777" stroke-width="2.5"/>
        <circle cx="60" cy="43" r="9" fill="#EC4899" stroke="#FFFFFF" stroke-width="2.5"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-butterfly',
    label: 'Cánh bướm vàng',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 90">
        <path d="M55 44 C38 14 10 18 16 44 C20 56 36 56 55 48 Z" fill="#FDE68A" stroke="#C5A059" stroke-width="2.5"/>
        <path d="M55 44 C72 14 100 18 94 44 C90 56 74 56 55 48 Z" fill="#FDE68A" stroke="#C5A059" stroke-width="2.5"/>
        <path d="M55 48 C38 56 26 74 42 78 C50 80 54 68 55 56 Z" fill="#FBCFE8" stroke="#C5A059" stroke-width="2.5"/>
        <path d="M55 48 C72 56 84 74 68 78 C60 80 56 68 55 56 Z" fill="#FBCFE8" stroke="#C5A059" stroke-width="2.5"/>
        <ellipse cx="55" cy="50" rx="3.5" ry="16" fill="#78350F"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-music-note',
    label: 'Nốt nhạc tình yêu',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <path d="M38 72 V26 L78 18 V64" fill="none" stroke="#EC4899" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="30" cy="74" rx="12" ry="9" fill="#F43F5E"/>
        <ellipse cx="70" cy="66" rx="12" ry="9" fill="#A855F7"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-camera',
    label: 'Máy ảnh check-in',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 110 90">
        <rect x="12" y="24" width="86" height="54" rx="14" fill="#FFFDF9" stroke="#2C2420" stroke-width="4"/>
        <path d="M34 24 L42 14 H68 L76 24" fill="#F3ECE2" stroke="#2C2420" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="55" cy="51" r="17" fill="#E0F2FE" stroke="#2C2420" stroke-width="4"/>
        <circle cx="55" cy="51" r="8" fill="#38BDF8"/>
        <circle cx="82" cy="36" r="4.5" fill="#F43F5E"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-calendar-heart',
    label: 'Lịch ngày cưới',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <rect x="14" y="20" width="72" height="66" rx="14" fill="#FFFFFF" stroke="#8B1E24" stroke-width="4"/>
        <path d="M14 34 A14 14 0 0 1 28 20 H72 A14 14 0 0 1 86 34 V38 H14 Z" fill="#8B1E24"/>
        <line x1="34" y1="12" x2="34" y2="26" stroke="#C5A059" stroke-width="5" stroke-linecap="round"/>
        <line x1="66" y1="12" x2="66" y2="26" stroke="#C5A059" stroke-width="5" stroke-linecap="round"/>
        <path d="M50 72 C50 72 34 62 34 52 C34 46 38 43 43 43 C46 43 49 45 50 48 C51 45 54 43 57 43 C62 43 66 46 66 52 C66 62 50 72 50 72 Z" fill="#E11D48"/>
      </svg>
    `),
  },
  {
    id: 'sticker:icon-rose-flower',
    label: 'Bông hoa hồng',
    category: 'icons',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
        <circle cx="50" cy="44" r="24" fill="#F43F5E"/>
        <circle cx="42" cy="38" r="14" fill="#FB7185"/>
        <circle cx="58" cy="40" r="13" fill="#FDA4AF"/>
        <circle cx="50" cy="46" r="10" fill="#BE123C"/>
        <path d="M50 68 V90" stroke="#15803D" stroke-width="5" stroke-linecap="round"/>
        <path d="M50 78 C36 74 30 66 36 62 C44 62 48 70 50 78 Z" fill="#22C55E"/>
        <path d="M50 78 C64 74 70 66 64 62 C56 62 52 70 50 78 Z" fill="#16A34A"/>
      </svg>
    `),
  },
  // === 0A. CÂU NÓI GEN Z BẮT TREND (SPEECH BUBBLES & BADGES) ===
  {
    id: 'sticker:genz-het-e',
    label: 'Hết ế rồi mấy ní!',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 84">
        <rect x="6" y="10" width="184" height="58" rx="29" fill="#FEF08A" stroke="#1F1F1F" stroke-width="4.5"/>
        <rect x="10" y="14" width="184" height="58" rx="29" fill="none" stroke="#1F1F1F" stroke-width="2" opacity="0.25"/>
        <text x="98" y="46" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="900" fill="#E11D48">HẾT Ế RỒI MẤY NÍ! 💍</text>
      </svg>
    `),
  },
  {
    id: 'sticker:genz-khong-doi-tra',
    label: 'Chốt đơn không đổi trả',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 86">
        <rect x="6" y="10" width="198" height="64" rx="14" fill="#FFFFFF" stroke="#1F1F1F" stroke-width="4"/>
        <rect x="13" y="17" width="184" height="50" rx="9" fill="#FFF1F2" stroke="#E11D48" stroke-width="2" stroke-dasharray="5 3"/>
        <text x="105" y="40" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="900" fill="#BE123C">CHỐT ĐƠN TRỌN ĐỜI ✅</text>
        <text x="105" y="57" text-anchor="middle" font-family="sans-serif" font-size="10.5" font-weight="800" fill="#1F1F1F">KHÔNG HOÀN • KHÔNG ĐỔI TRẢ</text>
      </svg>
    `),
  },
  {
    id: 'sticker:genz-10-diem',
    label: '10 điểm không có nhưng',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 84">
        <rect x="6" y="12" width="198" height="58" rx="29" fill="#EC4899" stroke="#1F1F1F" stroke-width="4"/>
        <text x="105" y="47" text-anchor="middle" font-family="sans-serif" font-size="14.5" font-weight="900" fill="#FFFFFF">10 ĐIỂM KHÔNG CÓ NHƯNG 💯</text>
      </svg>
    `),
  },
  {
    id: 'sticker:genz-toi-cong-chuyen',
    label: 'Tới công chuyện!',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 84">
        <path d="M18 14 H172 A12 12 0 0 1 184 26 V52 A12 12 0 0 1 172 64 H62 L40 78 L44 64 H18 A12 12 0 0 1 6 52 V26 A12 12 0 0 1 18 14 Z" fill="#FACC15" stroke="#1F1F1F" stroke-width="4"/>
        <text x="95" y="45" text-anchor="middle" font-family="sans-serif" font-size="15.5" font-weight="900" fill="#1F1F1F">TỚI CÔNG CHUYỆN! 🎉</text>
      </svg>
    `),
  },
  {
    id: 'sticker:genz-over-hop',
    label: 'Over hợp • Over yêu',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 84">
        <defs>
          <linearGradient id="og" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FF3D9A"/><stop offset="100%" stop-color="#7C3AED"/>
          </linearGradient>
        </defs>
        <rect x="6" y="12" width="188" height="58" rx="29" fill="url(#og)" stroke="#FFFFFF" stroke-width="3.5"/>
        <text x="100" y="47" text-anchor="middle" font-family="sans-serif" font-size="14.5" font-weight="900" fill="#FEF08A">OVER HỢP • OVER YÊU ✨</text>
      </svg>
    `),
  },
  {
    id: 'sticker:genz-slay',
    label: 'Slay tới nóc!',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 190 84">
        <rect x="6" y="12" width="178" height="58" rx="16" fill="#140A29" stroke="#22D3EE" stroke-width="4"/>
        <text x="95" y="47" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="900" fill="#A3E635">SLAY TỚI NÓC! 🪩</text>
      </svg>
    `),
  },
  {
    id: 'sticker:genz-sit-rit',
    label: 'Sít rịt: Tui cưới nha',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 205 86">
        <path d="M18 12 H187 A12 12 0 0 1 199 24 V52 A12 12 0 0 1 187 64 H140 L156 78 L124 64 H18 A12 12 0 0 1 6 52 V24 A12 12 0 0 1 18 12 Z" fill="#EDE9FE" stroke="#7C3AED" stroke-width="4"/>
        <text x="102" y="44" text-anchor="middle" font-family="sans-serif" font-size="14.5" font-weight="900" fill="#5B21B6">SÍT RỊT: TUI CƯỚI NHA 🤫</text>
      </svg>
    `),
  },
  {
    id: 'sticker:genz-mang-bung-doi',
    label: 'Mang bụng đói tới nha',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 210 84">
        <rect x="6" y="12" width="198" height="58" rx="29" fill="#DCFCE7" stroke="#15803D" stroke-width="4"/>
        <text x="105" y="47" text-anchor="middle" font-family="sans-serif" font-size="13.5" font-weight="900" fill="#166534">MANG BỤNG ĐÓI TỚI NHA! 🍽️</text>
      </svg>
    `),
  },
  {
    id: 'sticker:genz-khong-di-gian',
    label: 'Không đi là giận á!',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 84">
        <rect x="6" y="12" width="188" height="58" rx="29" fill="#FFE4E6" stroke="#E11D48" stroke-width="4"/>
        <text x="100" y="47" text-anchor="middle" font-family="sans-serif" font-size="14.5" font-weight="900" fill="#BE123C">KHÔNG ĐI LÀ GIẬN Á! 😤💖</text>
      </svg>
    `),
  },
  {
    id: 'sticker:genz-khong-say-khong-ve',
    label: 'Không say không về',
    category: 'genz',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 84">
        <rect x="6" y="12" width="188" height="58" rx="29" fill="#FEF3C7" stroke="#B45309" stroke-width="4"/>
        <text x="100" y="47" text-anchor="middle" font-family="sans-serif" font-size="14.5" font-weight="900" fill="#92400E">KHÔNG SAY KHÔNG VỀ 🥂</text>
      </svg>
    `),
  },

  // === 0B. HOẠT HÌNH 3D • ANIME • CHIBI CAO CẤP (DIE-CUT WEBP) ===
  {
    id: 'sticker:3d-robocat',
    label: 'Mèo Máy Trái Tim',
    category: 'cartoon',
    dataUri: '/images/stickers/sticker-robocat.webp',
  },
  {
    id: 'sticker:3d-robocat-door',
    label: 'Cánh Cửa Thần Kỳ',
    category: 'cartoon',
    dataUri: '/images/stickers/sticker-robocat-door.webp',
  },
  {
    id: 'sticker:3d-pirate-hat',
    label: 'Mũ Rơm & Nhẫn Cưới',
    category: 'cartoon',
    dataUri: '/images/stickers/sticker-pirate-hat.webp',
  },
  {
    id: 'sticker:3d-forest-spirit',
    label: 'Thần Rừng Ghibli',
    category: 'cartoon',
    dataUri: '/images/stickers/sticker-forest-spirit.webp',
  },
  {
    id: 'sticker:3d-electric-mascot',
    label: 'Cặp Đôi Điện Quang',
    category: 'cartoon',
    dataUri: '/images/stickers/sticker-electric-mascot.webp',
  },
  {
    id: 'sticker:3d-magic-moon',
    label: 'Trăng Khuyết Sakura',
    category: 'cartoon',
    dataUri: '/images/stickers/sticker-magic-moon.webp',
  },
  {
    id: 'sticker:3d-bday-robocat',
    label: 'Mèo Máy Bánh Kem',
    category: 'cartoon',
    dataUri: '/images/stickers/sticker-bday-robocat.webp',
  },
  {
    id: 'sticker:3d-wedding-chibi',
    label: 'Chibi Áo Dài Cưới',
    category: 'cartoon',
    dataUri: '/images/stickers/sticker-wedding-chibi.webp',
  },

  // === 1. TRUYỀN THỐNG & HOÀNG GIA (ROYAL) ===
  {
    id: 'sticker:wax-song-hy',
    label: 'Dấu sáp Song Hỷ',
    category: 'royal',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <radialGradient id="ws" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#D92638"/><stop offset="65%" stop-color="#8F111D"/><stop offset="100%" stop-color="#580810"/>
          </radialGradient>
        </defs>
        <path d="M60 6 C78 4 94 14 106 28 C116 42 116 64 108 82 C98 102 78 114 56 114 C34 114 14 100 8 78 C2 58 10 34 24 20 C36 10 46 7 60 6 Z" fill="url(#ws)"/>
        <circle cx="60" cy="60" r="42" fill="none" stroke="#F4D58D" stroke-width="2.5" stroke-dasharray="4 3"/>
        <circle cx="60" cy="60" r="35" fill="none" stroke="#F4D58D" stroke-width="1.5"/>
        <text x="60" y="74" text-anchor="middle" font-family="serif" font-size="42" font-weight="bold" fill="#FCE6A6">囍</text>
      </svg>
    `),
  },
  {
    id: 'sticker:gold-rings',
    label: 'Nhẫn cưới Vàng Gold',
    category: 'royal',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="gr" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF2B2"/><stop offset="50%" stop-color="#D4AF37"/><stop offset="100%" stop-color="#8C6214"/>
          </linearGradient>
        </defs>
        <circle cx="46" cy="70" r="28" fill="none" stroke="url(#gr)" stroke-width="8"/>
        <circle cx="76" cy="70" r="28" fill="none" stroke="url(#gr)" stroke-width="8"/>
        <polygon points="46,24 58,36 46,46 34,36" fill="#E0F2FE" stroke="#38BDF8" stroke-width="2"/>
        <polygon points="46,24 52,36 46,46 40,36" fill="#FFFFFF" opacity="0.8"/>
        <text x="86" y="34" font-size="18" fill="#FDE047">✦</text>
        <text x="20" y="38" font-size="14" fill="#FDE047">✦</text>
      </svg>
    `),
  },
  {
    id: 'sticker:royal-lantern',
    label: 'Lồng đèn Đỏ Hỷ',
    category: 'royal',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <line x1="60" y1="6" x2="60" y2="20" stroke="#D4AF37" stroke-width="3"/>
        <rect x="44" y="18" width="32" height="8" rx="3" fill="#D4AF37"/>
        <ellipse cx="60" cy="54" rx="34" ry="30" fill="#B91C1C" stroke="#F4D58D" stroke-width="2.5"/>
        <ellipse cx="60" cy="54" rx="18" ry="30" fill="none" stroke="#F4D58D" stroke-width="1.5" opacity="0.7"/>
        <text x="60" y="63" text-anchor="middle" font-family="serif" font-size="24" font-weight="bold" fill="#FEF08A">囍</text>
        <rect x="44" y="82" width="32" height="8" rx="3" fill="#D4AF37"/>
        <line x1="54" y1="90" x2="52" y2="112" stroke="#DC2626" stroke-width="3" stroke-linecap="round"/>
        <line x1="60" y1="90" x2="60" y2="115" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/>
        <line x1="66" y1="90" x2="68" y2="112" stroke="#DC2626" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'sticker:gold-crest',
    label: 'Huy hiệu Hoa Sen Vàng',
    category: 'royal',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <circle cx="60" cy="60" r="48" fill="#5B0B12" stroke="#E2C275" stroke-width="3"/>
        <circle cx="60" cy="60" r="41" fill="none" stroke="#E2C275" stroke-width="1.2" stroke-dasharray="3 3"/>
        <path d="M60 28 C70 44 70 62 60 76 C50 62 50 44 60 28 Z" fill="#F5DC93"/>
        <path d="M60 76 C40 68 30 52 34 38 C46 44 56 58 60 76 Z" fill="#E2C275"/>
        <path d="M60 76 C80 68 90 52 86 38 C74 44 64 58 60 76 Z" fill="#E2C275"/>
        <path d="M32 82 Q60 94 88 82" fill="none" stroke="#F5DC93" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'sticker:red-ribbon',
    label: 'Nơ lụa Đỏ Vàng',
    category: 'royal',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M60 54 C38 24 10 34 16 58 C22 76 46 66 60 58 Z" fill="#BE123C" stroke="#F4D58D" stroke-width="2.5"/>
        <path d="M60 54 C82 24 110 34 104 58 C98 76 74 66 60 58 Z" fill="#BE123C" stroke="#F4D58D" stroke-width="2.5"/>
        <path d="M56 60 L34 104 L48 96 L58 66 Z" fill="#9F1239"/>
        <path d="M64 60 L86 104 L72 96 L62 66 Z" fill="#9F1239"/>
        <circle cx="60" cy="56" r="10" fill="#E2C275" stroke="#8F6E2C" stroke-width="2"/>
      </svg>
    `),
  },
  {
    id: 'sticker:double-heart-gold',
    label: 'Đôi tim Ánh Kim',
    category: 'royal',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M48 86 C22 66 16 44 28 32 C38 22 50 28 54 38 C58 28 70 22 80 32 C92 44 86 66 60 86 Z" fill="#C5A059" opacity="0.28"/>
        <path d="M54 88 C28 68 22 46 34 34 C44 24 54 32 58 40 C62 32 72 24 82 34 C94 46 88 68 62 88 Z" fill="none" stroke="#D4AF37" stroke-width="4.5"/>
        <path d="M68 94 C48 78 44 62 52 52 C60 44 68 50 71 56 C74 50 82 44 90 52 C98 62 94 78 74 94 Z" fill="#E11D48" stroke="#FCE6A6" stroke-width="2.5"/>
      </svg>
    `),
  },

  // === 2. HOA LÁ & LÃNG MẠN (FLORAL) ===
  {
    id: 'sticker:wax-heart-gold',
    label: 'Dấu sáp Tim Vàng',
    category: 'floral',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <radialGradient id="wg" cx="35%" cy="30%" r="70%">
            <stop offset="0%" stop-color="#FCE6A6"/><stop offset="60%" stop-color="#C59B3F"/><stop offset="100%" stop-color="#8A6519"/>
          </radialGradient>
        </defs>
        <path d="M60 10 C82 8 102 22 108 44 C114 66 106 94 84 106 C62 116 32 110 18 90 C6 72 8 42 22 24 C34 12 46 11 60 10 Z" fill="url(#wg)"/>
        <circle cx="60" cy="60" r="38" fill="none" stroke="#FFF8DC" stroke-width="2" opacity="0.7"/>
        <path d="M60 80 C42 66 36 52 44 43 C50 37 57 41 60 47 C63 41 70 37 76 43 C84 52 78 66 60 80 Z" fill="#FFF8DC"/>
      </svg>
    `),
  },
  {
    id: 'sticker:olive-branch',
    label: 'Nhành lá Olive',
    category: 'floral',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M22 100 Q54 64 96 20" fill="none" stroke="#5F6F52" stroke-width="3.5" stroke-linecap="round"/>
        <ellipse cx="44" cy="70" rx="16" ry="7" transform="rotate(-55 44 70)" fill="#84A98C"/>
        <ellipse cx="64" cy="76" rx="16" ry="7" transform="rotate(15 64 76)" fill="#5F6F52"/>
        <ellipse cx="62" cy="48" rx="16" ry="7" transform="rotate(-55 62 48)" fill="#A3B18A"/>
        <ellipse cx="82" cy="54" rx="15" ry="7" transform="rotate(12 82 54)" fill="#84A98C"/>
        <ellipse cx="84" cy="30" rx="13" ry="6" transform="rotate(-40 84 30)" fill="#5F6F52"/>
        <circle cx="52" cy="64" r="4" fill="#D4AF37"/><circle cx="74" cy="42" r="4" fill="#D4AF37"/>
      </svg>
    `),
  },
  {
    id: 'sticker:sakura-branch',
    label: 'Hoa Anh Đào Sakura',
    category: 'floral',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M14 96 Q52 72 104 28" fill="none" stroke="#78350F" stroke-width="3.5" stroke-linecap="round"/>
        <g transform="translate(46,66)">
          <circle cx="0" cy="-12" r="9" fill="#FBCFE8"/><circle cx="11" cy="-3" r="9" fill="#F9A8D4"/>
          <circle cx="7" cy="10" r="9" fill="#FBCFE8"/><circle cx="-7" cy="10" r="9" fill="#F9A8D4"/>
          <circle cx="-11" cy="-3" r="9" fill="#FBCFE8"/><circle cx="0" cy="0" r="5" fill="#FDE047"/>
        </g>
        <g transform="translate(82,38) scale(0.8)">
          <circle cx="0" cy="-12" r="9" fill="#FCE7F3"/><circle cx="11" cy="-3" r="9" fill="#F472B6"/>
          <circle cx="7" cy="10" r="9" fill="#FCE7F3"/><circle cx="-7" cy="10" r="9" fill="#F472B6"/>
          <circle cx="-11" cy="-3" r="9" fill="#FCE7F3"/><circle cx="0" cy="0" r="5" fill="#FACC15"/>
        </g>
      </svg>
    `),
  },
  {
    id: 'sticker:champagne-toast',
    label: 'Ly Champagne Chúc Mừng',
    category: 'floral',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <g transform="rotate(-14 48 62)">
          <path d="M34 24 L56 24 L52 62 C50 70 40 70 38 62 Z" fill="#FEF08A" stroke="#C5A059" stroke-width="2.5"/>
          <line x1="45" y1="68" x2="45" y2="96" stroke="#C5A059" stroke-width="3"/>
          <line x1="34" y1="96" x2="56" y2="96" stroke="#C5A059" stroke-width="3" stroke-linecap="round"/>
        </g>
        <g transform="rotate(14 72 62)">
          <path d="M64 24 L86 24 L82 62 C80 70 70 70 68 62 Z" fill="#FDE047" stroke="#C5A059" stroke-width="2.5"/>
          <line x1="75" y1="68" x2="75" y2="96" stroke="#C5A059" stroke-width="3"/>
          <line x1="64" y1="96" x2="86" y2="96" stroke="#C5A059" stroke-width="3" stroke-linecap="round"/>
        </g>
        <text x="53" y="24" font-size="18" fill="#F59E0B">✦</text>
      </svg>
    `),
  },
  {
    id: 'sticker:rose-bouquet',
    label: 'Bó hoa Hồng Phấn',
    category: 'floral',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M36 62 L60 108 L84 62 Z" fill="#F5EFE6" stroke="#C5A059" stroke-width="2.5"/>
        <circle cx="44" cy="52" r="14" fill="#FDA4AF" stroke="#E11D48" stroke-width="2"/>
        <circle cx="76" cy="52" r="14" fill="#F9A8D4" stroke="#DB2777" stroke-width="2"/>
        <circle cx="60" cy="40" r="16" fill="#FB7185" stroke="#BE123C" stroke-width="2"/>
        <circle cx="60" cy="58" r="13" fill="#FFE4E6" stroke="#F43F5E" stroke-width="2"/>
        <path d="M48 80 Q60 88 72 80" fill="none" stroke="#C5A059" stroke-width="3" stroke-linecap="round"/>
      </svg>
    `),
  },
  {
    id: 'sticker:white-dove',
    label: 'Bồ câu Thư Tình',
    category: 'floral',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M22 72 C34 46 58 40 78 52 C88 40 98 34 106 38 C98 48 94 56 96 68 C82 86 48 90 22 72 Z" fill="#FFFFFF" stroke="#94A3B8" stroke-width="2.5"/>
        <path d="M44 54 C36 28 54 16 70 36 C60 44 52 50 44 54 Z" fill="#F8FAFC" stroke="#94A3B8" stroke-width="2.5"/>
        <circle cx="94" cy="46" r="2.5" fill="#1E293B"/>
        <rect x="86" y="64" width="24" height="16" rx="2" fill="#FFF1F2" stroke="#F43F5E" stroke-width="2"/>
        <polyline points="86,64 98,74 110,64" fill="none" stroke="#F43F5E" stroke-width="2"/>
      </svg>
    `),
  },

  // === 3. CHIBI, CUTE & GEN Z (CUTE) ===
  {
    id: 'sticker:washi-hearts',
    label: 'Băng dính Washi Tim',
    category: 'cute',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <g transform="rotate(-14 60 60)">
          <rect x="10" y="42" width="100" height="36" rx="3" fill="#FBCFE8" opacity="0.92" stroke="#F472B6" stroke-width="2" stroke-dasharray="4 2"/>
          <text x="26" y="67" font-size="20" fill="#E11D48">♥</text>
          <text x="53" y="67" font-size="20" fill="#FFFFFF">♥</text>
          <text x="80" y="67" font-size="20" fill="#E11D48">♥</text>
        </g>
      </svg>
    `),
  },
  {
    id: 'sticker:love-stamp',
    label: 'Tem thư Love Mail',
    category: 'cute',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect x="16" y="22" width="88" height="76" rx="6" fill="#FFFDF7" stroke="#E11D48" stroke-width="3" stroke-dasharray="6 4"/>
        <rect x="24" y="30" width="72" height="60" rx="3" fill="#FFF1F2"/>
        <text x="60" y="62" text-anchor="middle" font-size="28" fill="#E11D48">♥</text>
        <text x="60" y="80" text-anchor="middle" font-family="sans-serif" font-size="11" font-weight="900" fill="#9F1239">LOVE MAIL</text>
      </svg>
    `),
  },
  {
    id: 'sticker:chot-don-badge',
    label: 'Nhãn Chốt Đơn!',
    category: 'cute',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 80">
        <rect x="8" y="14" width="124" height="52" rx="26" fill="#FEF08A" stroke="#3B2F2F" stroke-width="4"/>
        <text x="70" y="46" text-anchor="middle" font-family="sans-serif" font-size="16" font-weight="900" fill="#BE123C">CHỐT ĐƠN! ♥</text>
      </svg>
    `),
  },
  {
    id: 'sticker:y2k-cd',
    label: 'Đĩa CD Y2K',
    category: 'cute',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <defs>
          <linearGradient id="cdg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#22D3EE"/><stop offset="50%" stop-color="#F472B6"/><stop offset="100%" stop-color="#A3E635"/>
          </linearGradient>
        </defs>
        <circle cx="60" cy="60" r="48" fill="url(#cdg)" stroke="#FFFFFF" stroke-width="3"/>
        <path d="M60 12 L78 52 L60 60 Z" fill="#FFFFFF" opacity="0.45"/>
        <path d="M60 108 L42 68 L60 60 Z" fill="#FFFFFF" opacity="0.45"/>
        <circle cx="60" cy="60" r="16" fill="#140A29" stroke="#FFFFFF" stroke-width="3"/>
        <circle cx="60" cy="60" r="6" fill="#FFFFFF"/>
      </svg>
    `),
  },
  {
    id: 'sticker:neon-stars',
    label: 'Sao Lấp Lánh Neon',
    category: 'cute',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <path d="M60 12 L70 46 L104 56 L70 66 L60 100 L50 66 L16 56 L50 46 Z" fill="#FF3D9A" stroke="#FFFFFF" stroke-width="2.5"/>
        <path d="M92 14 L96 26 L108 30 L96 34 L92 46 L88 34 L76 30 L88 26 Z" fill="#22D3EE"/>
        <path d="M26 78 L30 88 L40 92 L30 96 L26 106 L22 96 L12 92 L22 88 Z" fill="#FDE047"/>
      </svg>
    `),
  },
  {
    id: 'sticker:yes-i-do',
    label: 'Bong bóng Yes I Do',
    category: 'cute',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 90">
        <path d="M20 16 H120 A12 12 0 0 1 132 28 V56 A12 12 0 0 1 120 68 H52 L32 82 L36 68 H20 A12 12 0 0 1 8 56 V28 A12 12 0 0 1 20 16 Z" fill="#FFFFFF" stroke="#EC4899" stroke-width="4"/>
        <text x="70" y="48" text-anchor="middle" font-family="sans-serif" font-size="17" font-weight="900" fill="#DB2777">YES, I DO!</text>
      </svg>
    `),
  },

  // === 4. SINH NHẬT & TIỆC TÙNG (BIRTHDAY) ===
  {
    id: 'sticker:bday-cake',
    label: 'Bánh kem Sinh nhật',
    category: 'birthday',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect x="44" y="18" width="6" height="18" rx="2" fill="#38BDF8"/>
        <rect x="57" y="14" width="6" height="22" rx="2" fill="#F472B6"/>
        <rect x="70" y="18" width="6" height="18" rx="2" fill="#FACC15"/>
        <circle cx="47" cy="14" r="4" fill="#FB923C"/><circle cx="60" cy="10" r="4" fill="#FACC15"/><circle cx="73" cy="14" r="4" fill="#FB923C"/>
        <rect x="28" y="36" width="64" height="28" rx="8" fill="#FFF1F7" stroke="#EC4899" stroke-width="2.5"/>
        <rect x="18" y="64" width="84" height="34" rx="10" fill="#FEF08A" stroke="#D97706" stroke-width="2.5"/>
        <ellipse cx="60" cy="100" rx="50" ry="7" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
      </svg>
    `),
  },
  {
    id: 'sticker:pastel-balloons',
    label: 'Chùm Bóng bay Pastel',
    category: 'birthday',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <line x1="42" y1="74" x2="60" y2="110" stroke="#94A3B8" stroke-width="2"/>
        <line x1="78" y1="74" x2="60" y2="110" stroke="#94A3B8" stroke-width="2"/>
        <line x1="60" y1="64" x2="60" y2="110" stroke="#94A3B8" stroke-width="2"/>
        <ellipse cx="38" cy="48" rx="20" ry="26" fill="#38BDF8" stroke="#FFFFFF" stroke-width="2"/>
        <ellipse cx="82" cy="48" rx="20" ry="26" fill="#FDE047" stroke="#FFFFFF" stroke-width="2"/>
        <ellipse cx="60" cy="38" rx="22" ry="28" fill="#F472B6" stroke="#FFFFFF" stroke-width="2.5"/>
      </svg>
    `),
  },
  {
    id: 'sticker:gold-crown',
    label: 'Vương miện Vàng',
    category: 'birthday',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <polygon points="18,84 14,36 42,58 60,24 78,58 106,36 102,84" fill="#FACC15" stroke="#A16207" stroke-width="3.5" stroke-linejoin="round"/>
        <rect x="18" y="84" width="84" height="12" rx="4" fill="#EAB308" stroke="#A16207" stroke-width="3"/>
        <circle cx="60" cy="22" r="6" fill="#F43F5E"/><circle cx="14" cy="34" r="5" fill="#38BDF8"/><circle cx="106" cy="34" r="5" fill="#38BDF8"/>
      </svg>
    `),
  },
  {
    id: 'sticker:gift-box',
    label: 'Hộp quà Nơ Hồng',
    category: 'birthday',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
        <rect x="24" y="48" width="72" height="56" rx="8" fill="#FDA4AF" stroke="#BE123C" stroke-width="3"/>
        <rect x="18" y="34" width="84" height="18" rx="6" fill="#FB7185" stroke="#BE123C" stroke-width="3"/>
        <rect x="52" y="34" width="16" height="70" fill="#FEF08A"/>
        <circle cx="48" cy="26" r="10" fill="none" stroke="#FACC15" stroke-width="5"/>
        <circle cx="72" cy="26" r="10" fill="none" stroke="#FACC15" stroke-width="5"/>
      </svg>
    `),
  },
  {
    id: 'sticker:party-flags',
    label: 'Cờ dây Lễ hội',
    category: 'birthday',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 140 80">
        <path d="M6 16 Q70 46 134 16" fill="none" stroke="#64748B" stroke-width="3"/>
        <polygon points="16,22 38,30 22,52" fill="#F43F5E"/>
        <polygon points="44,32 68,36 54,60" fill="#FACC15"/>
        <polygon points="72,36 96,32 86,60" fill="#38BDF8"/>
        <polygon points="102,30 124,22 118,52" fill="#A855F7"/>
      </svg>
    `),
  },
  {
    id: 'sticker:happy-bday-ribbon',
    label: 'Ruy băng Happy Bday',
    category: 'birthday',
    dataUri: toSvgUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 75">
        <rect x="8" y="14" width="134" height="46" rx="23" fill="#EC4899" stroke="#FFFFFF" stroke-width="3"/>
        <text x="75" y="43" text-anchor="middle" font-family="sans-serif" font-size="14" font-weight="900" fill="#FFFFFF">HAPPY BIRTHDAY</text>
      </svg>
    `),
  },
];

const STICKER_MAP = new Map<string, WeddingStickerAsset>(
  WEDDING_STICKER_PACK.map((item) => [item.id, item])
);

export function getWeddingStickerById(id?: string): WeddingStickerAsset | undefined {
  if (!id) return undefined;
  return STICKER_MAP.get(id);
}
