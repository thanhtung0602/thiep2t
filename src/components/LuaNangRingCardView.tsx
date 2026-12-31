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
import { isCatalogDemoCard, shouldShowWatermark } from '../utils/vipRules';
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
import { OfficialSpotifyDock } from './OfficialSpotifyDock';
import { SmartCoupleNames } from './SmartCoupleNames';
import { resolveCardVisualTokens } from './ThemeTokens';
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';
import { WeddingGalleryCarousel } from './WeddingGalleryCarousel';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface LuaNangRingCardViewProps {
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

const SOLITAIRE_RING_RGBA = '/images/lua-nang-ring/solitaire-diamond-ring-rgba.webp';
const SOLITAIRE_RING_CROWN_RGBA = '/images/lua-nang-ring/solitaire-ring-crown-rgba.webp';
const SOLITAIRE_RING_BACK_RGBA = '/images/lua-nang-ring/solitaire-ring-back-rgba.webp';
const SOLITAIRE_RING_CIRCLE_RGBA = '/images/lua-nang-ring/solitaire-ring-circle-rgba.webp';
const LUA_NANG_SILK_BG = '/images/lua-nang-ring/lua-nang-silk-seamless-v2.webp';
const SUNLIT_DRAPE_BG = '/images/save-our-date-pearl/sunlit-linen-drape.webp';

const DEFAULT_LUA_NANG_GALLERY = [
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
];

const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const LUA_NANG_KEYFRAMES = `
@keyframes lnRingOrbit3D {
  0%   { transform: translate3d(0, 0, 0) rotateX(10deg) rotateY(-24deg) rotateZ(-4deg); }
  25%  { transform: translate3d(0, -5px, 0) rotateX(18deg) rotateY(4deg) rotateZ(1deg); }
  50%  { transform: translate3d(0, -2px, 0) rotateX(12deg) rotateY(26deg) rotateZ(4deg); }
  75%  { transform: translate3d(0, -6px, 0) rotateX(20deg) rotateY(-4deg) rotateZ(-1deg); }
  100% { transform: translate3d(0, 0, 0) rotateX(10deg) rotateY(-24deg) rotateZ(-4deg); }
}
@keyframes lnRingOpenPirouette {
  0%   { transform: translate3d(0, 0, 0) rotateX(12deg) rotateY(0deg) rotateZ(0deg) scale(1); }
  28%  { transform: translate3d(0, -22px, 0) rotateX(24deg) rotateY(155deg) rotateZ(-10deg) scale(1.06); }
  68%  { transform: translate3d(0, -148px, 0) rotateX(16deg) rotateY(325deg) rotateZ(6deg) scale(0.76); }
  100% { transform: translate3d(0, -195px, 0) rotateX(8deg) rotateY(360deg) rotateZ(0deg) scale(0.68); }
}
@keyframes lnDiamondSparkle {
  0%, 100% { opacity: 0.25; transform: scale(0.62) rotate(0deg); }
  45% { opacity: 1; transform: scale(1.2) rotate(32deg); }
  68% { opacity: 0.42; transform: scale(0.84) rotate(48deg); }
}
@keyframes lnDiamondSparkleIce {
  0%, 100% { opacity: 0.15; transform: scale(0.5) rotate(18deg); }
  55% { opacity: 0.92; transform: scale(1.12) rotate(58deg); }
  78% { opacity: 0.3; transform: scale(0.72) rotate(72deg); }
}
@keyframes lnPrismFlare {
  0% { transform: scale(0.42); opacity: 0.88; }
  100% { transform: scale(2.4); opacity: 0; }
}
@keyframes lnSparkDrift {
  0% { transform: translate3d(0, 0, 0) scale(0.4) rotate(0deg); opacity: 0; }
  22% { opacity: 0.92; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.88) rotate(var(--rot)); opacity: 0; }
}
@keyframes lnSunDust {
  0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.18; }
  50% { transform: translate3d(4px, -10px, 0); opacity: 0.62; }
}
`;

const UNSEAL_SPARKS = [
  { dx: '-88px', dy: '-58px', rot: '-38deg', w: 7, h: 7, color: '#FFFDF7', delay: 15 },
  { dx: '90px', dy: '-54px', rot: '44deg', w: 6, h: 6, color: '#F0D59C', delay: 35 },
  { dx: '-104px', dy: '14px', rot: '-60deg', w: 8, h: 5, color: '#F6E4C2', delay: 60 },
  { dx: '102px', dy: '18px', rot: '54deg', w: 8, h: 5, color: '#DFBA76', delay: 50 },
  { dx: '-64px', dy: '74px', rot: '-28deg', w: 6, h: 4, color: '#FFF9EC', delay: 85 },
  { dx: '68px', dy: '76px', rot: '34deg', w: 7, h: 4, color: '#E8C688', delay: 95 },
  { dx: '-24px', dy: '-88px', rot: '-16deg', w: 5, h: 5, color: '#FFFFFF', delay: 25 },
  { dx: '28px', dy: '-84px', rot: '22deg', w: 5, h: 5, color: '#F5DEC0', delay: 55 },
  { dx: '-76px', dy: '-14px', rot: '-24deg', w: 5, h: 5, color: '#EED3A1', delay: 105 },
  { dx: '78px', dy: '-12px', rot: '28deg', w: 5, h: 5, color: '#FFFBF0', delay: 115 },
];

const AMBIENT_SUN_DUST = [
  { left: '14%', top: '16%', size: 4, dur: 5.1, delay: 0.2 },
  { left: '84%', top: '20%', size: 4, dur: 5.6, delay: 0.8 },
  { left: '18%', top: '74%', size: 3.5, dur: 5.0, delay: 1.2 },
  { left: '80%', top: '76%', size: 4, dur: 4.8, delay: 0.5 },
];

type RingPathMode = 'margin-right' | 'margin-left' | 'soft-right' | 'soft-left' | 'direct';

interface RingWaypointConfig {
  dockId: string;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  offsetY?: number;
  calmIdle?: boolean;
  /** Path shape when gliding OUT of this dock to the next dock (margin-* hugs outer silk rail so photos are NEVER covered!) */
  pathMode: RingPathMode;
  /** Extra 360° pirouette turn performed while gliding out of this dock to the next */
  spinOutDeg: number;
}

const RING_WAYPOINT_CONFIGS: RingWaypointConfig[] = [
  { dockId: 'hero', rotX: 8, rotY: 0, rotZ: 0, scale: 1.04, pathMode: 'margin-right', spinOutDeg: 0 },
  { dockId: 'couple', rotX: 14, rotY: -18, rotZ: -2, scale: 0.9, pathMode: 'soft-left', spinOutDeg: 360 },
  { dockId: 'story', rotX: 18, rotY: 20, rotZ: 3, scale: 0.86, pathMode: 'margin-left', spinOutDeg: 0 },
  { dockId: 'countdown', rotX: 14, rotY: -16, rotZ: -2, scale: 0.86, pathMode: 'direct', spinOutDeg: 0 },
  // Flies directly onto the exact wedding date cell in the calendar & morphs into an upright circular diamond ring encircling the date!
  {
    dockId: 'calendar-day',
    rotX: 0,
    rotY: 0,
    rotZ: 0,
    scale: 0.9,
    offsetY: 0,
    calmIdle: true,
    pathMode: 'soft-left',
    spinOutDeg: -360,
  },
  { dockId: 'events', rotX: 18, rotY: 20, rotZ: 2, scale: 0.86, pathMode: 'soft-right', spinOutDeg: 0 },
  { dockId: 'gallery', rotX: 14, rotY: -18, rotZ: -2, scale: 0.86, pathMode: 'margin-right', spinOutDeg: 0 },
  { dockId: 'rsvp', rotX: 16, rotY: 18, rotZ: 2, scale: 0.86, pathMode: 'soft-left', spinOutDeg: 360 },
  { dockId: 'footer', rotX: 10, rotY: 0, rotZ: 0, scale: 1.12, pathMode: 'direct', spinOutDeg: 0 },
];

interface MeasuredRingPoint {
  dockId: string;
  x: number;
  y: number;
  rotX: number;
  rotY: number;
  rotZ: number;
  scale: number;
  calmIdle: boolean;
  pathMode: RingPathMode;
  spinOutDeg: number;
}

function buildMonthGrid(year: number, monthIndex0: number): Array<number | null> {
  const firstDay = new Date(year, monthIndex0, 1).getDay();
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
   PURE INLINE VECTOR SUNLIT-GOLD ICONS (ZERO square boxes!)
   ============================================================================ */
const LuaNangLineIcon: React.FC<{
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
    | 'sun';
  className?: string;
}> = ({ kind, className = 'h-4 w-4' }) => {
  const shared = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.25,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: `shrink-0 ${className}`,
  };

  if (kind === 'sun') {
    return (
      <svg {...shared}>
        <circle cx="12" cy="12" r="3.8" />
        <path d="M12 3 V5.5 M12 18.5 V21 M3 12 H5.5 M18.5 12 H21 M5.6 5.6 L7.4 7.4 M16.6 16.6 L18.4 18.4 M18.4 5.6 L16.6 7.4 M7.4 16.6 L5.6 18.4" />
      </svg>
    );
  }
  if (kind === 'rings') {
    return (
      <svg {...shared}>
        <circle cx="9.2" cy="14" r="5" />
        <circle cx="15" cy="14" r="5" />
        <path d="M9.2 9 L7.5 6.4 L9.2 4.6 L10.9 6.4 Z" />
      </svg>
    );
  }
  if (kind === 'ceremony') {
    return (
      <svg {...shared}>
        <path d="M5 20 V11 A7 7 0 0 1 19 11 V20" />
        <path d="M3 20 H21" />
        <path d="M12 7.6 C12 7.6, 9.7 5.8, 9.7 4.4 A1.3 1.3 0 0 1 12 3.6 A1.3 1.3 0 0 1 14.3 4.4 C14.3 5.8, 12 7.6, 12 7.6 Z" />
        <path d="M9.2 20 V13.8 A2.8 2.8 0 0 1 14.8 13.8 V20" />
      </svg>
    );
  }
  if (kind === 'banquet') {
    return (
      <svg {...shared}>
        <path d="M7 4 L5.9 10.2 A2.6 2.6 0 0 0 10.9 11.2 L9.5 4 Z" />
        <path d="M8.3 12.6 V19.5 M6.3 19.5 H10.3" />
        <path d="M17 4 L18.1 10.2 A2.6 2.6 0 0 1 13.1 11.2 L14.5 4 Z" />
        <path d="M15.7 12.6 V19.5 M13.7 19.5 H17.7" />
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
        <path d="M12 16.5 C12 16.5, 9.3 14.5, 9.3 12.9 A1.55 1.55 0 0 1 12 11.9 A1.55 1.55 0 0 1 14.7 12.9 C14.7 14.5, 12 16.5, 12 16.5 Z" />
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
        <circle cx="12" cy="13" r="3.1" />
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
  return (
    <svg {...shared}>
      <path d="M12 19.5 C12 19.5, 4.5 14.5, 4.5 9.2 A4.1 4.1 0 0 1 12 6.8 A4.1 4.1 0 0 1 19.5 9.2 C19.5 14.5, 12 19.5, 12 19.5 Z" />
    </svg>
  );
};

/** 4-Point Diamond Prism Star Glint (Pure SVG, zero square box!) */
const DiamondStarGlintSvg: React.FC<{ className?: string; tint?: string }> = ({
  className = 'h-6 w-6',
  tint = '#FFFFFF',
}) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <path
      d="M16 1 L18.4 13.6 L31 16 L18.4 18.4 L16 31 L13.6 18.4 L1 16 L13.6 13.6 Z"
      fill={tint}
    />
    <circle cx="16" cy="16" r="3.2" fill="#FFFDF4" />
  </svg>
);

/**
 * Volumetric Multi-Layer 3D Solitaire Diamond Ring Assembly:
 * - 5 extruded metallic platinum depth slices (true physical band thickness when turning!)
 * - Photorealistic reverse platinum gallery face (visible during full 360° pirouette spins!)
 * - Elevated 6-prong solitaire diamond crown projected forward at translateZ(+7.5px) for true 3D parallax!
 * - Dual reactive diamond prism fire sparkles (warm champagne + cool ice facet fire)
 */
const SolitaireRing3DAssembly: React.FC<{
  reducedMotion?: boolean;
  glintRef?: React.RefObject<HTMLDivElement>;
  iceGlintRef?: React.RefObject<HTMLDivElement>;
  glintSizeClass?: string;
}> = ({ reducedMotion = false, glintRef, iceGlintRef, glintSizeClass = 'h-5 w-5' }) => (
  <div
    style={{ transformStyle: 'preserve-3d' }}
    className="relative h-full w-full select-none"
  >
    {/* Reverse Platinum Gallery Face (revealed smoothly during 360° 3D spins!) */}
    <img
      src={SOLITAIRE_RING_BACK_RGBA}
      alt=""
      draggable={false}
      style={{
        transform: 'translateZ(-5px) rotateY(180deg)',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
    />

    {/* Volumetric Platinum Extrusion Slices (gives authentic solid metallic thickness on oblique turns!) */}
    {[-4, -2.5, -1, 0.5, 1.8].map((zPx, idx) => (
      <img
        key={zPx}
        src={SOLITAIRE_RING_RGBA}
        alt=""
        draggable={false}
        style={{
          transform: `translateZ(${zPx}px)`,
          filter: `brightness(${0.74 + idx * 0.055}) contrast(1.08) saturate(0.75)`,
        }}
        className="pointer-events-none absolute inset-0 h-full w-full object-contain"
      />
    ))}

    {/* Front Master Photorealistic Solitaire Ring */}
    <img
      src={SOLITAIRE_RING_RGBA}
      alt=""
      draggable={false}
      style={{
        transform: 'translateZ(2.6px)',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
      }}
      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
    />

    {/* Elevated 6-Prong Solitaire Diamond Crown Layer (Physical 3D Z-Parallax!) */}
    <img
      src={SOLITAIRE_RING_CROWN_RGBA}
      alt=""
      draggable={false}
      style={{
        transform: 'translateZ(7.5px)',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        filter: 'drop-shadow(0 2px 4px rgba(255,255,255,0.45))',
      }}
      className="pointer-events-none absolute inset-0 h-full w-full object-contain"
    />

    {/* Primary Warm White-Gold Diamond Facet Fire */}
    <div
      ref={glintRef}
      style={{
        transform: 'translate(-50%, -50%) translateZ(9.5px)',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        animation: reducedMotion ? 'none' : 'lnDiamondSparkle 2.7s ease-in-out infinite',
      }}
      className="pointer-events-none absolute left-[43%] top-[18%]"
    >
      <DiamondStarGlintSvg
        className={`${glintSizeClass} drop-shadow-[0_0_8px_rgba(255,252,240,0.95)]`}
        tint="#FFFFFF"
      />
    </div>

    {/* Secondary Cool Crystalline Facet Sparkle */}
    <div
      ref={iceGlintRef}
      style={{
        transform: 'translate(-50%, -50%) translateZ(9.5px)',
        backfaceVisibility: 'hidden',
        WebkitBackfaceVisibility: 'hidden',
        animation: reducedMotion ? 'none' : 'lnDiamondSparkleIce 3.3s ease-in-out 0.9s infinite',
      }}
      className="pointer-events-none absolute left-[55%] top-[27%]"
    >
      <DiamondStarGlintSvg
        className="h-3.5 w-3.5 drop-shadow-[0_0_6px_rgba(216,236,255,0.9)]"
        tint="#EAF5FF"
      />
    </div>
  </div>
);

/**
 * Refined Self-Sufficient Jewel Pedestal Sanctuary (NO hollow dashed wireframe circle!).
 * Looks like an intentional haute-couture gold hairline divider even when the ring is away,
 * and cradles the solitaire diamond ring dead-center when docked!
 */
const RingSanctuaryDock: React.FC<{
  dockId: string;
  heightClass?: string;
  leftLabel?: string;
  rightLabel?: string;
  className?: string;
}> = ({ dockId, heightClass = 'h-[72px]', leftLabel, rightLabel, className = '' }) => (
  <div
    className={`relative mx-auto flex w-full max-w-[300px] items-center justify-center gap-3 ${heightClass} ${className}`}
  >
    <div className="flex flex-1 items-center justify-end gap-2">
      {leftLabel && (
        <span className="whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.22em] text-[#9A7847]">
          {leftLabel}
        </span>
      )}
      <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C8A262]/45 to-[#C8A262]/70" />
    </div>

    <div
      data-ring-dock={dockId}
      aria-hidden="true"
      className="relative flex h-[64px] w-[72px] shrink-0 items-center justify-center"
    >
      {/* Subtle sunlit pillow glow + tiny 4-point star jewel marker */}
      <span
        style={{
          background:
            'radial-gradient(circle, rgba(255,252,244,0.88) 0%, rgba(226,196,144,0.18) 54%, transparent 74%)',
        }}
        className="pointer-events-none absolute inset-0 rounded-full"
      />
      <svg viewBox="0 0 18 18" fill="none" className="relative h-3 w-3 text-[#C8A262]/65">
        <path
          d="M9 1 L10.6 7.4 L17 9 L10.6 10.6 L9 17 L7.4 10.6 L1 9 L7.4 7.4 Z"
          stroke="currentColor"
          strokeWidth="1.05"
        />
      </svg>
    </div>

    <div className="flex flex-1 items-center justify-start gap-2">
      <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C8A262]/45 to-[#C8A262]/70" />
      {rightLabel && (
        <span className="whitespace-nowrap text-[9px] font-medium uppercase tracking-[0.22em] text-[#9A7847]">
          {rightLabel}
        </span>
      )}
    </div>
  </div>
);

const LuaNangReveal: React.FC<{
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
   MAIN COMPONENT — LỤA NẮNG & NHẪN KIM CƯƠNG DU HÀNH (T2T-001 FREE)
   ============================================================================ */
export const LuaNangRingCardView: React.FC<LuaNangRingCardViewProps> = React.memo(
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
    const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();
    useEffect(() => {
      if (!isPreview && card.slug) {
        void syncCardFeedback(card.slug);
      }
    }, [isPreview, card.slug, syncCardFeedback]);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const travelingRingRef = useRef<HTMLDivElement | null>(null);
    const ring3DInnerRef = useRef<HTMLDivElement>(null);
    const ringCircleRef = useRef<HTMLDivElement>(null);
    const ringGlowRef = useRef<HTMLDivElement>(null);
    const ringShadowRef = useRef<HTMLDivElement>(null);
    const ringGlintRef = useRef<HTMLDivElement>(null);
    const ringIceGlintRef = useRef<HTMLDivElement>(null);
    const ringEngineRemeasureRef = useRef<(() => void) | null>(null);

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

    // 3-Stage Opening Ritual with Continuous Solitaire Diamond Ring Flight
    const [openPhase, setOpenPhase] = useState<'sealed' | 'unsealing' | 'flying' | 'open'>(() =>
      envelopeOpenExternal ? 'open' : 'sealed'
    );
    const openTimersRef = useRef<number[]>([]);
    const isOpen = openPhase === 'open';
    const isUnsealing = openPhase === 'unsealing' || openPhase === 'flying';
    const isFlying = openPhase === 'flying';

    const clearOpenTimers = useCallback(() => {
      openTimersRef.current.forEach((id) => window.clearTimeout(id));
      openTimersRef.current = [];
    }, []);

    useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

    useEffect(() => {
      if (envelopeOpenExternal === undefined) return;
      clearOpenTimers();
      setOpenPhase(envelopeOpenExternal ? 'open' : 'sealed');
    }, [envelopeOpenExternal, clearOpenTimers]);

    // Fonts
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
      resolveCardFontCss(customScriptFontId) || '"Great Vibes", "Dancing Script", cursive';

    const isDemo = isCatalogDemoCard(card, undefined, isPreview);
    // Couple & Event Data (neutral fallback on customer cards)
    const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Nguyễn Hoàng Nam' : 'Chú Rể');
    const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Lê Khánh Vy' : 'Cô Dâu');
    const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Hoàng Nam' : 'Chú Rể');
    const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Khánh Vy' : 'Cô Dâu');
    const effectiveGuestName =
      (guestName || '').trim() ||
      (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');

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
        '2027-11-21';
      const parsed = extractYmdHmFromIso(
        card.targetIsoDate,
        fallbackYmd,
        card.weddingTimeDisplay || '18:00'
      );
      const [yrNum, moNum, dyNum] = parsed.ymd.split('-').map((n) => parseInt(n, 10));
      const year = yrNum || 2027;
      const month = moNum || 11;
      const day = dyNum || 21;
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
        dotStamp: `${String(day).padStart(2, '0')} · ${String(month).padStart(2, '0')} · ${year}`,
      };
    }, [card.targetIsoDate, card.weddingDateDisplay, card.weddingTimeDisplay, featuredEvent?.date]);

    const calendarCells = useMemo(
      () => buildMonthGrid(dateParts.year, dateParts.month - 1),
      [dateParts.year, dateParts.month]
    );

    const banquetTime = banquetEvent?.time || card.weddingTimeDisplay || '18:00';
    const ceremonyTime = ceremonyEvent?.time || '09:00';
    const venueName =
      banquetEvent?.venueName?.trim() || (isDemo ? 'GEM CENTER SAIGON — Sảnh Solis' : '');
    const venueAddress =
      banquetEvent?.address?.trim() ||
      (isDemo ? '08 Nguyễn Bỉnh Khiêm, Phường Đa Kao, Quận 1, TP. Hồ Chí Minh' : '');
    const venueMapUrl = sanitizeExternalUrl(
      banquetEvent?.mapUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueName} ${venueAddress}`)}`
    );

    const heroPhoto = card.heroPhotoUrl?.trim() || DEFAULT_LUA_NANG_GALLERY[0];
    const galleryEntries = useMemo(() => {
      const raw = Array.isArray(card.gallery) ? card.gallery : [];
      const userEntries: Array<{ url: string; rawIdx: number }> = [];
      raw.forEach((u, idx) => {
        if (typeof u === 'string' && u.trim().length > 0) {
          userEntries.push({ url: u.trim(), rawIdx: idx });
        }
      });
      if (userEntries.length > 0) {
        return userEntries;
      }
      return isDemo ? DEFAULT_LUA_NANG_GALLERY.map((url, idx) => ({ url, rawIdx: idx })) : [];
    }, [card.gallery, isDemo]);

    const galleryPhotos = useMemo(
      () => galleryEntries.map((item) => item.url),
      [galleryEntries]
    );

    const hasCustomGalleryDesign = Boolean(
      (card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto') ||
        (card.customDesign?.galleryPhotoShape && card.customDesign.galleryPhotoShape !== 'auto') ||
        (card.customDesign?.galleryTransition && card.customDesign.galleryTransition !== 'auto')
    );

    const lightboxPhotos = useMemo(() => {
      const list = [heroPhoto];
      for (const url of galleryPhotos) {
        if (!list.includes(url)) list.push(url);
      }
      return list;
    }, [heroPhoto, galleryPhotos]);

    const storyDiptychSlots = useMemo(() => {
      if (galleryEntries.length >= 3) {
        return [
          {
            key: 'story-1',
            url: galleryEntries[1].url,
            asset: `gallery:${galleryEntries[1].rawIdx}` as const,
            alt: 'Khoảnh khắc tình yêu 1',
          },
          {
            key: 'story-2',
            url: galleryEntries[2].url,
            asset: `gallery:${galleryEntries[2].rawIdx}` as const,
            alt: 'Khoảnh khắc tình yêu 2',
          },
        ];
      }
      if (galleryEntries.length === 2) {
        return [
          {
            key: 'story-1',
            url: galleryEntries[0].url,
            asset: `gallery:${galleryEntries[0].rawIdx}` as const,
            alt: 'Khoảnh khắc tình yêu 1',
          },
          {
            key: 'story-2',
            url: galleryEntries[1].url,
            asset: `gallery:${galleryEntries[1].rawIdx}` as const,
            alt: 'Khoảnh khắc tình yêu 2',
          },
        ];
      }
      const only = galleryEntries[0];
      return [
        {
          key: 'story-1',
          url: only ? only.url : heroPhoto,
          asset: only ? (`gallery:${only.rawIdx}` as const) : ('hero' as const),
          alt: 'Khoảnh khắc tình yêu 1',
        },
        {
          key: 'story-2',
          url: heroPhoto,
          asset: 'hero' as const,
          alt: 'Khoảnh khắc tình yêu 2',
        },
      ];
    }, [galleryEntries, heroPhoto]);

    const resolveGalleryFocalPosition = useCallback(
      (url: string, isHeroSlot = false) => {
        if (isHeroSlot) {
          const hp = card.customDesign?.heroImageFocalPoint;
          return hp ? `${hp.x}% ${hp.y}%` : '50% 22%';
        }
        const fp = card.customDesign?.galleryImageFocalPoints?.[url];
        return fp ? `${fp.x}% ${fp.y}%` : '50% 20%';
      },
      [card.customDesign?.galleryImageFocalPoints, card.customDesign?.heroImageFocalPoint]
    );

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
          card.targetIsoDate ||
            `${dateParts.year}-${dateParts.monthPadded}-${dateParts.dayPadded}T18:00:00+07:00`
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

    // Music playback
    const musicSpec = useMemo(() => resolveMusicPlaybackSpec(card.music), [card.music]);
    const [isMusicPlaying, setIsMusicPlaying] = useState(false);

    useEffect(() => {
      const unsub = musicPlayer.subscribe((playing) => setIsMusicPlaying(playing));
      if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
        musicPlayer.prepare(
          musicSpec.trackId,
          musicSpec.customAudioUrl,
          musicSpec.youtubeVideoId,
          {
            startSeconds: musicSpec.startSeconds,
            endSeconds: musicSpec.endSeconds,
          }
        );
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
      musicSpec.customAudioUrl,
      musicSpec.youtubeVideoId,
      musicSpec.startSeconds,
      musicSpec.endSeconds,
    ]);

    const startCardAudio = useCallback(() => {
      if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
        musicPlayer.unlockAudioContext();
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

    // Lightbox & Gift Modal
    const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
    const [giftModalOpen, setGiftModalOpen] = useState(false);

    // Smooth Auto-Scroll
    const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
      enabled: Boolean(isOpen && !isPreview && !isEditing),
      isPreview,
      isPaused: Boolean(lightboxIdx !== null || giftModalOpen),
      speed: card.customDesign?.autoScrollSpeed || 'gentle',
      scrollContainerRef,
      startDelayMs: 950,
    });

    // Opening Ritual: Ring Sparkles & Flies Smoothly Into Hero Jewel Sanctuary
    const handleOpenEnvelope = useCallback(() => {
      if (openPhase !== 'sealed') return;
      startCardAudio();
      if (reducedMotion) {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
        return;
      }
      setOpenPhase('unsealing');
      const t1 = window.setTimeout(() => setOpenPhase('flying'), 380);
      const t2 = window.setTimeout(() => {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
      }, 1360);
      openTimersRef.current = [t1, t2];
    }, [openPhase, reducedMotion, startCardAudio, onEnvelopeOpenChange]);

    const handleReplayEnvelope = () => {
      clearOpenTimers();
      if (scrollContainerRef?.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } else if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
      setOpenPhase('sealed');
      onEnvelopeOpenChange?.(false);
    };

    // =========================================================================
    // PIXEL-EXACT 120FPS 3D MULTI-ANGLE TRAVELING DIAMOND RING ENGINE
    // - scrollY = 0     -> LOCKED DEAD-CENTER in Hero Dock #0
    // - Photo sections  -> Cubic Bezier hugs outer silk margin (NEVER covers photos!)
    // - Calendar day    -> Swoops straight onto the exact wedding date cell (e.g. 20/21)!
    // - Volumetric 3D   -> Raised diamond crown + 5 platinum depth slices + reverse face
    // =========================================================================
    useEffect(() => {
      if (!isOpen) return;
      const rootEl = rootRef.current;
      const ringEl = travelingRingRef.current;
      const innerEl = ring3DInnerRef.current;
      if (!rootEl || !ringEl || !innerEl) return;

      let waypoints: MeasuredRingPoint[] = [];
      let scrollAnchors: number[] = [];
      let rafId: number | null = null;
      let startTs = performance.now();

      const cur = {
        x: 224,
        y: 100,
        rotX: 8,
        rotY: 0,
        rotZ: 0,
        scale: 1.04,
        idleWeight: 1,
        circleMorph: 0,
        initialized: false,
      };
      const target = {
        x: 224,
        y: 100,
        rotX: 8,
        rotY: 0,
        rotZ: 0,
        scale: 1.04,
        idleWeight: 1,
        circleMorph: 0,
      };

      const getScrollContainer = (): HTMLElement | null => {
        const sc = scrollContainerRef?.current;
        if (sc && sc.scrollHeight > sc.clientHeight + 24) {
          return sc;
        }
        return null;
      };

      const computeScrollAnchors = (pts: MeasuredRingPoint[], rootRect: DOMRect) => {
        if (pts.length === 0) return [];
        const sc = getScrollContainer();
        const scrollTop = sc ? sc.scrollTop : window.scrollY;
        const scTop = sc ? sc.getBoundingClientRect().top : 0;
        const viewportH = sc ? sc.clientHeight : window.innerHeight;
        const maxScroll = Math.max(
          1,
          sc
            ? sc.scrollHeight - sc.clientHeight
            : Math.max(document.documentElement.scrollHeight, document.body.scrollHeight) -
                window.innerHeight
        );

        const cardTopInScroll = Math.max(0, rootRect.top - scTop + scrollTop);
        const anchors = new Array<number>(pts.length);
        anchors[0] = cardTopInScroll;

        if (pts.length === 1) return anchors;

        const lastIdx = pts.length - 1;
        const idealLast = cardTopInScroll + pts[lastIdx].y - viewportH * 0.56;
        anchors[lastIdx] = Math.max(
          anchors[0] + pts.length * 16,
          Math.min(maxScroll, idealLast)
        );

        for (let i = 1; i < lastIdx; i++) {
          const focalFraction = pts[i].dockId === 'calendar-day' ? 0.52 : 0.4;
          const ideal = cardTopInScroll + pts[i].y - viewportH * focalFraction;
          const minAllowed = anchors[i - 1] + 20;
          const maxAllowed = anchors[lastIdx] - 20 * (lastIdx - i);
          anchors[i] = Math.max(minAllowed, Math.min(maxAllowed, ideal));
        }

        return anchors;
      };

      const measureWaypoints = () => {
        const rootRect = rootEl.getBoundingClientRect();
        if (rootRect.width <= 0) return;

        const measured: MeasuredRingPoint[] = [];
        for (const cfg of RING_WAYPOINT_CONFIGS) {
          const dock = rootEl.querySelector(
            `[data-ring-dock="${cfg.dockId}"]`
          ) as HTMLElement | null;
          if (!dock) continue;
          const dr = dock.getBoundingClientRect();
          measured.push({
            dockId: cfg.dockId,
            x: dr.left - rootRect.left + dr.width / 2,
            y: dr.top - rootRect.top + dr.height / 2 + (cfg.offsetY || 0),
            rotX: cfg.rotX,
            rotY: cfg.rotY,
            rotZ: cfg.rotZ,
            scale: cfg.scale,
            calmIdle: Boolean(cfg.calmIdle),
            pathMode: cfg.pathMode,
            spinOutDeg: cfg.spinOutDeg,
          });
        }
        waypoints = measured;
        scrollAnchors = computeScrollAnchors(measured, rootRect);
      };

      const computeTargetFromScroll = () => {
        if (waypoints.length === 0) return;
        const sc = getScrollContainer();
        const scrollTop = sc ? sc.scrollTop : window.scrollY;
        const rootWidth = rootEl.getBoundingClientRect().width || 448;

        if (scrollTop <= scrollAnchors[0] + 1 || waypoints.length === 1) {
          target.x = waypoints[0].x;
          target.y = waypoints[0].y;
          target.rotX = waypoints[0].rotX;
          target.rotY = waypoints[0].rotY;
          target.rotZ = waypoints[0].rotZ;
          target.scale = waypoints[0].scale;
          target.idleWeight = waypoints[0].calmIdle ? 0 : 1;
          target.circleMorph = waypoints[0].dockId === 'calendar-day' ? 1 : 0;
          return;
        }

        const lastIdx = waypoints.length - 1;
        if (scrollTop >= scrollAnchors[lastIdx] - 1) {
          let totalSpins = 0;
          for (let i = 0; i < lastIdx; i++) totalSpins += waypoints[i].spinOutDeg;
          target.x = waypoints[lastIdx].x;
          target.y = waypoints[lastIdx].y;
          target.rotX = waypoints[lastIdx].rotX;
          target.rotY = waypoints[lastIdx].rotY + totalSpins;
          target.rotZ = waypoints[lastIdx].rotZ;
          target.scale = waypoints[lastIdx].scale;
          target.idleWeight = waypoints[lastIdx].calmIdle ? 0 : 1;
          target.circleMorph = waypoints[lastIdx].dockId === 'calendar-day' ? 1 : 0;
          return;
        }

        let segIdx = 0;
        for (let i = 0; i < lastIdx; i++) {
          if (scrollTop >= scrollAnchors[i] && scrollTop <= scrollAnchors[i + 1]) {
            segIdx = i;
            break;
          }
        }

        let priorSpins = 0;
        for (let i = 0; i < segIdx; i++) priorSpins += waypoints[i].spinOutDeg;

        const a = waypoints[segIdx];
        const b = waypoints[segIdx + 1];
        const span = Math.max(1, scrollAnchors[segIdx + 1] - scrollAnchors[segIdx]);
        const rawT = Math.max(0, Math.min(1, (scrollTop - scrollAnchors[segIdx]) / span));

        // Gentle dwell at sanctuaries (extra-clear dwell when landing on calendar wedding day!)
        const dwellEdge = a.dockId === 'calendar-day' || b.dockId === 'calendar-day' ? 0.1 : 0.06;
        const activeT = Math.max(0, Math.min(1, (rawT - dwellEdge) / (1 - dwellEdge * 2)));
        const e = activeT * activeT * activeT * (activeT * (activeT * 6 - 15) + 10);
        const u = 1 - e;

        // Cubic Bezier curve: margin-* segments hug the outer open silk rail so photos are NEVER covered!
        let c1x = a.x;
        let c2x = b.x;
        const c1y = a.y + (b.y - a.y) * 0.24;
        const c2y = a.y + (b.y - a.y) * 0.76;
        let bankSign = 0;
        let isMarginHug = false;

        if (a.pathMode === 'margin-right') {
          const railX = rootWidth - 26;
          c1x = railX;
          c2x = railX;
          bankSign = 1;
          isMarginHug = true;
        } else if (a.pathMode === 'margin-left') {
          const railX = 26;
          c1x = railX;
          c2x = railX;
          bankSign = -1;
          isMarginHug = true;
        } else if (a.pathMode === 'soft-right') {
          const railX = Math.min(rootWidth - 36, (a.x + b.x) * 0.5 + Math.min(82, rootWidth * 0.2));
          c1x = railX;
          c2x = railX;
          bankSign = 1;
        } else if (a.pathMode === 'soft-left') {
          const railX = Math.max(36, (a.x + b.x) * 0.5 - Math.min(82, rootWidth * 0.2));
          c1x = railX;
          c2x = railX;
          bankSign = -1;
        }

        const bezX =
          u * u * u * a.x + 3 * u * u * e * c1x + 3 * u * e * e * c2x + e * e * e * b.x;
        const bezY =
          u * u * u * a.y + 3 * u * u * e * c1y + 3 * u * e * e * c2y + e * e * e * b.y;

        const arcPulse = Math.sin(e * Math.PI);
        const bankYaw = arcPulse * bankSign * (isMarginHug ? 42 : 28);
        const bankPitch = arcPulse * 12;
        const bankRoll = arcPulse * bankSign * 12;
        const segSpin = a.spinOutDeg * e;

        // Gracefully slim down along photo margins so the ring looks like a delicate floating jewel!
        const marginScaleDip = isMarginHug ? arcPulse * 0.3 : arcPulse * 0.08;

        target.x = bezX;
        target.y = bezY;
        target.rotX = a.rotX + (b.rotX - a.rotX) * e + bankPitch;
        target.rotY = priorSpins + a.rotY + (b.rotY - a.rotY) * e + bankYaw + segSpin;
        target.rotZ = a.rotZ + (b.rotZ - a.rotZ) * e + bankRoll;
        target.scale = Math.max(0.56, a.scale + (b.scale - a.scale) * e - marginScaleDip);
        const wA = a.calmIdle ? 0 : 1;
        const wB = b.calmIdle ? 0 : 1;
        target.idleWeight = wA + (wB - wA) * e;
        // Smoothly morph into the upright crystal-clear circular diamond ring when docking onto the calendar wedding day!
        if (b.dockId === 'calendar-day') {
          target.circleMorph = Math.max(0, Math.min(1, (e - 0.35) / 0.65));
        } else if (a.dockId === 'calendar-day') {
          target.circleMorph = Math.max(0, Math.min(1, 1 - e / 0.55));
        } else {
          target.circleMorph = 0;
        }
      };

      const applyTransform = (nowMs: number) => {
        const sec = (nowMs - startTs) * 0.001;
        const m = Math.max(0, Math.min(1, cur.circleMorph));
        const iw = cur.idleWeight * (1 - m);
        const idleFloatY = reducedMotion ? 0 : Math.sin(sec * 1.55) * 3.0 * iw;
        const idleYaw = reducedMotion ? 0 : Math.sin(sec * 1.05) * 21 * iw;
        const idlePitch = reducedMotion ? 0 : Math.cos(sec * 0.82) * 8.5 * iw;
        const idleRoll = reducedMotion ? 0 : Math.sin(sec * 0.92) * 3.2 * iw;

        const finalX = cur.x;
        const finalY = cur.y + idleFloatY;
        const finalRotX = cur.rotX + idlePitch;
        const finalRotY = cur.rotY + idleYaw;
        const finalRotZ = cur.rotZ + idleRoll;

        ringEl.style.transform = `translate3d(${finalX.toFixed(2)}px, ${finalY.toFixed(2)}px, 0) translate(-50%, -50%) scale(${cur.scale.toFixed(3)})`;
        innerEl.style.transform = `perspective(700px) rotateX(${finalRotX.toFixed(2)}deg) rotateY(${finalRotY.toFixed(2)}deg) rotateZ(${finalRotZ.toFixed(2)}deg)`;
        innerEl.style.opacity = String(1 - m);

        if (ringCircleRef.current) {
          ringCircleRef.current.style.opacity = String(m);
          const circleScale = 0.86 + m * 0.14;
          ringCircleRef.current.style.transform = `translate(-50%, -58.3%) scale(${circleScale.toFixed(3)})`;
        }

        if (ringGlowRef.current) {
          ringGlowRef.current.style.opacity = String(1 - m);
        }

        if (ringShadowRef.current) {
          const radY = (finalRotY * Math.PI) / 180;
          const cosAbs = Math.abs(Math.cos(radY));
          const shadowScaleX = 0.42 + cosAbs * 0.58;
          const shadowShiftX = Math.sin(radY) * 8;
          const liftFactor = 1 - idleFloatY * 0.025;
          ringShadowRef.current.style.transform = `translate3d(${shadowShiftX.toFixed(1)}px, 0, 0) scaleX(${(shadowScaleX * liftFactor).toFixed(3)}) scaleY(${liftFactor.toFixed(3)})`;
          ringShadowRef.current.style.opacity = String((0.22 + cosAbs * 0.14) * (1 - m * 0.85));
        }

        const velocity = Math.min(
          1,
          (Math.hypot(target.x - cur.x, target.y - cur.y) + Math.abs(target.rotY - cur.rotY) * 0.4) /
            28
        );
        if (ringGlintRef.current) {
          ringGlintRef.current.style.opacity = String(0.46 + velocity * 0.54);
        }
        if (ringIceGlintRef.current) {
          ringIceGlintRef.current.style.opacity = String(0.32 + velocity * 0.68);
        }
      };

      let disposed = false;
      const tick = (nowMs: number) => {
        if (disposed) return;
        rafId = null;
        computeTargetFromScroll();
        if (!cur.initialized || reducedMotion) {
          cur.x = target.x;
          cur.y = target.y;
          cur.rotX = target.rotX;
          cur.rotY = target.rotY;
          cur.rotZ = target.rotZ;
          cur.scale = target.scale;
          cur.idleWeight = target.idleWeight;
          cur.circleMorph = target.circleMorph;
          cur.initialized = true;
          applyTransform(nowMs);
          return;
        }

        const damp = 0.135;
        cur.x += (target.x - cur.x) * damp;
        cur.y += (target.y - cur.y) * damp;
        cur.rotX += (target.rotX - cur.rotX) * damp;
        cur.rotY += (target.rotY - cur.rotY) * damp;
        cur.rotZ += (target.rotZ - cur.rotZ) * damp;
        cur.scale += (target.scale - cur.scale) * damp;
        cur.idleWeight += (target.idleWeight - cur.idleWeight) * damp;
        cur.circleMorph += (target.circleMorph - cur.circleMorph) * 0.18;
        applyTransform(nowMs);

        if (!document.hidden) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      const ensureLoop = () => {
        if (disposed) return;
        if (reducedMotion) {
          computeTargetFromScroll();
          cur.x = target.x;
          cur.y = target.y;
          cur.rotX = target.rotX;
          cur.rotY = target.rotY;
          cur.rotZ = target.rotZ;
          cur.scale = target.scale;
          cur.idleWeight = target.idleWeight;
          cur.circleMorph = target.circleMorph;
          cur.initialized = true;
          applyTransform(performance.now());
          return;
        }
        if (rafId === null && !document.hidden) {
          rafId = window.requestAnimationFrame(tick);
        }
      };

      const snapSync = () => {
        measureWaypoints();
        computeTargetFromScroll();
        cur.x = target.x;
        cur.y = target.y;
        cur.rotX = target.rotX;
        cur.rotY = target.rotY;
        cur.rotZ = target.rotZ;
        cur.scale = target.scale;
        cur.idleWeight = target.idleWeight;
        cur.circleMorph = target.circleMorph;
        cur.initialized = true;
        applyTransform(performance.now());
        ensureLoop();
      };

      ringEngineRemeasureRef.current = () => {
        measureWaypoints();
        ensureLoop();
      };

      const onScroll = () => ensureLoop();
      const onResize = () => {
        measureWaypoints();
        ensureLoop();
      };
      const onVisibility = () => {
        if (!document.hidden) {
          startTs = performance.now();
          ensureLoop();
        } else if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
      };

      snapSync();

      const settle1 = window.setTimeout(() => {
        measureWaypoints();
        ensureLoop();
      }, 280);
      const settle2 = window.setTimeout(() => {
        measureWaypoints();
        ensureLoop();
      }, 900);

      let fontsCancelled = false;
      if (typeof document !== 'undefined' && document.fonts?.ready) {
        document.fonts.ready.then(() => {
          if (!fontsCancelled) {
            measureWaypoints();
            ensureLoop();
          }
        });
      }

      const sc = scrollContainerRef?.current;
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      document.addEventListener('visibilitychange', onVisibility);
      sc?.addEventListener('scroll', onScroll, { passive: true });

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          measureWaypoints();
          ensureLoop();
        });
        ro.observe(rootEl);
      }

      return () => {
        disposed = true;
        fontsCancelled = true;
        ringEngineRemeasureRef.current = null;
        window.clearTimeout(settle1);
        window.clearTimeout(settle2);
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        document.removeEventListener('visibilitychange', onVisibility);
        sc?.removeEventListener('scroll', onScroll);
        ro?.disconnect();
      };
    }, [
      isOpen,
      reducedMotion,
      scrollContainerRef,
      card.customDesign?.hiddenSections,
      dateParts.day,
      dateParts.month,
      dateParts.year,
      galleryEntries.length,
      heroPhoto,
    ]);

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
      'lua-nang-ring',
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
        if (e.key === 'ArrowRight')
          setLightboxIdx((i) => (i === null ? null : (i + 1) % lightboxPhotos.length));
        if (e.key === 'ArrowLeft')
          setLightboxIdx((i) =>
            i === null ? null : (i - 1 + lightboxPhotos.length) % lightboxPhotos.length
          );
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [lightboxIdx, lightboxPhotos.length]);

    // RSVP & Wish State
    const [rsvpName, setRsvpName] = useState(effectiveGuestName);
    const seededGuestNameRef = useRef(effectiveGuestName);
    useEffect(() => {
      if (effectiveGuestName && effectiveGuestName !== seededGuestNameRef.current) {
        seededGuestNameRef.current = effectiveGuestName;
        setRsvpName((prev) => (prev.trim() ? prev : effectiveGuestName));
      }
    }, [effectiveGuestName]);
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
      () => (card.isVip ? parseEmbedVideoUrl(card.customDesign?.vipVideoUrl) : null),
      [card.isVip, card.customDesign?.vipVideoUrl]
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
        { id: 't2', time: '18:30', title: 'Nghi Lễ Trao Nhẫn & Hẹn Ước' },
        { id: 't3', time: '19:00', title: 'Khai Tiệc Rượu Chung Vui' },
        { id: 't4', time: '20:30', title: 'Âm Nhạc & Chúc Phúc Trăm Năm' },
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
        className={
          isMobileFrame
            ? 'w-full'
            : 'min-h-[100dvh] w-full bg-gradient-to-b from-[#EDE1CE] via-[#F3E9DA] to-[#EAE0CE]'
        }
      >
        <div
          ref={rootRef}
          data-studio-card-root="true"
          onClickCapture={(e) => {
            if (!isEditing || !onSelectImageAsset) return;
            const targetEl = e.target instanceof Element ? e.target : null;
            if (!targetEl) return;
            const explicitAssetEl = targetEl.closest('[data-image-asset]') as HTMLElement | null;
            if (!explicitAssetEl) return;
            const rawAsset = explicitAssetEl.dataset.imageAsset;
            if (
              rawAsset === 'hero' ||
              rawAsset === 'groom-avatar' ||
              rawAsset === 'bride-avatar' ||
              (rawAsset && rawAsset.startsWith('gallery:'))
            ) {
              e.preventDefault();
              e.stopPropagation();
              onSelectImageAsset(
                rawAsset as 'hero' | 'groom-avatar' | 'bride-avatar' | `gallery:${number}`
              );
            }
          }}
          style={{
            backgroundColor: '#FAF2E6',
            backgroundImage: `url("${LUA_NANG_SILK_BG}")`,
            backgroundSize: '320px 320px',
            backgroundRepeat: 'repeat',
            backgroundPosition: 'top center',
            fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, sans-serif',
            color: '#3D2B1D',
          }}
          className={`relative mx-auto w-full overflow-x-clip ${
            isMobileFrame
              ? 'max-w-full'
              : 'max-w-[448px] shadow-[0_32px_90px_-24px_rgba(92,62,32,0.28)]'
          } ${!isOpen ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'}`}
        >
        <style>{LUA_NANG_KEYFRAMES}</style>

        {/* Subtle Haute-Couture Continuous Inner Hairline Border (No boxes — pure fine-art stationery sheet!) */}
        {isOpen && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-2.5 z-[4] border border-[#C8A262]/28"
          />
        )}

        {/* Warm Sunlit Diagonal Light Wash at Top Hero */}
        {isOpen && (
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(ellipse 92% 440px at 18% 0%, rgba(255,253,247,0.72) 0%, rgba(255,248,236,0.24) 52%, transparent 78%)',
            }}
            className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[520px]"
          />
        )}

        {/* Studio Universal Direct Click-to-Edit Text Layer */}
        <UniversalTextEditLayer
          rootRef={rootRef}
          controls={resolvedSubControls}
          syncKey={autoTextSyncKey}
        />

        {/* ====================================================================
            OPENING RITUAL: SUNLIT SILK VEIL & THE TRAVELING SOLITAIRE DIAMOND RING
           ==================================================================== */}
        {!isOpen && (
          <div
            style={{
              opacity: isFlying ? 0 : 1,
              transition: reducedMotion
                ? 'none'
                : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1) 340ms',
              backgroundColor: '#F6E8D4',
              backgroundImage: `url("${SUNLIT_DRAPE_BG}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
            className={`${
              isMobileFrame ? 'absolute' : 'fixed'
            } inset-0 z-50 mx-auto flex h-full w-full ${
              isMobileFrame ? 'max-w-full' : 'max-w-[448px]'
            } flex-col items-center justify-between overflow-hidden px-6 pb-[max(2.2rem,env(safe-area-inset-bottom))] pt-[max(2.6rem,env(safe-area-inset-top))]`}
          >
            {/* Warm Champagne Sunlit Silk Overlay */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 84% 68% at 50% 44%, rgba(255,250,240,0.62) 0%, rgba(246,232,210,0.48) 56%, rgba(214,184,142,0.34) 100%)',
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Two Parting Sunlit Silk Drape Panels */}
            <div
              aria-hidden="true"
              style={{
                transform: isFlying ? 'translate3d(-104%, 0, 0)' : 'translate3d(0, 0, 0)',
                transition: 'transform 980ms cubic-bezier(0.22, 1, 0.36, 1)',
                background:
                  'linear-gradient(90deg, rgba(250,242,230,0.94) 0%, rgba(252,246,237,0.74) 86%, rgba(235,214,182,0.52) 100%)',
                borderRight: '1px solid rgba(196, 158, 94, 0.32)',
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2"
            />
            <div
              aria-hidden="true"
              style={{
                transform: isFlying ? 'translate3d(104%, 0, 0)' : 'translate3d(0, 0, 0)',
                transition: 'transform 980ms cubic-bezier(0.22, 1, 0.36, 1)',
                background:
                  'linear-gradient(270deg, rgba(250,242,230,0.94) 0%, rgba(252,246,237,0.74) 86%, rgba(235,214,182,0.52) 100%)',
                borderLeft: '1px solid rgba(196, 158, 94, 0.32)',
              }}
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-1/2"
            />

            {/* Inner Fine Gold Hairline Frame on Cover */}
            <div
              aria-hidden="true"
              style={{
                opacity: isUnsealing ? 0 : 0.7,
                transition: 'opacity 360ms ease',
              }}
              className="pointer-events-none absolute inset-3 z-20 border border-[#C8A262]/35"
            />

            {/* Ambient Sun Dust */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 overflow-hidden"
              >
                {AMBIENT_SUN_DUST.map((d, i) => (
                  <span
                    key={i}
                    style={{
                      left: d.left,
                      top: d.top,
                      width: `${d.size}px`,
                      height: `${d.size}px`,
                      backgroundColor: '#D6AE68',
                      animation: `lnSunDust ${d.dur}s ease-in-out ${d.delay}s infinite`,
                    }}
                    className="absolute rounded-full opacity-55 blur-[0.5px]"
                  />
                ))}
              </div>
            )}

            {/* TOP COVER HEADER */}
            <div
              style={{
                opacity: isUnsealing ? 0 : 1,
                transform: isUnsealing ? 'translate3d(0, -10px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 340ms ease, transform 420ms ease',
              }}
              className="relative z-20 flex flex-col items-center text-center"
            >
              <div className="flex items-center gap-2 text-[#9C763B]">
                <LuaNangLineIcon kind="sun" className="h-3.5 w-3.5" />
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.36em]">
                  LỤA NẮNG · WEDDING INVITATION
                </p>
              </div>
              <p
                style={{ fontFamily: scriptFont }}
                className="mt-2.5 text-[clamp(30px,8vw,40px)] leading-tight text-[#3D2B1D]"
              >
                <SmartCoupleNames
                  left={groomShort}
                  sep={<span className="text-[0.72em] text-[#B68D4A]">&amp;</span>}
                  right={brideShort}
                />
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-1 text-[12px] font-semibold tracking-[0.26em] text-[#8E6C3E]"
              >
                {dateParts.dotStamp}
              </p>
            </div>

            {/* CENTERPIECE SOLITAIRE DIAMOND RING — LIFTS SMOOTHLY INTO HERO SANCTUARY */}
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
              aria-label="Chạm vào chiếc nhẫn kim cương để mở thiệp cưới Lụa Nắng"
              className="group relative z-30 my-auto flex cursor-pointer flex-col items-center justify-center p-6 focus:outline-none"
            >
              {/* Soft Sunlit Silk Glow Halo */}
              <div
                aria-hidden="true"
                style={{
                  opacity: isFlying ? 0 : 1,
                  transition: 'opacity 480ms ease',
                  background:
                    'radial-gradient(circle, rgba(255,253,246,0.92) 0%, rgba(236,204,152,0.32) 48%, transparent 74%)',
                }}
                className="pointer-events-none absolute h-48 w-48 rounded-full"
              />

              {/* Delicate Twin Fine Gold Rings */}
              <div
                aria-hidden="true"
                style={{
                  opacity: isUnsealing ? 0 : 0.65,
                  transform: isUnsealing ? 'scale(1.22)' : 'scale(1)',
                  transition: 'opacity 380ms ease, transform 480ms ease',
                }}
                className="pointer-events-none absolute h-36 w-36 rounded-full border border-[#C8A262]/45"
              />
              <div
                aria-hidden="true"
                style={{
                  opacity: isUnsealing ? 0 : 0.35,
                  transform: isUnsealing ? 'scale(1.32)' : 'scale(1)',
                  transition: 'opacity 380ms ease, transform 480ms ease',
                }}
                className="pointer-events-none absolute h-44 w-44 rounded-full border border-[#C8A262]/30"
              />

              {/* VOLUMETRIC 3D SOLITAIRE RING — ORBITS ALIVE & SPINS 360° ON OPEN! */}
              <div
                style={{ perspective: '760px' }}
                className="relative z-20 h-[122px] w-[122px] sm:h-[132px] sm:w-[132px]"
              >
                <div
                  style={{
                    transformStyle: 'preserve-3d',
                    animation: reducedMotion
                      ? undefined
                      : isFlying
                        ? 'lnRingOpenPirouette 980ms cubic-bezier(0.22, 1, 0.36, 1) forwards'
                        : !isUnsealing
                          ? 'lnRingOrbit3D 6.4s ease-in-out infinite'
                          : undefined,
                    transform:
                      isUnsealing && !isFlying
                        ? 'translate3d(0, -10px, 0) rotateX(18deg) rotateY(-38deg) scale(1.08)'
                        : undefined,
                    transition: 'transform 380ms cubic-bezier(0.22, 1, 0.36, 1)',
                    willChange: 'transform',
                  }}
                  className="relative h-full w-full transition-transform duration-300 group-hover:scale-[1.06] group-active:scale-95"
                >
                  <SolitaireRing3DAssembly
                    reducedMotion={reducedMotion}
                    glintSizeClass="h-6 w-6"
                  />
                </div>
                {/* Soft Ground Cast Shadow Under Opening Ring */}
                <div
                  aria-hidden="true"
                  style={{
                    opacity: isFlying ? 0 : 0.32,
                    transition: 'opacity 360ms ease',
                    background:
                      'radial-gradient(ellipse at center, rgba(102,72,34,0.45) 0%, transparent 72%)',
                  }}
                  className="pointer-events-none absolute -bottom-3 left-1/2 h-4 w-20 -translate-x-1/2 blur-[4px]"
                />
              </div>

              {/* Prism Flare & Gold Dust on Tap */}
              {!reducedMotion && isUnsealing && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-0 w-0"
                >
                  <span
                    style={{ animation: 'lnPrismFlare 680ms ease-out forwards' }}
                    className="absolute -left-9 -top-9 h-18 w-18 rounded-full border border-[#D4AF6A]/65 bg-[#FFFDF4]/30"
                  />
                  {UNSEAL_SPARKS.map((sp, idx) => (
                    <span
                      key={idx}
                      style={
                        {
                          '--dx': sp.dx,
                          '--dy': sp.dy,
                          '--rot': sp.rot,
                          width: `${sp.w}px`,
                          height: `${sp.h}px`,
                          backgroundColor: sp.color,
                          borderRadius: '68% 24% 68% 24%',
                          boxShadow: '0 0 7px rgba(235, 200, 130, 0.5)',
                          animation: `lnSparkDrift 980ms cubic-bezier(0.22, 1, 0.36, 1) ${sp.delay}ms forwards`,
                        } as React.CSSProperties
                      }
                      className="absolute -left-1 -top-1"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* BOTTOM GUEST GREETING & CTA */}
            <div
              style={{
                opacity: isUnsealing ? 0 : 1,
                transform: isUnsealing ? 'translate3d(0, 10px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 340ms ease, transform 400ms ease',
              }}
              className="relative z-20 flex w-full max-w-[290px] flex-col items-center text-center"
            >
              <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#8E6C3E]">
                TRÂN TRỌNG KÍNH MỜI
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-0.5 text-[18px] font-semibold italic text-[#3D2B1D]"
              >
                {effectiveGuestName || 'Quý Khách & Gia Đình'}
              </p>
              <div className="mt-1.5 h-px w-36 bg-gradient-to-r from-transparent via-[#C8A262]/60 to-transparent" />

              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#7C5A2C] via-[#9C763B] to-[#7C5A2C] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FFFBF4] shadow-[0_12px_26px_-10px_rgba(124,90,44,0.5)] transition duration-300 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98]"
              >
                <span>Chạm Chiếc Nhẫn Mở Thiệp</span>
              </button>
              <p className="mt-2 text-[9px] tracking-[0.16em] text-[#8E6C3E]">
                Cuộn nhẹ để chiếc nhẫn dẫn lối qua từng khoảnh khắc
              </p>
            </div>
          </div>
        )}

        {/* ====================================================================
            PERSISTENT 3D MULTI-ANGLE TRAVELING SOLITAIRE DIAMOND RING
           ==================================================================== */}
        {isOpen && (
          <div
            ref={travelingRingRef}
            data-studio-ignore="true"
            aria-hidden="true"
            style={{
              left: 0,
              top: 0,
              willChange: 'transform',
            }}
            className="pointer-events-none absolute z-30 h-[78px] w-[78px] select-none sm:h-[84px] sm:w-[84px]"
          >
            {/* Soft Warm Champagne Glow Beneath Ring (fades to 0 when circling the calendar date so number stays 100% crisp!) */}
            <div
              ref={ringGlowRef}
              style={{
                background:
                  'radial-gradient(circle, rgba(255,252,244,0.68) 0%, rgba(232,198,142,0.18) 54%, transparent 74%)',
                willChange: 'opacity',
              }}
              className="pointer-events-none absolute -inset-3 rounded-full"
            />
            {/* Dynamic Ground Cast Shadow Reacting to 3D Yaw & Float Height */}
            <div
              ref={ringShadowRef}
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(102,72,34,0.48) 0%, rgba(102,72,34,0.16) 46%, transparent 74%)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute -bottom-2.5 left-1/2 h-3.5 w-14 -translate-x-1/2 blur-[3.5px]"
            />
            {/* Volumetric Multi-Layer 3D Rotating Solitaire Ring Stage */}
            <div
              ref={ring3DInnerRef}
              style={{
                transformStyle: 'preserve-3d',
                willChange: 'transform, opacity',
              }}
              className="relative z-10 h-full w-full"
            >
              <SolitaireRing3DAssembly
                reducedMotion={reducedMotion}
                glintRef={ringGlintRef}
                iceGlintRef={ringIceGlintRef}
                glintSizeClass="h-5 w-5"
              />
            </div>
            {/* Upright Circular Platinum Diamond Ring — Crystal-Clear Hollow Center Encircles the Wedding Date! */}
            <div
              ref={ringCircleRef}
              style={{
                left: '50%',
                top: '50%',
                opacity: 0,
                transform: 'translate(-50%, -58.3%) scale(0.86)',
                willChange: 'transform, opacity',
              }}
              className="pointer-events-none absolute z-20 h-[66px] w-[60px] sm:h-[70px] sm:w-[64px]"
            >
              <img
                src={SOLITAIRE_RING_CIRCLE_RGBA}
                alt=""
                draggable={false}
                style={{
                  filter: 'drop-shadow(0 4px 8px rgba(102, 72, 34, 0.22))',
                }}
                className="h-full w-full object-contain"
              />
              {!reducedMotion && (
                <div
                  style={{
                    animation: 'lnDiamondSparkle 2.5s ease-in-out infinite',
                  }}
                  className="pointer-events-none absolute left-[48%] top-[18%] -translate-x-1/2 -translate-y-1/2"
                >
                  <DiamondStarGlintSvg className="h-4.5 w-4.5 drop-shadow-[0_0_6px_rgba(255,255,255,0.95)]" />
                </div>
              )}
            </div>
          </div>
        )}

        {/* ====================================================================
            MAIN HAUTE-COUTURE EDITORIAL LỤA NẮNG INVITATION BODY
            100% continuous seamless sunlit cream silk — ZERO boxes, ZERO gaps!
           ==================================================================== */}
        <main
          aria-hidden={!isOpen}
          style={{
            opacity: isOpen || isFlying ? 1 : 0,
            transition: reducedMotion ? 'none' : 'opacity 620ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`relative z-10 pb-10 ${
            !isOpen && !isFlying
              ? 'pointer-events-none invisible select-none'
              : !isOpen
                ? 'pointer-events-none select-none'
                : 'visible'
          }`}
        >
          {/* ------------------------------------------------------------------
              ZONE 1: EDITORIAL HERO COVER — DOCK #0 (DEAD-CENTER AT SCROLL = 0!)
             ------------------------------------------------------------------ */}
          <InteractiveSectionBlock
            blockId="hero"
            label="Bìa chính Lụa Nắng"
            controls={blockControls}
          >
            <header className="relative overflow-hidden px-6 pb-8 pt-9 text-center">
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

              <p className="relative z-10 text-[9px] font-semibold uppercase tracking-[0.38em] text-[#9C763B]">
                SAVE THE DATE · LỤA NẮNG
              </p>

              {/* RING DOCK #0 — Dedicated Hero Jewel Pedestal (Ring rests DEAD-CENTER here at scroll=0!) */}
              <RingSanctuaryDock dockId="hero" heightClass="h-[82px]" className="mt-2" />

              {/* Editorial Couple Calligraphy Lockup — Generous clearance below ring */}
              <h1
                style={{ fontFamily: scriptFont }}
                className="relative z-10 mt-1 text-[clamp(36px,9.4vw,46px)] font-normal leading-[1.12] text-[#3D2B1D]"
              >
                <SmartCoupleNames
                  left={groomShort}
                  sep={<span className="text-[0.7em] text-[#B68D4A]">&amp;</span>}
                  right={brideShort}
                />
              </h1>

              {/* Architectural 3-Column Date Lockup */}
              <div
                style={{ fontFamily: serifFont }}
                className="relative z-10 mx-auto mt-4 grid max-w-[286px] grid-cols-[1fr_auto_1fr] items-center border-y border-[#C8A262]/45 py-2 text-[#7A5B2C]"
              >
                <span className="text-right pr-3 text-[10.5px] font-semibold uppercase tracking-[0.2em]">
                  {dateParts.weekday}
                </span>
                <span className="border-x border-[#C8A262]/45 px-3.5 text-[18px] font-bold tracking-[0.14em] text-[#3D2B1D]">
                  {dateParts.dayPadded} · {dateParts.monthPadded}
                </span>
                <span className="text-left pl-3 text-[11px] font-semibold uppercase tracking-[0.22em]">
                  {dateParts.year}
                </span>
              </div>

              <p className="relative z-10 mt-2 text-[10px] font-medium uppercase tracking-[0.26em] text-[#8E6C3E]">
                VÀO LÚC {banquetTime} · {venueName.split('—')[0].trim()}
              </p>

              {/* Editorial Arched Portrait with Clean Open Margins for the Ring Rail */}
              <div className="relative z-10 mx-auto mt-6 max-w-[288px]">
                <div
                  data-image-asset="hero"
                  role="button"
                  tabIndex={0}
                  onClick={(e) => {
                    if (isEditing && onSelectImageAsset) {
                      e.stopPropagation();
                      onSelectImageAsset('hero');
                    } else {
                      setLightboxIdx(0);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isEditing && onSelectImageAsset) onSelectImageAsset('hero');
                      else setLightboxIdx(0);
                    }
                  }}
                  className="group relative aspect-[3/3.75] w-full cursor-pointer overflow-hidden rounded-t-[160px] rounded-b-[10px] border border-[#C8A262]/60 p-1.5 shadow-[0_24px_48px_-24px_rgba(104,72,30,0.34)]"
                >
                  <div className="relative h-full w-full overflow-hidden rounded-t-[152px] rounded-b-[6px] bg-[#EFE3CF]">
                    <img
                      src={heroPhoto}
                      alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                      onLoad={() => ringEngineRemeasureRef.current?.()}
                      style={{
                        objectPosition: card.customDesign?.heroImageFocalPoint
                          ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                          : '50% 22%',
                      }}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                    {/* Subtle warm bottom sheen */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#3D2B1D]/28 to-transparent"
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

              {/* Personalized Guest Greeting */}
              <div className="relative z-10 mx-auto mt-6 max-w-[268px]">
                <p className="text-[9px] font-semibold uppercase tracking-[0.32em] text-[#8E6C3E]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[19.5px] font-semibold italic text-[#3D2B1D]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>
                <div className="mx-auto mt-2 h-px w-40 bg-gradient-to-r from-transparent via-[#C8A262]/65 to-transparent" />
              </div>
            </header>
          </InteractiveSectionBlock>

          {/* ------------------------------------------------------------------
              ZONE 2: GIA ĐÌNH HAI BÊN & BÁO TIN — DOCK #1 (HEART BETWEEN COUPLE!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'couple',
            'Gia Đình Hai Bên & Báo Tin',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-8 text-center">
                <div className="flex items-center justify-center gap-2 text-[#9C763B]">
                  <LuaNangLineIcon kind="ceremony" className="h-4 w-4" />
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                    TRÂN TRỌNG BÁO TIN
                  </p>
                </div>

                {/* Symmetrical 2-Column Parents Directly on Sunlit Silk */}
                <div className="mt-6 grid grid-cols-[1fr_1px_1fr] items-start gap-3">
                  <div className="px-1">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#9C763B]">
                      Nhà Trai
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-2 text-balance text-[clamp(12.5px,3.5vw,14.5px)] font-semibold leading-snug text-[#3D2B1D]"
                    >
                      {card.groom?.fatherName || 'Ông Nguyễn Minh Tuấn'}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-balance text-[clamp(12.5px,3.5vw,14.5px)] font-semibold leading-snug text-[#3D2B1D]"
                    >
                      {card.groom?.motherName || 'Bà Trần Thị Thu Hà'}
                    </p>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#7E664E]">
                      {card.groom?.familyAddress || 'Phường Thảo Điền, TP. Thủ Đức, TP. HCM'}
                    </p>
                  </div>

                  <div className="mt-2 h-20 w-px bg-[#C8A262]/40" />

                  <div className="px-1">
                    <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#9C763B]">
                      Nhà Gái
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-2 text-balance text-[clamp(12.5px,3.5vw,14.5px)] font-semibold leading-snug text-[#3D2B1D]"
                    >
                      {card.bride?.fatherName || 'Ông Lê Quốc Bảo'}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-balance text-[clamp(12.5px,3.5vw,14.5px)] font-semibold leading-snug text-[#3D2B1D]"
                    >
                      {card.bride?.motherName || 'Bà Phạm Ngọc Mai'}
                    </p>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#7E664E]">
                      {card.bride?.familyAddress || 'Phường Võ Thị Sáu, Quận 3, TP. HCM'}
                    </p>
                  </div>
                </div>

                {/* Formal Full Names with RING DOCK #1 Centered Between Groom & Bride */}
                <div className="mt-9">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#8E6C3E]">
                    LỄ THÀNH HÔN CỦA HAI CON CHÚNG TÔI
                  </p>
                  <h2
                    style={{ fontFamily: serifFont }}
                    className="mt-3 text-balance text-[clamp(22px,6.2vw,28px)] font-semibold uppercase leading-snug tracking-[0.08em] text-[#3D2B1D]"
                  >
                    {groomFull}
                  </h2>

                  <RingSanctuaryDock
                    dockId="couple"
                    heightClass="h-[72px]"
                    leftLabel={card.groom?.roleTitle || 'Trưởng Nam'}
                    rightLabel={card.bride?.roleTitle || 'Ái Nữ'}
                    className="my-1"
                  />

                  <h2
                    style={{ fontFamily: serifFont }}
                    className="text-balance text-[clamp(22px,6.2vw,28px)] font-semibold uppercase leading-snug tracking-[0.08em] text-[#3D2B1D]"
                  >
                    {brideFull}
                  </h2>
                </div>

                <div className="mt-6 space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#8E6C3E]">
                    Nghi Lễ Gia Tiên · {ceremonyTime} · {dateParts.weekday}
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[19px] font-bold tracking-[0.18em] text-[#9C763B]"
                  >
                    {dateParts.dotStamp}
                  </p>
                  {card.lunarDateDisplay && (
                    <p className="text-[11.5px] italic text-[#7E664E]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}
                </div>
              </section>
            </LuaNangReveal>
          )}

          {/* ------------------------------------------------------------------
              ZONE 3: CHUYỆN TÌNH LỤA NẮNG & EDITORIAL DIPTYCH — DOCK #2
             ------------------------------------------------------------------ */}
          {renderSection(
            'story',
            'Câu Chuyện Tình Yêu',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <RingSanctuaryDock dockId="story" heightClass="h-[68px]" />

                <div className="mt-1 flex items-center justify-center gap-1.5 text-[#9C763B]">
                  <LuaNangLineIcon kind="heart" className="h-3.5 w-3.5" />
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                    OUR LOVE STORY
                  </p>
                </div>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 text-[34px] leading-tight text-[#3D2B1D]"
                >
                  {card.loveStoryTitle || 'Hành Trình Chiếc Nhẫn Hứa Hẹn'}
                </p>

                <blockquote
                  style={{ fontFamily: serifFont }}
                  className="mx-auto mt-3 max-w-[330px] text-[15.5px] italic leading-[1.78] text-[#5C4532]"
                >
                  “
                  {card.loveStoryText ||
                    'Như vệt nắng sớm chạm khẽ lên dải lụa mềm và ánh lấp lánh của chiếc nhẫn trao tay, chúng mình hạnh phúc mời Quý khách cùng đồng hành trong từng khoảnh khắc ngọt ngào của ngày chung đôi.'}
                  ”
                </blockquote>

                {/* Balanced Symmetrical 2-Photo Editorial Diptych (Clean Open Margins for Ring Rail!) */}
                <div className="mx-auto mt-7 grid max-w-[304px] grid-cols-2 gap-3">
                  {storyDiptychSlots.map((item) => (
                    <div
                      key={item.key}
                      data-image-asset={item.asset}
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        if (isEditing && onSelectImageAsset) {
                          e.stopPropagation();
                          onSelectImageAsset(item.asset);
                        } else {
                          const lbIdx = lightboxPhotos.indexOf(item.url);
                          setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (isEditing && onSelectImageAsset) {
                            onSelectImageAsset(item.asset);
                          } else {
                            const lbIdx = lightboxPhotos.indexOf(item.url);
                            setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                          }
                        }
                      }}
                      className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-[8px] border border-[#C8A262]/45 p-1 shadow-[0_14px_30px_-20px_rgba(92,62,32,0.32)]"
                    >
                      <div className="h-full w-full overflow-hidden rounded-[5px] bg-[#EFE3CF]">
                        <img
                          loading="lazy"
                          decoding="async"
                          src={item.url}
                          alt={item.alt}
                          onLoad={() => ringEngineRemeasureRef.current?.()}
                          style={{
                            objectPosition: resolveGalleryFocalPosition(
                              item.url,
                              item.asset === 'hero'
                            ),
                          }}
                          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                        />
                      </div>
                      {isEditing && onSelectImageAsset && (
                        <span
                          data-studio-chrome="true"
                          className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-semibold text-white"
                        >
                          <Camera className="h-2.5 w-2.5" /> Đổi
                        </span>
                      )}
                    </div>
                  ))}
                </div>

                {vipVideoEmbed && (
                  <div className="mx-auto mt-7 overflow-hidden rounded-lg border border-[#D8C4A6]">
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
            </LuaNangReveal>
          )}

          {/* ------------------------------------------------------------------
              ZONE 4: ĐẾM NGƯỢC & LỊCH THÁNG — DOCK #3 (CENTERED CROWN)
             ------------------------------------------------------------------ */}
          {renderSection(
            'countdown',
            'Đếm Ngược & Lịch Ngày Cưới',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <RingSanctuaryDock dockId="countdown" heightClass="h-[68px]" />

                <div className="mt-1 flex items-center justify-center gap-2 text-[#9C763B]">
                  <LuaNangLineIcon kind="calendar" className="h-4 w-4" />
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                    COUNTDOWN TO OUR DAY
                  </p>
                </div>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[22px] font-semibold uppercase tracking-[0.18em] text-[#3D2B1D]"
                >
                  Tháng {dateParts.monthPadded} · {dateParts.year}
                </p>

                {/* Minimal Hairline Tabular Countdown */}
                {countdown.isPast ? (
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="mt-3 text-[28px] text-[#9C763B]"
                  >
                    Ngày hạnh phúc đã tới — Hân hạnh đón tiếp!
                  </p>
                ) : (
                  <div className="mx-auto mt-5 grid max-w-[330px] grid-cols-4 divide-x divide-[#C8A262]/35 border-y border-[#C8A262]/40 py-3.5">
                    {[
                      { val: countdown.days, label: 'Ngày' },
                      { val: countdown.hours, label: 'Giờ' },
                      { val: countdown.minutes, label: 'Phút' },
                      { val: countdown.seconds, label: 'Giây' },
                    ].map((c) => (
                      <div key={c.label} className="flex flex-col items-center px-1">
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-[28px] font-semibold tabular-nums leading-none text-[#3D2B1D]"
                        >
                          {String(c.val).padStart(2, '0')}
                        </span>
                        <span className="mt-1.5 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#9C763B]">
                          {c.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Open-Air Calendar Grid — The Traveling Solitaire Diamond Ring Flies Onto the Exact Wedding Day! */}
                <div className="mx-auto mt-6 max-w-[308px]">
                  <div className="grid grid-cols-7 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#9C763B]">
                    {WEEKDAYS_VI.map((w) => (
                      <span key={w}>{w}</span>
                    ))}
                  </div>
                  <div className="mt-2.5 grid grid-cols-7 gap-y-2.5 text-[12.5px] font-medium text-[#523D2B]">
                    {calendarCells.map((dayNum, idx) => {
                      const isWeddingDay = dayNum === dateParts.day;
                      return (
                        <div
                          key={idx}
                          data-ring-dock={isWeddingDay ? 'calendar-day' : undefined}
                          className="relative flex h-9 items-center justify-center tabular-nums"
                        >
                          {dayNum !== null && (
                            <span
                              className={
                                isWeddingDay
                                  ? 'relative z-10 text-[13.5px] font-bold text-[#6E4718]'
                                  : ''
                              }
                            >
                              {dayNum}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-3 text-[9.5px] italic tracking-[0.12em] text-[#9A7847]">
                    Ngày {dateParts.dayPadded} tháng {dateParts.monthPadded} — Ngày chung đôi của chúng mình
                  </p>
                </div>
              </section>
            </LuaNangReveal>
          )}

          {/* ------------------------------------------------------------------
              ZONE 5: ĐỊA ĐIỂM TIỆC CƯỚI & LỊCH TRÌNH — DOCK #4 (CENTERED!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'events',
            'Địa Điểm & Lịch Trình Tiệc',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <RingSanctuaryDock dockId="events" heightClass="h-[68px]" />

                <div className="mt-1 flex items-center justify-center gap-2 text-[#9C763B]">
                  <LuaNangLineIcon kind="banquet" className="h-4 w-4" />
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                    TIỆC RƯỢU CHUNG VUI
                  </p>
                </div>

                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-2.5 text-[15.5px] font-bold tracking-[0.2em] text-[#9C763B]"
                >
                  {banquetTime} · {dateParts.dotStamp}
                </p>

                <h2
                  style={{ fontFamily: serifFont }}
                  className="mx-auto mt-1.5 max-w-[330px] text-balance text-[clamp(21px,5.8vw,26px)] font-semibold italic leading-snug text-[#3D2B1D]"
                >
                  {venueName}
                </h2>

                <div className="mx-auto mt-2 flex max-w-[310px] items-start justify-center gap-1.5 text-[12px] leading-relaxed text-[#6E5641]">
                  <LuaNangLineIcon
                    kind="location"
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#9C763B]"
                  />
                  <p className="text-balance">{venueAddress}</p>
                </div>

                {/* Action Pills */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={venueMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#7C5A2C] px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FFFBF4] shadow-xs transition hover:bg-[#654820]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Chỉ đường Google Maps</span>
                    <ExternalLink className="h-3 w-3 opacity-75" />
                  </a>
                  <button
                    type="button"
                    onClick={handleAddCalendar}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#9C763B]/55 bg-transparent px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7C5A2C] transition hover:bg-[#9C763B]/10"
                  >
                    <LuaNangLineIcon kind="calendar" className="h-3.5 w-3.5" />
                    <span>Lưu Lịch</span>
                  </button>
                </div>

                {/* Clean Centered Vertical Ceremony Timeline */}
                <div className="relative mx-auto mt-8 max-w-[300px] border-t border-[#C8A262]/35 pt-6 text-left">
                  <p className="mb-5 text-center text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6C3E]">
                    CHƯƠNG TRÌNH HÔN LỄ
                  </p>
                  <div className="relative space-y-4 pl-7">
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2 left-[11px] top-2 w-px bg-[#C8A262]/45"
                    />
                    {timelineItems.map((item, idx) => (
                      <div key={item.id || idx} className="relative flex items-start gap-3">
                        <span className="absolute -left-7 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#FAF2E6] text-[#9C763B]">
                          <LuaNangLineIcon
                            kind={timelineIconKinds[idx % timelineIconKinds.length]}
                            className="h-3.5 w-3.5"
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[14px] font-bold tracking-[0.16em] text-[#9C763B]"
                          >
                            {item.time}
                          </p>
                          <p className="text-[12.5px] font-medium leading-snug text-[#3D2B1D]">
                            {item.title}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </LuaNangReveal>
          )}

          {/* ------------------------------------------------------------------
              ZONE 6: ALBUM ẢNH CƯỚI — CURATED MAGAZINE EDITORIAL GRID — DOCK #5
             ------------------------------------------------------------------ */}
          {renderSection(
            'gallery',
            'Album Ảnh Cưới',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 py-7 text-center">
                <RingSanctuaryDock dockId="gallery" heightClass="h-[68px]" />

                <div className="mt-1 flex items-center justify-center gap-2 text-[#9C763B]">
                  <LuaNangLineIcon kind="camera" className="h-4 w-4" />
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                    ALBUM HẠNH PHÚC
                  </p>
                </div>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-0.5 text-[32px] leading-tight text-[#3D2B1D]"
                >
                  Khoảnh Khắc Chung Đôi
                </p>

                {hasCustomGalleryDesign ? (
                  <div className="mx-auto mt-5 max-w-[332px]">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-lua-nang-nhan-kim-cuong"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(card.themeId, 'vn-lua-nang-nhan-kim-cuong')}
                      isPreview={isPreview}
                      isMobileFrame
                      pauseAutoPlay={lightboxIdx !== null || !isOpen}
                      onSelectPhoto={(idx) => {
                        const entry = galleryEntries[idx];
                        if (isEditing && onSelectImageAsset) {
                          onSelectImageAsset(`gallery:${entry?.rawIdx ?? idx}`);
                        } else {
                          const lbIdx = entry ? lightboxPhotos.indexOf(entry.url) : idx;
                          setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                        }
                      }}
                    />
                  </div>
                ) : (
                  /* Balanced Uniform Editorial Grid (Clean Open Margins for the Ring Rail!) */
                  <div className="mx-auto mt-5 grid max-w-[320px] grid-cols-2 gap-3">
                    {galleryEntries.map((entry, displayIdx) => (
                      <div
                        key={`${entry.url}-${entry.rawIdx}`}
                        data-image-asset={`gallery:${entry.rawIdx}`}
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          if (isEditing && onSelectImageAsset) {
                            e.stopPropagation();
                            onSelectImageAsset(`gallery:${entry.rawIdx}`);
                          } else {
                            const lbIdx = lightboxPhotos.indexOf(entry.url);
                            setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            if (isEditing && onSelectImageAsset) {
                              onSelectImageAsset(`gallery:${entry.rawIdx}`);
                            } else {
                              const lbIdx = lightboxPhotos.indexOf(entry.url);
                              setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                            }
                          }
                        }}
                        className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-[8px] border border-[#C8A262]/35 bg-[#EFE3CF] p-1 shadow-[0_12px_26px_-18px_rgba(92,62,32,0.28)]"
                      >
                        <div className="h-full w-full overflow-hidden rounded-[5px] bg-[#EFE3CF]">
                          <img
                            loading="lazy"
                            decoding="async"
                            src={entry.url}
                            alt={`Ảnh cưới ${displayIdx + 1}`}
                            onLoad={() => ringEngineRemeasureRef.current?.()}
                            style={{
                              objectPosition: resolveGalleryFocalPosition(entry.url),
                            }}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                          />
                        </div>
                        {isEditing && onSelectImageAsset && (
                          <span
                            data-studio-chrome="true"
                            className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-semibold text-white"
                          >
                            <Camera className="h-2.5 w-2.5" /> Đổi
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </LuaNangReveal>
          )}

          {/* ------------------------------------------------------------------
              ZONE 7: XÁC NHẬN THAM DỰ (RSVP) & LỜI CHÚC — DOCK #6 (CENTERED!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'rsvp',
            'Xác Nhận Tham Dự & Lời Chúc',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <RingSanctuaryDock dockId="rsvp" heightClass="h-[68px]" />

                <div className="mt-1 flex items-center justify-center gap-2 text-[#9C763B]">
                  <LuaNangLineIcon kind="rsvp" className="h-4 w-4" />
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                    XÁC NHẬN THAM DỰ
                  </p>
                </div>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1.5 text-[15px] italic text-[#6E5641]"
                >
                  Sự hiện diện của Quý khách là niềm hạnh phúc trọn vẹn của chúng mình.
                </p>

                {rsvpDone ? (
                  <div className="mx-auto mt-6 max-w-[330px] border-y border-[#C8A262]/45 py-4 text-center">
                    <CheckCircle2 className="mx-auto h-6 w-6 text-[#9C763B]" />
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-[16px] font-semibold text-[#3D2B1D]"
                    >
                      Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!
                    </p>
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="mt-2 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6C3E] underline underline-offset-4 hover:text-[#3D2B1D]"
                    >
                      Gửi thêm lời chúc khác
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmitRsvp}
                    className="mx-auto mt-6 max-w-[330px] space-y-4 text-left"
                  >
                    <div>
                      <input
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tên của bạn hoặc gia đình..."
                        className="w-full border-0 border-b border-[#C8A262]/55 bg-transparent px-1 py-2 text-[13px] text-[#3D2B1D] outline-none placeholder:text-[#9A8168] focus:border-[#7C5A2C]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpSide('groom')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'groom'
                            ? 'border-[#7C5A2C] bg-[#7C5A2C] text-white'
                            : 'border-[#C8A262]/55 text-[#6E5641] hover:border-[#7C5A2C]'
                        }`}
                      >
                        Khách Nhà Trai
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpSide('bride')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'bride'
                            ? 'border-[#7C5A2C] bg-[#7C5A2C] text-white'
                            : 'border-[#C8A262]/55 text-[#6E5641] hover:border-[#7C5A2C]'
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
                            ? 'border-[#9C763B] bg-[#9C763B]/15 text-[#6E4D1F]'
                            : 'border-[#C8A262]/40 text-[#7E664E]'
                        }`}
                      >
                        Sẽ Tham Dự
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#9C763B] bg-[#9C763B]/15 text-[#6E4D1F]'
                            : 'border-[#C8A262]/40 text-[#7E664E]'
                        }`}
                      >
                        Gửi Lời Chúc
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between border-b border-[#C8A262]/40 pb-2 text-[12px] text-[#6E5641]">
                        <span>Số lượng người tham dự:</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#9C763B]/55 text-sm font-bold text-[#7C5A2C]"
                          >
                            −
                          </button>
                          <span className="w-5 text-center font-bold tabular-nums text-[#3D2B1D]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#9C763B]/55 text-sm font-bold text-[#7C5A2C]"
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
                        className="w-full resize-none border-0 border-b border-[#C8A262]/55 bg-transparent px-1 py-2 text-[13px] text-[#3D2B1D] outline-none placeholder:text-[#9A8168] focus:border-[#7C5A2C]"
                      />
                    </div>

                    {rsvpError && (
                      <p className="text-[11.5px] font-medium text-[#B91C1C]">{rsvpError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7C5A2C] px-6 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FFFBF4] shadow-sm transition hover:bg-[#654820] disabled:opacity-60"
                    >
                      <PenLine className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>
                )}

                {wishes.length > 0 && (
                  <div className="mx-auto mt-7 max-w-[330px] divide-y divide-[#C8A262]/25 border-t border-[#C8A262]/35 text-left">
                    {wishes.slice(0, 6).map((w) => (
                      <div key={w.id} className="py-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[14px] font-bold text-[#7C5A2C]"
                          >
                            {w.authorName}
                          </p>
                          <span className="text-[10px] text-[#9A8168]">
                            {formatRelativeDateVi(w.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] leading-relaxed text-[#634C38]">
                          {w.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </LuaNangReveal>
          )}

          {/* ------------------------------------------------------------------
              ZONE 8: MỪNG CƯỚI & GRAND FINALE — DOCK #7 (DEAD-CENTER FINALE!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'gift',
            'Hộp Mừng Cưới (VietQR)',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-5 text-center">
                <div className="flex items-center justify-center gap-2 text-[#9C763B]">
                  <LuaNangLineIcon kind="gift" className="h-4 w-4" />
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                    GỬI TÂM Ý MỪNG HỶ
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#9C763B]/65 px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#7C5A2C] transition hover:bg-[#7C5A2C] hover:text-white"
                >
                  <LuaNangLineIcon kind="gift" className="h-3.5 w-3.5" />
                  <span>Mở Mã QR Mừng Cưới</span>
                </button>
              </section>
            </LuaNangReveal>
          )}

          {/* FOOTER WITH GRAND CENTER FINALE RING DOCK #7 */}
          <footer className="relative z-10 mt-2 px-6 pb-12 pt-4 text-center">
            <RingSanctuaryDock dockId="footer" heightClass="h-[92px]" className="mb-2" />

            <p
              style={{ fontFamily: scriptFont }}
              className="text-[40px] leading-tight text-[#7C5A2C]"
            >
              Thank You!
            </p>
            <p
              style={{ fontFamily: serifFont }}
              className="mt-1 text-[13px] font-semibold uppercase tracking-[0.24em] text-[#634C38]"
            >
              {groomShort} &amp; {brideShort} · {dateParts.dotStamp}
            </p>

            {!isEditing && (
              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6C3E] transition hover:text-[#3D2B1D]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại hành trình chiếc nhẫn</span>
              </button>
            )}

            {shouldShowWatermark(card) && (
              <p className="mt-4 text-[10px] tracking-[0.16em] text-[#9A8168]">
                Thiết kế bởi Thiệp 2T
              </p>
            )}
          </footer>
        </main>

        {/* FLOATING COMPACT MUSIC & AUTO-SCROLL CONTROLS */}
        {isOpen && !isEditing && (
          <div
            data-studio-ignore="true"
            className={`${
              isMobileFrame
                ? 'sticky bottom-4'
                : 'fixed bottom-[max(1.25rem,calc(0.75rem+env(safe-area-inset-bottom)))]'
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
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C8A262]/55 bg-[#FAF2E6]/94 text-[#7C5A2C] shadow-md backdrop-blur-md transition hover:scale-105"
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

        {/* OFFICIAL SPOTIFY MINI-PLAYER DOCK */}
        <OfficialSpotifyDock
          visible={Boolean(isOpen && !isPreview && card.music?.enabled && musicSpec.source === 'spotify')}
          spotifyTrackId={musicSpec.spotifyTrackId}
          trackTitle={card.music?.trackTitle}
          contained={isMobileFrame}
        />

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
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx - 1 + lightboxPhotos.length) % lightboxPhotos.length);
              }}
              aria-label="Ảnh trước"
              className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <img
              src={lightboxPhotos[lightboxIdx] || heroPhoto}
              alt={`Ảnh cưới ${lightboxIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[84vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % lightboxPhotos.length);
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
      </div>
    );
  }
);

LuaNangRingCardView.displayName = 'LuaNangRingCardView';
