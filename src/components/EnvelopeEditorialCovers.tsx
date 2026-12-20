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
  | 'cover-photo-polaroid'
  | 'cover-sakura-waterfall'
  | 'cover-butterfly-flora'
  | 'cover-sunburst-gold'
  | 'cover-spiral-ribbon';

export type FloralBloomMotionKind =
  | 'diagonal-4corner'
  | 'lotus-8petal'
  | 'garden-curtain-part'
  | 'imperial-vortex'
  | 'starlight-firework'
  | 'rising-floral-veil'
  | 'sakura-cascade'
  | 'butterfly-wings'
  | 'golden-sunburst'
  | 'ribbon-split-bloom';

export const EDITORIAL_COVER_ARCHITECTURES = new Set<Envelope3DArchitectureId>([
  'cover-velvet-blossom',
  'cover-champagne-arch',
  'cover-emerald-garden',
  'cover-crimson-songhy',
  'cover-midnight-starlight',
  'cover-photo-polaroid',
  'cover-sakura-waterfall',
  'cover-butterfly-flora',
  'cover-sunburst-gold',
  'cover-spiral-ribbon',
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
  bloomMotion: FloralBloomMotionKind;
  backdrop: string;
  ambientGlow: string;
  bloomHaloColor: string;
  floralPrimaryUrl: string;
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
  sealKind: 'heart' | 'monogram' | 'leaf' | 'songhy' | 'star' | 'camera-heart' | 'butterfly' | 'sun';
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

const SILK_EASE = [0.25, 0.8, 0.34, 1] as const;
const BLOOM_EASE = [0.22, 0.82, 0.32, 1] as const;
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

// Precomputed trajectory sets for distinct floral burst choreographies
const RADIAL_16 = Array.from({ length: 16 }, (_, idx) => {
  const angle = (idx / 16) * Math.PI * 2 + (idx % 2 === 0 ? 0.08 : -0.08);
  const dist = idx % 2 === 0 ? 205 : 145;
  return {
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist),
    rot: (idx % 2 === 0 ? 1 : -1) * (120 + (idx * 31) % 140),
    scale: idx % 3 === 0 ? 1.45 : idx % 3 === 1 ? 1.15 : 0.9,
    delay: (idx % 4) * 0.032,
  };
});

const LOTUS_8_PETALS = Array.from({ length: 8 }, (_, idx) => {
  const deg = idx * 45;
  const rad = (deg * Math.PI) / 180;
  return {
    deg,
    x: Math.round(Math.cos(rad) * 195),
    y: Math.round(Math.sin(rad) * 195),
    delay: (idx % 2) * 0.06,
  };
});

const VORTEX_20 = Array.from({ length: 20 }, (_, idx) => {
  const startAngle = (idx / 20) * Math.PI * 2;
  const endAngle = startAngle + 1.35; // spiral twist!
  const radius = idx % 2 === 0 ? 220 : 148;
  return {
    midX: Math.round(Math.cos(startAngle + 0.65) * (radius * 0.55)),
    midY: Math.round(Math.sin(startAngle + 0.65) * (radius * 0.55)),
    endX: Math.round(Math.cos(endAngle) * radius),
    endY: Math.round(Math.sin(endAngle) * radius),
    rot: 240 + (idx * 23) % 140,
    delay: (idx % 5) * 0.028,
    scale: idx % 3 === 0 ? 1.45 : 1.05,
  };
});

const FIREWORK_DOUBLE_WAVE = Array.from({ length: 22 }, (_, idx) => {
  const isOuter = idx >= 10;
  const ringIdx = isOuter ? idx - 10 : idx;
  const count = isOuter ? 12 : 10;
  const angle = (ringIdx / count) * Math.PI * 2 + (isOuter ? 0.15 : 0);
  const dist = isOuter ? 225 : 132;
  return {
    x: Math.round(Math.cos(angle) * dist),
    y: Math.round(Math.sin(angle) * dist),
    rot: (isOuter ? 1 : -1) * 180,
    delay: isOuter ? 0.14 + (ringIdx % 3) * 0.025 : (ringIdx % 2) * 0.02,
    scale: isOuter ? 1.35 : 1.05,
  };
});

const CASCADE_22 = Array.from({ length: 22 }, (_, idx) => {
  const col = (idx / 21) * 2 - 1; // -1..1 across top width
  return {
    startX: Math.round(col * 160 - 65),
    startY: -195 - (idx % 4) * 35,
    endX: Math.round(col * 190 + 135),
    endY: 225 + (idx % 3) * 55,
    rot: 160 + (idx * 37) % 200,
    delay: (idx % 6) * 0.045,
    scale: idx % 3 === 0 ? 1.45 : idx % 2 === 0 ? 1.15 : 0.9,
  };
});

const SUNBURST_12_RAYS = Array.from({ length: 12 }, (_, idx) => idx * 30);

const COVER_SPECS: Record<EditorialCoverArchitectureId, EditorialCoverThemeSpec> = {
  // 1. Hồng Nhung & Hoa Nở 4 Góc — 4-Corner Diagonal Peony Bloom
  'cover-velvet-blossom': {
    eyebrow: 'THE WEDDING INVITATION',
    bloomMotion: 'diagonal-4corner',
    backdrop: 'linear-gradient(142deg, #5F2230 0%, #441621 52%, #290C13 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 42%, rgba(244,182,188,0.24) 0%, transparent 66%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(255,220,224,0.7) 0%, rgba(232,160,170,0.3) 45%, transparent 72%)',
    floralPrimaryUrl: '/images/covers/floral-blush-peony.webp',
    floralSecondaryUrl: '/images/stickers/vn-peony-blush.webp',
    backdropFloralOpacity: 0.42,
    innerFloralOpacity: 0.62,
    particleMode: 'fall',
    particles: makeParticles(FALL_SEEDS, ['✿', '❀', '✾'], ['#F9CFD4', '#F1A6AE', '#FBE0E2', '#E89EA6']),
    burstColors: ['#FAD4D8', '#F2A3AE', '#FFE5C8', '#FFFFFF'],
    burstGlyphs: ['✿', '❀', '✦', '✾'],
    cardBg: 'linear-gradient(180deg, rgba(255, 252, 249, 0.98) 0%, rgba(255, 247, 244, 0.97) 100%)',
    cardBorder: '1px solid rgba(201, 143, 134, 0.36)',
    cardInnerBorder: '1px solid rgba(201, 143, 134, 0.2)',
    cardShadow: '0 28px 64px -12px rgba(0, 0, 0, 0.52), 0 8px 26px rgba(0, 0, 0, 0.24), 0 0 48px rgba(232, 162, 168, 0.2)',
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
    inputClass: 'border-[#C9958B]/65 bg-white text-[#6F433C] placeholder:text-[#A47870]',
  },

  // 2. Vòm Kem Sữa & Vòng Hoa 8 Cánh Bung Tròn — 8-Petal Lotus Mandala Bloom
  'cover-champagne-arch': {
    eyebrow: 'SAVE THE DATE',
    bloomMotion: 'lotus-8petal',
    backdrop: 'linear-gradient(150deg, #3A2E22 0%, #261D15 55%, #16100B 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(226,188,112,0.24) 0%, transparent 65%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(248,225,168,0.72) 0%, rgba(208,168,86,0.3) 45%, transparent 72%)',
    floralPrimaryUrl: '/images/covers/floral-champagne-rose.webp',
    floralSecondaryUrl: '/images/covers/floral-champagne-rose.webp',
    backdropFloralOpacity: 0.36,
    innerFloralOpacity: 0.56,
    particleMode: 'rise',
    particles: makeParticles(RISE_SEEDS, ['✦', '✧', '✿'], ['#F6E0A4', '#DFBA66', '#FFF3D6', '#CEA654']),
    burstColors: ['#F9E6B2', '#DEC074', '#FFF9EB', '#E8C58E'],
    burstGlyphs: ['✦', '✿', '✧', '❀'],
    cardBg: 'linear-gradient(180deg, #FFFDF9 0%, #FAF3E5 100%)',
    cardBorder: '1px solid rgba(198, 163, 91, 0.48)',
    cardInnerBorder: '1px solid rgba(198, 163, 91, 0.26)',
    cardShadow: '0 28px 66px -14px rgba(0, 0, 0, 0.58), 0 0 46px rgba(206, 166, 84, 0.18)',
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
    inputClass: 'border-[#C6A35B]/65 bg-white text-[#4E3B26] placeholder:text-[#98805B]',
  },

  // 3. Khu Vườn Xanh Rêu & Cổng Hoa Rẽ Đôi — Horizontal Secret-Garden Archway Parting
  'cover-emerald-garden': {
    eyebrow: 'GARDEN WEDDING',
    bloomMotion: 'garden-curtain-part',
    backdrop: 'linear-gradient(148deg, #1B372B 0%, #12261E 55%, #091510 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 40%, rgba(140,192,162,0.22) 0%, transparent 66%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(226,245,232,0.65) 0%, rgba(128,178,148,0.28) 45%, transparent 72%)',
    floralPrimaryUrl: '/images/covers/floral-nordic-sage.webp',
    floralSecondaryUrl: '/images/covers/floral-nordic-sage.webp',
    backdropFloralOpacity: 0.38,
    innerFloralOpacity: 0.62,
    particleMode: 'fall',
    particles: makeParticles(FALL_SEEDS, ['❦', '✿', '✦'], ['#D2E8D8', '#A7CEB3', '#ECF6EE', '#BBD9C4']),
    burstColors: ['#E6F4E9', '#A8CEB4', '#FFFFFF', '#D9C79B'],
    burstGlyphs: ['✿', '❦', '✦', '❀'],
    cardBg: 'linear-gradient(180deg, #FBFEFA 0%, #F1F7EF 100%)',
    cardBorder: '1px solid rgba(78, 107, 92, 0.34)',
    cardInnerBorder: '1px solid rgba(78, 107, 92, 0.18)',
    cardShadow: '0 28px 62px -12px rgba(0, 0, 0, 0.5), 0 0 42px rgba(120, 168, 140, 0.18)',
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
    inputClass: 'border-[#7A9E8B]/65 bg-white text-[#1E352B] placeholder:text-[#6B8879]',
  },

  // 4. Đỏ Son Song Hỷ & Hoa Cuộn Xoáy Vàng — Imperial Floral Spiral Vortex
  'cover-crimson-songhy': {
    eyebrow: 'SONG HỶ LÂM MÔN',
    bloomMotion: 'imperial-vortex',
    backdrop: 'linear-gradient(145deg, #7A101B 0%, #500911 52%, #2C0408 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(240,198,104,0.24) 0%, transparent 64%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(252,226,154,0.72) 0%, rgba(214,72,82,0.3) 48%, transparent 74%)',
    floralPrimaryUrl: '/images/stickers/vn-rose-garland.webp',
    floralSecondaryUrl: '/images/covers/floral-champagne-rose.webp',
    backdropFloralOpacity: 0.36,
    innerFloralOpacity: 0.56,
    particleMode: 'rise',
    particles: makeParticles(RISE_SEEDS, ['✦', '✿', '✧'], ['#FCE49F', '#EAB95D', '#FBC8CC', '#F4D68A']),
    burstColors: ['#FCE4A0', '#F4A6AE', '#E8B857', '#FFF5E1'],
    burstGlyphs: ['✿', '✦', '❀', '✧'],
    cardBg: 'linear-gradient(180deg, #FFFDF8 0%, #FDF4E3 100%)',
    cardBorder: '1.5px solid rgba(198, 154, 68, 0.6)',
    cardInnerBorder: '1px solid rgba(153, 27, 27, 0.2)',
    cardShadow: '0 28px 64px -12px rgba(0, 0, 0, 0.58), 0 0 46px rgba(216, 170, 82, 0.22)',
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
    inputClass: 'border-[#C89B46]/65 bg-white text-[#7D121B] placeholder:text-[#A46D6D]',
  },

  // 5. Dạ Tiệc Đêm Sao & Pháo Hoa Ngân Hà — Double-Wave Starlight Floral Firework
  'cover-midnight-starlight': {
    eyebrow: 'MIDNIGHT GALA EDITION',
    bloomMotion: 'starlight-firework',
    backdrop: 'linear-gradient(148deg, #101E3D 0%, #0A1329 55%, #050915 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(226,194,117,0.24) 0%, transparent 64%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(246,224,160,0.68) 0%, rgba(132,168,236,0.28) 46%, transparent 74%)',
    floralPrimaryUrl: '/images/stickers/vn-navy-floral.webp',
    floralSecondaryUrl: '/images/stickers/vn-navy-floral.webp',
    backdropFloralOpacity: 0.44,
    innerFloralOpacity: 0.52,
    particleMode: 'twinkle',
    particles: makeParticles(RISE_SEEDS, ['✦', '✧', '⋆'], ['#F8E4A8', '#E2ECFC', '#E7C576', '#FFFFFF']),
    burstColors: ['#F8E4A8', '#DCE9FF', '#E5C272', '#FFFFFF'],
    burstGlyphs: ['✦', '✧', '✿', '⋆'],
    cardBg: 'linear-gradient(180deg, rgba(18, 30, 60, 0.95) 0%, rgba(10, 18, 39, 0.97) 100%)',
    cardBorder: '1px solid rgba(226, 194, 117, 0.52)',
    cardInnerBorder: '1px solid rgba(226, 194, 117, 0.24)',
    cardShadow: '0 28px 68px -12px rgba(0, 0, 0, 0.72), 0 0 48px rgba(226, 194, 117, 0.2)',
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
    inputClass: 'border-[#E2C275]/55 bg-[#0A1226]/90 text-[#FFF7E4] placeholder:text-[#CBD5E1]/60',
    isDarkCard: true,
  },

  // 6. Khung Ảnh Cưới & Màn Hoa Bách Hợp Bay Lên — Rising Bridal Floral Veil Lift
  'cover-photo-polaroid': {
    eyebrow: 'OUR LOVE STORY',
    bloomMotion: 'rising-floral-veil',
    backdrop: 'linear-gradient(150deg, #322722 0%, #201916 55%, #120D0B 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 34%, rgba(238,207,164,0.22) 0%, transparent 66%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(255,244,226,0.68) 0%, rgba(214,178,128,0.28) 46%, transparent 74%)',
    floralPrimaryUrl: '/images/stickers/vn-white-lily.webp',
    floralSecondaryUrl: '/images/covers/floral-champagne-rose.webp',
    backdropFloralOpacity: 0.34,
    innerFloralOpacity: 0.56,
    particleMode: 'fall',
    particles: makeParticles(FALL_SEEDS, ['✿', '✦', '❀'], ['#F8E9D8', '#E7CAA8', '#F6DFDC', '#FFFFFF']),
    burstColors: ['#FFF8EE', '#EAD0AA', '#F7DDD9', '#FFFFFF'],
    burstGlyphs: ['✿', '❀', '✦', '✧'],
    cardBg: 'linear-gradient(180deg, rgba(255, 253, 250, 0.98) 0%, rgba(252, 247, 240, 0.97) 100%)',
    cardBorder: '1px solid rgba(196, 165, 118, 0.4)',
    cardInnerBorder: '1px solid rgba(196, 165, 118, 0.22)',
    cardShadow: '0 28px 66px -14px rgba(0, 0, 0, 0.58), 0 0 42px rgba(218, 184, 138, 0.18)',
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
    inputClass: 'border-[#C5A06A]/65 bg-white text-[#3E2E23] placeholder:text-[#967E69]',
    showPortraitArch: true,
  },

  // 7. NEW: Thác Hoa Anh Đào Tuôn Rơi — Diagonal Sakura Waterfall Cascade
  'cover-sakura-waterfall': {
    eyebrow: 'SAKURA SPRING WEDDING',
    bloomMotion: 'sakura-cascade',
    backdrop: 'linear-gradient(145deg, #6E2945 0%, #4A1930 52%, #280B19 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 34%, rgba(252,198,218,0.26) 0%, transparent 66%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(255,222,236,0.72) 0%, rgba(244,154,186,0.3) 48%, transparent 74%)',
    floralPrimaryUrl: '/images/stickers/vn-peony-blush.webp',
    floralSecondaryUrl: '/images/covers/floral-blush-peony.webp',
    backdropFloralOpacity: 0.42,
    innerFloralOpacity: 0.58,
    particleMode: 'fall',
    particles: makeParticles(FALL_SEEDS, ['🌸', '✿', '❀'], ['#FFD6E5', '#F9A8C6', '#FFEAF2', '#F48FB1']),
    burstColors: ['#FFD4E4', '#F99CBE', '#FFF0F5', '#FFFFFF'],
    burstGlyphs: ['🌸', '✿', '❀', '✦'],
    cardBg: 'linear-gradient(180deg, rgba(255, 251, 253, 0.98) 0%, rgba(255, 242, 248, 0.97) 100%)',
    cardBorder: '1px solid rgba(219, 134, 166, 0.42)',
    cardInnerBorder: '1px solid rgba(219, 134, 166, 0.22)',
    cardShadow: '0 28px 64px -12px rgba(0, 0, 0, 0.52), 0 0 48px rgba(244, 154, 186, 0.24)',
    cardRadiusClass: 'rounded-3xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #D96B94, #9E3A62)',
    sealShadow: '0 6px 22px rgba(190, 74, 118, 0.52), inset 0 2px 4px rgba(255,255,255,0.38)',
    sealRingColor: 'rgba(217, 107, 148, 0.48)',
    sealIconColor: '#FFF9FC',
    sealKind: 'heart',
    eyebrowColor: '#B5527A',
    titleColor: '#7A294B',
    ampColor: '#C96A90',
    dividerColor: '#D67FA2',
    dividerGlyph: '✿',
    dateColor: '#8A3E5E',
    mutedColor: '#844A63',
    guestPillBg: 'rgba(217, 107, 148, 0.13)',
    guestPillBorder: '1px solid rgba(217, 107, 148, 0.28)',
    guestNameColor: '#782548',
    btnBg: 'linear-gradient(135deg, #C45882 0%, #96355B 100%)',
    btnTextColor: '#FFF9FC',
    btnShadow: '0 10px 24px -4px rgba(150, 53, 91, 0.52)',
    btnLabel: 'Mở thác hoa',
    inputClass: 'border-[#D67FA2]/65 bg-white text-[#7A294B] placeholder:text-[#B47A92]',
  },

  // 8. NEW: Đôi Cánh Bướm Hoa Vỗ Mở 3D — 3D Symmetrical Floral Butterfly Wings
  'cover-butterfly-flora': {
    eyebrow: 'ENCHANTED BLOOM',
    bloomMotion: 'butterfly-wings',
    backdrop: 'linear-gradient(148deg, #3D2650 0%, #281737 52%, #150B1F 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 40%, rgba(212,178,246,0.24) 0%, transparent 66%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(238,218,255,0.7) 0%, rgba(182,138,228,0.3) 48%, transparent 74%)',
    floralPrimaryUrl: '/images/covers/floral-blush-peony.webp',
    floralSecondaryUrl: '/images/stickers/vn-white-lily.webp',
    backdropFloralOpacity: 0.36,
    innerFloralOpacity: 0.54,
    particleMode: 'rise',
    particles: makeParticles(RISE_SEEDS, ['✦', '✿', '✧'], ['#EAD8FF', '#D1B3FA', '#F8EEFF', '#F3C8E0']),
    burstColors: ['#EEDDFF', '#D4B2FA', '#FAD2E6', '#FFFFFF'],
    burstGlyphs: ['✿', '✦', '❀', '✧'],
    cardBg: 'linear-gradient(180deg, rgba(253, 251, 255, 0.98) 0%, rgba(246, 240, 253, 0.97) 100%)',
    cardBorder: '1px solid rgba(158, 122, 198, 0.42)',
    cardInnerBorder: '1px solid rgba(158, 122, 198, 0.22)',
    cardShadow: '0 28px 66px -12px rgba(0, 0, 0, 0.58), 0 0 48px rgba(180, 140, 230, 0.22)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #9B74C4, #63428A)',
    sealShadow: '0 6px 24px rgba(124, 86, 168, 0.54), inset 0 2px 4px rgba(255,255,255,0.4)',
    sealRingColor: 'rgba(155, 116, 196, 0.5)',
    sealIconColor: '#FDFBFF',
    sealKind: 'butterfly',
    eyebrowColor: '#7F5AA8',
    titleColor: '#432A61',
    ampColor: '#9670C0',
    dividerColor: '#A984D2',
    dividerGlyph: '❦',
    dateColor: '#614682',
    mutedColor: '#695385',
    guestPillBg: 'rgba(130, 92, 178, 0.12)',
    guestPillBorder: '1px solid rgba(130, 92, 178, 0.26)',
    guestNameColor: '#472B69',
    btnBg: 'linear-gradient(135deg, #7F58AA 0%, #59387F 100%)',
    btnTextColor: '#FDFBFF',
    btnShadow: '0 10px 24px -4px rgba(89, 56, 127, 0.54)',
    btnLabel: 'Mở cánh hoa',
    inputClass: 'border-[#A984D2]/65 bg-white text-[#432A61] placeholder:text-[#8E75AC]',
  },

  // 9. NEW: Hoa Ánh Kim Tỏa Nắng Mai — Golden Sunburst Floral Rays
  'cover-sunburst-gold': {
    eyebrow: 'GOLDEN SUNRISE CELEBRATION',
    bloomMotion: 'golden-sunburst',
    backdrop: 'linear-gradient(148deg, #4E3416 0%, #33210D 54%, #1A1005 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 38%, rgba(250,210,120,0.28) 0%, transparent 65%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(255,238,176,0.78) 0%, rgba(235,184,78,0.34) 48%, transparent 74%)',
    floralPrimaryUrl: '/images/covers/floral-champagne-rose.webp',
    floralSecondaryUrl: '/images/stickers/vn-white-lily.webp',
    backdropFloralOpacity: 0.36,
    innerFloralOpacity: 0.58,
    particleMode: 'rise',
    particles: makeParticles(RISE_SEEDS, ['✦', '☀', '✧'], ['#FFE9A6', '#F4C962', '#FFF6DA', '#E6B245']),
    burstColors: ['#FFF1BA', '#F5C95F', '#FFFFFF', '#E9B954'],
    burstGlyphs: ['✦', '✿', '✧', '❀'],
    cardBg: 'linear-gradient(180deg, #FFFDF6 0%, #FBF2DA 100%)',
    cardBorder: '1.5px solid rgba(208, 162, 68, 0.58)',
    cardInnerBorder: '1px solid rgba(208, 162, 68, 0.28)',
    cardShadow: '0 28px 66px -12px rgba(0, 0, 0, 0.58), 0 0 50px rgba(232, 180, 74, 0.24)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #F0CC6E, #B58222)',
    sealShadow: '0 6px 24px rgba(212, 162, 56, 0.56), inset 0 2px 4px rgba(255,255,255,0.48)',
    sealRingColor: 'rgba(232, 186, 82, 0.56)',
    sealIconColor: '#FFFDF6',
    sealKind: 'sun',
    eyebrowColor: '#A67822',
    titleColor: '#4A3110',
    ampColor: '#C4902C',
    dividerColor: '#D0A244',
    dividerGlyph: '❖',
    dateColor: '#725222',
    mutedColor: '#795C30',
    guestPillBg: 'rgba(208, 162, 68, 0.16)',
    guestPillBorder: '1px solid rgba(208, 162, 68, 0.38)',
    guestNameColor: '#543810',
    btnBg: 'linear-gradient(135deg, #CFA03C 0%, #A4761F 100%)',
    btnTextColor: '#FFFDF6',
    btnShadow: '0 10px 24px -4px rgba(164, 118, 31, 0.56)',
    btnLabel: 'Mở ánh hoa',
    inputClass: 'border-[#D0A244]/65 bg-white text-[#4A3110] placeholder:text-[#9E7E46]',
  },

  // 10. NEW: Rèm Hoa Lụa Tách Đôi Trên - Dưới — Upper/Lower Floral Ribbon Split
  'cover-spiral-ribbon': {
    eyebrow: 'PORCELAIN FLORAL SUITE',
    bloomMotion: 'ribbon-split-bloom',
    backdrop: 'linear-gradient(150deg, #1B3B4F 0%, #122837 54%, #08151F 100%)',
    ambientGlow: 'radial-gradient(circle at 50% 42%, rgba(162,212,242,0.22) 0%, transparent 66%)',
    bloomHaloColor: 'radial-gradient(circle, rgba(226,244,255,0.7) 0%, rgba(134,190,226,0.3) 46%, transparent 74%)',
    floralPrimaryUrl: '/images/stickers/vn-navy-floral.webp',
    floralSecondaryUrl: '/images/stickers/vn-white-lily.webp',
    backdropFloralOpacity: 0.4,
    innerFloralOpacity: 0.54,
    particleMode: 'fall',
    particles: makeParticles(FALL_SEEDS, ['✿', '✦', '❀'], ['#D6EEFC', '#A8D4EE', '#F0F9FF', '#C4E2F5']),
    burstColors: ['#E6F5FF', '#A6D4F0', '#FFFFFF', '#D8E7F2'],
    burstGlyphs: ['✿', '✦', '❀', '✧'],
    cardBg: 'linear-gradient(180deg, rgba(250, 253, 255, 0.98) 0%, rgba(240, 247, 252, 0.97) 100%)',
    cardBorder: '1px solid rgba(92, 138, 168, 0.38)',
    cardInnerBorder: '1px solid rgba(92, 138, 168, 0.2)',
    cardShadow: '0 28px 64px -12px rgba(0, 0, 0, 0.56), 0 0 46px rgba(130, 186, 222, 0.2)',
    cardRadiusClass: 'rounded-2xl',
    sealBg: 'radial-gradient(circle at 30% 28%, #4C7C9B, #254A63)',
    sealShadow: '0 6px 22px rgba(42, 84, 112, 0.54), inset 0 2px 4px rgba(255,255,255,0.36)',
    sealRingColor: 'rgba(92, 146, 182, 0.48)',
    sealIconColor: '#F7FCFF',
    sealKind: 'monogram',
    eyebrowColor: '#3E6B8A',
    titleColor: '#19364A',
    ampColor: '#4E82A4',
    dividerColor: '#6C9BBA',
    dividerGlyph: '❦',
    dateColor: '#355A73',
    mutedColor: '#456780',
    guestPillBg: 'rgba(42, 84, 112, 0.1)',
    guestPillBorder: '1px solid rgba(76, 124, 155, 0.25)',
    guestNameColor: '#18364A',
    btnBg: 'linear-gradient(135deg, #2D5C7A 0%, #1B3D54 100%)',
    btnTextColor: '#F7FCFF',
    btnShadow: '0 10px 24px -4px rgba(27, 61, 84, 0.52)',
    btnLabel: 'Mở rèm hoa',
    inputClass: 'border-[#6C9BBA]/65 bg-white text-[#19364A] placeholder:text-[#6B8FA8]',
  },
};

/**
 * Dedicated choreographer rendering 10 genuinely different "Hoa Tỏa Ra" blooming floral
 * opening animations so every style feels bespoke and surprising when pressing "Mở thiệp"!
 */
const FloralBloomChoreographyLayer: React.FC<{
  spec: EditorialCoverThemeSpec;
  isStarted: boolean;
  isFinishing: boolean;
  isDragging: boolean;
  p: number;
  contained: boolean;
}> = ({ spec, isStarted, isFinishing, isDragging, p, contained }) => {
  const dragTrans = { duration: 0.03, ease: 'linear' as const };
  const bloomTrans = { duration: 1.85, ease: BLOOM_EASE };
  const wingShift = contained ? 120 : 220;
  const distScale = contained ? 0.64 : 1;

  // 1. LOTUS 8-PETAL MANDALA BLOOM (Vòng hoa 8 cánh bung tròn 360°)
  if (spec.bloomMotion === 'lotus-8petal') {
    return (
      <>
        {LOTUS_8_PETALS.map((petal, idx) => (
          <motion.img
            key={idx}
            aria-hidden="true"
            src={idx % 2 === 0 ? spec.floralPrimaryUrl : spec.floralSecondaryUrl}
            alt=""
            animate={{
              x: isStarted ? petal.x * distScale * 1.28 : petal.x * distScale * (0.64 + p * 0.25),
              y: isStarted ? petal.y * distScale * 1.28 : petal.y * distScale * (0.64 + p * 0.25),
              scale: isStarted ? 1.44 : 0.85 + p * 0.22,
              rotate: isStarted ? petal.deg + 42 : petal.deg,
              opacity: isFinishing ? 0 : isStarted ? [0.75, 0.98, 0] : idx % 2 === 0 ? 0.88 : 0.52,
            }}
            transition={
              isDragging
                ? dragTrans
                : { duration: 1.82, delay: isStarted ? petal.delay * 1.6 : 0, ease: BLOOM_EASE }
            }
            style={{ willChange: 'transform, opacity' }}
            className={`pointer-events-none absolute left-1/2 top-1/2 z-[5] -ml-14 -mt-14 select-none object-contain ${
              contained ? 'w-24' : 'w-32 sm:w-40'
            }`}
          />
        ))}
        {isStarted && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {RADIAL_16.map((vec, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 0.25, rotate: 0, opacity: 1 }}
                animate={{
                  x: vec.x * distScale,
                  y: vec.y * distScale,
                  scale: [0.4, vec.scale, 0.7],
                  rotate: vec.rot,
                  opacity: [1, 0.92, 0],
                }}
                transition={{ duration: 1.75, delay: vec.delay * 1.5, ease: BLOOM_EASE }}
                style={{
                  color: spec.burstColors[i % spec.burstColors.length],
                  fontSize: contained ? '14px' : '20px',
                }}
                className="absolute -left-2 -top-2 leading-none"
              >
                {spec.burstGlyphs[i % spec.burstGlyphs.length]}
              </motion.span>
            ))}
          </div>
        )}
      </>
    );
  }

  // 2. GARDEN ARCHWAY CURTAIN PART (Cổng hoa rẽ đôi sang trái & phải)
  if (spec.bloomMotion === 'garden-curtain-part') {
    return (
      <>
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? -wingShift * 1.18 : -p * 88,
            y: isStarted ? -24 : 0,
            scale: isStarted ? 1.38 : 1 + p * 0.14,
            rotate: isStarted ? -24 : -6,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.94,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)] ${
            contained ? '-left-10 top-6 w-32' : '-left-14 top-6 w-44 sm:-left-18 sm:w-56'
          }`}
        />
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift * 1.18 : p * 88,
            y: isStarted ? -24 : 0,
            scale: isStarted ? 1.38 : 1 + p * 0.14,
            scaleX: -1,
            rotate: isStarted ? 24 : 6,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.94,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)] ${
            contained ? '-right-10 top-6 w-32' : '-right-14 top-6 w-44 sm:-right-18 sm:w-56'
          }`}
        />
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? -wingShift * 1.05 : -p * 74,
            y: isStarted ? 48 : 0,
            scale: isStarted ? 1.3 : 0.95,
            rotate: isStarted ? -115 : -92,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.85,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain ${
            contained ? '-bottom-6 -left-8 w-28' : '-bottom-8 -left-12 w-40 sm:w-48'
          }`}
        />
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift * 1.05 : p * 74,
            y: isStarted ? 48 : 0,
            scale: isStarted ? 1.3 : 0.95,
            rotate: isStarted ? 115 : 92,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.85,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain ${
            contained ? '-bottom-6 -right-8 w-28' : '-bottom-8 -right-12 w-40 sm:w-48'
          }`}
        />
        {isStarted && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {RADIAL_16.map((vec, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: (i - 8) * 14, scale: 0.3, opacity: 1 }}
                animate={{
                  x: (i % 2 === 0 ? -1 : 1) * (140 + (i * 19) % 110) * distScale,
                  y: (i - 8) * 20 * distScale,
                  scale: [0.4, 1.3, 0.8],
                  rotate: (i % 2 === 0 ? -1 : 1) * 160,
                  opacity: [1, 0.9, 0],
                }}
                transition={{ duration: 1.75, delay: vec.delay * 1.5, ease: BLOOM_EASE }}
                style={{
                  color: spec.burstColors[i % spec.burstColors.length],
                  fontSize: contained ? '15px' : '21px',
                }}
                className="absolute -left-2 -top-2 leading-none"
              >
                {spec.burstGlyphs[i % spec.burstGlyphs.length]}
              </motion.span>
            ))}
          </div>
        )}
      </>
    );
  }

  // 3. IMPERIAL FLORAL SPIRAL VORTEX (Hoa cuộn xoáy tròn theo chiều kim đồng hồ)
  if (spec.bloomMotion === 'imperial-vortex') {
    return (
      <>
        <motion.div
          aria-hidden="true"
          animate={{
            rotate: isStarted ? 92 : p * 30,
            scale: isStarted ? 1.56 : 1 + p * 0.16,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.92,
          }}
          transition={isDragging ? dragTrans : { duration: 1.9, ease: BLOOM_EASE }}
          style={{ willChange: 'transform, opacity' }}
          className="pointer-events-none absolute inset-0 z-[5]"
        >
          <img
            src={spec.floralPrimaryUrl}
            alt=""
            className={`absolute select-none object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.28)] ${
              contained ? '-left-8 -top-9 w-36' : '-left-10 -top-11 w-48 sm:w-60'
            }`}
          />
          <img
            src={spec.floralPrimaryUrl}
            alt=""
            className={`absolute rotate-180 select-none object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.28)] ${
              contained ? '-bottom-9 -right-8 w-36' : '-bottom-11 -right-10 w-48 sm:w-60'
            }`}
          />
          <img
            src={spec.floralSecondaryUrl}
            alt=""
            className={`absolute select-none object-contain ${
              contained ? '-right-7 -top-5 w-24' : '-right-10 -top-7 w-36 sm:w-44'
            }`}
          />
          <img
            src={spec.floralSecondaryUrl}
            alt=""
            className={`absolute rotate-180 select-none object-contain ${
              contained ? '-bottom-5 -left-7 w-24' : '-bottom-7 -left-10 w-36 sm:w-44'
            }`}
          />
        </motion.div>
        {isStarted && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {VORTEX_20.map((v, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 0.25, rotate: 0, opacity: 1 }}
                animate={{
                  x: [0, v.midX * distScale, v.endX * distScale],
                  y: [0, v.midY * distScale, v.endY * distScale],
                  scale: [0.35, v.scale, 0.7],
                  rotate: v.rot,
                  opacity: [1, 0.95, 0],
                }}
                transition={{ duration: 1.82, delay: v.delay * 1.5, ease: BLOOM_EASE }}
                style={{
                  color: spec.burstColors[i % spec.burstColors.length],
                  fontSize: contained ? '15px' : '21px',
                }}
                className="absolute -left-2 -top-2 leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.3)]"
              >
                {spec.burstGlyphs[i % spec.burstGlyphs.length]}
              </motion.span>
            ))}
          </div>
        )}
      </>
    );
  }

  // 4. STARLIGHT DOUBLE-WAVE FIREWORK BLOOM (Pháo hoa ngân hà 2 đợt bung tỏa)
  if (spec.bloomMotion === 'starlight-firework') {
    return (
      <>
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? -wingShift : -p * 65,
            y: isStarted ? -wingShift * 0.75 : -p * 45,
            scale: isStarted ? 1.48 : 1 + p * 0.14,
            rotate: isStarted ? -32 : -8,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.9,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain ${
            contained ? '-left-8 -top-8 w-28' : '-left-12 -top-11 w-40 sm:w-52'
          }`}
        />
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift : p * 65,
            y: isStarted ? wingShift * 0.75 : p * 45,
            scale: isStarted ? 1.48 : 1 + p * 0.14,
            rotate: isStarted ? 212 : 172,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.9,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain ${
            contained ? '-bottom-8 -right-8 w-28' : '-bottom-11 -right-12 w-40 sm:w-52'
          }`}
        />
        {/* Expanding Starlight Shockwave Ring */}
        {isStarted && (
          <motion.div
            aria-hidden="true"
            initial={{ scale: 0.25, opacity: 0.95 }}
            animate={{ scale: 2.8, opacity: 0 }}
            transition={{ duration: 1.65, ease: BLOOM_EASE }}
            className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-44 w-44 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#F6E1A4]/75 shadow-[0_0_32px_rgba(246,225,164,0.6)]"
          />
        )}
        {isStarted && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {FIREWORK_DOUBLE_WAVE.map((fw, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 0.2, rotate: 0, opacity: 1 }}
                animate={{
                  x: fw.x * distScale,
                  y: fw.y * distScale,
                  scale: [0.3, fw.scale, 0.4],
                  rotate: fw.rot,
                  opacity: [1, 1, 0],
                }}
                transition={{ duration: 1.7, delay: fw.delay * 1.4, ease: BLOOM_EASE }}
                style={{
                  color: spec.burstColors[i % spec.burstColors.length],
                  fontSize: contained ? '15px' : '22px',
                }}
                className="absolute -left-2 -top-2 leading-none drop-shadow-[0_0_8px_rgba(248,228,168,0.75)]"
              >
                {spec.burstGlyphs[i % spec.burstGlyphs.length]}
              </motion.span>
            ))}
          </div>
        )}
      </>
    );
  }

  // 5. RISING BRIDAL FLORAL VEIL LIFT (Màn hoa bách hợp bay nâng nhẹ lên trời)
  if (spec.bloomMotion === 'rising-floral-veil') {
    return (
      <>
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? -70 * distScale : -p * 26,
            y: isStarted ? -260 * distScale : -p * 75,
            scale: isStarted ? 1.34 : 1 + p * 0.12,
            rotate: isStarted ? -18 : -3,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.92,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)] ${
            contained ? '-left-8 -top-8 w-28' : '-left-12 -top-11 w-40 sm:w-52'
          }`}
        />
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? 75 * distScale : p * 26,
            y: isStarted ? -250 * distScale : -p * 75,
            scale: isStarted ? 1.34 : 1 + p * 0.12,
            rotate: isStarted ? 22 : 6,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.88,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain ${
            contained ? '-right-7 -top-7 w-26' : '-right-10 -top-9 w-36 sm:w-48'
          }`}
        />
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? 45 * distScale : 0,
            y: isStarted ? -210 * distScale : -p * 65,
            scale: isStarted ? 1.25 : 0.96,
            rotate: isStarted ? 162 : 178,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.88,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain ${
            contained ? '-bottom-8 -right-8 w-28' : '-bottom-10 -right-11 w-40 sm:w-50'
          }`}
        />
        {isStarted && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {RADIAL_16.map((vec, i) => (
              <motion.span
                key={i}
                initial={{ x: (i - 8) * 18 * distScale, y: 90 * distScale, scale: 0.4, opacity: 0.95 }}
                animate={{
                  x: (i - 8) * 26 * distScale + (i % 2 === 0 ? 28 : -28),
                  y: (-210 - (i % 4) * 45) * distScale,
                  scale: [0.5, 1.35, 0.8],
                  rotate: (i % 2 === 0 ? 1 : -1) * 150,
                  opacity: [0.95, 0.9, 0],
                }}
                transition={{ duration: 1.8, delay: vec.delay * 1.5, ease: BLOOM_EASE }}
                style={{
                  color: spec.burstColors[i % spec.burstColors.length],
                  fontSize: contained ? '15px' : '21px',
                }}
                className="absolute -left-2 -top-2 leading-none"
              >
                {spec.burstGlyphs[i % spec.burstGlyphs.length]}
              </motion.span>
            ))}
          </div>
        )}
      </>
    );
  }

  // 6. SAKURA WATERFALL CASCADE (Thác hoa anh đào tuôn chéo toàn màn hình)
  if (spec.bloomMotion === 'sakura-cascade') {
    return (
      <>
        {/* Top Lush Sakura Canopy Arch */}
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? 110 * distScale : p * 35,
            y: isStarted ? -135 * distScale : -p * 42,
            scale: isStarted ? 1.38 : 1 + p * 0.12,
            rotate: isStarted ? 14 : 0,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.96,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute left-1/2 z-[5] -translate-x-1/2 select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.24)] ${
            contained ? '-top-10 w-[112%]' : '-top-12 w-[116%] sm:-top-14'
          }`}
        />
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? 150 * distScale : p * 50,
            y: isStarted ? 155 * distScale : p * 45,
            scale: isStarted ? 1.36 : 0.95,
            rotate: isStarted ? 205 : 178,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.9,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute z-[5] select-none object-contain ${
            contained ? '-bottom-8 -right-8 w-28' : '-bottom-10 -right-10 w-40 sm:w-52'
          }`}
        />
        {/* 22-Blossom Sweeping Diagonal Waterfall Cascade on Open */}
        {isStarted && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {CASCADE_22.map((c, i) => (
              <motion.span
                key={i}
                initial={{
                  x: c.startX * distScale,
                  y: c.startY * distScale,
                  scale: 0.45,
                  rotate: 0,
                  opacity: 0,
                }}
                animate={{
                  x: c.endX * distScale,
                  y: c.endY * distScale,
                  scale: [0.5, c.scale, c.scale * 0.8],
                  rotate: c.rot,
                  opacity: [0, 1, 0.9, 0],
                }}
                transition={{ duration: 1.85, delay: c.delay * 1.5, ease: BLOOM_EASE }}
                style={{
                  color: spec.burstColors[i % spec.burstColors.length],
                  fontSize: contained ? '15px' : '22px',
                }}
                className="absolute -left-2 -top-2 leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.22)]"
              >
                {spec.burstGlyphs[i % spec.burstGlyphs.length]}
              </motion.span>
            ))}
          </div>
        )}
      </>
    );
  }

  // 7. BUTTERFLY WINGS 3D FLORAL FLAP (Đôi cánh bướm hoa vỗ mở 3D hai bên)
  if (spec.bloomMotion === 'butterfly-wings') {
    return (
      <div style={{ perspective: '900px' }} className="pointer-events-none absolute inset-0 z-[5]">
        {/* Left Upper Butterfly Floral Wing */}
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? -wingShift * 0.95 : -p * 60,
            y: isStarted ? -wingShift * 0.52 : -p * 30,
            rotateY: isStarted ? -76 : -p * 35,
            rotateZ: isStarted ? -24 : -6,
            scale: isStarted ? 1.4 : 1 + p * 0.14,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.94,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ transformOrigin: 'right center', willChange: 'transform, opacity' }}
          className={`absolute select-none object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.26)] ${
            contained ? '-left-10 -top-6 w-32' : '-left-16 -top-8 w-44 sm:-left-20 sm:w-56'
          }`}
        />
        {/* Right Upper Butterfly Floral Wing */}
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift * 0.95 : p * 60,
            y: isStarted ? -wingShift * 0.52 : -p * 30,
            rotateY: isStarted ? 76 : p * 35,
            rotateZ: isStarted ? 24 : 6,
            scaleX: -1,
            scale: isStarted ? 1.4 : 1 + p * 0.14,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.94,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ transformOrigin: 'left center', willChange: 'transform, opacity' }}
          className={`absolute select-none object-contain drop-shadow-[0_12px_20px_rgba(0,0,0,0.26)] ${
            contained ? '-right-10 -top-6 w-32' : '-right-16 -top-8 w-44 sm:-right-20 sm:w-56'
          }`}
        />
        {/* Left & Right Lower Wing Flaps */}
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? -wingShift * 0.85 : -p * 52,
            y: isStarted ? wingShift * 0.45 : p * 26,
            rotateY: isStarted ? -68 : -p * 28,
            rotateZ: isStarted ? 18 : 0,
            scale: isStarted ? 1.32 : 0.92,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.84,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ transformOrigin: 'right top', willChange: 'transform, opacity' }}
          className={`absolute select-none object-contain ${
            contained ? '-bottom-6 -left-8 w-26' : '-bottom-8 -left-12 w-36 sm:w-44'
          }`}
        />
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift * 0.85 : p * 52,
            y: isStarted ? wingShift * 0.45 : p * 26,
            rotateY: isStarted ? 68 : p * 28,
            rotateZ: isStarted ? -18 : 0,
            scaleX: -1,
            scale: isStarted ? 1.32 : 0.92,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.84,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ transformOrigin: 'left top', willChange: 'transform, opacity' }}
          className={`absolute select-none object-contain ${
            contained ? '-bottom-6 -right-8 w-26' : '-bottom-8 -right-12 w-36 sm:w-44'
          }`}
        />
        {isStarted && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {RADIAL_16.map((vec, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 0.3, opacity: 1 }}
                animate={{
                  x: vec.x * distScale * 1.08,
                  y: (vec.y - 45) * distScale,
                  scale: [0.4, vec.scale, 0.7],
                  rotate: vec.rot,
                  opacity: [1, 0.92, 0],
                }}
                transition={{ duration: 1.75, delay: vec.delay * 1.5, ease: BLOOM_EASE }}
                style={{
                  color: spec.burstColors[i % spec.burstColors.length],
                  fontSize: contained ? '15px' : '21px',
                }}
                className="absolute -left-2 -top-2 leading-none"
              >
                {spec.burstGlyphs[i % spec.burstGlyphs.length]}
              </motion.span>
            ))}
          </div>
        )}
      </div>
    );
  }

  // 8. GOLDEN SUNBURST FLORAL RAYS (Hào quang tia nắng & hoa bung tỏa mặt trời)
  if (spec.bloomMotion === 'golden-sunburst') {
    return (
      <>
        {/* 12 Golden Sunrise Light Beams radiating from behind the card */}
        <motion.div
          aria-hidden="true"
          animate={{
            scale: isStarted ? 2.4 : 0.72 + p * 0.45,
            rotate: isStarted ? 36 : p * 12,
            opacity: isFinishing ? 0 : isStarted ? [0.35, 0.9, 0] : 0.22 + p * 0.35,
          }}
          transition={isDragging ? dragTrans : { duration: 1.85, ease: BLOOM_EASE }}
          style={{ willChange: 'transform, opacity' }}
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2"
        >
          {SUNBURST_12_RAYS.map((deg) => (
            <span
              key={deg}
              style={{
                transform: `rotate(${deg}deg)`,
                background:
                  'linear-gradient(180deg, rgba(255,232,162,0.55) 0%, rgba(255,212,110,0.08) 70%, transparent 100%)',
              }}
              className="absolute left-1/2 top-0 h-1/2 w-3 -translate-x-1/2 origin-bottom rounded-full"
            />
          ))}
        </motion.div>

        {/* 6 Sunburst Floral Clusters Expanding Radially */}
        {[0, 60, 120, 180, 240, 300].map((deg, idx) => {
          const rad = (deg * Math.PI) / 180;
          const tx = Math.round(Math.cos(rad) * 205 * distScale);
          const ty = Math.round(Math.sin(rad) * 205 * distScale);
          return (
            <motion.img
              key={deg}
              aria-hidden="true"
              src={idx % 2 === 0 ? spec.floralPrimaryUrl : spec.floralSecondaryUrl}
              alt=""
              animate={{
                x: isStarted ? tx * 1.25 : tx * (0.66 + p * 0.24),
                y: isStarted ? ty * 1.25 : ty * (0.66 + p * 0.24),
                scale: isStarted ? 1.46 : 0.88 + p * 0.2,
                rotate: isStarted ? deg + 28 : deg,
                opacity: isFinishing ? 0 : isStarted ? [0.8, 0.95, 0] : idx % 2 === 0 ? 0.88 : 0.52,
              }}
              transition={isDragging ? dragTrans : bloomTrans}
              style={{ willChange: 'transform, opacity' }}
              className={`pointer-events-none absolute left-1/2 top-1/2 z-[5] -ml-14 -mt-14 select-none object-contain ${
                contained ? 'w-24' : 'w-32 sm:w-44'
              }`}
            />
          );
        })}
        {isStarted && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {RADIAL_16.map((vec, i) => (
              <motion.span
                key={i}
                initial={{ x: 0, y: 0, scale: 0.25, opacity: 1 }}
                animate={{
                  x: vec.x * distScale * 1.12,
                  y: vec.y * distScale * 1.12,
                  scale: [0.4, vec.scale, 0.7],
                  rotate: vec.rot,
                  opacity: [1, 0.95, 0],
                }}
                transition={{ duration: 1.75, delay: vec.delay * 1.5, ease: BLOOM_EASE }}
                style={{
                  color: spec.burstColors[i % spec.burstColors.length],
                  fontSize: contained ? '15px' : '22px',
                }}
                className="absolute -left-2 -top-2 leading-none drop-shadow-[0_0_8px_rgba(255,224,130,0.75)]"
              >
                {spec.burstGlyphs[i % spec.burstGlyphs.length]}
              </motion.span>
            ))}
          </div>
        )}
      </>
    );
  }

  // 9. TWO-TIER RIBBON FLORAL SPLIT (Rèm hoa tách đôi trên - dưới lộ tâm thiệp)
  if (spec.bloomMotion === 'ribbon-split-bloom') {
    return (
      <>
        {/* Top Floral Garland Lifting Upward */}
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            y: isStarted ? -wingShift * 1.15 : -p * 82,
            scale: isStarted ? 1.38 : 1 + p * 0.14,
            rotate: isStarted ? -12 : 0,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.92,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute left-1/2 z-[5] -translate-x-1/2 select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)] ${
            contained ? '-top-11 w-32' : '-top-14 w-44 sm:w-56'
          }`}
        />
        {/* Bottom Floral Garland Gliding Downward */}
        <motion.img
          aria-hidden="true"
          src={spec.floralPrimaryUrl}
          alt=""
          animate={{
            y: isStarted ? wingShift * 1.15 : p * 82,
            scale: isStarted ? 1.38 : 1 + p * 0.14,
            rotate: isStarted ? 192 : 180,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.92,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute left-1/2 z-[5] -translate-x-1/2 select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)] ${
            contained ? '-bottom-11 w-32' : '-bottom-14 w-44 sm:w-56'
          }`}
        />
        {/* Flanking Left & Right White Lily Accents */}
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? -wingShift * 0.9 : -p * 52,
            scale: isStarted ? 1.28 : 0.9,
            rotate: isStarted ? -34 : -10,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.78,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute top-1/2 z-[8] -translate-y-1/2 select-none object-contain ${
            contained ? '-left-7 w-24' : '-left-11 w-36 sm:w-44'
          }`}
        />
        <motion.img
          aria-hidden="true"
          src={spec.floralSecondaryUrl}
          alt=""
          animate={{
            x: isStarted ? wingShift * 0.9 : p * 52,
            scale: isStarted ? 1.28 : 0.9,
            rotate: isStarted ? 34 : 10,
            scaleX: -1,
            opacity: isFinishing ? 0 : isStarted ? 0 : 0.78,
          }}
          transition={isDragging ? dragTrans : bloomTrans}
          style={{ willChange: 'transform, opacity' }}
          className={`pointer-events-none absolute top-1/2 z-[8] -translate-y-1/2 select-none object-contain ${
            contained ? '-right-7 w-24' : '-right-11 w-36 sm:w-44'
          }`}
        />
        {isStarted && (
          <div aria-hidden="true" className="pointer-events-none absolute left-1/2 top-1/2 z-40">
            {RADIAL_16.map((vec, i) => (
              <motion.span
                key={i}
                initial={{ x: (i - 8) * 16 * distScale, y: 0, scale: 0.35, opacity: 1 }}
                animate={{
                  x: (i - 8) * 24 * distScale,
                  y: (i % 2 === 0 ? -1 : 1) * (150 + (i * 17) % 85) * distScale,
                  scale: [0.4, 1.35, 0.7],
                  rotate: vec.rot,
                  opacity: [1, 0.92, 0],
                }}
                transition={{ duration: 1.75, delay: vec.delay * 1.5, ease: BLOOM_EASE }}
                style={{
                  color: spec.burstColors[i % spec.burstColors.length],
                  fontSize: contained ? '15px' : '21px',
                }}
                className="absolute -left-2 -top-2 leading-none"
              >
                {spec.burstGlyphs[i % spec.burstGlyphs.length]}
              </motion.span>
            ))}
          </div>
        )}
      </>
    );
  }

  // 10. DEFAULT: DIAGONAL 4-CORNER BLOOM (Hoa nở bung 4 góc chéo)
  return (
    <>
      <motion.img
        aria-hidden="true"
        src={spec.floralPrimaryUrl}
        alt=""
        animate={{
          x: isStarted ? -wingShift : -p * 72,
          y: isStarted ? -wingShift * 0.72 : -p * 48,
          scale: isStarted ? 1.44 : 1 + p * 0.16,
          rotate: isStarted ? -28 : -4 - p * 10,
          opacity: isFinishing ? 0 : isStarted ? 0 : 0.94 - p * 0.15,
        }}
        transition={isDragging ? dragTrans : bloomTrans}
        style={{ willChange: 'transform, opacity' }}
        className={`pointer-events-none absolute z-[5] select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)] ${
          contained
            ? '-left-8 -top-8 w-28'
            : '-left-11 -top-10 w-36 sm:-left-14 sm:-top-12 sm:w-48 md:w-56'
        }`}
      />
      <motion.img
        aria-hidden="true"
        src={spec.floralPrimaryUrl}
        alt=""
        animate={{
          x: isStarted ? wingShift : p * 72,
          y: isStarted ? wingShift * 0.72 : p * 48,
          scale: isStarted ? 1.44 : 1 + p * 0.16,
          rotate: isStarted ? 208 : 176 + p * 10,
          opacity: isFinishing ? 0 : isStarted ? 0 : 0.94 - p * 0.15,
        }}
        transition={isDragging ? dragTrans : bloomTrans}
        style={{ willChange: 'transform, opacity' }}
        className={`pointer-events-none absolute z-[5] select-none object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.22)] ${
          contained
            ? '-bottom-8 -right-8 w-28'
            : '-bottom-10 -right-11 w-36 sm:-bottom-12 sm:-right-14 sm:w-48 md:w-56'
        }`}
      />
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
          contained ? '-right-6 -top-5 w-24' : '-right-8 -top-7 w-32 sm:-right-10 sm:-top-9 sm:w-44'
        }`}
      />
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
          contained ? '-bottom-5 -left-6 w-24' : '-bottom-7 -left-8 w-32 sm:-bottom-9 sm:-left-10 sm:w-44'
        }`}
      />
      {isStarted && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 z-40 -translate-x-1/2 -translate-y-1/2"
        >
          {RADIAL_16.map((vec, i) => (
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
              transition={{ duration: 0.92, delay: vec.delay, ease: BLOOM_EASE }}
              style={{
                color: spec.burstColors[i % spec.burstColors.length],
                fontSize: contained ? '15px' : '21px',
                willChange: 'transform, opacity',
              }}
              className="absolute -left-2 -top-2 leading-none drop-shadow-[0_2px_6px_rgba(0,0,0,0.28)]"
            >
              {spec.burstGlyphs[i % spec.burstGlyphs.length]}
            </motion.span>
          ))}
        </div>
      )}
    </>
  );
};

/**
 * 10 Original Full-Screen Luxury Editorial Stationery Cover Opening Styles.
 * Each features its own lush watercolor floral palette AND its own completely distinct
 * 60fps "Hoa Tỏa Ra" opening choreography!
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
  const bloomTrans = { duration: 1.85, ease: BLOOM_EASE };
  const cardExitTrans = { duration: 1.55, delay: isStarted ? 0.16 : 0, ease: SILK_EASE };

  const displayGuestName =
    guestName && guestName.trim().length > 0
      ? guestName.trim()
      : isBirthday
        ? 'Bạn Thân & Gia Đình'
        : 'Quý Khách & Gia Đình';

  const wingShift = contained ? 118 : 210;

  // Slightly tailor card exit feel per choreography
  const cardExitAnimate = (() => {
    if (spec.bloomMotion === 'rising-floral-veil') {
      return {
        y: isStarted ? -56 : -p * 34,
        scale: isStarted ? 1.09 : 1 + p * 0.02,
        opacity: isFinishing ? 0 : isStarted ? 0 : 1 - p * 0.28,
      };
    }
    if (spec.bloomMotion === 'imperial-vortex') {
      return {
        y: isStarted ? -12 : -p * 24,
        rotate: isStarted ? 4 : 0,
        scale: isStarted ? 1.1 : 1 + p * 0.02,
        opacity: isFinishing ? 0 : isStarted ? 0 : 1 - p * 0.28,
      };
    }
    if (spec.bloomMotion === 'golden-sunburst' || spec.bloomMotion === 'lotus-8petal') {
      return {
        y: isStarted ? 0 : -p * 24,
        scale: isStarted ? 1.12 : 1 + p * 0.03,
        opacity: isFinishing ? 0 : isStarted ? 0 : 1 - p * 0.28,
      };
    }
    return {
      y: isStarted ? -24 : -p * 34,
      scale: isStarted ? 1.07 : 1 + p * 0.02,
      opacity: isFinishing ? 0 : isStarted ? 0 : 1 - p * 0.28,
    };
  })();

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
      case 'sun':
        return (
          <svg viewBox="0 0 24 24" className={contained ? 'h-5 w-5' : 'h-6 w-6'} fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="4.5" fill={spec.sealIconColor} />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="12"
                y1="2.5"
                x2="12"
                y2="5.2"
                stroke={spec.sealIconColor}
                strokeWidth="1.8"
                strokeLinecap="round"
                transform={`rotate(${deg} 12 12)`}
              />
            ))}
          </svg>
        );
      case 'butterfly':
        return (
          <svg viewBox="0 0 24 24" className={contained ? 'h-5 w-5' : 'h-6 w-6'} fill="none" aria-hidden="true">
            <path
              d="M12 12 C9 6, 3 5, 3.5 10.5 C4 14, 8 14.5, 11.2 13 C8.5 14.5, 6 17.5, 8.5 19 C10.5 20, 11.8 17.2, 12 14.8 C12.2 17.2, 13.5 20, 15.5 19 C18 17.5, 15.5 14.5, 12.8 13 C16 14.5, 20 14, 20.5 10.5 C21 5, 15 6, 12 12 Z"
              fill={spec.sealIconColor}
              fillOpacity="0.95"
            />
          </svg>
        );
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
        opacity: isFinishing ? 0 : isStarted ? 0.52 : 1 - p * 0.18,
      }}
      transition={isDragging ? dragTrans : { duration: 1.45, ease: SILK_EASE }}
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

      {/* LAYER A: OVERSIZED PAINTERLY GARDEN BLOOMS ON BACKDROP */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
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

      {/* CENTERED EDITORIAL INVITATION SUITE + UNIQUE "HOA TỎA RA" CHOREOGRAPHY */}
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
          transition={isDragging ? dragTrans : { duration: 1.75, ease: BLOOM_EASE }}
          style={{
            background: spec.bloomHaloColor,
            willChange: 'transform, opacity',
          }}
          className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full"
        />

        {/* LAYER B: 10 BESPOKE "HOA TỎA RA" FLORAL BLOOM CHOREOGRAPHIES */}
        <FloralBloomChoreographyLayer
          spec={spec}
          isStarted={isStarted}
          isFinishing={isFinishing}
          isDragging={isDragging}
          p={p}
          contained={contained}
        />

        {/* MAIN STATIONERY INVITATION CARD BODY */}
        <motion.div
          animate={cardExitAnimate}
          transition={isDragging ? dragTrans : cardExitTrans}
          style={{ willChange: 'transform, opacity' }}
          className="relative z-20"
        >
          {/* Top Embossed Pulsing Medallion / Wax Seal Crest */}
          <motion.div
            animate={{
              x: '-50%',
              y: isStarted ? '-84%' : '-50%',
              scale: isStarted ? 1.32 : 1,
              opacity: isStarted ? 0 : 1,
            }}
            transition={{ duration: 0.95, ease: BLOOM_EASE }}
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
            {/* Clipped Paper Background + Crisp Inner Watercolor Floral Art + Diagonal Light Shimmer */}
            <div
              style={{
                background: spec.cardBg,
                border: spec.cardBorder,
              }}
              className={`luxury-shimmer-surface absolute inset-0 overflow-hidden ${spec.cardRadiusClass}`}
            >
              <img
                src={spec.floralPrimaryUrl}
                alt=""
                aria-hidden="true"
                style={{ opacity: spec.innerFloralOpacity }}
                className={`floral-wind-sway pointer-events-none absolute select-none object-contain ${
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
                className={`floral-wind-sway-alt pointer-events-none absolute rotate-180 select-none object-contain ${
                  contained
                    ? '-bottom-8 -right-8 w-36'
                    : '-bottom-10 -right-10 w-48 sm:-bottom-11 sm:-right-12 sm:w-64'
                }`}
              />

              {/* Subtle Center Paper Soft-Vignette Halo so Typography Stays Razor-Sharp */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background: spec.isDarkCard
                    ? 'radial-gradient(ellipse at 50% 52%, rgba(15, 25, 52, 0.72) 28%, transparent 78%)'
                    : 'radial-gradient(ellipse at 50% 52%, rgba(255, 252, 249, 0.84) 32%, transparent 82%)',
                }}
              />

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
              {spec.showPortraitArch && coverPhoto && (
                <div
                  className={`mx-auto overflow-hidden rounded-t-full border-2 border-[#C5A06A]/75 bg-white p-1 shadow-md ${
                    contained ? 'mb-2.5 h-24 w-20' : 'mb-4 h-36 w-28 sm:h-40 sm:w-32'
                  }`}
                >
                  <img
                    src={coverPhoto}
                    alt={`${groomName} & ${brideName}`}
                    className="wedding-photo-vivid h-full w-full rounded-t-full object-cover"
                  />
                </div>
              )}

              <p
                style={{ color: spec.eyebrowColor }}
                className={`font-semibold uppercase tracking-[0.28em] ${
                  contained ? 'mb-1 text-[8px]' : 'mb-1.5 text-[9.5px] sm:text-[10.5px]'
                }`}
              >
                {isBirthday ? 'HAPPY BIRTHDAY INVITATION' : spec.eyebrow}
              </p>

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

              <p
                style={{ ...LORA, color: spec.dateColor }}
                className={`font-medium tracking-wide ${
                  contained ? 'mb-3.5 text-[13px]' : 'mb-5 text-[16px] sm:text-[17.5px]'
                }`}
              >
                {weddingDateDisplay}
              </p>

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
