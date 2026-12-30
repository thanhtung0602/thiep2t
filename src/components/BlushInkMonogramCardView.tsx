import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Music,
  Navigation,
  PenLine,
  RotateCcw,
  VolumeX,
  X,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { CardSectionKey, WeddingCardData } from '../types/wedding';
import { downloadIcsFile } from '../utils/calendarExport';
import { ensureCardFontLoaded, resolveCardFontCss } from '../utils/fontCatalog';
import { musicPlayer } from '../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../utils/officialMusicEmbed';
import { formatRelativeDateVi, sanitizeExternalUrl } from '../utils/slugify';
import {
  extractYmdHmFromIso,
  parseVietnameseDateToYmd,
  resolveFeaturedWeddingEvent,
} from '../utils/weddingDateSync';
import { useCardAutoScroll } from '../hooks/useCardAutoScroll';
import { CanvasElementsLayer } from './CanvasElementsLayer';
import { CompactAutoScrollButton } from './CompactAutoScrollButton';
import { SubElementControls } from './EditableSlot';
import { HeroCanvasOverlayProps } from './CardHeroSection';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { SmartCoupleNames } from './SmartCoupleNames';
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface BlushInkMonogramCardViewProps {
  card: WeddingCardData;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  envelopeOpenExternal?: boolean;
  onEnvelopeOpenChange?: (open: boolean) => void;
  canvasOverlay?: HeroCanvasOverlayProps;
  blockControls?: InteractiveBlockControls;
  subElementControls?: SubElementControls;
  guestName?: string;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  onSelectImageAsset?: (
    asset: 'hero' | 'groom-avatar' | 'bride-avatar' | `gallery:${number}`
  ) => void;
}

const BLUSH_PAPER_BG = '/images/blush-ink-monogram/blush-watercolor-cotton.webp';
const PLEATED_SILK_BG = '/images/blush-ink-monogram/pleated-silk-backdrop.webp';

const DEFAULT_BLUSH_GALLERY = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
];

const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const BLUSH_KEYFRAMES = `
@keyframes biFloatDust {
  0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.2; }
  50% { transform: translate3d(4px, -12px, 0); opacity: 0.68; }
}
@keyframes biSealPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.035); }
}
@keyframes biInkRipple {
  0% { transform: scale(0.72); opacity: 0.72; }
  100% { transform: scale(2.25); opacity: 0; }
}
@keyframes biPetalDrift {
  0% { transform: translate3d(0, 0, 0) scale(0.45) rotate(0deg); opacity: 0; }
  24% { opacity: 0.9; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.85) rotate(var(--rot)); opacity: 0; }
}
`;

const UNSEAL_PETALS = [
  { dx: '-86px', dy: '-58px', rot: '-42deg', w: 9, h: 6, color: '#EFAEB9', delay: 20 },
  { dx: '90px', dy: '-52px', rot: '46deg', w: 8, h: 5, color: '#F5CAD2', delay: 50 },
  { dx: '-104px', dy: '14px', rot: '-64deg', w: 8, h: 5, color: '#E79CA9', delay: 80 },
  { dx: '102px', dy: '20px', rot: '54deg', w: 9, h: 6, color: '#F3C0CA', delay: 65 },
  { dx: '-62px', dy: '72px', rot: '-30deg', w: 7, h: 5, color: '#9E313B', delay: 95 },
  { dx: '68px', dy: '76px', rot: '34deg', w: 7, h: 5, color: '#EFAEB9', delay: 110 },
  { dx: '-24px', dy: '-84px', rot: '-18deg', w: 6, h: 4, color: '#F8D8DE', delay: 35 },
  { dx: '30px', dy: '-82px', rot: '26deg', w: 6, h: 4, color: '#C2535E', delay: 75 },
  { dx: '-78px', dy: '-14px', rot: '-24deg', w: 5, h: 4, color: '#F6CFD6', delay: 120 },
  { dx: '80px', dy: '-12px', rot: '28deg', w: 5, h: 4, color: '#E6A0AC', delay: 135 },
];

const AMBIENT_DUST = [
  { left: '12%', top: '16%', size: 4, dur: 4.8, delay: 0.2 },
  { left: '84%', top: '20%', size: 5, dur: 5.4, delay: 0.9 },
  { left: '18%', top: '74%', size: 4, dur: 5.1, delay: 1.4 },
  { left: '80%', top: '78%', size: 4, dur: 4.6, delay: 0.6 },
  { left: '52%', top: '10%', size: 3, dur: 4.9, delay: 1.2 },
];

function extractInitial(name: string, fallback: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  const last = words[words.length - 1] || fallback;
  const ch = last.charAt(0).toUpperCase();
  return ch || fallback;
}

function buildMonthGrid(year: number, monthIndex0: number): Array<number | null> {
  const firstDay = new Date(year, monthIndex0, 1).getDay(); // 0=Sun..6=Sat
  const mondayOffset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, monthIndex0 + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < mondayOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function parseEmbedVideoUrl(rawUrl?: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const clean = rawUrl.trim();
  const ytMatch = clean.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
  }
  const vimeoMatch = clean.match(/vimeo\.com\/(?:video\/)?(\d{6,12})/);
  if (vimeoMatch?.[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  return null;
}

/* ============================================================================
   PURE INLINE VECTOR BOTANICAL LINE-ART & BESPOKE WEDDING ICONS
   100% transparent <svg fill="none"> — GUARANTEED ZERO square boxes/frames!
   ============================================================================ */

/** Signature tall slender burgundy monoline blossom stem dividing V & H (Image 1 top-left) */
const BotanicalMonogramStemSvg: React.FC<{ className?: string }> = ({ className = 'h-28 w-16' }) => (
  <svg
    viewBox="0 0 84 150"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none select-none ${className}`}
  >
    {/* Main delicate ink stem */}
    <path
      d="M42 142 C41 116, 43 86, 42 54 C42 44, 41 36, 42 29"
      stroke="#7C1921"
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    {/* Layered ruffled carnation / peony blossom crown */}
    <path
      d="M42 28 C33 26, 26 19, 29 12 C32 7, 38 11, 42 15 C46 11, 52 7, 55 12 C58 19, 51 26, 42 28 Z"
      stroke="#7C1921"
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M35 16 C35 10, 40 6, 42 6 C44 6, 49 10, 49 16"
      stroke="#7C1921"
      strokeWidth="1.05"
      strokeLinecap="round"
    />
    <path
      d="M31 20 C24 22, 23 30, 31 32 C35 33, 39 30, 42 28 C45 30, 49 33, 53 32 C61 30, 60 22, 53 20"
      stroke="#7C1921"
      strokeWidth="1.1"
      strokeLinecap="round"
    />
    {/* Inner petal calligraphy strokes */}
    <path
      d="M38 19 C40 16, 44 16, 46 19 M40 23 C41 21, 43 21, 44 23"
      stroke="#7C1921"
      strokeWidth="0.95"
      strokeLinecap="round"
    />
    {/* Secondary side bud on left */}
    <path
      d="M42 66 C34 62, 26 56, 22 48"
      stroke="#7C1921"
      strokeWidth="1.05"
      strokeLinecap="round"
    />
    <path
      d="M22 48 C16 45, 14 39, 19 36 C23 34, 27 38, 25 45 C24 47, 23 48, 22 48 Z"
      stroke="#7C1921"
      strokeWidth="1.05"
    />
    {/* Graceful narrow botanical leaves alternating left & right */}
    <path
      d="M42 84 C52 78, 63 72, 69 64 C62 67, 52 72, 42 80"
      stroke="#7C1921"
      strokeWidth="1.05"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M42 96 C30 92, 20 88, 13 82 C20 82, 31 86, 42 93"
      stroke="#7C1921"
      strokeWidth="1.05"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M42 112 C52 108, 61 104, 67 98 C59 100, 50 104, 42 110"
      stroke="#7C1921"
      strokeWidth="1.05"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M42 122 C33 118, 25 114, 19 109 C26 110, 34 114, 42 120"
      stroke="#7C1921"
      strokeWidth="1"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Asymmetric fine burgundy monoline floral sketch along margins (Image 1 arched & inner cards) */
const MarginBotanicalSketchSvg: React.FC<{ className?: string; flip?: boolean }> = ({
  className = 'w-28',
  flip = false,
}) => (
  <svg
    viewBox="0 0 130 220"
    fill="none"
    aria-hidden="true"
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    className={`pointer-events-none select-none ${className}`}
  >
    {/* Delicate curving twin stems */}
    <path
      d="M66 212 C62 178, 56 142, 62 102 C66 76, 74 52, 82 28"
      stroke="#7C1921"
      strokeWidth="1.1"
      strokeOpacity="0.72"
      strokeLinecap="round"
    />
    <path
      d="M58 164 C44 138, 34 114, 34 86"
      stroke="#7C1921"
      strokeWidth="1"
      strokeOpacity="0.65"
      strokeLinecap="round"
    />
    {/* Upper open 5-petal wild rose sketch */}
    <g stroke="#7C1921" strokeWidth="1.05" strokeOpacity="0.78" strokeLinejoin="round">
      <path d="M82 28 C74 18, 76 6, 86 6 C94 6, 98 15, 92 24" />
      <path d="M92 24 C103 20, 114 27, 110 37 C106 45, 96 44, 89 37" />
      <path d="M89 37 C94 47, 88 57, 78 55 C70 53, 69 44, 76 37" />
      <path d="M76 37 C65 40, 56 32, 61 23 C65 16, 75 18, 82 28" />
      <circle cx="84" cy="30" r="3.5" />
      <circle cx="80" cy="26" r="0.9" fill="#7C1921" stroke="none" />
      <circle cx="88" cy="27" r="0.9" fill="#7C1921" stroke="none" />
      <circle cx="84" cy="35" r="0.9" fill="#7C1921" stroke="none" />
    </g>
    {/* Mid-left open blossom sketch */}
    <g stroke="#7C1921" strokeWidth="1" strokeOpacity="0.7" strokeLinejoin="round">
      <path d="M34 86 C23 80, 18 68, 27 62 C34 57, 42 64, 41 74" />
      <path d="M41 74 C51 70, 58 78, 53 88 C49 95, 40 94, 35 88" />
      <path d="M35 88 C36 98, 26 105, 18 99 C12 94, 15 84, 26 83" />
      <circle cx="34" cy="82" r="2.6" />
    </g>
    {/* Fine sketched foliage leaves */}
    <path
      d="M60 124 C74 116, 89 114, 99 106 C90 120, 77 128, 60 128"
      stroke="#7C1921"
      strokeWidth="0.95"
      strokeOpacity="0.65"
      strokeLinecap="round"
    />
    <path
      d="M60 125 L88 113"
      stroke="#7C1921"
      strokeWidth="0.7"
      strokeOpacity="0.5"
      strokeLinecap="round"
    />
    <path
      d="M59 152 C43 148, 29 144, 18 134 C29 136, 44 140, 58 148"
      stroke="#7C1921"
      strokeWidth="0.95"
      strokeOpacity="0.65"
      strokeLinecap="round"
    />
    <path
      d="M62 178 C76 172, 90 169, 100 161 C91 174, 78 182, 62 182"
      stroke="#7C1921"
      strokeWidth="0.95"
      strokeOpacity="0.62"
      strokeLinecap="round"
    />
    <path
      d="M64 196 C52 192, 41 188, 33 181 C43 183, 53 188, 64 194"
      stroke="#7C1921"
      strokeWidth="0.9"
      strokeOpacity="0.58"
      strokeLinecap="round"
    />
  </svg>
);

/** Iconic Circular Crimson Song Hỷ (囍) Stamp Seal with Wavy Postmark Lines (Image 1 envelope!) */
const SongHyPostmarkSealSvg: React.FC<{
  withWaves?: boolean;
  className?: string;
}> = ({ withWaves = true, className = 'h-16 w-28' }) => (
  <svg
    viewBox={withWaves ? '0 0 132 74' : '0 0 74 74'}
    fill="none"
    aria-hidden="true"
    className={`select-none ${className}`}
  >
    {/* Delicate wavy postal cancellation lines extending to the left (exact Image 1 envelope!) */}
    {withWaves && (
      <g stroke="#7C1921" strokeWidth="1.05" strokeOpacity="0.72" strokeLinecap="round">
        <path d="M6 27 Q16 23, 26 27 T46 27 T58 27" />
        <path d="M4 35 Q14 31, 24 35 T44 35 T56 35" />
        <path d="M6 43 Q16 39, 26 43 T46 43 T58 43" />
        <path d="M10 51 Q19 47, 29 51 T49 51 T60 51" />
      </g>
    )}
    <g transform={withWaves ? 'translate(58, 0)' : undefined}>
      {/* Soft warm pearl-blush fill inside circular stamp so it pops cleanly off the flap */}
      <circle cx="37" cy="37" r="31" fill="#FBF3F2" />
      {/* Double Crimson Heritage Stamp Rim */}
      <circle cx="37" cy="37" r="30" stroke="#7C1921" strokeWidth="2.4" />
      <circle cx="37" cy="37" r="25.5" stroke="#7C1921" strokeWidth="1" strokeOpacity="0.65" />
      {/* Geometric Editorial Song Hỷ (囍) Character Drawn in Crisp Matching Vector Strokes */}
      <g stroke="#7C1921" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        {/* Top twin pillars & bars */}
        <path d="M27 18 V32 M47 18 V32" />
        <path d="M21 22 H33 M41 22 H53" />
        <path d="M23 27 H31 M43 27 H51" />
        {/* Center connecting bridge */}
        <path d="M17 34 H57" />
        {/* Mid twin mouths */}
        <rect x="21" y="38" width="12" height="6" rx="1" fill="none" />
        <rect x="41" y="38" width="12" height="6" rx="1" fill="none" />
        {/* Lower bar & twin mouths */}
        <path d="M17 48 H57" />
        <rect x="21" y="51" width="12" height="6" rx="1" fill="none" />
        <rect x="41" y="51" width="12" height="6" rx="1" fill="none" />
      </g>
    </g>
  </svg>
);

/** Bespoke Fine-Line Burgundy Editorial Wedding Icons — 100% Pure Transparent SVG (ZERO square boxes!) */
const BespokeBlushLineIcon: React.FC<{
  kind:
    | 'rings'
    | 'ceremony'
    | 'banquet'
    | 'calendar'
    | 'location'
    | 'camera'
    | 'rsvp'
    | 'gift'
    | 'heart'
    | 'sparkle';
  className?: string;
}> = ({ kind, className = 'h-5 w-5' }) => {
  const shared = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.35,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: `shrink-0 ${className}`,
  };

  if (kind === 'rings') {
    return (
      <svg {...shared}>
        <circle cx="9.2" cy="14" r="5.2" />
        <circle cx="15" cy="14" r="5.2" />
        <path d="M9.2 8.8 L7.5 6.2 L9.2 4.5 L10.9 6.2 Z" />
      </svg>
    );
  }
  if (kind === 'ceremony') {
    return (
      <svg {...shared}>
        <path d="M5 20 V11 A7 7 0 0 1 19 11 V20" />
        <path d="M3 20 H21" />
        <path d="M12 7.5 C12 7.5, 9.6 5.7, 9.6 4.3 A1.35 1.35 0 0 1 12 3.5 A1.35 1.35 0 0 1 14.4 4.3 C14.4 5.7, 12 7.5, 12 7.5 Z" />
        <path d="M9 20 V13.5 A3 3 0 0 1 15 13.5 V20" />
      </svg>
    );
  }
  if (kind === 'banquet') {
    return (
      <svg {...shared}>
        <path d="M7 4 L5.8 10.2 A2.7 2.7 0 0 0 11 11.2 L9.5 4 Z" />
        <path d="M8.3 12.6 V19.5 M6.2 19.5 H10.4" />
        <path d="M17 4 L18.2 10.2 A2.7 2.7 0 0 1 13 11.2 L14.5 4 Z" />
        <path d="M15.7 12.6 V19.5 M13.6 19.5 H17.8" />
        <path d="M12 2.2 V3.6 M9.8 2.8 L10.4 3.8 M14.2 2.8 L13.6 3.8" />
      </svg>
    );
  }
  if (kind === 'calendar') {
    return (
      <svg {...shared}>
        <path d="M4.5 8.5 H19.5" />
        <path d="M7.5 3.5 V6 M16.5 3.5 V6" />
        <path d="M5 5.5 H19 A1.5 1.5 0 0 1 20.5 7 V18.5 A1.5 1.5 0 0 1 19 20 H5 A1.5 1.5 0 0 1 3.5 18.5 V7 A1.5 1.5 0 0 1 5 5.5 Z" />
        <path d="M12 16.5 C12 16.5, 9.2 14.5, 9.2 12.8 A1.6 1.6 0 0 1 12 11.8 A1.6 1.6 0 0 1 14.8 12.8 C14.8 14.5, 12 16.5, 12 16.5 Z" />
      </svg>
    );
  }
  if (kind === 'location') {
    return (
      <svg {...shared}>
        <path d="M12 20.5 C12 20.5, 6 14.8, 6 10 A6 6 0 1 1 18 10 C18 14.8, 12 20.5, 12 20.5 Z" />
        <circle cx="12" cy="10" r="2.2" />
      </svg>
    );
  }
  if (kind === 'camera') {
    return (
      <svg {...shared}>
        <path d="M4 8.5 A1.5 1.5 0 0 1 5.5 7 H8 L9.4 5 H14.6 L16 7 H18.5 A1.5 1.5 0 0 1 20 8.5 V17.5 A1.5 1.5 0 0 1 18.5 19 H5.5 A1.5 1.5 0 0 1 4 17.5 Z" />
        <circle cx="12" cy="13" r="3.2" />
      </svg>
    );
  }
  if (kind === 'rsvp') {
    return (
      <svg {...shared}>
        <path d="M4 7.5 L12 13 L20 7.5" />
        <path d="M4.5 6.5 H19.5 A1 1 0 0 1 20.5 7.5 V17 A1.5 1.5 0 0 1 19 18.5 H5 A1.5 1.5 0 0 1 3.5 17 V7.5 A1 1 0 0 1 4.5 6.5 Z" />
      </svg>
    );
  }
  if (kind === 'gift') {
    return (
      <svg {...shared}>
        <path d="M4.5 10 H19.5 V19 A1 1 0 0 1 18.5 20 H5.5 A1 1 0 0 1 4.5 19 Z" />
        <path d="M3.5 7.5 H20.5 V10 H3.5 Z" />
        <path d="M12 7.5 V20" />
        <path d="M12 7.5 C10 4.5, 6.8 4.2, 6.8 6 C6.8 7.2, 9 7.5, 12 7.5 C14 4.5, 17.2 4.2, 17.2 6 C17.2 7.2, 15 7.5, 12 7.5 Z" />
      </svg>
    );
  }
  if (kind === 'sparkle') {
    return (
      <svg {...shared}>
        <path d="M12 3 L13.8 9.2 L20 11 L13.8 12.8 L12 19 L10.2 12.8 L4 11 L10.2 9.2 Z" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <path d="M12 19.5 C12 19.5, 4.5 14.5, 4.5 9.2 A4.1 4.1 0 0 1 12 6.8 A4.1 4.1 0 0 1 19.5 9.2 C19.5 14.5, 12 19.5, 12 19.5 Z" />
    </svg>
  );
};

/** Hairline Divider With Pure Inline SVG Botanical Motif */
const BlushInkDivider: React.FC<{ className?: string }> = ({ className = 'my-2' }) => (
  <div
    aria-hidden="true"
    className={`relative z-10 mx-auto flex max-w-[260px] items-center justify-center gap-3 px-4 ${className}`}
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#7C1921]/35 to-[#7C1921]/45" />
    <svg viewBox="0 0 36 16" fill="none" className="h-3.5 w-8 shrink-0">
      <path
        d="M3 8 C8 4, 13 4, 18 8 C23 4, 28 4, 33 8 C28 12, 23 12, 18 8 C13 12, 8 12, 3 8 Z"
        stroke="#7C1921"
        strokeWidth="1"
        strokeOpacity="0.6"
      />
      <circle cx="18" cy="8" r="1.6" fill="#7C1921" fillOpacity="0.7" />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#7C1921]/35 to-[#7C1921]/45" />
  </div>
);

/** Subtle GPU-only Scroll Reveal */
const BlushInkReveal: React.FC<{
  children: React.ReactNode;
  disabled?: boolean;
  scrollRootRef?: React.RefObject<HTMLDivElement | null>;
}> = ({ children, disabled, scrollRootRef }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(Boolean(disabled));

  useEffect(() => {
    if (disabled) {
      setVisible(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { root: scrollRootRef?.current || null, threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [disabled, scrollRootRef]);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
        transition: disabled
          ? 'none'
          : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1), transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
};

/* ============================================================================
   MAIN COMPONENT — BLUSH INK MONOGRAM WEDDING CARD (T2T-001 FREE)
   ============================================================================ */
export const BlushInkMonogramCardView: React.FC<BlushInkMonogramCardViewProps> = React.memo(
  ({
    card,
    isPreview = false,
    isMobileFrame = false,
    envelopeOpenExternal,
    onEnvelopeOpenChange,
    canvasOverlay,
    blockControls,
    subElementControls,
    guestName,
    scrollContainerRef,
    onSelectImageAsset,
  }) => {
    const { submitRsvp, submitWish, getWishesBySlug } = useWedding();
    const rootRef = useRef<HTMLDivElement | null>(null);
    const rsvpSectionRef = useRef<HTMLElement | null>(null);

    const [reducedMotion, setReducedMotion] = useState(false);
    useEffect(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }, []);

    const isEditing = Boolean(
      isPreview &&
        (blockControls?.enabled ||
          subElementControls?.enabled ||
          canvasOverlay?.interactive ||
          onSelectImageAsset)
    );

    // Envelope opening state (3 smooth tactile flat-lay beats — ZERO 3D distortion!)
    const [openPhase, setOpenPhase] = useState<
      'sealed' | 'unsealing' | 'extracting' | 'dissolving' | 'open'
    >(() => (envelopeOpenExternal ? 'open' : 'sealed'));
    const openTimersRef = useRef<number[]>([]);
    const isOpen = openPhase === 'open';
    const isUnsealing =
      openPhase === 'unsealing' || openPhase === 'extracting' || openPhase === 'dissolving';
    const isExtracting = openPhase === 'extracting' || openPhase === 'dissolving';
    const isDissolving = openPhase === 'dissolving';

    const clearOpenTimers = useCallback(() => {
      openTimersRef.current.forEach((id) => window.clearTimeout(id));
      openTimersRef.current = [];
    }, []);

    useEffect(() => {
      return () => clearOpenTimers();
    }, [clearOpenTimers]);

    useEffect(() => {
      if (envelopeOpenExternal === undefined) return;
      clearOpenTimers();
      setOpenPhase(envelopeOpenExternal ? 'open' : 'sealed');
    }, [envelopeOpenExternal, clearOpenTimers]);

    // Fonts (ensure Cormorant Garamond, Great Vibes, Playfair Display, Be Vietnam Pro are loaded)
    const customScriptFontId = card.customDesign?.scriptFontFamily || card.customDesign?.fontFamily;
    const customBodyFontId = card.customDesign?.bodyFontFamily;
    useEffect(() => {
      ensureCardFontLoaded(customScriptFontId);
      ensureCardFontLoaded(customBodyFontId);
    }, [customScriptFontId, customBodyFontId]);

    const serifFont =
      resolveCardFontCss(customBodyFontId) ||
      '"Cormorant Garamond", "Playfair Display", Georgia, serif';
    const scriptFont =
      resolveCardFontCss(customScriptFontId) ||
      '"Great Vibes", "Dancing Script", cursive';

    // Couple & Event Data (100% live-synced to card prop)
    const groomFull = card.groom?.fullName?.trim() || 'Hoàng Công Vinh';
    const brideFull = card.bride?.fullName?.trim() || 'Nguyễn Hồng Hạnh';
    const groomShort = card.groom?.shortName?.trim() || 'Công Vinh';
    const brideShort = card.bride?.shortName?.trim() || 'Hồng Hạnh';
    const groomInitial = extractInitial(groomShort, 'V');
    const brideInitial = extractInitial(brideShort, 'H');
    const effectiveGuestName = (guestName || '').trim();

    const featuredEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
    const ceremonyEvent = card.events?.[0] || featuredEvent;
    const banquetEvent =
      card.events && card.events.length > 1
        ? card.events[card.events.length - 1]
        : featuredEvent;

    const dateParts = useMemo(() => {
      const fallbackYmd =
        parseVietnameseDateToYmd(featuredEvent?.date || '') ||
        parseVietnameseDateToYmd(card.weddingDateDisplay) ||
        '2027-09-14';
      const parsed = extractYmdHmFromIso(card.targetIsoDate, fallbackYmd, card.weddingTimeDisplay || '18:00');
      const [yrNum, moNum, dyNum] = parsed.ymd.split('-').map((n) => parseInt(n, 10));
      const year = yrNum || 2027;
      const month = moNum || 9;
      const day = dyNum || 14;
      const dt = new Date(year, month - 1, day);
      const weekdayNames = [
        'Chủ Nhật',
        'Thứ Hai',
        'Thứ Ba',
        'Thứ Tư',
        'Thứ Năm',
        'Thứ Sáu',
        'Thứ Bảy',
      ];
      return {
        year,
        month,
        day,
        dayPadded: String(day).padStart(2, '0'),
        monthPadded: String(month).padStart(2, '0'),
        weekday: weekdayNames[dt.getDay()] || 'Chủ Nhật',
        dotStamp: `${String(day).padStart(2, '0')} . ${String(month).padStart(2, '0')} . ${year}`,
      };
    }, [card.targetIsoDate, card.weddingDateDisplay, card.weddingTimeDisplay, featuredEvent?.date]);

    const calendarCells = useMemo(
      () => buildMonthGrid(dateParts.year, dateParts.month - 1),
      [dateParts.year, dateParts.month]
    );

    const banquetTime = banquetEvent?.time || card.weddingTimeDisplay || '18:00';
    const ceremonyTime = ceremonyEvent?.time || '09:00';
    const venueName =
      banquetEvent?.venueName || 'Trung Tâm Tiệc Cưới The Adora Grand View — Sảnh Ruby';
    const venueAddress =
      banquetEvent?.address || '421 Ngô Gia Tự, Phường 9, Quận 5, TP. Hồ Chí Minh';
    const venueMapUrl = sanitizeExternalUrl(
      banquetEvent?.mapUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueName} ${venueAddress}`)}`
    );

    const heroPhoto = card.heroPhotoUrl || DEFAULT_BLUSH_GALLERY[0];
    const galleryPhotos = useMemo(() => {
      const src = Array.isArray(card.gallery)
        ? card.gallery.filter((u) => typeof u === 'string' && u.trim().length > 0)
        : [];
      const merged = [...src];
      for (const fallback of DEFAULT_BLUSH_GALLERY) {
        if (merged.length >= 6) break;
        if (!merged.includes(fallback)) merged.push(fallback);
      }
      return merged.slice(0, 6);
    }, [card.gallery]);

    // Countdown timer
    const [countdown, setCountdown] = useState({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: false,
    });

    useEffect(() => {
      const update = () => {
        const target = new Date(
          card.targetIsoDate || `${dateParts.year}-${dateParts.monthPadded}-${dateParts.dayPadded}T18:00:00+07:00`
        ).getTime();
        const diff = target - Date.now();
        if (!Number.isFinite(diff) || diff <= 0) {
          setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
          return;
        }
        const totalSec = Math.floor(diff / 1000);
        setCountdown({
          days: Math.floor(totalSec / 86400),
          hours: Math.floor((totalSec % 86400) / 3600),
          minutes: Math.floor((totalSec % 3600) / 60),
          seconds: totalSec % 60,
          isPast: false,
        });
      };
      update();
      const id = window.setInterval(update, 1000);
      return () => window.clearInterval(id);
    }, [card.targetIsoDate, dateParts.year, dateParts.monthPadded, dateParts.dayPadded]);

    // Music playback (preserves auto-play on envelope open + Spotify/YouTube/MP3)
    const musicSpec = useMemo(() => resolveMusicPlaybackSpec(card.music), [card.music]);
    const [isMusicPlaying, setIsMusicPlaying] = useState(false);

    useEffect(() => {
      const unsub = musicPlayer.subscribe((playing) => setIsMusicPlaying(playing));
      if (
        !isPreview &&
        card.music?.enabled &&
        musicSpec.source === 'youtube' &&
        musicSpec.youtubeVideoId
      ) {
        musicPlayer.prepare(musicSpec.trackId, undefined, musicSpec.youtubeVideoId, {
          startSeconds: musicSpec.startSeconds,
          endSeconds: musicSpec.endSeconds,
        });
      }
      return () => {
        unsub();
        if (!isPreview) musicPlayer.stop();
      };
    }, [
      isPreview,
      card.music?.enabled,
      musicSpec.source,
      musicSpec.trackId,
      musicSpec.youtubeVideoId,
      musicSpec.startSeconds,
      musicSpec.endSeconds,
    ]);

    const startCardAudio = useCallback(() => {
      if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
        musicPlayer.start(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
          startSeconds: musicSpec.startSeconds,
          endSeconds: musicSpec.endSeconds,
        });
      }
    }, [isPreview, card.music?.enabled, musicSpec]);

    const toggleMusic = () => {
      if (isMusicPlaying) {
        musicPlayer.stop();
      } else {
        startCardAudio();
      }
    };

    // Smooth 3-Beat Tactile Envelope Opening (ZERO 3D distortion!)
    const handleOpenEnvelope = useCallback(() => {
      if (openPhase !== 'sealed') return;
      startCardAudio();
      if (reducedMotion) {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
        return;
      }
      setOpenPhase('unsealing');
      const t1 = window.setTimeout(() => setOpenPhase('extracting'), 440);
      const t2 = window.setTimeout(() => setOpenPhase('dissolving'), 1620);
      const t3 = window.setTimeout(() => {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
      }, 2280);
      openTimersRef.current = [t1, t2, t3];
    }, [openPhase, reducedMotion, startCardAudio, onEnvelopeOpenChange]);

    const handleReplayEnvelope = () => {
      clearOpenTimers();
      setOpenPhase('sealed');
      onEnvelopeOpenChange?.(false);
    };

    // Lightbox & Gift Modal
    const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
    const [giftModalOpen, setGiftModalOpen] = useState(false);

    // Smooth Auto-Scroll (matches all other cards!)
    const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
      enabled: Boolean(isOpen && !isPreview && !isEditing),
      isPreview,
      isPaused: Boolean(lightboxIdx !== null || giftModalOpen),
      speed: card.customDesign?.autoScrollSpeed || 'gentle',
      scrollContainerRef,
      startDelayMs: 950,
    });

    // Direct Studio Text Editing Sync
    const resolvedSubControls: SubElementControls = useMemo(
      () =>
        subElementControls ?? {
          enabled: false,
          selectedSlotId: null,
          overrides: card.customDesign?.subElementOverrides ?? {},
          onSelect: () => {},
          onUpdate: () => {},
          onReset: () => {},
        },
      [subElementControls, card.customDesign?.subElementOverrides]
    );

    const autoTextSyncKey = [
      'blush-ink-monogram',
      card.slug,
      groomFull,
      groomShort,
      brideFull,
      brideShort,
      card.weddingDateDisplay,
      card.weddingTimeDisplay,
      venueName,
      venueAddress,
      card.events?.length || 0,
    ].join('|');
    useAutoTextSync(rootRef, resolvedSubControls.overrides, autoTextSyncKey);

    const wishes = getWishesBySlug(card.slug);

    useEffect(() => {
      if (lightboxIdx === null) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setLightboxIdx(null);
        if (e.key === 'ArrowRight') setLightboxIdx((i) => (i === null ? null : (i + 1) % galleryPhotos.length));
        if (e.key === 'ArrowLeft')
          setLightboxIdx((i) => (i === null ? null : (i - 1 + galleryPhotos.length) % galleryPhotos.length));
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [lightboxIdx, galleryPhotos.length]);

    // RSVP & Wish State
    const [rsvpName, setRsvpName] = useState(effectiveGuestName);
    const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
    const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
    const [rsvpCount, setRsvpCount] = useState(1);
    const [rsvpMessage, setRsvpMessage] = useState('');
    const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
    const [rsvpDone, setRsvpDone] = useState(false);
    const [rsvpError, setRsvpError] = useState<string | null>(null);
    const lastSubmitAtRef = useRef(0);

    const handleSubmitRsvp = async (e: React.FormEvent) => {
      e.preventDefault();
      if (rsvpSubmitting) return;
      const cleanName = rsvpName.trim();
      if (!cleanName) {
        setRsvpError('Vui lòng nhập họ và tên của bạn.');
        return;
      }
      if (Date.now() - lastSubmitAtRef.current < 4000) {
        setRsvpError('Bạn vừa gửi xác nhận, vui lòng đợi vài giây.');
        return;
      }
      setRsvpSubmitting(true);
      setRsvpError(null);
      try {
        await submitRsvp({
          slug: card.slug,
          guestName: cleanName,
          phone: '',
          side: rsvpSide,
          status: rsvpStatus,
          guestCount: rsvpStatus === 'attending' ? Math.max(1, Math.min(20, rsvpCount)) : 0,
          note: rsvpMessage.trim(),
        });
        if (rsvpMessage.trim()) {
          await submitWish({
            slug: card.slug,
            authorName: cleanName,
            relationship: rsvpSide === 'groom' ? 'Khách Nhà Trai' : 'Khách Nhà Gái',
            message: rsvpMessage.trim(),
          });
        }
        lastSubmitAtRef.current = Date.now();
        setRsvpDone(true);
        setRsvpMessage('');
      } catch (err) {
        setRsvpError(err instanceof Error ? err.message : 'Không thể gửi xác nhận lúc này.');
      } finally {
        setRsvpSubmitting(false);
      }
    };

    const handleAddCalendar = () => {
      downloadIcsFile(
        {
          title: `Lễ Thành Hôn ${groomShort} & ${brideShort}`,
          targetIsoDate:
            card.targetIsoDate ||
            `${dateParts.year}-${dateParts.monthPadded}-${dateParts.dayPadded}T18:00:00+07:00`,
          eventTime: banquetTime,
          venueName,
          address: venueAddress,
        },
        card.slug || 'le-thanh-hon'
      );
    };

    const hiddenSections = useMemo(
      () => new Set(card.customDesign?.hiddenSections || []),
      [card.customDesign?.hiddenSections]
    );
    const vipVideoEmbed = useMemo(
      () => parseEmbedVideoUrl(card.customDesign?.vipVideoUrl),
      [card.customDesign?.vipVideoUrl]
    );

    const renderSection = (key: CardSectionKey, label: string, content: React.ReactNode) => {
      if (hiddenSections.has(key) && !blockControls?.enabled) return null;
      return (
        <InteractiveSectionBlock
          key={key}
          blockId={key}
          label={label}
          transform={card.customDesign?.sectionTransforms?.[key]}
          controls={blockControls}
          allowReorder
        >
          {content}
        </InteractiveSectionBlock>
      );
    };

    const timelineItems = useMemo(() => {
      if (Array.isArray(card.timeline) && card.timeline.length > 0) {
        return card.timeline.slice(0, 4);
      }
      return [
        { id: 't1', time: '17:30', title: 'Đón Khách & Chụp Ảnh Lưu Niệm' },
        { id: 't2', time: '18:30', title: 'Nghi Lễ Thành Hôn & Trao Nhẫn' },
        { id: 't3', time: '19:00', title: 'Khai Tiệc Rượu Chung Vui' },
        { id: 't4', time: '20:15', title: 'Giao Lưu Âm Nhạc & Chúc Phúc' },
      ];
    }, [card.timeline]);

    const timelineIconKinds: Array<'camera' | 'rings' | 'banquet' | 'heart'> = [
      'camera',
      'rings',
      'banquet',
      'heart',
    ];

    return (
      <div
        ref={rootRef}
        data-studio-card-root="true"
        style={{
          backgroundColor: '#FBF4F3',
          backgroundImage: `url("${BLUSH_PAPER_BG}")`,
          backgroundSize: '100% auto',
          backgroundRepeat: 'repeat-y',
          backgroundPosition: 'top center',
          fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, sans-serif',
          color: '#2B2122',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame ? 'max-w-full' : 'max-w-[448px] shadow-[0_28px_72px_-24px_rgba(92,32,42,0.28)]'
        } ${!isOpen ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'}`}
      >
        <style>{BLUSH_KEYFRAMES}</style>

        {/* Studio Universal Direct Click-to-Edit Text Layer */}
        <UniversalTextEditLayer
          rootRef={rootRef}
          controls={resolvedSubControls}
          syncKey={autoTextSyncKey}
        />

        {/* ====================================================================
            PHOTOREALISTIC FLAT-LAY BLUSH COTTON ENVELOPE ON PLEATED IVORY SILK
            (Exact inspiration from Image 1 — ZERO fake 3D cartoon hinges!)
           ==================================================================== */}
        {!isOpen && (
          <div
            style={{
              opacity: isDissolving ? 0 : 1,
              transition: reducedMotion ? 'none' : 'opacity 640ms cubic-bezier(0.22, 1, 0.36, 1)',
              backgroundColor: '#F4EFEC',
              backgroundImage: `url("${PLEATED_SILK_BG}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
            className={`${
              isMobileFrame ? 'absolute' : 'fixed'
            } inset-0 z-50 mx-auto flex h-full w-full ${
              isMobileFrame ? 'max-w-full' : 'max-w-[448px]'
            } flex-col items-center justify-between overflow-hidden px-5 pb-[max(2.2rem,env(safe-area-inset-bottom))] pt-[max(2.6rem,env(safe-area-inset-top))]`}
          >
            {/* Soft Warm Diffused Morning Window Wash Over Pleated Chiffon */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 80% 65% at 50% 45%, rgba(255,252,251,0.38) 0%, rgba(244,232,232,0.18) 58%, rgba(168,132,138,0.16) 100%)',
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Subtle Sunlit Dust Motes */}
            {!reducedMotion && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                {AMBIENT_DUST.map((d, i) => (
                  <span
                    key={i}
                    style={{
                      left: d.left,
                      top: d.top,
                      width: `${d.size}px`,
                      height: `${d.size}px`,
                      backgroundColor: '#D99EA8',
                      animation: `biFloatDust ${d.dur}s ease-in-out ${d.delay}s infinite`,
                    }}
                    className="absolute rounded-full opacity-45 blur-[0.5px]"
                  />
                ))}
              </div>
            )}

            {/* TOP EDITORIAL HEADER DIRECTLY ON PLEATED SILK */}
            <div
              style={{
                opacity: isUnsealing ? 0 : 1,
                transform: isUnsealing ? 'translate3d(0, -10px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 420ms ease, transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative z-20 flex flex-col items-center text-center"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#7C1921]">
                THE WEDDING INVITATION
              </p>
              <p
                style={{ fontFamily: scriptFont }}
                className="mt-1.5 text-[clamp(26px,7.4vw,34px)] leading-tight text-[#2B2122]"
              >
                <SmartCoupleNames
                  left={groomShort}
                  sep={<span className="text-[0.76em] text-[#7C1921]">&amp;</span>}
                  right={brideShort}
                />
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-0.5 text-[12px] font-semibold tracking-[0.26em] text-[#7A5E62]"
              >
                {dateParts.dotStamp}
              </p>
            </div>

            {/* CENTERPIECE: REAL FLAT-LAY BLUSH COTTON V-FLAP ENVELOPE + EMERGING ARCHED CARD */}
            <div
              role="button"
              tabIndex={0}
              onClick={handleOpenEnvelope}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenEnvelope();
                }
              }}
              aria-label="Chạm vào con dấu Song Hỷ đỏ rượu để mở phong bì thiệp cưới"
              className="group relative z-20 my-auto flex w-full max-w-[338px] cursor-pointer items-center justify-center py-6 focus:outline-none"
            >
              <div
                style={{
                  transform: isExtracting
                    ? 'translate3d(0, 34px, 0)'
                    : 'translate3d(0, 0, 0)',
                  transition: 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative aspect-[1.46/1] w-full overflow-visible"
              >
                {/* LAYER 1: ENVELOPE INNER BACK CAVITY (Soft Blush Cotton Paper) */}
                <div
                  style={{
                    backgroundColor: '#F3E5E5',
                    backgroundImage: `url("${BLUSH_PAPER_BG}")`,
                    backgroundSize: 'cover',
                    boxShadow:
                      '0 22px 44px -16px rgba(84, 42, 48, 0.30), 0 4px 12px rgba(84, 42, 48, 0.10)',
                  }}
                  className="absolute inset-0 rounded-[3px] border border-[#E5D3D3]"
                />

                {/* LAYER 2: CONCEALED ARCHED BLUSH-WATERCOLOR INVITATION CARD
                    (Matches top-center arched card in Image 1 — glides UPWARD smoothly!) */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-[11%] bottom-[6%] top-[-92%] z-20 overflow-hidden"
                >
                  <div
                    style={{
                      backgroundColor: '#FBF5F4',
                      backgroundImage: `url("${BLUSH_PAPER_BG}")`,
                      backgroundSize: 'cover',
                      opacity: isUnsealing ? 1 : 0,
                      transform: isExtracting
                        ? 'translate3d(0, 12%, 0)'
                        : 'translate3d(0, 62%, 0)',
                      boxShadow:
                        '0 16px 34px -12px rgba(88, 36, 44, 0.28), 0 2px 8px rgba(88, 36, 44, 0.08)',
                      transition:
                        'transform 1120ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                    className="relative mx-auto flex h-[84%] w-full flex-col items-center justify-center rounded-t-[130px] rounded-b-[4px] border border-[#E6CFD1] px-4 py-5 text-center"
                  >
                    {/* Subtle Soft Rose Watercolor Halo Behind Monogram */}
                    <div
                      style={{
                        background:
                          'radial-gradient(circle, rgba(238,184,196,0.42) 0%, transparent 70%)',
                      }}
                      className="pointer-events-none absolute left-1/2 top-1/2 h-32 w-32 -translate-x-1/2 -translate-y-1/2 rounded-full"
                    />
                    <p className="relative z-10 text-[7.5px] font-semibold uppercase tracking-[0.28em] text-[#8E6C70]">
                      TRÂN TRỌNG KÍNH MỜI
                    </p>
                    <div className="relative z-10 mt-1 flex items-center justify-center gap-2">
                      <span
                        style={{ fontFamily: serifFont }}
                        className="text-[32px] font-light leading-none text-[#7C1921]"
                      >
                        {groomInitial}
                      </span>
                      <BotanicalMonogramStemSvg className="h-16 w-9" />
                      <span
                        style={{ fontFamily: serifFont }}
                        className="text-[32px] font-light leading-none text-[#7C1921]"
                      >
                        {brideInitial}
                      </span>
                    </div>
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="relative z-10 mt-1 whitespace-nowrap text-[clamp(17px,4.8vw,21px)] leading-tight text-[#2B2122]"
                    >
                      {groomShort} &amp; {brideShort}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="relative z-10 mt-1 text-[10px] font-semibold tracking-[0.24em] text-[#7C1921]"
                    >
                      {dateParts.dotStamp}
                    </p>
                  </div>
                </div>

                {/* LAYER 3: OPAQUE FRONT FOLDED BLUSH COTTON POCKET (Always in front of lower card!) */}
                <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[3px]">
                  {/* Left & Right Diagonal Paper Flaps */}
                  <div
                    style={{
                      backgroundColor: '#F8EFEF',
                      backgroundImage: `url("${BLUSH_PAPER_BG}")`,
                      backgroundSize: 'cover',
                      clipPath: 'polygon(0 0, 50.5% 53%, 0 100%)',
                    }}
                    className="absolute inset-0"
                  />
                  <div
                    style={{
                      backgroundColor: '#F6ECEC',
                      backgroundImage: `url("${BLUSH_PAPER_BG}")`,
                      backgroundSize: 'cover',
                      clipPath: 'polygon(100% 0, 49.5% 53%, 100% 100%)',
                    }}
                    className="absolute inset-0"
                  />
                  {/* Bottom Envelope Fold */}
                  <div
                    style={{
                      backgroundColor: '#FAF2F1',
                      backgroundImage: `url("${BLUSH_PAPER_BG}")`,
                      backgroundSize: 'cover',
                      clipPath: 'polygon(0 100%, 44% 48%, 56% 48%, 100% 100%)',
                    }}
                    className="absolute inset-0"
                  />
                  {/* Crisp Natural Fold Shadow Crease Lines */}
                  <svg
                    viewBox="0 0 340 232"
                    fill="none"
                    className="absolute inset-0 h-full w-full"
                  >
                    <path
                      d="M0 232 L148 112 L192 112 L340 232"
                      stroke="rgba(124, 25, 33, 0.14)"
                      strokeWidth="1.1"
                    />
                    <path
                      d="M0 0 L156 120 M340 0 L184 120"
                      stroke="rgba(124, 25, 33, 0.09)"
                      strokeWidth="1"
                    />
                  </svg>
                </div>

                {/* LAYER 4: POINTED BLUSH COTTON TOP V-FLAP + FINE-LINE FLORAL SKETCH
                    (Pure 2D Flat-Lay Slide Upward — ZERO fake 3D trapezoid flip!) */}
                <div
                  aria-hidden="true"
                  style={{
                    zIndex: isExtracting ? 15 : 36,
                    opacity: isExtracting ? 0 : 1,
                    transform: isExtracting
                      ? 'translate3d(0, -18%, 0)'
                      : 'translate3d(0, 0, 0)',
                    transition:
                      'transform 920ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms ease-out',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute inset-0"
                >
                  <div
                    style={{
                      backgroundColor: '#FCF6F5',
                      backgroundImage: `url("${BLUSH_PAPER_BG}")`,
                      backgroundSize: 'cover',
                      clipPath: 'polygon(0 0, 100% 0, 50% 62%)',
                      filter: 'drop-shadow(0 4px 8px rgba(102, 48, 56, 0.14))',
                    }}
                    className="absolute inset-0 rounded-t-[3px]"
                  />
                  {/* Soft Watercolor Rose Halo & Burgundy Line-Art Blossom Above the Stamp (Exact Image 1!) */}
                  <div
                    style={{
                      background:
                        'radial-gradient(circle, rgba(235,176,188,0.44) 0%, transparent 72%)',
                    }}
                    className="absolute left-1/2 top-[52%] h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full"
                  />
                  <svg
                    viewBox="0 0 340 232"
                    fill="none"
                    className="absolute inset-0 h-full w-full"
                  >
                    <path
                      d="M1 1 L170 144 L339 1"
                      stroke="rgba(124, 25, 33, 0.22)"
                      strokeWidth="1.2"
                    />
                    {/* Fine Burgundy Sketched Rose Petals Peeking Above the Song Hỷ Seal */}
                    <g
                      transform="translate(136, 76)"
                      stroke="#7C1921"
                      strokeWidth="1"
                      strokeOpacity="0.62"
                      strokeLinejoin="round"
                    >
                      <path d="M22 44 C14 34, 14 20, 24 16 C32 13, 38 20, 35 30" />
                      <path d="M35 30 C44 20, 56 24, 54 35 C52 44, 42 46, 34 42" />
                      <path d="M26 24 C28 14, 38 12, 43 20" />
                      <path d="M12 40 C6 34, 6 24, 14 22" />
                      <path d="M54 32 C62 28, 66 36, 58 43" />
                    </g>
                  </svg>
                </div>

                {/* LAYER 5: ICONIC CIRCULAR CRIMSON SONG HỶ (囍) POSTMARK STAMP SEAL (Exact Image 1!) */}
                <div
                  aria-hidden="true"
                  style={{
                    left: '41.5%',
                    top: '61%',
                    opacity: isUnsealing ? 0 : 1,
                    transform: isUnsealing
                      ? 'translate(-50%, -50%) translate3d(0, -16px, 0) scale(1.08) rotate(8deg)'
                      : 'translate(-50%, -50%)',
                    transition:
                      'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease-out 100ms',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute z-40"
                >
                  <div
                    style={{
                      animation:
                        !reducedMotion && !isUnsealing
                          ? 'biSealPulse 3.6s ease-in-out infinite'
                          : undefined,
                    }}
                    className="transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                  >
                    <SongHyPostmarkSealSvg
                      withWaves
                      className="h-[66px] w-[118px] drop-shadow-[0_6px_12px_rgba(124,25,33,0.22)] sm:h-[72px] sm:w-[128px]"
                    />
                  </div>
                </div>

                {/* LAYER 6: INK RIPPLE & WHISPER-LIGHT BLUSH PETAL RELEASE ON UNSEAL */}
                {!reducedMotion && isUnsealing && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-[61%] z-50 h-0 w-0"
                  >
                    <span
                      style={{ animation: 'biInkRipple 680ms ease-out forwards' }}
                      className="absolute -left-8 -top-8 h-16 w-16 rounded-full border border-[#7C1921]/55"
                    />
                    {UNSEAL_PETALS.map((pt, idx) => (
                      <span
                        key={idx}
                        style={
                          {
                            '--dx': pt.dx,
                            '--dy': pt.dy,
                            '--rot': pt.rot,
                            width: `${pt.w}px`,
                            height: `${pt.h}px`,
                            backgroundColor: pt.color,
                            borderRadius: '70% 25% 70% 25%',
                            animation: `biPetalDrift 1080ms cubic-bezier(0.22, 1, 0.36, 1) ${pt.delay}ms forwards`,
                          } as React.CSSProperties
                        }
                        className="absolute -left-1 -top-1"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* BOTTOM PERSONALIZED GUEST SALUTATION & MINIMAL CTA */}
            <div
              style={{
                opacity: isUnsealing ? 0 : 1,
                transform: isUnsealing ? 'translate3d(0, 10px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 360ms ease, transform 420ms ease',
              }}
              className="relative z-20 flex w-full max-w-[300px] flex-col items-center text-center"
            >
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#8E6C70]">
                TRÂN TRỌNG KÍNH MỜI
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-0.5 text-[17px] font-semibold italic text-[#2B2122]"
              >
                {effectiveGuestName || 'Quý Khách & Gia Đình'}
              </p>
              <div className="mt-1 w-44 border-b border-dotted border-[#7C1921]/35" />

              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#7C1921] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FFF9F9] shadow-[0_12px_26px_-10px_rgba(124,25,33,0.48)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#641219] active:scale-[0.98]"
              >
                <span>Chạm Mở Phong Bì Song Hỷ</span>
              </button>
              <p className="mt-2 text-[9px] uppercase tracking-[0.22em] text-[#8E6E72]">
                Chạm con dấu đỏ để mở thiệp mời
              </p>
            </div>
          </div>
        )}

        {/* ====================================================================
            MAIN CONTINUOUS FRAMELESS BLUSH-WATERCOLOR INVITATION BODY
            100% directly on blush-watercolor cotton paper — ZERO boxes!
           ==================================================================== */}
        <main
          aria-hidden={!isOpen}
          style={{
            opacity: isOpen || isDissolving ? 1 : 0,
            transition: reducedMotion ? 'none' : 'opacity 640ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`relative z-10 pb-24 ${
            !isOpen && !isDissolving
              ? 'pointer-events-none invisible select-none'
              : !isOpen
                ? 'pointer-events-none select-none'
                : 'visible'
          }`}
        >
          {/* ------------------------------------------------------------------
              ZONE 1: MONOGRAM V·H + SKETCHED BLOSSOM + ARCHED HERO PORTRAIT
              (Exact visual harmony of top-left & top-center cards in Image 1!)
             ------------------------------------------------------------------ */}
          <InteractiveSectionBlock
            blockId="hero"
            label="Bìa chính & Monogram"
            controls={blockControls}
          >
            <header className="relative overflow-hidden px-6 pb-8 pt-10 text-center">
              {(canvasOverlay || (card.customDesign?.canvasElements?.length ?? 0) > 0) && (
                <CanvasElementsLayer
                  elements={card.customDesign?.canvasElements || []}
                  interactive={Boolean(canvasOverlay?.interactive)}
                  selectedId={canvasOverlay?.selectedId}
                  onSelect={canvasOverlay?.onSelect}
                  onLongPressActivate={canvasOverlay?.onLongPressActivate}
                  onMoveElement={canvasOverlay?.onMoveElement}
                  onResizeElement={canvasOverlay?.onResizeElement}
                  onUpdateElement={canvasOverlay?.onUpdateElement}
                  onDuplicateElement={canvasOverlay?.onDuplicateElement}
                  onDropNewElement={canvasOverlay?.onDropNewElement}
                  onDeleteElement={canvasOverlay?.onDeleteElement}
                />
              )}

              {/* Top Editorial Kicker */}
              <p className="relative z-10 text-[9.5px] font-semibold uppercase tracking-[0.36em] text-[#8E6C70]">
                THE WEDDING INVITATION
              </p>

              {/* Signature Oversized V — Botanical Sketch — H Monogram Over Soft Rose Watercolor Cloud */}
              <div className="relative z-10 mx-auto mt-4 flex max-w-[280px] items-center justify-center">
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(ellipse 68% 58% at 50% 52%, rgba(235,178,190,0.44) 0%, rgba(242,202,210,0.16) 56%, transparent 78%)',
                  }}
                  className="pointer-events-none absolute inset-x-4 -inset-y-2 rounded-full"
                />
                <span
                  style={{ fontFamily: serifFont }}
                  className="relative z-10 text-[clamp(56px,15vw,70px)] font-light leading-none tracking-tight text-[#7C1921]"
                >
                  {groomInitial}
                </span>
                <BotanicalMonogramStemSvg className="relative z-10 -mx-1 h-[126px] w-[72px]" />
                <span
                  style={{ fontFamily: serifFont }}
                  className="relative z-10 text-[clamp(56px,15vw,70px)] font-light leading-none tracking-tight text-[#7C1921]"
                >
                  {brideInitial}
                </span>
              </div>

              {/* Couple Script Names + Dotted Date (Zero Awkward Wrapping!) */}
              <h1
                style={{ fontFamily: scriptFont }}
                className="relative z-10 mt-2 text-[clamp(30px,8.2vw,40px)] font-normal leading-[1.18] text-[#2B2122]"
              >
                <SmartCoupleNames
                  left={groomShort}
                  sep={<span className="text-[0.76em] text-[#7C1921]">&amp;</span>}
                  right={brideShort}
                />
              </h1>

              <p
                style={{ fontFamily: serifFont }}
                className="relative z-10 mt-1.5 text-[14px] font-bold tracking-[0.26em] text-[#2B2122]"
              >
                {dateParts.dotStamp}
              </p>

              {/* Filled Personalized Guest Salutation Line (Never Blank!) */}
              <div className="relative z-10 mx-auto mt-5 max-w-[260px]">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6C70]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[18px] font-semibold italic text-[#7C1921]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>
                <div className="mx-auto mt-1.5 w-full border-b border-dotted border-[#7C1921]/35" />
              </div>

              {/* Arched-Top Couple Hero Portrait (Mirrors Top-Center Arched Card in Image 1!) */}
              <div className="relative z-10 mx-auto mt-8 max-w-[292px]">
                <div
                  data-image-asset="hero"
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    isEditing && onSelectImageAsset
                      ? onSelectImageAsset('hero')
                      : setLightboxIdx(0)
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isEditing && onSelectImageAsset) onSelectImageAsset('hero');
                      else setLightboxIdx(0);
                    }
                  }}
                  className="group relative aspect-[3/3.9] w-full cursor-pointer overflow-hidden rounded-t-[155px] rounded-b-[10px] border border-[#7C1921]/25 p-1.5 shadow-[0_22px_44px_-22px_rgba(104,28,38,0.34)]"
                >
                  <div className="h-full w-full overflow-hidden rounded-t-[147px] rounded-b-[6px] bg-[#F2E3E4]">
                    <img
                      src={heroPhoto}
                      alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                      style={{
                        objectPosition: card.customDesign?.heroImageFocalPoint
                          ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                          : '50% 22%',
                      }}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  {isEditing && onSelectImageAsset && (
                    <span
                      data-studio-chrome="true"
                      className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white"
                    >
                      <Camera className="h-3 w-3" /> Đổi ảnh bìa
                    </span>
                  )}
                </div>
              </div>
            </header>
          </InteractiveSectionBlock>

          <BlushInkDivider />

          {/* ------------------------------------------------------------------
              ZONE 2: BÁO TIN LỄ THÀNH HÔN (EXACT BOTTOM-CENTER CARD IN IMAGE 1!)
              Signature open hairline left-top corner + right burgundy ink sketch
             ------------------------------------------------------------------ */}
          {renderSection(
            'couple',
            'Báo Tin & Hai Gia Đình',
            <BlushInkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-6 py-7">
                {/* Delicate Right-Edge Burgundy Monoline Floral Sketch Over Soft Blush Mist */}
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(circle, rgba(235,176,190,0.32) 0%, transparent 70%)',
                  }}
                  className="pointer-events-none absolute -right-6 top-6 h-52 w-52 rounded-full"
                />
                <MarginBotanicalSketchSvg className="absolute -right-2 top-3 z-0 w-28 opacity-85" />

                {/* Signature Open Top-Left Editorial Hairline Corner (Exact Image 1 bottom-center!) */}
                <div className="relative z-10 border-l border-t border-[#7C1921]/30 pl-5 pt-5">
                  <div className="flex items-center gap-2 text-[#7C1921]">
                    <BespokeBlushLineIcon kind="ceremony" className="h-4 w-4" />
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.28em]">
                      TRÂN TRỌNG BÁO TIN
                    </p>
                  </div>

                  {/* Parents of Both Families Directly on Watercolor Cotton Paper */}
                  <div className="mt-4 space-y-3.5 text-left">
                    <div>
                      <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8E6C70]">
                        Ông Bà Nhà Trai
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-0.5 text-balance text-[clamp(14px,3.8vw,16px)] font-semibold leading-snug text-[#2B2122]"
                      >
                        {card.groom?.fatherName || 'Ông Hoàng Minh Đức'}
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-balance text-[clamp(14px,3.8vw,16px)] font-semibold leading-snug text-[#2B2122]"
                      >
                        {card.groom?.motherName || 'Bà Nguyễn Thị Mai'}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-[#7A6165]">
                        {card.groom?.familyAddress || 'Quận 5, TP. Hồ Chí Minh'}
                      </p>
                    </div>

                    <div className="h-px w-14 bg-[#7C1921]/20" />

                    <div>
                      <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8E6C70]">
                        Ông Bà Nhà Gái
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-0.5 text-balance text-[clamp(14px,3.8vw,16px)] font-semibold leading-snug text-[#2B2122]"
                      >
                        {card.bride?.fatherName || 'Ông Nguyễn Văn Hùng'}
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-balance text-[clamp(14px,3.8vw,16px)] font-semibold leading-snug text-[#2B2122]"
                      >
                        {card.bride?.motherName || 'Bà Lê Thị Thu Hà'}
                      </p>
                      <p className="mt-0.5 text-[10.5px] text-[#7A6165]">
                        {card.bride?.familyAddress || 'Quận 3, TP. Hồ Chí Minh'}
                      </p>
                    </div>
                  </div>

                  {/* Tall Editorial Condensed Serif Couple Full Names */}
                  <div className="mt-6">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7C1921]">
                      LỄ THÀNH HÔN CỦA CON CHÚNG TÔI
                    </p>
                    <h2
                      style={{ fontFamily: serifFont }}
                      className="mt-2 text-balance text-[clamp(23px,6.4vw,30px)] font-semibold uppercase leading-[1.16] tracking-[0.06em] text-[#2B2122]"
                    >
                      {groomFull}
                    </h2>
                    <div className="my-1.5 flex items-center gap-2.5 text-[#7C1921]">
                      <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#8E6C70]">
                        {card.groom?.roleTitle || 'Trưởng Nam'}
                      </span>
                      <BespokeBlushLineIcon kind="rings" className="h-4 w-4" />
                      <span className="text-[9.5px] uppercase tracking-[0.2em] text-[#8E6C70]">
                        {card.bride?.roleTitle || 'Út Nữ'}
                      </span>
                    </div>
                    <h2
                      style={{ fontFamily: serifFont }}
                      className="text-balance text-[clamp(23px,6.4vw,30px)] font-semibold uppercase leading-[1.16] tracking-[0.06em] text-[#2B2122]"
                    >
                      {brideFull}
                    </h2>
                  </div>

                  {/* Open Ceremony Date & Lunar Date Directly on Paper */}
                  <div className="mt-5 border-t border-[#7C1921]/20 pt-3.5 text-left">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6C70]">
                      HÔN LỄ CỬ HÀNH LÚC {ceremonyTime} · {dateParts.weekday.toUpperCase()}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-0.5 text-[21px] font-bold tracking-[0.16em] text-[#7C1921]"
                    >
                      {dateParts.dotStamp}
                    </p>
                    {card.lunarDateDisplay && (
                      <p className="mt-0.5 text-[11.5px] italic text-[#7A6165]">
                        ({card.lunarDateDisplay})
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </BlushInkReveal>
          )}

          <BlushInkDivider />

          {/* ------------------------------------------------------------------
              ZONE 3: ĐẾM NGƯỢC & LỊCH THÁNG THỦY MẶC (100% FRAMELESS!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'countdown',
            'Đếm Ngược & Lịch Ngày Cưới',
            <BlushInkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <div className="flex items-center justify-center gap-2 text-[#7C1921]">
                  <BespokeBlushLineIcon kind="calendar" className="h-4 w-4" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    SAVE THE DATE
                  </p>
                </div>

                {/* Frameless Open Hairline Countdown Row */}
                {countdown.isPast ? (
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="mt-3 text-[28px] text-[#7C1921]"
                  >
                    Ngày hạnh phúc đã đến — Trân trọng đón tiếp!
                  </p>
                ) : (
                  <div className="mx-auto mt-4 grid max-w-[330px] grid-cols-4 divide-x divide-[#7C1921]/20 border-y border-[#7C1921]/25 py-3">
                    {[
                      { val: countdown.days, label: 'Ngày' },
                      { val: countdown.hours, label: 'Giờ' },
                      { val: countdown.minutes, label: 'Phút' },
                      { val: countdown.seconds, label: 'Giây' },
                    ].map((c) => (
                      <div key={c.label} className="flex flex-col items-center px-1">
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-[28px] font-semibold tabular-nums leading-none text-[#7C1921]"
                        >
                          {String(c.val).padStart(2, '0')}
                        </span>
                        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8E6C70]">
                          {c.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Open-Air Month Calendar Directly on Blush Paper (ZERO Calendar Box!) */}
                <div className="mx-auto mt-7 max-w-[320px]">
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[18px] font-semibold uppercase tracking-[0.22em] text-[#2B2122]"
                  >
                    Tháng {dateParts.monthPadded} · {dateParts.year}
                  </p>

                  <div className="mt-3.5 grid grid-cols-7 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8E6C70]">
                    {WEEKDAYS_VI.map((w) => (
                      <span key={w}>{w}</span>
                    ))}
                  </div>

                  <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-[12.5px] font-medium text-[#3A2B2D]">
                    {calendarCells.map((dayNum, idx) => {
                      const isWeddingDay = dayNum === dateParts.day;
                      return (
                        <div
                          key={idx}
                          className="relative flex h-8 items-center justify-center tabular-nums"
                        >
                          {dayNum !== null && (
                            <>
                              {isWeddingDay && (
                                <svg
                                  viewBox="0 0 36 36"
                                  fill="none"
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 m-auto h-8 w-8"
                                >
                                  <path
                                    d="M19 4 C28 4, 33 10, 32 19 C31 27, 25 32, 16 32 C8 32, 4 26, 4 18 C4 10, 11 5, 21 5"
                                    stroke="#7C1921"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              )}
                              <span
                                className={
                                  isWeddingDay
                                    ? 'relative z-10 font-bold text-[#7C1921]'
                                    : ''
                                }
                              >
                                {dayNum}
                              </span>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </BlushInkReveal>
          )}

          <BlushInkDivider />

          {/* ------------------------------------------------------------------
              ZONE 4: THÔNG TIN TIỆC CƯỚI & LỊCH TRÌNH (TOP-CENTER ARCHED CARD!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'events',
            'Địa Điểm & Lịch Trình Tiệc',
            <BlushInkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-6 py-7 text-center">
                {/* Delicate Left-Margin Burgundy Ink Floral Sketch (Exact Image 1 top-center arched card!) */}
                <MarginBotanicalSketchSvg
                  flip
                  className="absolute -left-4 top-8 z-0 w-24 opacity-65"
                />

                <div className="relative z-10 mx-auto max-w-[340px]">
                  <div className="flex items-center justify-center gap-2 text-[#7C1921]">
                    <BespokeBlushLineIcon kind="banquet" className="h-4.5 w-4.5" />
                    <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                      TRÂN TRỌNG KÍNH MỜI DỰ TIỆC
                    </p>
                  </div>

                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-2.5 text-[16px] font-bold tracking-[0.22em] text-[#2B2122]"
                  >
                    {banquetTime} · {dateParts.dotStamp}
                  </p>

                  <h2
                    style={{ fontFamily: serifFont }}
                    className="mt-3 text-balance text-[clamp(22px,6vw,27px)] font-semibold italic leading-snug text-[#7C1921]"
                  >
                    {venueName}
                  </h2>

                  <div className="mt-2 flex items-start justify-center gap-1.5 text-[12px] leading-relaxed text-[#5E4A4D]">
                    <BespokeBlushLineIcon kind="location" className="mt-0.5 h-4 w-4" />
                    <p className="text-balance">{venueAddress}</p>
                  </div>

                  {/* Clean Open-Air Action Buttons */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <a
                      href={venueMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#7C1921] px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#FFF9F9] shadow-xs transition hover:bg-[#641219]"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>Chỉ đường Google Maps</span>
                      <ExternalLink className="h-3 w-3 opacity-75" />
                    </a>
                    <button
                      type="button"
                      onClick={handleAddCalendar}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#7C1921]/45 bg-transparent px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7C1921] transition hover:bg-[#7C1921]/8"
                    >
                      <BespokeBlushLineIcon kind="calendar" className="h-3.5 w-3.5" />
                      <span>Lưu Lịch</span>
                    </button>
                  </div>

                  {/* Frameless Vertical Hairline Timeline Rail With Bespoke SVG Line Icons */}
                  <div className="relative mx-auto mt-8 max-w-[300px] border-t border-[#7C1921]/20 pt-6 text-left">
                    <p className="mb-4 text-center text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6C70]">
                      CHƯƠNG TRÌNH HÔN LỄ
                    </p>
                    <div className="relative space-y-4 pl-7">
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2 left-[11px] top-2 w-px bg-[#7C1921]/25"
                      />
                      {timelineItems.map((item, idx) => (
                        <div key={item.id || idx} className="relative flex items-start gap-3">
                          <span className="absolute -left-7 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#FBF4F3]">
                            <BespokeBlushLineIcon
                              kind={timelineIconKinds[idx % timelineIconKinds.length]}
                              className="h-4 w-4"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              style={{ fontFamily: serifFont }}
                              className="text-[14px] font-bold tracking-[0.14em] text-[#7C1921]"
                            >
                              {item.time}
                            </p>
                            <p className="text-[12.5px] font-medium leading-snug text-[#2B2122]">
                              {item.title}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </BlushInkReveal>
          )}

          <BlushInkDivider />

          {/* ------------------------------------------------------------------
              ZONE 5: CÂU CHUYỆN TÌNH YÊU & ALBUM ẢNH CƯỚI (GAP-FREE 6 PHOTOS)
             ------------------------------------------------------------------ */}
          {renderSection(
            'story',
            'Câu Chuyện Tình Yêu',
            <BlushInkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-6 text-center">
                <div className="flex items-center justify-center gap-2 text-[#7C1921]">
                  <BespokeBlushLineIcon kind="heart" className="h-4 w-4" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    OUR LOVE STORY
                  </p>
                </div>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 text-[30px] leading-snug text-[#7C1921]"
                >
                  {card.loveStoryTitle || 'Viết Tiếp Chuyện Trăm Năm'}
                </p>
                <blockquote className="mx-auto mt-3 max-w-[340px] border-l-2 border-[#7C1921]/45 pl-4 text-left text-[12.5px] italic leading-[1.85] text-[#4E3B3E]">
                  {card.loveStoryText ||
                    'Giữa hàng triệu khoảnh khắc lướt qua, chúng mình chọn dừng lại bên nhau để viết tiếp những ngày bình yên nhất. Sự hiện diện và lời chúc phúc của bạn là món quà trân quý nhất trong ngày chung đôi.'}
                </blockquote>

                {vipVideoEmbed && (
                  <div className="mx-auto mt-5 overflow-hidden rounded-lg border border-[#7C1921]/20">
                    <div className="aspect-video w-full">
                      <iframe
                        title="Video Pre-Wedding"
                        src={vipVideoEmbed}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                  </div>
                )}
              </section>
            </BlushInkReveal>
          )}

          {renderSection(
            'gallery',
            'Album Ảnh Cưới',
            <BlushInkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 py-6 text-center">
                <div className="flex items-center justify-center gap-2 text-[#7C1921]">
                  <BespokeBlushLineIcon kind="camera" className="h-4 w-4" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    ALBUM HẠNH PHÚC
                  </p>
                </div>

                {/* Balanced 6-Photo Editorial Grid (ZERO uneven gaps!) */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {galleryPhotos.map((photoUrl, idx) => (
                    <div
                      key={`${photoUrl}-${idx}`}
                      data-image-asset={`gallery:${idx}`}
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        isEditing && onSelectImageAsset
                          ? onSelectImageAsset(`gallery:${idx}`)
                          : setLightboxIdx(idx)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (isEditing && onSelectImageAsset) onSelectImageAsset(`gallery:${idx}`);
                          else setLightboxIdx(idx);
                        }
                      }}
                      className={`group relative cursor-pointer overflow-hidden bg-[#F0E1E2] ${
                        idx === 0 || idx === 1
                          ? 'aspect-[3/4] rounded-t-[80px] rounded-b-[6px]'
                          : 'aspect-[3/3.8] rounded-[6px]'
                      }`}
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src={photoUrl}
                        alt={`Khoảnh khắc cưới ${idx + 1}`}
                        className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.04]"
                      />
                      {isEditing && onSelectImageAsset && (
                        <span
                          data-studio-chrome="true"
                          className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-semibold text-white"
                        >
                          <Camera className="h-2.5 w-2.5" /> Đổi
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </BlushInkReveal>
          )}

          <BlushInkDivider />

          {/* ------------------------------------------------------------------
              ZONE 6: XÁC NHẬN THAM DỰ (RSVP), LỜI CHÚC & MỪNG CƯỚI SONG HỶ
              100% Underline-Only Frameless Directly on Watercolor Cotton Paper!
             ------------------------------------------------------------------ */}
          {renderSection(
            'rsvp',
            'Xác Nhận Tham Dự & Lời Chúc',
            <BlushInkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section ref={rsvpSectionRef} className="relative px-6 py-7 text-center">
                <div className="flex items-center justify-center gap-2 text-[#7C1921]">
                  <BespokeBlushLineIcon kind="rsvp" className="h-4 w-4" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    XÁC NHẬN THAM DỰ &amp; LỜI CHÚC
                  </p>
                </div>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mx-auto mt-1.5 max-w-[320px] text-[14px] italic text-[#5E4A4D]"
                >
                  Sự hiện diện của bạn là niềm vinh hạnh lớn lao của gia đình chúng tôi.
                </p>

                {rsvpDone ? (
                  <div className="mx-auto mt-5 max-w-[330px] border-y border-[#7C1921]/30 py-4 text-center">
                    <CheckCircle2 className="mx-auto h-6 w-6 text-[#7C1921]" />
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-[16px] font-semibold text-[#7C1921]"
                    >
                      Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!
                    </p>
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="mt-2 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6C70] underline underline-offset-4 hover:text-[#7C1921]"
                    >
                      Gửi thêm lời chúc khác
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmitRsvp}
                    className="mx-auto mt-5 max-w-[330px] space-y-4 text-left"
                  >
                    <div>
                      <input
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tên của bạn hoặc gia đình..."
                        className="w-full border-0 border-b border-[#7C1921]/35 bg-transparent px-1 py-2 text-[13px] text-[#2B2122] outline-none placeholder:text-[#9A7E82] focus:border-[#7C1921]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpSide('groom')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'groom'
                            ? 'border-[#7C1921] bg-[#7C1921] text-white'
                            : 'border-[#7C1921]/35 text-[#6D4D51] hover:border-[#7C1921]'
                        }`}
                      >
                        Khách Nhà Trai
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpSide('bride')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'bride'
                            ? 'border-[#7C1921] bg-[#7C1921] text-white'
                            : 'border-[#7C1921]/35 text-[#6D4D51] hover:border-[#7C1921]'
                        }`}
                      >
                        Khách Nhà Gái
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('attending')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpStatus === 'attending'
                            ? 'border-[#7C1921] bg-[#7C1921]/12 text-[#7C1921]'
                            : 'border-[#7C1921]/25 text-[#6D4D51]'
                        }`}
                      >
                        Sẽ Tham Dự
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#7C1921] bg-[#7C1921]/12 text-[#7C1921]'
                            : 'border-[#7C1921]/25 text-[#6D4D51]'
                        }`}
                      >
                        Gửi Lời Chúc
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between border-b border-[#7C1921]/25 pb-2 text-[12px] text-[#5E4A4D]">
                        <span>Số lượng người tham dự:</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#7C1921]/40 text-sm font-bold text-[#7C1921]"
                          >
                            −
                          </button>
                          <span className="w-5 text-center font-bold tabular-nums text-[#2B2122]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#7C1921]/40 text-sm font-bold text-[#7C1921]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}

                    <div>
                      <textarea
                        rows={2}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Gửi lời chúc phúc tới cô dâu & chú rể..."
                        className="w-full resize-none border-0 border-b border-[#7C1921]/35 bg-transparent px-1 py-2 text-[13px] text-[#2B2122] outline-none placeholder:text-[#9A7E82] focus:border-[#7C1921]"
                      />
                    </div>

                    {rsvpError && (
                      <p className="text-[11.5px] font-medium text-[#B91C1C]">{rsvpError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7C1921] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FFF9F9] shadow-sm transition hover:bg-[#641219] disabled:opacity-60"
                    >
                      <PenLine className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>
                )}

                {/* Frameless Recent Wishes Feed */}
                {wishes.length > 0 && (
                  <div className="mx-auto mt-7 max-w-[330px] divide-y divide-[#7C1921]/15 border-t border-[#7C1921]/20 text-left">
                    {wishes.slice(0, 6).map((w) => (
                      <div key={w.id} className="py-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[14px] font-bold text-[#7C1921]"
                          >
                            {w.authorName}
                          </p>
                          <span className="text-[10px] text-[#9A7E82]">
                            {formatRelativeDateVi(w.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] leading-relaxed text-[#4E3B3E]">
                          {w.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </BlushInkReveal>
          )}

          {/* Mừng Cưới VietQR — Crimson Song Hỷ Circular Stamp Trigger (NO bulky box!) */}
          {renderSection(
            'gift',
            'Hộp Mừng Cưới (VietQR)',
            <BlushInkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-6 text-center">
                <div className="flex items-center justify-center gap-2 text-[#7C1921]">
                  <BespokeBlushLineIcon kind="gift" className="h-4 w-4" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    GỬI MỪNG HỶ &amp; CHÚC PHÚC
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="group mx-auto mt-4 flex cursor-pointer flex-col items-center focus:outline-none"
                >
                  <SongHyPostmarkSealSvg
                    withWaves={false}
                    className="h-20 w-20 drop-shadow-[0_8px_16px_rgba(124,25,33,0.18)] transition duration-300 group-hover:scale-105"
                  />
                  <span className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#7C1921]/55 px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#7C1921] transition group-hover:bg-[#7C1921] group-hover:text-white">
                    <BespokeBlushLineIcon kind="gift" className="h-3.5 w-3.5" />
                    <span>Mở Mã QR Mừng Cưới</span>
                  </span>
                </button>
              </section>
            </BlushInkReveal>
          )}

          {/* FOOTER */}
          <footer className="relative z-10 mt-4 px-6 pb-8 pt-6 text-center">
            <BlushInkDivider className="mb-5" />
            <p
              style={{ fontFamily: scriptFont }}
              className="text-[32px] leading-tight text-[#7C1921]"
            >
              Thank You!
            </p>
            <p
              style={{ fontFamily: serifFont }}
              className="mt-1 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#4E3B3E]"
            >
              {groomShort} &amp; {brideShort} · {dateParts.dotStamp}
            </p>

            {!isEditing && (
              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8E6C70] transition hover:text-[#7C1921]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại mở phong bì</span>
              </button>
            )}

            {!card.hideBranding && (
              <p className="mt-4 text-[10px] tracking-[0.16em] text-[#9C8084]">
                Thiết kế bởi Thiệp 2T
              </p>
            )}
          </footer>
        </main>

        {/* FLOATING COMPACT MUSIC & AUTO-SCROLL CONTROLS (when open) */}
        {isOpen && !isEditing && (
          <div
            data-studio-ignore="true"
            className={`${
              isMobileFrame ? 'sticky bottom-4' : 'fixed bottom-5'
            } right-4 z-40 ml-auto mr-4 flex w-fit items-center gap-2`}
          >
            <CompactAutoScrollButton
              isAutoScrolling={isAutoScrolling}
              onToggle={toggleAutoScroll}
              variant="ivory-gold"
            />
            {card.music?.enabled && musicSpec.source !== 'spotify' && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Phát nhạc nền'}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#7C1921]/35 bg-[#FBF4F3]/92 text-[#7C1921] shadow-md backdrop-blur-md transition hover:scale-105"
              >
                {isMusicPlaying ? (
                  <Music className="h-4 w-4 animate-pulse" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        )}

        {/* FULLSCREEN PHOTO LIGHTBOX */}
        {lightboxIdx !== null && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Đóng ảnh"
              className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length);
              }}
              aria-label="Ảnh trước"
              className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <img
              src={galleryPhotos[lightboxIdx]}
              alt={`Ảnh cưới ${lightboxIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[84vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length);
              }}
              aria-label="Ảnh tiếp theo"
              className="absolute right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* DIGITAL GIFT / VIETQR MODAL */}
        {giftModalOpen && (
          <Suspense fallback={null}>
            <DigitalGiftModal
              isOpen={giftModalOpen}
              onClose={() => setGiftModalOpen(false)}
              bankGroom={card.bankGroom}
              bankBride={card.bankBride}
              groomShortName={groomShort}
              brideShortName={brideShort}
              themeId={card.themeId}
            />
          </Suspense>
        )}
      </div>
    );
  }
);

BlushInkMonogramCardView.displayName = 'BlushInkMonogramCardView';
