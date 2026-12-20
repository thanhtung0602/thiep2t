import React from 'react';
import { motion, MotionStyle } from 'framer-motion';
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
  eyebrow: string;
  backdrop: string;
  ambientGlow: string;
  bloomHaloColor: string;
  /** Primary lush transparent watercolor floral bouquet */
  floralPrimaryUrl: string;
  /** Secondary watercolor floral spray (for opposite corners / bloom wings) */
  floralSecondaryUrl: string;
  backdropFloralOpacity: number;
  innerFloralOpacity: number;
  particleMode: 'fall' | 'rise' | 'twinkle';
  particles: CoverParticleSpec[];
  burstColors: string[];
  burstGlyphs: string[];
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
  eyebrowColor: string;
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
  isDarkCard?: boolean;
  showPortraitArch?: boolean;
}

const SILK_EASE = [0.22, 1, 0.36, 1] as const;
const BLOOM_EASE = [0.16, 1, 0.3, 1] as const;
const PLAYFAIR = { fontFamily: '"Playfair Display", "Cormorant Garamond", Georgia, serif' } as const;
const LORA = { fontFamily: '"Lora", "Cormorant Garamond", Georgia, serif' } as const;

const FALL_SEEDS = [
  { left: '7%', size: 15, sway: 18, duration: 18, delay: -4 },
  { left: '15%', size: 21, sway: -20, duration: 22, delay: -11 },
  { left: '25%', size: 13, sway: 14, duration: 20, delay: -2 },
  { left: '36%', size: 18, sway: -12, duration: 24, delay: -14 },
  { left: '49%', size: 12, sway: 15, duration: 17, delay: -7 },
  { left: '60%', size: 20, sway: -16, duration: 21, delay: -16 },
  { left: '71%', size: 15, sway: 18, duration: 19, delay: -5 },
  { left: '80%', size: 22, sway: -14, duration: 25, delay: -9 },
  { left: '88%', size: 14, sway: 12, duration: 18, delay: -13 },
  { left: '94%', size: 18, sway: -17, duration: 22, delay: -3 },
];

const RISE_SEEDS = [
  { left: '9%', size: 11, sway: 14, duration: 15, delay: -3 },
  { left: '19%', size: 16, sway: -12, duration: 19, delay: -9 },
  { left: '30%', size: 10, sway: 11, duration: 16, delay: -12 },
  { left: '42%', size: 14, sway: -14, duration: 20, delay: -5 },
  { left: '54%', size: 12, sway: 13, duration: 17, delay: -14 },
  { left: '66%', size: 16, sway: -11, duration: 21, delay: -7 },
  { left: '77%', size: 11, sway: 15, duration: 18, delay: -2 },
  { left: '89%', size: 14, sway: -13, duration: 16, delay: -10 },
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

// 16 radial petal/spark burst trajectories for the "Hoa Tỏa Ra" blooming open effect
const RADIAL_BURST_VECTORS = Array.from({ length: 16 }, (_, idx) => {
  const angle = (idx / 16) * Math.PI * 2 + (idx % 2 === 0 ? 0.1 : -0.08);
  const dist = idx % 2 === 0 ? 195 : 142;
  return {
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist),
    rot: (idx % 2 === 0 ? 1 : -1) * (120 + (idx * 29) % 140),
    scale: idx % 3 === 0 ? 1.45 : idx % 3 === 1 ? 1.15 : 0.9,
    delay: (idx % 4) * 0.035,
  };
});

const COVER_SPECS: Record<EditorialCoverArchitectureId, EditorialCoverThemeSpec> = {
  // 1. Hồng Nhung & Hoa Mẫu Đơn — Lush Burgundy Velvet & Blush Watercolor Peonies
  'cover-velvet-blossom': {
    eyebrow: 'THE WEDDING INVITATION',
    backdrop: 'linear-gradient(142deg, #5F2230 0%, #441621 52%, #290C13 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 42%, rgba(244,182,188,0.24) 0%, transparent 66%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(255,220,224,0.68) 0%, rgba(232,160,170,0.28) 45%, transparent 72%)',
    floralPrimaryUrl: '/images/covers/floral-blush-peony.webp',
    floralSecondaryUrl: '/images/stickers/vn-peony-blush.webp',
    backdropFloralOpacity: 0.42,
    innerFloralOpacity: 0.62,
    particleMode: 'fall',
    particles: makeParticles(
      FALL_SEEDS,
      ['✿', '❀', '✾'],
      ['#F9CFD4', '#F1A6AE', '#FBE0E2', '#E89EA6']
    ),
    burstColors: ['#FAD4D8', '#F2A3AE', '#FFE5C8', '#FFFFFF'],
    burstGlyphs: ['✿', '❀', '✦', '✾'],
    cardBg: 'linear-gradient(180deg, rgba(255, 252, 249, 0.98) 0%, rgba(255, 247, 244, 0.97) 100%)',
    cardBorder: '1px solid rgba(201, 143, 134, 0.36)',
    cardInnerBorder: '1px solid rgba(201, 143, 134, 0.2)',
    cardShadow:
      '0 28px 64px -12px rgba(0, 0, 0, 0.52), 0 8px 26px rgba(0, 0, 0, 0.24), 0 0 48px rgba(232, 162, 168, 0.2)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #BC7D72, #854E45)',
    sealShadow: '0 6px 22px rgba(157, 102, 92, 0.56), inset 0 2px 4px rgba(255,255,255,0.36)',
    sealRingColor: 'rgba(204, 138, 128, 0.48)',
    sealIconColor: '#FFFDFB',
    sealKind: 'heart',
    eyebrowColor: '#A86E63',
    titleColor: '#7E4B42',
    ampColor: '#B57B70',
    dividerColor: '#C58A7E',
    dividerGlyph: '❦',
    dateColor: '#7D5149',
    mutedColor: '#7B544C',
    guestPillBg: 'rgba(157, 102, 92, 0.12)',
    guestPillBorder: '1px solid rgba(157, 102, 92, 0.24)',
    guestNameColor: '#723F37',
    btnBg: 'linear-gradient(135deg, #A3685E 0%, #834C43 100%)',
    btnTextColor: '#FFFDFB',
    btnShadow: '0 10px 24px -4px rgba(131, 76, 67, 0.55)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#C9958B]/65 bg-white text-[#6F433C] placeholder:text-[#A47870]',
  },

  // 2. Vòm Kem Sữa & Hoa Hồng Champagne — Champagne Arch Atelier Stationery
  'cover-champagne-arch': {
    eyebrow: 'SAVE THE DATE',
    backdrop: 'linear-gradient(150deg, #3A2E22 0%, #261D15 55%, #16100B 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(226,188,112,0.24) 0%, transparent 65%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(248,225,168,0.68) 0%, rgba(208,168,86,0.28) 45%, transparent 72%)',
    floralPrimaryUrl: '/images/covers/floral-champagne-rose.webp',
    floralSecondaryUrl: '/images/covers/floral-champagne-rose.webp',
    backdropFloralOpacity: 0.36,
    innerFloralOpacity: 0.56,
    particleMode: 'rise',
    particles: makeParticles(
      RISE_SEEDS,
      ['✦', '✧', '✿'],
      ['#F6E0A4', '#DFBA66', '#FFF3D6', '#CEA654']
    ),
    burstColors: ['#F9E6B2', '#DEC074', '#FFF9EB', '#E8C58E'],
    burstGlyphs: ['✦', '✿', '✧', '❀'],
    cardBg: 'linear-gradient(180deg, #FFFDF9 0%, #FAF3E5 100%)',
    cardBorder: '1px solid rgba(198, 163, 91, 0.48)',
    cardInnerBorder: '1px solid rgba(198, 163, 91, 0.26)',
    cardShadow:
      '0 28px 66px -14px rgba(0, 0, 0, 0.58), 0 0 46px rgba(206, 166, 84, 0.18)',
    cardRadiusClass: 'rounded-t-[176px] rounded-b-2xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #E4C57D, #A37C2E)',
    sealShadow: '0 6px 24px rgba(198, 163, 91, 0.54), inset 0 2px 4px rgba(255,255,255,0.44)',
    sealRingColor: 'rgba(198, 163, 91, 0.52)',
    sealIconColor: '#FFFDF8',
    sealKind: 'monogram',
    eyebrowColor: '#9C7836',
    titleColor: '#42311E',
    ampColor: '#B58B3B',
    dividerColor: '#C6A35B',
    dividerGlyph: '❖',
    dateColor: '#6B5436',
    mutedColor: '#735E42',
    guestPillBg: 'rgba(198, 163, 91, 0.15)',
    guestPillBorder: '1px solid rgba(198, 163, 91, 0.34)',
    guestNameColor: '#4E371B',
    btnBg: 'linear-gradient(135deg, #CAA45A 0%, #A37C31 100%)',
    btnTextColor: '#FFFDF8',
    btnShadow: '0 10px 24px -4px rgba(163, 124, 49, 0.55)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#C6A35B]/65 bg-white text-[#4E3B26] placeholder:text-[#98805B]',
  },

  // 3. Khu Vườn Xanh Rêu & Khuynh Diệp — Nordic Botanical Linen Stationery
  'cover-emerald-garden': {
    eyebrow: 'GARDEN WEDDING',
    backdrop: 'linear-gradient(148deg, #1B372B 0%, #12261E 55%, #091510 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 40%, rgba(140,192,162,0.22) 0%, transparent 66%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(226,245,232,0.62) 0%, rgba(128,178,148,0.26) 45%, transparent 72%)',
    floralPrimaryUrl: '/images/covers/floral-nordic-sage.webp',
    floralSecondaryUrl: '/images/covers/floral-nordic-sage.webp',
    backdropFloralOpacity: 0.38,
    innerFloralOpacity: 0.62,
    particleMode: 'fall',
    particles: makeParticles(
      FALL_SEEDS,
      ['❦', '✿', '✦'],
      ['#D2E8D8', '#A7CEB3', '#ECF6EE', '#BBD9C4']
    ),
    burstColors: ['#E6F4E9', '#A8CEB4', '#FFFFFF', '#D9C79B'],
    burstGlyphs: ['✿', '❦', '✦', '❀'],
    cardBg: 'linear-gradient(180deg, #FBFEFA 0%, #F1F7EF 100%)',
    cardBorder: '1px solid rgba(78, 107, 92, 0.34)',
    cardInnerBorder: '1px solid rgba(78, 107, 92, 0.18)',
    cardShadow:
      '0 28px 62px -12px rgba(0, 0, 0, 0.5), 0 0 42px rgba(120, 168, 140, 0.18)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 30%, #4E7D64, #244534)',
    sealShadow: '0 6px 22px rgba(45, 84, 64, 0.56), inset 0 2px 4px rgba(255,255,255,0.32)',
    sealRingColor: 'rgba(84, 128, 103, 0.46)',
    sealIconColor: '#F7FBF7',
    sealKind: 'leaf',
    eyebrowColor: '#4D705D',
    titleColor: '#193026',
    ampColor: '#567E69',
    dividerColor: '#739A85',
    dividerGlyph: '❧',
    dateColor: '#3E5B4D',
    mutedColor: '#4C685A',
    guestPillBg: 'rgba(46, 84, 65, 0.11)',
    guestPillBorder: '1px solid rgba(46, 84, 65, 0.22)',
    guestNameColor: '#183427',
    btnBg: 'linear-gradient(135deg, #2E5A44 0%, #1C3A2B 100%)',
    btnTextColor: '#F8FCF8',
    btnShadow: '0 10px 24px -4px rgba(28, 58, 43, 0.52)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#7A9E8B]/65 bg-white text-[#1E352B] placeholder:text-[#6B8879]',
  },

  // 4. Đỏ Son Song Hỷ & Hoa Hồng Đỏ — Vietnamese Imperial Crimson & 24K Gold
  'cover-crimson-songhy': {
    eyebrow: 'SONG HỶ LÂM MÔN',
    backdrop: 'linear-gradient(145deg, #7A101B 0%, #500911 52%, #2C0408 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(240,198,104,0.24) 0%, transparent 64%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(252,226,154,0.68) 0%, rgba(214,72,82,0.28) 48%, transparent 74%)',
    floralPrimaryUrl: '/images/stickers/vn-rose-garland.webp',
    floralSecondaryUrl: '/images/covers/floral-champagne-rose.webp',
    backdropFloralOpacity: 0.36,
    innerFloralOpacity: 0.56,
    particleMode: 'rise',
    particles: makeParticles(
      RISE_SEEDS,
      ['✦', '✿', '✧'],
      ['#FCE49F', '#EAB95D', '#FBC8CC', '#F4D68A']
    ),
    burstColors: ['#FCE4A0', '#F4A6AE', '#E8B857', '#FFF5E1'],
    burstGlyphs: ['✿', '✦', '❀', '✧'],
    cardBg: 'linear-gradient(180deg, #FFFDF8 0%, #FDF4E3 100%)',
    cardBorder: '1.5px solid rgba(198, 154, 68, 0.6)',
    cardInnerBorder: '1px solid rgba(153, 27, 27, 0.2)',
    cardShadow:
      '0 28px 64px -12px rgba(0, 0, 0, 0.58), 0 0 46px rgba(216, 170, 82, 0.22)',
    cardRadiusClass: 'rounded-xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #BC212D, #7B0E17)',
    sealShadow: '0 6px 24px rgba(158, 27, 36, 0.58), inset 0 2px 4px rgba(255,235,180,0.4)',
    sealRingColor: 'rgba(214, 170, 82, 0.58)',
    sealIconColor: '#FCE6A6',
    sealKind: 'songhy',
    eyebrowColor: '#AE7D2B',
    titleColor: '#7A1019',
    ampColor: '#C4953C',
    dividerColor: '#C89B46',
    dividerGlyph: '囍',
    dateColor: '#7D3535',
    mutedColor: '#7C4B40',
    guestPillBg: 'rgba(158, 27, 36, 0.09)',
    guestPillBorder: '1px solid rgba(198, 155, 70, 0.4)',
    guestNameColor: '#7A1019',
    btnBg: 'linear-gradient(135deg, #A81B26 0%, #7A0E17 100%)',
    btnTextColor: '#FFF9EC',
    btnShadow: '0 10px 24px -4px rgba(122, 14, 23, 0.56)',
    btnLabel: 'Mở thiệp hỷ',
    inputClass:
      'border-[#C89B46]/65 bg-white text-[#7D121B] placeholder:text-[#A46D6D]',
  },

  // 5. Dạ Tiệc Đêm Sao & Hoa Xanh Navy — Midnight Sapphire Gala Card
  'cover-midnight-starlight': {
    eyebrow: 'MIDNIGHT GALA EDITION',
    backdrop: 'linear-gradient(148deg, #101E3D 0%, #0A1329 55%, #050915 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(226,194,117,0.24) 0%, transparent 64%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(246,224,160,0.62) 0%, rgba(132,168,236,0.26) 46%, transparent 74%)',
    floralPrimaryUrl: '/images/stickers/vn-navy-floral.webp',
    floralSecondaryUrl: '/images/stickers/vn-navy-floral.webp',
    backdropFloralOpacity: 0.44,
    innerFloralOpacity: 0.52,
    particleMode: 'twinkle',
    particles: makeParticles(
      RISE_SEEDS,
      ['✦', '✧', '⋆'],
      ['#F8E4A8', '#E2ECFC', '#E7C576', '#FFFFFF']
    ),
    burstColors: ['#F8E4A8', '#DCE9FF', '#E5C272', '#FFFFFF'],
    burstGlyphs: ['✦', '✧', '✿', '⋆'],
    cardBg: 'linear-gradient(180deg, rgba(18, 30, 60, 0.95) 0%, rgba(10, 18, 39, 0.97) 100%)',
    cardBorder: '1px solid rgba(226, 194, 117, 0.52)',
    cardInnerBorder: '1px solid rgba(226, 194, 117, 0.24)',
    cardShadow:
      '0 28px 68px -12px rgba(0, 0, 0, 0.72), 0 0 48px rgba(226, 194, 117, 0.2)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #EED492, #A88032)',
    sealShadow: '0 6px 24px rgba(226, 194, 117, 0.52), inset 0 2px 4px rgba(255,255,255,0.46)',
    sealRingColor: 'rgba(226, 194, 117, 0.54)',
    sealIconColor: '#111B33',
    sealKind: 'star',
    eyebrowColor: '#E8CA80',
    titleColor: '#FFF9EB',
    ampColor: '#E8C574',
    dividerColor: '#E2C275',
    dividerGlyph: '✦',
    dateColor: '#F5E7C4',
    mutedColor: '#D6E0F2',
    guestPillBg: 'rgba(226, 194, 117, 0.16)',
    guestPillBorder: '1px solid rgba(226, 194, 117, 0.4)',
    guestNameColor: '#FCEBB8',
    btnBg: 'linear-gradient(135deg, #E3C278 0%, #B88F3E 100%)',
    btnTextColor: '#121B31',
    btnShadow: '0 10px 26px -4px rgba(227, 194, 120, 0.48)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#E2C275]/55 bg-[#0A1226]/90 text-[#FFF7E4] placeholder:text-[#CBD5E1]/60',
    isDarkCard: true,
  },

  // 6. Khung Ảnh Cưới & Bách Hợp Trắng — Editorial Portrait Stationery Card
  'cover-photo-polaroid': {
    eyebrow: 'OUR LOVE STORY',
    backdrop: 'linear-gradient(150deg, #322722 0%, #201916 55%, #120D0B 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 34%, rgba(238,207,164,0.22) 0%, transparent 66%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(255,244,226,0.68) 0%, rgba(214,178,128,0.28) 46%, transparent 74%)',
    floralPrimaryUrl: '/images/stickers/vn-white-lily.webp',
    floralSecondaryUrl: '/images/covers/floral-champagne-rose.webp',
    backdropFloralOpacity: 0.34,
    innerFloralOpacity: 0.56,
    particleMode: 'fall',
    particles: makeParticles(
      FALL_SEEDS,
      ['✿', '✦', '❀'],
      ['#F8E9D8', '#E7CAA8', '#F6DFDC', '#FFFFFF']
    ),
    burstColors: ['#FFF8EE', '#EAD0AA', '#F7DDD9', '#FFFFFF'],
    burstGlyphs: ['✿', '❀', '✦', '✧'],
    cardBg: 'linear-gradient(180deg, rgba(255, 253, 250, 0.98) 0%, rgba(252, 247, 240, 0.97) 100%)',
    cardBorder: '1px solid rgba(196, 165, 118, 0.4)',
    cardInnerBorder: '1px solid rgba(196, 165, 118, 0.22)',
    cardShadow:
      '0 28px 66px -14px rgba(0, 0, 0, 0.58), 0 0 42px rgba(218, 184, 138, 0.18)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 30%, #BC9259, #7D5A30)',
    sealShadow: '0 6px 22px rgba(139, 102, 57, 0.52), inset 0 2px 4px rgba(255,255,255,0.38)',
    sealRingColor: 'rgba(188, 146, 89, 0.48)',
    sealIconColor: '#FFFDF9',
    sealKind: 'camera-heart',
    eyebrowColor: '#9E7848',
    titleColor: '#36271D',
    ampColor: '#AE844C',
    dividerColor: '#C5A06A',
    dividerGlyph: '❦',
    dateColor: '#6A5341',
    mutedColor: '#6D5A4B',
    guestPillBg: 'rgba(177, 136, 82, 0.13)',
    guestPillBorder: '1px solid rgba(177, 136, 82, 0.28)',
    guestNameColor: '#463223',
    btnBg: 'linear-gradient(135deg, #5C4332 0%, #3A291E 100%)',
    btnTextColor: '#FFFDF8',
    btnShadow: '0 10px 24px -4px rgba(58, 41, 30, 0.5)',
    btnLabel: 'Mở thiệp',
    inputClass:
      'border-[#C5A06A]/65 bg-white text-[#3E2E23] placeholder:text-[#967E69]',
    showPortraitArch: true,
  },
};

/**
 * 6 Original Full-Screen Luxury Editorial Stationery Cover Opening Styles.
 * Features lush multi-layered watercolor floral bouquets (both outer garden backdrop & inner card framing),
 * crisp editorial typography, pulsing embossed medallion seal, shimmering "Mở thiệp" button,
 * and a dramatic 60fps "Hoa Tỏa Ra" (radial blooming floral parting + 16-petal burst) opening animation!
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
  const bloomTrans = { duration: 0.96, ease: BLOOM_EASE };
  const cardExitTrans = { duration: 0.84, ease: SILK_EASE };

  const displayGuestName =
    guestName && guestName.trim().length > 0
      ? guestName.trim()
      : isBirthday
        ? 'Bạn Thân & Gia Đình'
        : 'Quý Khách & Gia Đình';

  const wingShift = contained ? 118 : 210;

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
              fillOpacity="0.95"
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
        opacity: isFinishing ? 0 : isStarted ? 0.24 : 1 - p * 0.2,
      }}
      transition={isDragging ? dragTrans : { duration: 0.78, ease: SILK_EASE }}
      style={{
        background: spec.backdrop,
        willChange: 'opacity',
      }}
      className={`relative flex h-full w-full select-none items-center justify-center overflow-hidden ${
        contained ? 'px-3 py-4' : 'px-4 py-8 sm:py-10'
      }`}
    >
      {/* Optional dimmed couple portrait backdrop for Polaroid Cover style */}
      {spec.showPortraitArch && coverPhoto && (
        <img
          src={coverPhoto}
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-22"
        />
      )}

      {/* Soft Radial Velvet Spotlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: spec.ambientGlow }}
      />

      {/* ===================================================================
          LAYER A: OVERSIZED PAINTERLY GARDEN BLOOMS ON BACKDROP
          Part outward like lush flower curtains when opening ("Hoa Tỏa Ra")
         =================================================================== */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {/* Giant Upper-Left Backdrop Bloom */}
        <motion.img
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? -wingShift * 0.85 : -p * 55,
            y: isStarted ? -wingShift * 0.65 : -p * 42,
            scale: isStarted ? 1.32 : 1 + p * 0.14,
            rotate: isStarted ? -16 : -4 - p * 6,
            opacity: isFinishing ? 0 : isStarted ? 0.08 : spec.backdropFloralOpacity,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`absolute select-none object-contain ${
            contained
              ? '-left-14 -top-12 w-56'
              : '-left-16 -top-16 w-[310px] sm:-left-14 sm:-top-14 sm:w-[440px] md:w-[540px]'
          }`}
        />

        {/* Giant Lower-Right Backdrop Bloom */}
        <motion.img
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift * 0.85 : p * 55,
            y: isStarted ? wingShift * 0.65 : p * 42,
            scale: isStarted ? 1.32 : 1 + p * 0.14,
            rotate: isStarted ? 196 : 176 + p * 8,
            opacity: isFinishing ? 0 : isStarted ? 0.08 : spec.backdropFloralOpacity * 0.92,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`absolute select-none object-contain ${
            contained
              ? '-bottom-14 -right-14 w-52'
              : '-bottom-16 -right-16 w-[300px] sm:-bottom-14 sm:-right-14 sm:w-[420px] md:w-[520px]'
          }`}
        />

        {/* Soft Secondary Upper-Right & Lower-Left Backdrop Petals */}
        <motion.img
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift * 0.7 : p * 40,
            y: isStarted ? -wingShift * 0.55 : -p * 32,
            scale: isStarted ? 1.28 : 1 + p * 0.12,
            rotate: isStarted ? 22 : 8,
            opacity: isFinishing ? 0 : isStarted ? 0.05 : spec.backdropFloralOpacity * 0.65,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`absolute select-none object-contain ${
            contained
              ? '-right-12 -top-8 w-40'
              : '-right-12 -top-10 w-[230px] sm:w-[320px] md:w-[380px]'
          }`}
        />
      </div>

      {/* Ambient Drifting Petals / Stardust / Leaves (Pure GPU transform keyframes) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2] overflow-hidden"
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
                  fontSize: `${contained ? Math.max(10, pt.size - 3) : pt.size}px`,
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

      {/* ===================================================================
          CENTERED EDITORIAL INVITATION SUITE + "HOA TỎA RA" BLOOM STAGE
         =================================================================== */}
      <div
        className={`relative z-10 my-auto ${
          contained
            ? 'w-[92%] max-w-[308px]'
            : 'w-[320px] sm:w-[390px] md:w-[495px] lg:w-[540px]'
        }`}
      >
        {/* Expanding Radiant Bloom Halo Behind Card on Open */}
        <motion.div
          aria-hidden="true"
          animate={{
            scale: isStarted ? 2.6 : 0.65 + p * 0.55,
            opacity: isFinishing ? 0 : isStarted ? [0.25, 0.85, 0] : p * 0.45,
          }}
          transition={isDragging ? dragTrans : { duration: 0.9, ease: BLOOM_EASE }}
          style={{
            background: spec.bloomHaloColor,
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
        />

        {/* =================================================================
            LAYER B: 4 BLOOMING FLORAL WINGS AROUND THE CARD ("HOA TỎA RA")
            Framed gracefully around the card corners at rest; burst & spread
            outward radially in 4 directions when clicking "Mở thiệp"!
           ================================================================= */}
        {/* Wing 1: Top-Left Blooming Bouquet */}
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? -wingShift : -p * 72,
            y: isStarted ? -wingShift * 0.72 : -p * 48,
            scale: isStarted ? 1.42 : 1 + p * 0.16,
            rotate: isStarted ? -26 : -4 - p * 10,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.94 - p * 0.15,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[18] select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)] ${
            contained
              ? '-left-8 -top-8 w-28'
              : '-left-11 -top-10 w-36 sm:-left-14 sm:-top-12 sm:w-48 md:w-56'
          }`}
        />

        {/* Wing 2: Bottom-Right Blooming Bouquet */}
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift : p * 72,
            y: isStarted ? wingShift * 0.72 : p * 48,
            scale: isStarted ? 1.42 : 1 + p * 0.16,
            rotate: isStarted ? 206 : 176 + p * 10,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.94 - p * 0.15,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[18] select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)] ${
            contained
              ? '-bottom-8 -right-8 w-28'
              : '-bottom-10 -right-11 w-36 sm:-bottom-12 sm:-right-14 sm:w-48 md:w-56'
          }`}
        />

        {/* Wing 3: Top-Right Secondary Floral Spray (emerges & blooms outward on open!) */}
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift * 0.95 : p * 56,
            y: isStarted ? -wingShift * 0.68 : -p * 42,
            scale: isStarted ? 1.38 : 0.88 + p * 0.2,
            rotate: isStarted ? 32 : 12 + p * 10,
            opacity: isFinishing ? 0 : isStarted ? [0.75, 0.95, 0] : 0.62,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[8] select-none object-contain ${
            contained
              ? '-right-6 -top-5 w-24'
              : '-right-8 -top-7 w-32 sm:-right-10 sm:-top-9 sm:w-44'
          }`}
        />

        {/* Wing 4: Bottom-Left Secondary Floral Spray (emerges & blooms outward on open!) */}
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? -wingShift * 0.95 : -p * 56,
            y: isStarted ? wingShift * 0.68 : p * 42,
            scale: isStarted ? 1.38 : 0.88 + p * 0.2,
            rotate: isStarted ? -148 : -168 - p * 10,
            opacity: isFinishing ? 0 : isStarted ? [0.75, 0.95, 0] : 0.62,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[8] select-none object-contain ${
            contained
              ? '-bottom-5 -left-6 w-24'
              : '-bottom-7 -left-8 w-32 sm:-bottom-9 sm:-left-10 sm:w-44'
          }`}
        />

        {/* 16-Petal Radial Blooming Burst Ring (triggers right as "Mở thiệp" is pressed!) */}
        {isStarted && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
          >
            {RADIAL_BURST_VECTORS.map((vec, i) => {
              const distScale = contained ? 0.64 : 1;
              return (
                <motion.span
                  key={i}
                  initial={{ x: 0, y: 0, scale: 0.25, rotate: 0, opacity: 0.98 }}
                  animate={{
                    x: vec.x * distScale,
                    y: vec.y * distScale,
                    scale: [0.35, vec.scale, vec.scale * 0.75],
                    rotate: vec.rot,
                    opacity: [0.98, 0.92, 0],
                  }}
                  transition={{
                    duration: 0.92,
                    delay: vec.delay,
                    ease: BLOOM_EASE,
                  }}
                  style={{
                    color: spec.burstColors[i % spec.burstColors.length],
                    fontSize: contained ? '15px' : '21px',
                    willChange: 'transform, opacity',
                  }}
                  className="absolute -left-2 -top-2 leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
                >
                  {spec.burstGlyphs[i % spec.burstGlyphs.length]}
                </motion.span>
              );
            })}
          </div>
        )}

        {/* =================================================================
            MAIN STATIONERY INVITATION CARD BODY
           ================================================================= */}
        <motion.div
          animate={{
            y: isStarted ? -24 : -p * 34,
            scale: isStarted ? 1.07 : 1 + p * 0.02,
            opacity: isFinishing ? 0 : isStarted ? 0 : 1 - p * 0.28,
          }}
          transition={isDragging ? dragTrans : cardExitTrans}
          style={{ willChange: 'transform, opacity' }}
          className="relative z-10"
        >
          {/* Top Embossed Pulsing Medallion / Wax Seal Crest */}
          <motion.div
            animate={{
              x: '-50%',
              y: isStarted ? '-84%' : '-50%',
              scale: isStarted ? 1.32 : 1,
              opacity: isStarted ? 0 : 1,
            }}
            transition={{ duration: 0.55, ease: BLOOM_EASE }}
            style={
              {
                top: contained ? '26px' : spec.showPortraitArch ? '28px' : '38px',
                width: contained ? '46px' : '56px',
                height: contained ? '46px' : '56px',
                background: spec.sealBg,
                boxShadow: spec.sealShadow,
                '--t2t-seal-ring': spec.sealRingColor,
              } as MotionStyle
            }
            className="t2t-cover-seal-pulse absolute left-1/2 z-30 flex items-center justify-center rounded-full border border-white/30"
          >
            {renderSealContent()}
          </motion.div>

          {/* Stationery Card Frame */}
          <div
            style={{ boxShadow: spec.cardShadow }}
            className={`relative ${spec.cardRadiusClass}`}
          >
            {/* Clipped Paper Background + Crisp Inner Watercolor Floral Art */}
            <div
              style={{
                background: spec.cardBg,
                border: spec.cardBorder,
              }}
              className={`absolute inset-0 overflow-hidden ${spec.cardRadiusClass}`}
            >
              {/* Inner Watercolor Floral Bouquets Framing Card Corners */}
              <img
                src={spec.floralPrimaryUrl}
                alt=""
                aria-hidden="true"
                style={{ opacity: spec.innerFloralOpacity }}
                className={`pointer-events-none absolute select-none object-contain ${
                  contained
                    ? '-left-8 -top-7 w-36'
                    : '-left-10 -top-9 w-48 sm:-left-12 sm:-top-10 sm:w-64'
                }`}
              />
              <img
                src={spec.floralPrimaryUrl}
                alt=""
                aria-hidden="true"
                style={{ opacity: spec.innerFloralOpacity * 0.9 }}
                className={`pointer-events-none absolute rotate-180 select-none object-contain ${
                  contained
                    ? '-bottom-8 -right-8 w-36'
                    : '-bottom-10 -right-10 w-48 sm:-bottom-11 sm:-right-12 sm:w-64'
                }`}
              />

              {/* Subtle Center Paper Soft-Vignette Halo so Typography Stays 100% Razor-Sharp */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: spec.isDarkCard
                    ? 'radial-gradient(ellipse at 50% 52%, rgba(15, 25, 52, 0.72) 28%, transparent 78%)'
                    : 'radial-gradient(ellipse at 50% 52%, rgba(255, 252, 249, 0.84) 32%, transparent 82%)',
                }}
              />

              {/* Crisp Inner Letterpress Double Border */}
              <div
                style={{ border: spec.cardInnerBorder }}
                className={`pointer-events-none absolute inset-2.5 ${spec.cardRadiusClass}`}
              />
            </div>

            {/* Card Editorial Content */}
            <div
              className={`relative z-20 text-center ${
                contained
                  ? spec.showPortraitArch
                    ? 'px-4 pb-5 pt-13'
                    : 'px-4 pb-6 pt-15'
                  : spec.showPortraitArch
                    ? 'px-6 pb-8 pt-15 sm:px-10 sm:pb-10 sm:pt-18'
                    : 'px-6 pb-9 pt-20 sm:px-10 sm:pb-11 sm:pt-24'
              }`}
            >
              {/* Optional Arched Couple Portrait Cameo for Polaroid Cover Style */}
              {spec.showPortraitArch && coverPhoto && (
                <div
                  className={`mx-auto overflow-hidden rounded-t-full border-2 border-[#C5A06A]/75 bg-white p-1 shadow-md ${
                    contained ? 'mb-2.5 h-24 w-20' : 'mb-4 h-36 w-28 sm:h-40 sm:w-32'
                  }`}
                >
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="h-full w-full rounded-t-full object-cover"
                  />
                </div>
              )}

              {/* Subtle Editorial Eyebrow */}
              <p
                style={{ color: spec.eyebrowColor }}
                className={`font-semibold uppercase tracking-[0.28em] ${
                  contained ? 'mb-1 text-[8px]' : 'mb-1.5 text-[9.5px] sm:text-[10.5px]'
                }`}
              >
                {isBirthday ? 'HAPPY BIRTHDAY INVITATION' : spec.eyebrow}
              </p>

              {/* Stacked Editorial Couple Names */}
              <h1
                style={{ ...PLAYFAIR, color: spec.titleColor }}
                className={`flex flex-col items-center font-semibold leading-[1.12] ${
                  contained
                    ? 'mb-2 text-[1.48rem]'
                    : 'mb-2.5 text-[2rem] sm:text-[2.45rem]'
                }`}
              >
                {isBirthday ? (
                  <span className="block w-full text-center">{groomName}</span>
                ) : (
                  <>
                    <span className="block w-full text-center">{groomName}</span>
                    <span
                      style={{ ...PLAYFAIR, color: spec.ampColor }}
                      className={`my-0.5 block w-full text-center italic font-normal leading-none ${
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
                  className="h-px w-11"
                  style={{
                    background: `linear-gradient(to right, transparent, ${spec.dividerColor})`,
                  }}
                />
                <span
                  style={{ color: spec.dividerColor }}
                  className={`${contained ? 'text-xs' : 'text-sm'} leading-none`}
                >
                  {spec.dividerGlyph}
                </span>
                <div
                  className="h-px w-11"
                  style={{
                    background: `linear-gradient(to left, transparent, ${spec.dividerColor})`,
                  }}
                />
              </div>

              {/* Wedding Date */}
              <p
                style={{ ...LORA, color: spec.dateColor }}
                className={`font-medium tracking-wide ${
                  contained ? 'mb-3.5 text-[13px]' : 'mb-5 text-[16px] sm:text-[17.5px]'
                }`}
              >
                {weddingDateDisplay}
              </p>

              {/* Personalized Guest Invitation Block */}
              <div className={contained ? 'mb-4' : 'mb-6'}>
                <p
                  style={{ ...LORA, color: spec.mutedColor }}
                  className={`font-medium ${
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
                    contained ? 'mb-1.5 px-4 py-1.5' : 'mb-2 px-6 py-2'
                  }`}
                >
                  <h2
                    style={{ ...LORA, color: spec.guestNameColor }}
                    className={`font-semibold ${
                      contained ? 'text-[14.5px]' : 'text-[17.5px] sm:text-[19.5px]'
                    }`}
                  >
                    {displayGuestName}
                  </h2>
                </div>

                <p
                  style={{ ...LORA, color: spec.mutedColor }}
                  className={`font-normal leading-relaxed ${
                    contained ? 'text-[11.5px]' : 'text-[14.5px] sm:text-[15.5px]'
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
                  contained ? 'px-6 py-2 text-[13.5px]' : 'px-9 py-2.5 text-[16.5px] sm:text-[17.5px]'
                }`}
              >
                <span className="relative z-10">{spec.btnLabel}</span>
                <span
                  aria-hidden="true"
                  className="t2t-cover-btn-shine pointer-events-none absolute inset-y-0 left-0 w-10"
                  style={{
                    background:
                      'linear-gradient(90deg, transparent, rgba(255,255,255,0.46), transparent)',
                  }}
                />
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};
