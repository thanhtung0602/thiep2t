import React from 'react';
import { motion } from 'framer-motion';
import { Cake, Heart, Lock, Sparkles } from 'lucide-react';
import { Envelope3DArchitectureId } from '../utils/templateEnvelopeSignatures';

export type EditorialCoverArchitectureId =
  | 'cover-velvet-blossom'
  | 'cover-champagne-arch'
  | 'cover-emerald-garden'
  | 'cover-crimson-songhy'
  | 'cover-midnight-starlight'
  | 'cover-photo-polaroid';

export const EDITORIAL_COVER_ARCHITECTURES = new Set<Envelope3DArchitectureId>([
  'cover-velvet-blossom',
  'cover-champagne-arch',
  'cover-emerald-garden',
  'cover-crimson-songhy',
  'cover-midnight-starlight',
  'cover-photo-polaroid',
]);

export interface EditorialCoverOpeningStageProps {
  architecture: Envelope3DArchitectureId;
  phase: 'sealed' | 'unsealing' | 'lifting' | 'finishing';
  contained: boolean;
  groomName: string;
  brideName: string;
  coverPhoto: string;
  weddingDateDisplay: string;
  shortDate: string;
  initials: string;
  isBirthday: boolean;
  guestName?: string;
  dragProgress: number;
  isDragging: boolean;
  normalizedPasscode?: string;
  pinInput: string;
  pinError: boolean;
  onPinChange: (val: string) => void;
  onDirectOpen: () => void;
  onPointerDown: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLDivElement>) => void;
  onPointerCancel: (e: React.PointerEvent<HTMLDivElement>) => void;
}

interface CoverParticleSpec {
  left: string;
  size: number;
  sway: number;
  duration: number;
  delay: number;
  color: string;
  glyph: string;
}

interface EditorialCoverThemeSpec {
  backdrop: string;
  ambientGlow: string;
  particleMode: 'fall' | 'rise' | 'twinkle';
  particles: CoverParticleSpec[];
  cardBg: string;
  cardBorder: string;
  cardInnerBorder: string;
  cardShadow: string;
  cardRadiusClass: string;
  sealBg: string;
  sealShadow: string;
  sealRingColor: string;
  sealIconColor: string;
  sealKind: 'heart' | 'monogram' | 'leaf' | 'songhy' | 'star' | 'camera-heart';
  titleColor: string;
  ampColor: string;
  dividerColor: string;
  dividerGlyph: string;
  dateColor: string;
  mutedColor: string;
  guestPillBg: string;
  guestPillBorder: string;
  guestNameColor: string;
  btnBg: string;
  btnTextColor: string;
  btnShadow: string;
  btnLabel: string;
  inputClass: string;
  ornamentKind: 'blossom' | 'arch-olive' | 'eucalyptus' | 'imperial' | 'starlight' | 'polaroid';
  ornamentColor: string;
  isDarkCard?: boolean;
  showPortraitArch?: boolean;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const PLAYFAIR = { fontFamily: '"Playfair Display", "Cormorant Garamond", Georgia, serif' } as const;
const LORA = { fontFamily: '"Lora", "Cormorant Garamond", Georgia, serif' } as const;

const FALL_SEEDS = [
  { left: '8%', size: 13, sway: 16, duration: 19, delay: -4 },
  { left: '16%', size: 19, sway: -18, duration: 23, delay: -11 },
  { left: '26%', size: 12, sway: 12, duration: 21, delay: -2 },
  { left: '36%', size: 16, sway: -10, duration: 24, delay: -14 },
  { left: '48%', size: 11, sway: 14, duration: 18, delay: -7 },
  { left: '58%', size: 18, sway: -15, duration: 22, delay: -16 },
  { left: '68%', size: 14, sway: 18, duration: 20, delay: -5 },
  { left: '77%', size: 20, sway: -12, duration: 25, delay: -9 },
  { left: '86%', size: 13, sway: 11, duration: 19, delay: -13 },
  { left: '93%', size: 16, sway: -16, duration: 22, delay: -3 },
];

const RISE_SEEDS = [
  { left: '10%', size: 10, sway: 14, duration: 16, delay: -3 },
  { left: '20%', size: 14, sway: -12, duration: 20, delay: -9 },
  { left: '31%', size: 9, sway: 10, duration: 17, delay: -12 },
  { left: '43%', size: 13, sway: -14, duration: 21, delay: -5 },
  { left: '55%', size: 11, sway: 12, duration: 18, delay: -14 },
  { left: '66%', size: 15, sway: -10, duration: 22, delay: -7 },
  { left: '78%', size: 10, sway: 15, duration: 19, delay: -2 },
  { left: '88%', size: 13, sway: -13, duration: 17, delay: -10 },
];

function makeParticles(
  seeds: typeof FALL_SEEDS,
  glyphs: string[],
  colors: string[]
): CoverParticleSpec[] {
  return seeds.map((s, idx) => ({
    ...s,
    glyph: glyphs[idx % glyphs.length],
    color: colors[idx % colors.length],
  }));
}

const COVER_SPECS: Record<EditorialCoverArchitectureId, EditorialCoverThemeSpec> = {
  // 1. Hồng Nhung & Hoa Rơi — Romantic Burgundy Velvet & Blush Rose Stationery
  'cover-velvet-blossom': {
    backdrop: 'linear-gradient(145deg, #6B2D3A 0%, #4A1F28 52%, #2B1017 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(232,168,160,0.22) 0%, transparent 66%)',
    particleMode: 'fall',
    particles: makeParticles(
      FALL_SEEDS,
      ['✿', '❀', '✾'],
      ['#F6CDD0', '#E8A8A0', '#E4C2BE', '#F2D7D9']
    ),
    cardBg: 'rgba(255, 250, 247, 0.96)',
    cardBorder: '1px solid rgba(196, 137, 127, 0.28)',
    cardInnerBorder: '1px solid rgba(196, 137, 127, 0.16)',
    cardShadow:
      '0 26px 60px -12px rgba(0, 0, 0, 0.48), 0 8px 24px rgba(0, 0, 0, 0.22), 0 0 42px rgba(212, 146, 138, 0.18)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 30%, #B37B70, #855248)',
    sealShadow: '0 6px 22px rgba(157, 109, 99, 0.52), inset 0 2px 4px rgba(255,255,255,0.32)',
    sealRingColor: 'rgba(181, 127, 117, 0.45)',
    sealIconColor: '#FFFAF7',
    sealKind: 'heart',
    titleColor: '#8E5B52',
    ampColor: '#B88479',
    dividerColor: '#C9958B',
    dividerGlyph: '❦',
    dateColor: 'rgba(142, 91, 82, 0.78)',
    mutedColor: 'rgba(142, 91, 82, 0.74)',
    guestPillBg: 'rgba(157, 109, 99, 0.1)',
    guestPillBorder: '1px solid rgba(157, 109, 99, 0.18)',
    guestNameColor: '#854E45',
    btnBg: 'linear-gradient(135deg, #A36C62 0%, #8C564D 100%)',
    btnTextColor: '#FFFAF7',
    btnShadow: '0 8px 22px -4px rgba(140, 86, 77, 0.5)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#C9958B]/55 bg-white/90 text-[#6F433C] placeholder:text-[#A47870]',
    ornamentKind: 'blossom',
    ornamentColor: '#C9958B',
  },

  // 2. Vòm Kem Sữa & Nhũ Vàng — Champagne Arch Atelier Stationery
  'cover-champagne-arch': {
    backdrop: 'linear-gradient(155deg, #3D3125 0%, #271F17 55%, #17120D 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 34%, rgba(212,175,98,0.22) 0%, transparent 65%)',
    particleMode: 'rise',
    particles: makeParticles(
      RISE_SEEDS,
      ['✦', '✧', '·'],
      ['#F3DC9E', '#D9B664', '#FAF0D1', '#C8A152']
    ),
    cardBg: 'linear-gradient(180deg, #FFFDF8 0%, #FAF4E8 100%)',
    cardBorder: '1px solid rgba(198, 163, 91, 0.42)',
    cardInnerBorder: '1px solid rgba(198, 163, 91, 0.24)',
    cardShadow:
      '0 28px 64px -14px rgba(0, 0, 0, 0.55), 0 0 44px rgba(198, 163, 91, 0.16)',
    cardRadiusClass: 'rounded-t-[168px] rounded-b-2xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #DFC078, #A88134)',
    sealShadow: '0 6px 22px rgba(198, 163, 91, 0.5), inset 0 2px 4px rgba(255,255,255,0.4)',
    sealRingColor: 'rgba(198, 163, 91, 0.5)',
    sealIconColor: '#FFFDF8',
    sealKind: 'monogram',
    titleColor: '#4E3B26',
    ampColor: '#B58D42',
    dividerColor: '#C6A35B',
    dividerGlyph: '❖',
    dateColor: '#7B6342',
    mutedColor: '#867052',
    guestPillBg: 'rgba(198, 163, 91, 0.12)',
    guestPillBorder: '1px solid rgba(198, 163, 91, 0.28)',
    guestNameColor: '#5B4223',
    btnBg: 'linear-gradient(135deg, #C9A45C 0%, #A98137 100%)',
    btnTextColor: '#FFFDF8',
    btnShadow: '0 8px 22px -4px rgba(169, 129, 55, 0.52)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#C6A35B]/55 bg-white/90 text-[#4E3B26] placeholder:text-[#98805B]',
    ornamentKind: 'arch-olive',
    ornamentColor: '#C6A35B',
  },

  // 3. Khu Vườn Xanh Rêu & Lá Rơi — Nordic Botanical Linen Stationery
  'cover-emerald-garden': {
    backdrop: 'linear-gradient(150deg, #1E3A2E 0%, #142820 55%, #0B1712 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 40%, rgba(125,176,147,0.18) 0%, transparent 66%)',
    particleMode: 'fall',
    particles: makeParticles(
      FALL_SEEDS,
      ['❦', '✿', '✦'],
      ['#C3DEC9', '#9DC4A8', '#E2EFE5', '#B0D0B9']
    ),
    cardBg: 'linear-gradient(180deg, #FAFDF9 0%, #F1F6EE 100%)',
    cardBorder: '1px solid rgba(78, 107, 92, 0.28)',
    cardInnerBorder: '1px solid rgba(78, 107, 92, 0.16)',
    cardShadow:
      '0 26px 60px -12px rgba(0, 0, 0, 0.48), 0 0 38px rgba(114, 158, 134, 0.16)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 30%, #4E7861, #274837)',
    sealShadow: '0 6px 22px rgba(45, 84, 64, 0.52), inset 0 2px 4px rgba(255,255,255,0.28)',
    sealRingColor: 'rgba(78, 120, 97, 0.42)',
    sealIconColor: '#F5FAF5',
    sealKind: 'leaf',
    titleColor: '#1E352B',
    ampColor: '#5B806D',
    dividerColor: '#7A9E8B',
    dividerGlyph: '❧',
    dateColor: '#486557',
    mutedColor: '#567264',
    guestPillBg: 'rgba(46, 84, 65, 0.09)',
    guestPillBorder: '1px solid rgba(46, 84, 65, 0.18)',
    guestNameColor: '#1D392C',
    btnBg: 'linear-gradient(135deg, #2F5844 0%, #1E3B2D 100%)',
    btnTextColor: '#F6FAF6',
    btnShadow: '0 8px 22px -4px rgba(30, 59, 45, 0.5)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#7A9E8B]/55 bg-white/90 text-[#1E352B] placeholder:text-[#6B8879]',
    ornamentKind: 'eucalyptus',
    ornamentColor: '#6D927E',
  },

  // 4. Đỏ Son Song Hỷ Hoàng Gia — Vietnamese Imperial Crimson & 24K Gold
  'cover-crimson-songhy': {
    backdrop: 'linear-gradient(145deg, #7B111C 0%, #520A12 52%, #2E0409 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 36%, rgba(235,193,97,0.22) 0%, transparent 64%)',
    particleMode: 'rise',
    particles: makeParticles(
      RISE_SEEDS,
      ['✦', '✿', '✧'],
      ['#F9E29C', '#E6B85C', '#F8C5C8', '#F2D488']
    ),
    cardBg: 'linear-gradient(180deg, #FFFDF7 0%, #FDF4E4 100%)',
    cardBorder: '1.5px solid rgba(196, 152, 68, 0.55)',
    cardInnerBorder: '1px solid rgba(153, 27, 27, 0.18)',
    cardShadow:
      '0 28px 62px -12px rgba(0, 0, 0, 0.56), 0 0 42px rgba(212, 168, 79, 0.2)',
    cardRadiusClass: 'rounded-xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #B7202C, #7D0F18)',
    sealShadow: '0 6px 22px rgba(158, 27, 36, 0.56), inset 0 2px 4px rgba(255,235,180,0.35)',
    sealRingColor: 'rgba(212, 168, 79, 0.55)',
    sealIconColor: '#FBE5A4',
    sealKind: 'songhy',
    titleColor: '#7D121B',
    ampColor: '#C49640',
    dividerColor: '#C89B46',
    dividerGlyph: '囍',
    dateColor: '#8B3E3E',
    mutedColor: '#8D5A4C',
    guestPillBg: 'rgba(158, 27, 36, 0.08)',
    guestPillBorder: '1px solid rgba(198, 155, 70, 0.35)',
    guestNameColor: '#7D121B',
    btnBg: 'linear-gradient(135deg, #A31A24 0%, #7B0F17 100%)',
    btnTextColor: '#FFF7E6',
    btnShadow: '0 8px 22px -4px rgba(125, 15, 23, 0.52)',
    btnLabel: 'Mở thiệp hỷ',
    inputClass:
      'border-[#C89B46]/60 bg-white/90 text-[#7D121B] placeholder:text-[#A46D6D]',
    ornamentKind: 'imperial',
    ornamentColor: '#C89B46',
  },

  // 5. Dạ Tiệc Đêm Sao & Pha Lê — Midnight Sapphire Gala Card
  'cover-midnight-starlight': {
    backdrop: 'linear-gradient(150deg, #101C38 0%, #0A1226 55%, #050914 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(226,194,117,0.22) 0%, transparent 64%)',
    particleMode: 'twinkle',
    particles: makeParticles(
      RISE_SEEDS,
      ['✦', '✧', '⋆'],
      ['#F6E1A4', '#DCE8FA', '#E5C374', '#FFFFFF']
    ),
    cardBg: 'linear-gradient(180deg, rgba(19, 31, 61, 0.94) 0%, rgba(11, 19, 40, 0.96) 100%)',
    cardBorder: '1px solid rgba(226, 194, 117, 0.45)',
    cardInnerBorder: '1px solid rgba(226, 194, 117, 0.2)',
    cardShadow:
      '0 28px 66px -12px rgba(0, 0, 0, 0.7), 0 0 46px rgba(226, 194, 117, 0.16)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #EAD08E, #A98234)',
    sealShadow: '0 6px 24px rgba(226, 194, 117, 0.48), inset 0 2px 4px rgba(255,255,255,0.42)',
    sealRingColor: 'rgba(226, 194, 117, 0.5)',
    sealIconColor: '#111B33',
    sealKind: 'star',
    titleColor: '#FFF7E4',
    ampColor: '#E5C272',
    dividerColor: '#E2C275',
    dividerGlyph: '✦',
    dateColor: 'rgba(244, 228, 189, 0.82)',
    mutedColor: 'rgba(220, 229, 244, 0.76)',
    guestPillBg: 'rgba(226, 194, 117, 0.14)',
    guestPillBorder: '1px solid rgba(226, 194, 117, 0.34)',
    guestNameColor: '#FBE8B6',
    btnBg: 'linear-gradient(135deg, #DFBE75 0%, #B88F3E 100%)',
    btnTextColor: '#121B31',
    btnShadow: '0 8px 24px -4px rgba(223, 190, 117, 0.45)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#E2C275]/50 bg-[#0A1226]/80 text-[#FFF7E4] placeholder:text-[#CBD5E1]/55',
    ornamentKind: 'starlight',
    ornamentColor: '#E2C275',
    isDarkCard: true,
  },

  // 6. Khung Ảnh Cưới Lãng Mạn — Editorial Couple Portrait Stationery Card
  'cover-photo-polaroid': {
    backdrop: 'linear-gradient(155deg, #332924 0%, #211A17 55%, #120E0C 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 32%, rgba(232,199,154,0.2) 0%, transparent 66%)',
    particleMode: 'fall',
    particles: makeParticles(
      FALL_SEEDS,
      ['✿', '✦', '❀'],
      ['#F6E6D4', '#E5C8A8', '#F2D8D5', '#FFFFFF']
    ),
    cardBg: 'rgba(255, 253, 249, 0.96)',
    cardBorder: '1px solid rgba(196, 165, 118, 0.32)',
    cardInnerBorder: '1px solid rgba(196, 165, 118, 0.18)',
    cardShadow:
      '0 28px 64px -14px rgba(0, 0, 0, 0.55), 0 0 38px rgba(212, 179, 134, 0.14)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 30%, #B88E56, #815D33)',
    sealShadow: '0 6px 20px rgba(139, 102, 57, 0.48), inset 0 2px 4px rgba(255,255,255,0.35)',
    sealRingColor: 'rgba(184, 142, 86, 0.45)',
    sealIconColor: '#FFFDF9',
    sealKind: 'camera-heart',
    titleColor: '#3E2E23',
    ampColor: '#B18852',
    dividerColor: '#C5A06A',
    dividerGlyph: '❦',
    dateColor: '#765F4C',
    mutedColor: '#7C6858',
    guestPillBg: 'rgba(177, 136, 82, 0.11)',
    guestPillBorder: '1px solid rgba(177, 136, 82, 0.24)',
    guestNameColor: '#4E3929',
    btnBg: 'linear-gradient(135deg, #5A4232 0%, #3C2B20 100%)',
    btnTextColor: '#FFFDF8',
    btnShadow: '0 8px 22px -4px rgba(60, 43, 32, 0.46)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#C5A06A]/55 bg-white/90 text-[#3E2E23] placeholder:text-[#967E69]',
    ornamentKind: 'polaroid',
    ornamentColor: '#C5A06A',
    showPortraitArch: true,
  },
};

const CardCornerOrnaments: React.FC<{
  kind: EditorialCoverThemeSpec['ornamentKind'];
  color: string;
}> = ({ kind, color }) => {
  if (kind === 'imperial') {
    return (
      <>
        <svg
          viewBox="0 0 90 90"
          className="pointer-events-none absolute left-2.5 top-2.5 h-12 w-12 opacity-65"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 44 V10 H10 V4 H44" stroke={color} strokeWidth="1.6" />
          <path d="M14 34 V14 H34" stroke={color} strokeWidth="1" opacity="0.7" />
          <circle cx="14" cy="14" r="2.2" fill={color} />
        </svg>
        <svg
          viewBox="0 0 90 90"
          className="pointer-events-none absolute right-2.5 top-2.5 h-12 w-12 -scale-x-100 opacity-65"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 44 V10 H10 V4 H44" stroke={color} strokeWidth="1.6" />
          <path d="M14 34 V14 H34" stroke={color} strokeWidth="1" opacity="0.7" />
          <circle cx="14" cy="14" r="2.2" fill={color} />
        </svg>
        <svg
          viewBox="0 0 90 90"
          className="pointer-events-none absolute bottom-2.5 left-2.5 h-12 w-12 -scale-y-100 opacity-65"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 44 V10 H10 V4 H44" stroke={color} strokeWidth="1.6" />
          <path d="M14 34 V14 H34" stroke={color} strokeWidth="1" opacity="0.7" />
          <circle cx="14" cy="14" r="2.2" fill={color} />
        </svg>
        <svg
          viewBox="0 0 90 90"
          className="pointer-events-none absolute bottom-2.5 right-2.5 h-12 w-12 rotate-180 opacity-65"
          fill="none"
          aria-hidden="true"
        >
          <path d="M4 44 V10 H10 V4 H44" stroke={color} strokeWidth="1.6" />
          <path d="M14 34 V14 H34" stroke={color} strokeWidth="1" opacity="0.7" />
          <circle cx="14" cy="14" r="2.2" fill={color} />
        </svg>
      </>
    );
  }

  if (kind === 'starlight') {
    return (
      <>
        <svg
          viewBox="0 0 120 120"
          className="pointer-events-none absolute -left-2 -top-2 h-24 w-24 opacity-45"
          fill="none"
          aria-hidden="true"
        >
          <path d="M12 72 C18 38, 40 18, 76 12" stroke={color} strokeWidth="0.9" strokeDasharray="3 3" />
          <path d="M28 28 L31 20 L34 28 L42 31 L34 34 L31 42 L28 34 L20 31 Z" fill={color} opacity="0.8" />
          <circle cx="54" cy="18" r="1.8" fill={color} />
          <circle cx="20" cy="54" r="1.5" fill={color} />
        </svg>
        <svg
          viewBox="0 0 120 120"
          className="pointer-events-none absolute -bottom-2 -right-2 h-24 w-24 rotate-180 opacity-45"
          fill="none"
          aria-hidden="true"
        >
          <path d="M12 72 C18 38, 40 18, 76 12" stroke={color} strokeWidth="0.9" strokeDasharray="3 3" />
          <path d="M28 28 L31 20 L34 28 L42 31 L34 34 L31 42 L28 34 L20 31 Z" fill={color} opacity="0.8" />
          <circle cx="54" cy="18" r="1.8" fill={color} />
          <circle cx="20" cy="54" r="1.5" fill={color} />
        </svg>
      </>
    );
  }

  if (kind === 'eucalyptus') {
    return (
      <>
        <svg
          viewBox="0 0 150 150"
          className="pointer-events-none absolute -left-4 -top-4 h-36 w-36 opacity-35"
          fill="none"
          aria-hidden="true"
        >
          <path d="M10 12 C48 34, 86 68, 126 128" stroke={color} strokeWidth="1.4" />
          <ellipse cx="42" cy="40" rx="16" ry="7.5" transform="rotate(-24 42 40)" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="0.9" />
          <ellipse cx="64" cy="30" rx="14" ry="6.5" transform="rotate(28 64 30)" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="0.9" />
          <ellipse cx="68" cy="70" rx="17" ry="7.5" transform="rotate(-28 68 70)" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="0.9" />
          <ellipse cx="94" cy="64" rx="14" ry="6.5" transform="rotate(24 94 64)" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="0.9" />
          <ellipse cx="98" cy="100" rx="14" ry="6.5" transform="rotate(-20 98 100)" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="0.9" />
        </svg>
        <svg
          viewBox="0 0 150 150"
          className="pointer-events-none absolute -bottom-5 -right-5 h-32 w-32 rotate-180 opacity-30"
          fill="none"
          aria-hidden="true"
        >
          <path d="M10 12 C48 34, 86 68, 126 128" stroke={color} strokeWidth="1.4" />
          <ellipse cx="42" cy="40" rx="16" ry="7.5" transform="rotate(-24 42 40)" fill={color} fillOpacity="0.22" stroke={color} strokeWidth="0.9" />
          <ellipse cx="68" cy="70" rx="17" ry="7.5" transform="rotate(-28 68 70)" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="0.9" />
          <ellipse cx="94" cy="64" rx="14" ry="6.5" transform="rotate(24 94 64)" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="0.9" />
        </svg>
      </>
    );
  }

  // Blossom / Arch-Olive / Polaroid delicate botanical floral corner spray (Original Thiệp 2T SVG)
  return (
    <>
      <svg
        viewBox="0 0 180 180"
        className="pointer-events-none absolute -left-7 -top-7 h-44 w-44 opacity-35"
        fill="none"
        aria-hidden="true"
      >
        <path d="M18 16 C64 34, 108 72, 152 138" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M52 38 C76 16, 106 16, 114 34 C94 48, 70 50, 52 38 Z" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="1" />
        <path d="M40 58 C24 82, 26 108, 46 116 C58 96, 56 72, 40 58 Z" fill={color} fillOpacity="0.16" stroke={color} strokeWidth="1" />
        <circle cx="88" cy="64" r="18" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="1.1" />
        <circle cx="88" cy="64" r="9.5" stroke={color} strokeWidth="1" />
        <circle cx="88" cy="64" r="3" fill={color} fillOpacity="0.55" />
        <circle cx="122" cy="96" r="11" fill={color} fillOpacity="0.1" stroke={color} strokeWidth="0.9" />
        <circle cx="122" cy="96" r="4.5" stroke={color} strokeWidth="0.8" />
        <path d="M110 74 C128 66, 144 72, 150 86 C134 90, 120 86, 110 74 Z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="0.9" />
      </svg>
      <svg
        viewBox="0 0 180 180"
        className="pointer-events-none absolute -bottom-7 -right-7 h-36 w-36 rotate-180 opacity-30"
        fill="none"
        aria-hidden="true"
      >
        <path d="M18 16 C64 34, 108 72, 152 138" stroke={color} strokeWidth="1.3" strokeLinecap="round" />
        <path d="M52 38 C76 16, 106 16, 114 34 C94 48, 70 50, 52 38 Z" fill={color} fillOpacity="0.2" stroke={color} strokeWidth="1" />
        <circle cx="88" cy="64" r="16" fill={color} fillOpacity="0.12" stroke={color} strokeWidth="1" />
        <circle cx="88" cy="64" r="7.5" stroke={color} strokeWidth="0.9" />
        <path d="M110 74 C128 66, 144 72, 150 86 C134 90, 120 86, 110 74 Z" fill={color} fillOpacity="0.18" stroke={color} strokeWidth="0.9" />
      </svg>
    </>
  );
};

/**
 * 6 Original Full-Screen Editorial Invitation Cover Card Opening Styles.
 * Inspired by luxury stationery cover overlays: deep romantic backdrop, GPU-only floating ambient particles,
 * centered letterpress card with pulsing top medallion crest, personalized guest invitation badge,
 * and a shimmering "Mở thiệp" button that glides open smoothly at 60fps.
 */
export const EditorialCoverOpeningStage: React.FC<EditorialCoverOpeningStageProps> = ({
  architecture,
  phase,
  contained,
  groomName,
  brideName,
  coverPhoto,
  weddingDateDisplay,
  initials,
  isBirthday,
  guestName,
  dragProgress,
  isDragging,
  normalizedPasscode,
  pinInput,
  pinError,
  onPinChange,
  onDirectOpen,
  onPointerDown,
  onPointerMove,
  onPointerUp,
  onPointerCancel,
}) => {
  const spec =
    COVER_SPECS[architecture as EditorialCoverArchitectureId] ||
    COVER_SPECS['cover-velvet-blossom'];

  const isStarted = phase !== 'sealed';
  const isFinishing = phase === 'finishing';
  const p = isStarted ? 1 : Math.max(0, Math.min(1, dragProgress));
  const dragTrans = { duration: 0.03, ease: 'linear' as const };
  const exitTrans = { duration: 0.82, ease: SILK_EASE };

  const displayGuestName =
    guestName && guestName.trim().length > 0
      ? guestName.trim()
      : isBirthday
        ? 'Bạn Thân & Gia Đình'
        : 'Quý Khách & Gia Đình';

  const renderSealContent = () => {
    if (isBirthday) {
      return <Cake className={contained ? 'h-5 w-5' : 'h-6 w-6'} style={{ color: spec.sealIconColor }} />;
    }
    switch (spec.sealKind) {
      case 'songhy':
        return (
          <span
            style={{ ...PLAYFAIR, color: spec.sealIconColor }}
            className={`${contained ? 'text-lg' : 'text-xl'} font-bold leading-none`}
          >
            囍
          </span>
        );
      case 'monogram':
        return (
          <span
            style={{ ...PLAYFAIR, color: spec.sealIconColor }}
            className={`${contained ? 'text-[11px]' : 'text-xs'} font-semibold tracking-wider`}
          >
            {initials.replace(/\s+/g, '')}
          </span>
        );
      case 'star':
        return <Sparkles className={contained ? 'h-5 w-5' : 'h-6 w-6'} style={{ color: spec.sealIconColor }} />;
      case 'leaf':
        return (
          <svg
            viewBox="0 0 24 24"
            className={contained ? 'h-5 w-5' : 'h-6 w-6'}
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M5 19 C5 10, 11 5, 19 5 C19 13, 14 19, 5 19 Z"
              fill={spec.sealIconColor}
              fillOpacity="0.92"
            />
            <path d="M5 19 L14 10" stroke="rgba(26,56,42,0.45)" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
        );
      case 'heart':
      case 'camera-heart':
      default:
        return (
          <Heart
            className={contained ? 'h-5 w-5 fill-current' : 'h-6 w-6 fill-current'}
            style={{ color: spec.sealIconColor }}
          />
        );
    }
  };

  return (
    <motion.div
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      animate={{
        opacity: isFinishing ? 0 : isStarted ? 0.14 : 1 - p * 0.25,
      }}
      transition={isDragging ? dragTrans : { duration: 0.72, ease: SILK_EASE }}
      style={{
        background: spec.backdrop,
        willChange: 'opacity',
      }}
      className={`relative flex h-full w-full select-none items-center justify-center overflow-x-hidden ${
        contained ? 'overflow-y-auto px-3 py-4' : 'overflow-y-auto px-4 py-8 sm:py-10'
      }`}
    >
      {/* Optional soft dimmed photo atmosphere for Polaroid Cover style */}
      {spec.showPortraitArch && coverPhoto && (
        <img
          src={coverPhoto}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-22"
        />
      )}

      {/* Soft Radial Spotlight Aura */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: spec.ambientGlow }}
      />

      {/* Ambient Drifting Petals / Stardust / Leaves (Pure GPU transform keyframes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] overflow-hidden"
      >
        {spec.particles.map((pt, i) => {
          const animName =
            spec.particleMode === 'rise'
              ? 't2t-cover-rise'
              : spec.particleMode === 'twinkle'
                ? 't2t-cover-twinkle'
                : 't2t-cover-fall';
          return (
            <span
              key={i}
              className="t2t-cover-particle absolute leading-none"
              style={
                {
                  left: pt.left,
                  top: spec.particleMode === 'rise' ? 'auto' : '-28px',
                  bottom: spec.particleMode === 'rise' ? '-28px' : 'auto',
                  color: pt.color,
                  fontSize: `${contained ? Math.max(9, pt.size - 3) : pt.size}px`,
                  '--t2t-sway': `${pt.sway}px`,
                  animation: `${animName} ${pt.duration}s ease-in-out ${pt.delay}s infinite`,
                } as React.CSSProperties
              }
            >
              {pt.glyph}
            </span>
          );
        })}
      </div>

      {/* Centered Editorial Stationery Invitation Cover Card */}
      <motion.div
        animate={{
          y: isStarted ? (spec.showPortraitArch ? -18 : -44) : -p * 38,
          scale: isStarted ? (spec.showPortraitArch ? 1.07 : 1.03) : 1 - p * 0.02,
          opacity: isFinishing ? 0 : isStarted ? 0 : 1 - p * 0.35,
        }}
        transition={isDragging ? dragTrans : exitTrans}
        style={{ willChange: 'transform, opacity' }}
        className={`relative z-10 my-auto ${
          contained
            ? 'w-[92%] max-w-[306px]'
            : 'w-[318px] sm:w-[370px] md:w-[468px] lg:w-[510px]'
        }`}
      >
        {/* Top Embossed Pulsing Medallion / Wax Seal Crest */}
        <div
          style={
            {
              top: contained ? '30px' : spec.showPortraitArch ? '32px' : '42px',
              width: contained ? '46px' : '56px',
              height: contained ? '46px' : '56px',
              transform: 'translate(-50%, -50%)',
              background: spec.sealBg,
              boxShadow: spec.sealShadow,
              '--t2t-seal-ring': spec.sealRingColor,
            } as React.CSSProperties
          }
          className="t2t-cover-seal-pulse absolute left-1/2 z-30 flex items-center justify-center rounded-full border border-white/25"
        >
          {renderSealContent()}
        </div>

        {/* Stationery Paper Card Body */}
        <div
          style={{ boxShadow: spec.cardShadow }}
          className={`relative ${spec.cardRadiusClass}`}
        >
          {/* Clipped Background Layer + Subtle Corner Vector Filigree */}
          <div
            style={{
              background: spec.cardBg,
              border: spec.cardBorder,
            }}
            className={`absolute inset-0 overflow-hidden ${spec.cardRadiusClass}`}
          >
            {/* Delicate Inner Double Border */}
            <div
              style={{ border: spec.cardInnerBorder }}
              className={`pointer-events-none absolute inset-2.5 ${spec.cardRadiusClass}`}
            />
            <CardCornerOrnaments kind={spec.ornamentKind} color={spec.ornamentColor} />
          </div>

          {/* Card Content */}
          <div
            className={`relative z-10 text-center ${
              contained
                ? spec.showPortraitArch
                  ? 'px-4 pb-5 pt-14'
                  : 'px-4 pb-6 pt-16'
                : spec.showPortraitArch
                  ? 'px-6 pb-8 pt-16 sm:px-9 sm:pb-10 sm:pt-18'
                  : 'px-6 pb-9 pt-22 sm:px-9 sm:pb-11 sm:pt-24'
            }`}
          >
            {/* Optional Arched Couple Portrait Cameo for Polaroid Cover Style */}
            {spec.showPortraitArch && coverPhoto && (
              <div
                className={`mx-auto overflow-hidden rounded-t-full border-2 border-[#C5A06A]/65 bg-white p-1 shadow-md ${
                  contained ? 'mb-3 h-24 w-20' : 'mb-4 h-36 w-28 sm:h-40 sm:w-32'
                }`}
              >
                <img
                  src={coverPhoto}
                  alt={`${groomName} & ${brideName}`}
                  className="h-full w-full rounded-t-full object-cover"
                />
              </div>
            )}

            {/* Stacked Editorial Couple Names */}
            <h1
              style={{ ...PLAYFAIR, color: spec.titleColor }}
              className={`flex flex-col items-center font-medium leading-[1.14] ${
                contained
                  ? 'mb-2 text-[1.45rem]'
                  : 'mb-2.5 text-[1.9rem] sm:text-[2.35rem]'
              }`}
            >
              {isBirthday ? (
                <span className="block w-full text-center">{groomName}</span>
              ) : (
                <>
                  <span className="block w-full text-center">{groomName}</span>
                  <span
                    style={{ ...PLAYFAIR, color: spec.ampColor }}
                    className={`my-0.5 block w-full text-center italic leading-none ${
                      contained ? 'text-sm' : 'text-lg sm:text-xl'
                    }`}
                  >
                    &amp;
                  </span>
                  <span className="block w-full text-center">{brideName}</span>
                </>
              )}
            </h1>

            {/* Decorative Hairline + Fleuron Divider */}
            <div className={`flex items-center justify-center gap-3 ${contained ? 'mb-2' : 'mb-2.5'}`}>
              <div
                className="h-px w-10"
                style={{
                  background: `linear-gradient(to right, transparent, ${spec.dividerColor})`,
                }}
              />
              <span
                style={{ color: spec.dividerColor }}
                className={`${contained ? 'text-xs' : 'text-sm'} leading-none opacity-85`}
              >
                {spec.dividerGlyph}
              </span>
              <div
                className="h-px w-10"
                style={{
                  background: `linear-gradient(to left, transparent, ${spec.dividerColor})`,
                }}
              />
            </div>

            {/* Wedding Date */}
            <p
              style={{ ...LORA, color: spec.dateColor }}
              className={`font-medium tracking-wide ${
                contained ? 'mb-3.5 text-[13px]' : 'mb-5 text-[16px] sm:text-[17px]'
              }`}
            >
              {weddingDateDisplay}
            </p>

            {/* Personalized Guest Invitation Block */}
            <div className={contained ? 'mb-4' : 'mb-6'}>
              <p
                style={{ ...LORA, color: spec.mutedColor }}
                className={`font-normal ${
                  contained ? 'mb-1.5 text-[12px]' : 'mb-2 text-[15px] sm:text-[16px]'
                }`}
              >
                Trân Trọng Kính Mời
              </p>

              <div
                style={{
                  backgroundColor: spec.guestPillBg,
                  border: spec.guestPillBorder,
                }}
                className={`mx-auto inline-block max-w-full rounded-xl [overflow-wrap:anywhere] ${
                  contained ? 'mb-1.5 px-4 py-1.5' : 'mb-2 px-5 py-2'
                }`}
              >
                <h2
                  style={{ ...LORA, color: spec.guestNameColor }}
                  className={`font-semibold ${
                    contained ? 'text-[14px]' : 'text-[17px] sm:text-[19px]'
                  }`}
                >
                  {displayGuestName}
                </h2>
              </div>

              <p
                style={{ ...LORA, color: spec.mutedColor }}
                className={`font-light leading-relaxed ${
                  contained ? 'text-[11.5px]' : 'text-[14px] sm:text-[15px]'
                }`}
              >
                {isBirthday
                  ? 'Đến chung vui trong ngày đặc biệt này'
                  : 'Đến dự buổi tiệc chung vui cùng gia đình'}
              </p>
            </div>

            {/* Optional VIP Passcode Field */}
            {normalizedPasscode && (
              <div
                className={`mx-auto w-full max-w-[240px] ${contained ? 'mb-3' : 'mb-4'}`}
                onPointerDown={(e) => e.stopPropagation()}
              >
                <div className="relative">
                  <Lock className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 opacity-55" />
                  <input
                    type="password"
                    value={pinInput}
                    onChange={(e) => onPinChange(e.target.value)}
                    placeholder="Nhập mật khẩu thiệp..."
                    className={`w-full rounded-full border py-2 pl-8 pr-4 text-center text-xs outline-none ${spec.inputClass}`}
                  />
                </div>
                {pinError && (
                  <p className="mt-1 text-[10px] font-semibold text-rose-500">
                    Mã khóa chưa đúng — vui lòng thử lại.
                  </p>
                )}
              </div>
            )}

            {/* Shimmering Pill CTA Button "Mở thiệp" */}
            <button
              type="button"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => {
                e.stopPropagation();
                onDirectOpen();
              }}
              style={{
                ...LORA,
                background: spec.btnBg,
                color: spec.btnTextColor,
                boxShadow: spec.btnShadow,
              }}
              className={`group relative mx-auto flex w-fit cursor-pointer items-center justify-center overflow-hidden rounded-full font-semibold tracking-wide transition-transform duration-200 hover:scale-[1.03] active:scale-[0.97] ${
                contained ? 'px-6 py-2 text-[13.5px]' : 'px-8 py-2.5 text-[16px] sm:text-[17px]'
              }`}
            >
              <span className="relative z-10">{spec.btnLabel}</span>
              <span
                aria-hidden="true"
                className="t2t-cover-btn-shine pointer-events-none absolute inset-y-0 left-0 w-10"
                style={{
                  background:
                    'linear-gradient(90deg, transparent, rgba(255,255,255,0.42), transparent)',
                }}
              />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};
