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

export interface SketchbookLoveCardViewProps {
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

const SKETCH_COTTON_BG = '/images/sketchbook-love/sketch-ivory-cotton.webp';
const ENV_CAVITY_IMG = '/images/sketchbook-love/sketch-env-cavity.webp';
const ENV_FRONT_POCKET_IMG = '/images/sketchbook-love/sketch-env-front-pocket-v2.webp';
const ENV_FLAP_IMG = '/images/sketchbook-love/sketch-env-flap.webp';
const ESPRESSO_WAX_SEAL = '/images/sketchbook-love/espresso-wax-seal-rgba.webp';
const GROOM_FRAME_SKETCH_RGBA = '/images/sketchbook-love/groom-frame-sketch-rgba.webp';
const BRIDE_FRAME_SKETCH_RGBA = '/images/sketchbook-love/bride-frame-sketch-rgba.webp';

const DEFAULT_SKETCH_GALLERY = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
];

const DEFAULT_DRESS_SWATCHES = ['#BDCBBF', '#F4C7C3', '#6A473E', '#EED8A8'];

const SKETCH_KEYFRAMES = `
@keyframes skTickerScroll {
  0% { transform: translate3d(0, 0, 0); }
  100% { transform: translate3d(-50%, 0, 0); }
}
@keyframes skGentleFloat {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -5px, 0); }
}
@keyframes skHeartPulse {
  0%, 100% { transform: scale(1) rotate(-2deg); }
  50% { transform: scale(1.06) rotate(2deg); }
}
@keyframes skStarTwinkle {
  0%, 100% { opacity: 0.35; transform: scale(0.84) rotate(0deg); }
  50% { opacity: 0.92; transform: scale(1.12) rotate(18deg); }
}
@keyframes skPetalDrift {
  0% { transform: translate3d(0, 0, 0) scale(0.45) rotate(0deg); opacity: 0; }
  22% { opacity: 0.9; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.92) rotate(var(--rot)); opacity: 0; }
}
@keyframes skSealPulse {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.04); }
}
`;

const UNSEAL_FLAKES = [
  { dx: '-86px', dy: '-56px', rot: '-38deg', w: 8, h: 5, color: '#F4C7C3', delay: 20 },
  { dx: '92px', dy: '-52px', rot: '44deg', w: 7, h: 5, color: '#EED8A8', delay: 45 },
  { dx: '-102px', dy: '14px', rot: '-56deg', w: 8, h: 4, color: '#BDCBBF', delay: 75 },
  { dx: '104px', dy: '18px', rot: '52deg', w: 8, h: 4, color: '#D7DDF5', delay: 65 },
  { dx: '-64px', dy: '72px', rot: '-28deg', w: 6, h: 4, color: '#F6E2C4', delay: 105 },
  { dx: '68px', dy: '76px', rot: '34deg', w: 7, h: 4, color: '#F4C7C3', delay: 115 },
  { dx: '-28px', dy: '-86px', rot: '-20deg', w: 6, h: 6, color: '#FFFDF7', delay: 30 },
  { dx: '32px', dy: '-82px', rot: '24deg', w: 6, h: 6, color: '#EED8A8', delay: 60 },
];

/** Chunky Hollow Outlined Display Headline matching the signature sketchbook editorial look */
const SketchOutlineHeading: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children, className = '' }) => (
  <span
    style={{
      fontFamily: '"Plus Jakarta Sans", "Be Vietnam Pro", system-ui, sans-serif',
      fontWeight: 800,
      color: '#FFFDF8',
      WebkitTextStroke: '1.55px #4E1D15',
      paintOrder: 'stroke fill',
      textShadow: '0 1px 0 rgba(78, 29, 21, 0.14)',
    }}
    className={`inline-block uppercase tracking-[0.06em] ${className}`}
  >
    {children}
  </span>
);

/** Continuous Slow Espresso-Burgundy Calligraphy Ticker Ribbon (Top & Bottom) */
const SketchTickerRibbon: React.FC<{ text: string; reducedMotion?: boolean }> = ({
  text,
  reducedMotion,
}) => {
  const repeated = Array.from({ length: 8 }, () => text).join('   ·   ');
  return (
    <div
      aria-hidden="true"
      className="relative z-20 w-full overflow-hidden bg-[#561A14] py-1.5 text-[#F8EFE2]"
    >
      <div
        style={{
          animation: reducedMotion ? 'none' : 'skTickerScroll 34s linear infinite',
          fontFamily: '"Great Vibes", "Dancing Script", cursive',
        }}
        className="flex w-max whitespace-nowrap text-[14.5px] leading-none tracking-[0.04em]"
      >
        <span className="pr-8">{repeated}</span>
        <span className="pr-8">{repeated}</span>
      </div>
    </div>
  );
};

/** Soft Watercolor Star Accent (Pure SVG, zero square box!) */
const WatercolorStar: React.FC<{ color: string; className?: string; delay?: string }> = ({
  color,
  className = '',
  delay = '0s',
}) => (
  <svg
    viewBox="0 0 28 28"
    fill="none"
    aria-hidden="true"
    style={{ animation: `skStarTwinkle 4.4s ease-in-out ${delay} infinite` }}
    className={`pointer-events-none select-none ${className}`}
  >
    <path
      d="M14 2 L15.8 11.4 L25 14 L15.8 16.6 L14 26 L12.2 16.6 L3 14 L12.2 11.4 Z"
      fill={color}
      opacity="0.88"
    />
    <path
      d="M6.5 6.5 L12.8 12.8 M21.5 6.5 L15.2 12.8 M6.5 21.5 L12.8 15.2 M21.5 21.5 L15.2 15.2"
      stroke={color}
      strokeWidth="1.2"
      strokeLinecap="round"
      opacity="0.7"
    />
  </svg>
);

/* ============================================================================
   PURE INLINE HAND-DRAWN INK ILLUSTRATIONS (ZERO SQUARE BOXES!)
   Crafted in organic #4E1D15 espresso-burgundy pen strokes directly on cotton!
   ============================================================================ */

const SketchRingsDoodle: React.FC<{ className?: string }> = ({ className = 'h-12 w-16' }) => (
  <svg viewBox="0 0 84 58" fill="none" aria-hidden="true" className={className}>
    <ellipse cx="29" cy="31" rx="17" ry="15" transform="rotate(-12 29 31)" stroke="#4E1D15" strokeWidth="1.5" />
    <ellipse cx="29" cy="31" rx="13.2" ry="11.4" transform="rotate(-12 29 31)" stroke="#4E1D15" strokeWidth="0.9" strokeOpacity="0.65" />
    <ellipse cx="53" cy="34" rx="17" ry="15" transform="rotate(14 53 34)" stroke="#4E1D15" strokeWidth="1.5" />
    <ellipse cx="53" cy="34" rx="13.2" ry="11.4" transform="rotate(14 53 34)" stroke="#4E1D15" strokeWidth="0.9" strokeOpacity="0.65" />
    <path d="M27 14 L23.5 9.5 L27.5 6.5 L31.5 9.5 Z" stroke="#4E1D15" strokeWidth="1.2" fill="#FFFDF8" />
    <path
      d="M72 19 C72 19, 68.5 16.5, 68.5 14.3 A1.9 1.9 0 0 1 72 13.4 A1.9 1.9 0 0 1 75.5 14.3 C75.5 16.5, 72 19, 72 19 Z"
      stroke="#4E1D15"
      strokeWidth="1.2"
    />
    <path
      d="M58 50 C58 50, 55.6 48.2, 55.6 46.8 A1.35 1.35 0 0 1 58 46.2 A1.35 1.35 0 0 1 60.4 46.8 C60.4 48.2, 58 50, 58 50 Z"
      stroke="#4E1D15"
      strokeWidth="1.1"
    />
  </svg>
);

const SketchDoveDoodle: React.FC<{ className?: string }> = ({ className = 'h-16 w-16' }) => (
  <svg viewBox="0 0 88 86" fill="none" aria-hidden="true" className={className}>
    <path
      d="M25 46 C22 36, 26 24, 38 18 C43 15, 48 16, 50 18 C54 12, 65 8, 72 10 C67 16, 61 23, 55 28 C64 26, 74 28, 78 33 C69 37, 59 40, 49 41 C45 47, 38 51, 30 51 Z"
      stroke="#4E1D15"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path d="M25 46 L16 53 M28 49 L21 57" stroke="#4E1D15" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="43.5" cy="23" r="1.2" fill="#4E1D15" />
    <path d="M38 22 L33 21" stroke="#4E1D15" strokeWidth="1.2" strokeLinecap="round" />
    {/* Graceful flowing ribbon bow carried by dove */}
    <path
      d="M36 42 C24 44, 18 54, 24 60 C29 65, 39 58, 41 49 C44 58, 54 66, 60 61 C66 56, 59 46, 46 44"
      stroke="#4E1D15"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
    <path d="M41 51 C38 62, 33 72, 27 79 M44 51 C49 61, 53 71, 59 78" stroke="#4E1D15" strokeWidth="1.25" strokeLinecap="round" />
  </svg>
);

const SketchBanquetTableDoodle: React.FC<{ className?: string }> = ({ className = 'h-40 w-36' }) => (
  <svg viewBox="0 0 170 190" fill="none" aria-hidden="true" className={className}>
    {/* Floral centerpiece bouquet in glass vase */}
    <path d="M42 66 C34 86, 36 102, 46 112 L62 112 C72 102, 74 86, 66 66 Z" stroke="#4E1D15" strokeWidth="1.35" />
    <path d="M45 78 C51 82, 57 82, 63 78" stroke="#4E1D15" strokeWidth="1" strokeOpacity="0.6" />
    <path d="M52 66 L44 38 M55 66 L56 30 M58 66 L69 40 M48 66 L31 46 M60 66 L76 48" stroke="#4E1D15" strokeWidth="1.2" strokeLinecap="round" />
    {/* Sketched blossoms */}
    <circle cx="44" cy="34" r="9" stroke="#4E1D15" strokeWidth="1.2" />
    <path d="M41 34 C43 30, 47 30, 47 34 C47 38, 41 38, 41 34" stroke="#4E1D15" strokeWidth="1" />
    <circle cx="59" cy="24" r="10" stroke="#4E1D15" strokeWidth="1.2" />
    <path d="M56 24 C58 20, 62 20, 62 24 C62 28, 56 28, 56 24" stroke="#4E1D15" strokeWidth="1" />
    <circle cx="74" cy="38" r="8" stroke="#4E1D15" strokeWidth="1.2" />
    <circle cx="29" cy="44" r="7.5" stroke="#4E1D15" strokeWidth="1.2" />
    <path d="M22 58 C18 52, 24 47, 32 52 M81 52 C88 47, 92 53, 84 59" stroke="#4E1D15" strokeWidth="1.15" strokeLinecap="round" />

    {/* Champagne flutes & glasses on table */}
    <path d="M98 78 L95 96 C95 100, 105 100, 105 96 L102 78 Z M100 99 V114 M94 114 H106" stroke="#4E1D15" strokeWidth="1.25" />
    <path d="M122 68 L119 88 C119 92, 129 92, 129 88 L126 68 Z M124 91 V110 M118 110 H130" stroke="#4E1D15" strokeWidth="1.25" />
    {/* Oval plate & cutlery */}
    <ellipse cx="82" cy="122" rx="22" ry="7" stroke="#4E1D15" strokeWidth="1.25" />
    <ellipse cx="82" cy="122" rx="14" ry="4" stroke="#4E1D15" strokeWidth="0.9" strokeOpacity="0.65" />
    <path d="M54 117 L50 127 M110 117 L115 127" stroke="#4E1D15" strokeWidth="1.15" strokeLinecap="round" />
    {/* Rounded Banquet Tabletop & Flowing Draped Tablecloth */}
    <path d="M8 118 C48 106, 124 106, 160 120 C162 128, 146 138, 122 141 C84 146, 36 144, 8 134" stroke="#4E1D15" strokeWidth="1.4" />
    <path d="M16 136 C16 154, 15 172, 18 184 M48 142 C46 158, 44 174, 47 185 M96 143 C98 160, 100 174, 96 186 M142 136 C145 154, 147 170, 142 183" stroke="#4E1D15" strokeWidth="1.2" strokeLinecap="round" />
    <path d="M14 183 C44 188, 76 181, 102 186 C122 189, 138 185, 146 182" stroke="#4E1D15" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

const SketchTimelineDoodle: React.FC<{
  kind: 'glasses' | 'attire' | 'polaroids' | 'champagne' | 'cake';
  className?: string;
}> = ({ kind, className = 'h-16 w-16' }) => {
  const s = {
    stroke: '#4E1D15',
    strokeWidth: 1.35,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };
  if (kind === 'glasses') {
    return (
      <svg viewBox="0 0 78 72" fill="none" aria-hidden="true" className={className}>
        <path d="M22 16 L16 32 C15 36, 24 39, 26 35 L30 19 Z M21 37 L16 54 M10 53 L22 56" {...s} />
        <path d="M48 18 L54 34 C55 38, 46 41, 44 37 L40 21 Z M49 39 L55 56 M49 58 L61 55" {...s} />
        <path d="M36 9 V14 M31 11 L33 15 M41 11 L39 15" stroke="#4E1D15" strokeWidth="1.15" strokeLinecap="round" />
        {/* Tiny bow ribbon on stems */}
        <path d="M18 45 C13 43, 12 48, 18 47 C23 48, 24 44, 18 45" stroke="#4E1D15" strokeWidth="1" />
        <path d="M52 47 C47 45, 46 50, 52 49 C57 50, 58 46, 52 47" stroke="#4E1D15" strokeWidth="1" />
      </svg>
    );
  }
  if (kind === 'attire') {
    return (
      <svg viewBox="0 0 78 74" fill="none" aria-hidden="true" className={className}>
        {/* Groom suit jacket + Bride gown side by side */}
        <path d="M17 20 L24 17 L28 24 L32 17 L38 20 L40 46 L15 46 Z" {...s} />
        <path d="M28 24 V46 M24 17 L28 22 L32 17" stroke="#4E1D15" strokeWidth="1.1" />
        <path d="M49 20 C51 23, 55 23, 57 20 L60 32 C64 42, 66 54, 65 60 C58 63, 47 63, 42 60 C42 52, 44 42, 47 32 Z" {...s} />
        <path d="M47 32 C51 34, 56 34, 60 32" stroke="#4E1D15" strokeWidth="1.1" />
        {/* Tiny heart above */}
        <path d="M39 11 C39 11, 36.2 8.8, 36.2 7.2 A1.5 1.5 0 0 1 39 6.5 A1.5 1.5 0 0 1 41.8 7.2 C41.8 8.8, 39 11, 39 11 Z" stroke="#4E1D15" strokeWidth="1.1" />
      </svg>
    );
  }
  if (kind === 'polaroids') {
    return (
      <svg viewBox="0 0 82 70" fill="none" aria-hidden="true" className={className}>
        <rect x="10" y="14" width="32" height="40" rx="2" transform="rotate(-11 10 14)" {...s} />
        <rect x="14" y="18" width="24" height="25" rx="1" transform="rotate(-11 14 18)" stroke="#4E1D15" strokeWidth="1" />
        <rect x="40" y="12" width="32" height="40" rx="2" transform="rotate(8 40 12)" fill="#FDFBF4" {...s} />
        <rect x="44" y="16" width="24" height="25" rx="1" transform="rotate(8 44 16)" stroke="#4E1D15" strokeWidth="1" />
        <path d="M52 29 C52 29, 49 26.5, 49 24.8 A1.7 1.7 0 0 1 52 24 A1.7 1.7 0 0 1 55 24.8 C55 26.5, 52 29, 52 29 Z" stroke="#4E1D15" strokeWidth="1.1" />
        <path d="M38 11 L43 16" stroke="#4E1D15" strokeWidth="1.2" />
      </svg>
    );
  }
  if (kind === 'champagne') {
    return (
      <svg viewBox="0 0 78 76" fill="none" aria-hidden="true" className={className}>
        <path d="M38 12 L44 15 L41 25 C46 31, 47 39, 43 52 L37 64 L21 57 L26 44 C30 33, 33 27, 37 22 Z" {...s} />
        <path d="M27 42 L43 49 M29 37 L44 44" stroke="#4E1D15" strokeWidth="1.05" />
        <path d="M47 46 L52 46 L55 57 C55 61, 45 61, 45 57 Z M50 60 V68 M45 68 H55" {...s} />
        <circle cx="46" cy="11" r="1.4" fill="#4E1D15" />
        <circle cx="52" cy="16" r="1.1" fill="#4E1D15" />
        <circle cx="49" cy="22" r="1" fill="#4E1D15" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 82 78" fill="none" aria-hidden="true" className={className}>
      {/* 3-Tier Wedding Cake with Little Hearts */}
      <path d="M16 62 H66 M24 62 C26 67, 56 67, 58 62 M36 66 V71 M46 66 V71 M28 71 H54" {...s} />
      <rect x="21" y="46" width="40" height="16" rx="2" {...s} />
      <path d="M21 51 C26 55, 31 55, 35 51 C39 55, 44 55, 48 51 C52 55, 57 55, 61 51" stroke="#4E1D15" strokeWidth="1.1" />
      <rect x="27" y="32" width="28" height="14" rx="2" {...s} />
      <path d="M27 37 C31 40, 36 40, 41 37 C46 40, 51 40, 55 37" stroke="#4E1D15" strokeWidth="1.1" />
      <rect x="33" y="21" width="16" height="11" rx="2" {...s} />
      {/* Tiny hearts topping cake */}
      <path d="M41 18 C41 18, 37.5 15.4, 37.5 13.6 A1.9 1.9 0 0 1 41 12.8 A1.9 1.9 0 0 1 44.5 13.6 C44.5 15.4, 41 18, 41 18 Z" stroke="#4E1D15" strokeWidth="1.2" fill="#F4C7C3" />
    </svg>
  );
};

const SketchCandelabraDoodle: React.FC<{ className?: string }> = ({ className = 'h-32 w-14' }) => (
  <svg viewBox="0 0 64 148" fill="none" aria-hidden="true" className={className}>
    {/* Three slender taper candles */}
    <path d="M16 32 V92 M20 32 V92 M18 32 C17 26, 18 22, 18 22 C18 22, 19.5 26, 18 32" stroke="#4E1D15" strokeWidth="1.2" />
    <path d="M30 16 V92 M34 16 V92 M32 16 C31 10, 32 6, 32 6 C32 6, 33.5 10, 32 16" stroke="#4E1D15" strokeWidth="1.25" />
    <path d="M44 32 V92 M48 32 V92 M46 32 C45 26, 46 22, 46 22 C46 22, 47.5 26, 46 32" stroke="#4E1D15" strokeWidth="1.2" />
    {/* Delicate candleholder arms & stem */}
    <path d="M13 92 H23 M27 92 H37 M41 92 H51" stroke="#4E1D15" strokeWidth="1.3" strokeLinecap="round" />
    <path d="M18 92 C18 106, 26 112, 32 112 C38 112, 46 106, 46 92" stroke="#4E1D15" strokeWidth="1.25" />
    <path d="M32 92 V138 M20 138 H44 C41 134, 23 134, 20 138 Z" stroke="#4E1D15" strokeWidth="1.3" strokeLinecap="round" />
    {/* Cute tiny crimson bow tied on stem */}
    <path d="M32 114 C25 110, 23 118, 32 116 C41 118, 39 110, 32 114 Z" stroke="#7A2118" strokeWidth="1.15" fill="#7A2118" fillOpacity="0.2" />
    <path d="M31 116 L26 127 M33 116 L38 127" stroke="#7A2118" strokeWidth="1.15" strokeLinecap="round" />
  </svg>
);

const SketchChampagneTowerDoodle: React.FC<{ className?: string }> = ({
  className = 'h-36 w-28',
}) => (
  <svg viewBox="0 0 120 148" fill="none" aria-hidden="true" className={className}>
    {/* Pouring champagne bottle at top-right */}
    <path d="M88 10 L114 14 L112 28 L86 24 L76 21 L77 15 Z" stroke="#4E1D15" strokeWidth="1.25" />
    {/* Pouring sparkling stream */}
    <path d="M76 19 C67 24, 63 32, 62 42" stroke="#4E1D15" strokeWidth="1.15" strokeDasharray="3 3" strokeLinecap="round" />
    {/* Row 1 (Top glass) */}
    <path d="M51 44 H73 C73 53, 51 53, 51 44 Z M62 52 V64 M56 64 H68" stroke="#4E1D15" strokeWidth="1.2" />
    {/* Row 2 (2 glasses) */}
    {[42, 66].map((x) => (
      <g key={`r2-${x}`}>
        <path d={`M${x} 67 H${x + 20} C${x + 20} 75, ${x} 75, ${x} 67 Z M${x + 10} 74 V86 M${x + 5} 86 H${x + 15}`} stroke="#4E1D15" strokeWidth="1.2" />
      </g>
    ))}
    {/* Row 3 (3 glasses) */}
    {[30, 52, 74].map((x) => (
      <g key={`r3-${x}`}>
        <path d={`M${x} 89 H${x + 20} C${x + 20} 97, ${x} 97, ${x} 89 Z M${x + 10} 96 V108 M${x + 5} 108 H${x + 15}`} stroke="#4E1D15" strokeWidth="1.2" />
      </g>
    ))}
    {/* Row 4 (4 glasses) */}
    {[18, 40, 62, 84].map((x) => (
      <g key={`r4-${x}`}>
        <path d={`M${x} 111 H${x + 20} C${x + 20} 119, ${x} 119, ${x} 111 Z M${x + 10} 118 V131 M${x + 5} 131 H${x + 15}`} stroke="#4E1D15" strokeWidth="1.2" />
      </g>
    ))}
    {/* Tray line */}
    <path d="M10 133 H110" stroke="#4E1D15" strokeWidth="1.35" strokeLinecap="round" />
  </svg>
);

const SketchBouquetDoodle: React.FC<{ flip?: boolean; className?: string }> = ({
  flip = false,
  className = 'h-20 w-16',
}) => (
  <svg
    viewBox="0 0 74 88"
    fill="none"
    aria-hidden="true"
    className={`${flip ? '-scale-x-100' : ''} ${className}`}
  >
    {/* Hand-sketched romantic flowers + stems tied with a ribbon bow */}
    <circle cx="24" cy="24" r="9" stroke="#4E1D15" strokeWidth="1.25" />
    <path d="M21 24 C23 20, 27 20, 27 24 C27 28, 21 28, 21 24" stroke="#4E1D15" strokeWidth="1" />
    <circle cx="42" cy="19" r="10" stroke="#4E1D15" strokeWidth="1.25" />
    <path d="M39 19 C41 15, 45 15, 45 19 C45 23, 39 23, 39 19" stroke="#4E1D15" strokeWidth="1" />
    <circle cx="54" cy="31" r="8" stroke="#4E1D15" strokeWidth="1.25" />
    <circle cx="34" cy="35" r="8.5" stroke="#4E1D15" strokeWidth="1.25" />
    {/* Stems */}
    <path d="M27 33 L38 78 M41 29 L39 79 M50 38 L37 78 M34 43 L40 77" stroke="#4E1D15" strokeWidth="1.2" strokeLinecap="round" />
    {/* Ribbon bow */}
    <path d="M38 56 C27 51, 24 61, 38 59 C52 61, 49 51, 38 56 Z" stroke="#4E1D15" strokeWidth="1.25" fill="#FDFBF4" />
    <path d="M37 59 L26 73 M39 59 L50 74" stroke="#4E1D15" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const SketchReveal: React.FC<{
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
          : 'opacity 760ms cubic-bezier(0.22, 1, 0.36, 1), transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
};

/* ============================================================================
   MAIN COMPONENT — LET'S GET MARRIED: SỔ TAY NÉT VẼ TAY & PHONG BÌ COTTON (FREE)
   ============================================================================ */
export const SketchbookLoveCardView: React.FC<SketchbookLoveCardViewProps> = React.memo(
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

    // Calm, Unhurried 5-Stage Tactile Cotton Envelope Opening Ritual:
    // sealed -> unsealing (wax seal lifts) -> unfolding (cotton V-flap opens)
    // -> peeking (TWO real Groom & Bride photos slide up & fan out of pocket for 1.55s!)
    // -> dissolving (gentle cross-fade into the full sketchbook invitation) -> open
    const [openPhase, setOpenPhase] = useState<
      'sealed' | 'unsealing' | 'unfolding' | 'peeking' | 'dissolving' | 'open'
    >(() => (envelopeOpenExternal ? 'open' : 'sealed'));
    const openTimersRef = useRef<number[]>([]);
    const isOpen = openPhase === 'open';
    const isUnsealing = openPhase !== 'sealed';
    const isUnfolding =
      openPhase === 'unfolding' || openPhase === 'peeking' || openPhase === 'dissolving';
    const isPeeking = openPhase === 'peeking' || openPhase === 'dissolving';
    const isDissolving = openPhase === 'dissolving';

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

    // Fonts (live synced with Studio font selector!)
    const customScriptFontId = card.customDesign?.scriptFontFamily || card.customDesign?.fontFamily;
    const customBodyFontId = card.customDesign?.bodyFontFamily;
    useEffect(() => {
      ensureCardFontLoaded(customScriptFontId);
      ensureCardFontLoaded(customBodyFontId);
    }, [customScriptFontId, customBodyFontId]);

    const bodyFont =
      resolveCardFontCss(customBodyFontId) || '"Be Vietnam Pro", system-ui, sans-serif';
    const scriptFont =
      resolveCardFontCss(customScriptFontId) || '"Great Vibes", "Dancing Script", cursive';

    const isDemo = isCatalogDemoCard(card, undefined, isPreview);
    // Couple & Event Data (neutral fallback on customer cards)
    const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Nguyễn Quốc Anh' : 'Chú Rể');
    const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Trần Minh Thư' : 'Cô Dâu');
    const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Quốc Anh' : 'Chú Rể');
    const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Minh Thư' : 'Cô Dâu');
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
        '2027-07-10';
      const parsed = extractYmdHmFromIso(
        card.targetIsoDate,
        fallbackYmd,
        card.weddingTimeDisplay || '18:00'
      );
      const [yrNum, moNum, dyNum] = parsed.ymd.split('-').map((n) => parseInt(n, 10));
      const year = yrNum || 2027;
      const month = moNum || 7;
      const day = dyNum || 10;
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
      // Build 7-day horizontal calendar strip centered smoothly around the exact wedding date!
      const stripDays: Array<{ dayNum: number; isWeddingDay: boolean }> = [];
      for (let offset = -2; offset <= 4; offset++) {
        const d = new Date(year, month - 1, day + offset);
        stripDays.push({
          dayNum: d.getDate(),
          isWeddingDay: offset === 0,
        });
      }
      return {
        year,
        month,
        day,
        dayPadded: String(day).padStart(2, '0'),
        monthPadded: String(month).padStart(2, '0'),
        weekday: weekdayNames[dt.getDay()] || 'Thứ Bảy',
        dotStamp: `${String(day).padStart(2, '0')} . ${String(month).padStart(2, '0')} . ${year}`,
        stripDays,
      };
    }, [card.targetIsoDate, card.weddingDateDisplay, card.weddingTimeDisplay, featuredEvent?.date]);

    const banquetTime = banquetEvent?.time || card.weddingTimeDisplay || '18:00';
    const ceremonyTime = ceremonyEvent?.time || '12:00';
    const venueName =
      banquetEvent?.venueName?.trim() || (isDemo ? 'Nhà Hàng Sân Vườn Nature Garden' : '');
    const venueAddress =
      banquetEvent?.address?.trim() ||
      (isDemo ? 'Số 24 Đường Ven Hồ, Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh' : '');
    const venueMapUrl = sanitizeExternalUrl(
      banquetEvent?.mapUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueName} ${venueAddress}`)}`
    );

    const groomAvatar =
      card.groom?.avatarUrl?.trim() || '/images/vn-wedding/groom-vest-classic.webp';
    const brideAvatar =
      card.bride?.avatarUrl?.trim() || '/images/vn-wedding/bride-gown-classic.webp';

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
      return isDemo ? DEFAULT_SKETCH_GALLERY.map((url, idx) => ({ url, rawIdx: idx })) : [];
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

    const dressSwatches = useMemo(() => {
      const custom = card.customDesign?.vipDressCode?.colors;
      if (Array.isArray(custom) && custom.length >= 2) {
        return custom.slice(0, 4);
      }
      return DEFAULT_DRESS_SWATCHES;
    }, [card.customDesign?.vipDressCode?.colors]);

    // Music playback (live synced with Studio music config!)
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

    // Lightbox, RSVP Form Expand & Gift Modal
    const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
    const [giftModalOpen, setGiftModalOpen] = useState(false);
    const [rsvpFormExpanded, setRsvpFormExpanded] = useState(false);

    // Smooth Gentle Auto-Scroll
    const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
      enabled: Boolean(isOpen && !isPreview && !isEditing),
      isPreview,
      isPaused: Boolean(lightboxIdx !== null || giftModalOpen || rsvpFormExpanded),
      speed: card.customDesign?.autoScrollSpeed || 'gentle',
      scrollContainerRef,
      startDelayMs: 1100,
    });

    // Calm, Unhurried 5-Stage Tactile Opening Ritual (~3.25s total so both emerging Bride & Groom photos shine clearly!)
    const handleOpenEnvelope = useCallback(() => {
      if (openPhase !== 'sealed') return;
      startCardAudio();
      if (reducedMotion) {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
        return;
      }
      setOpenPhase('unsealing');
      const t1 = window.setTimeout(() => setOpenPhase('unfolding'), 440);
      const t2 = window.setTimeout(() => setOpenPhase('peeking'), 1020);
      const t3 = window.setTimeout(() => setOpenPhase('dissolving'), 2580);
      const t4 = window.setTimeout(() => {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
      }, 3280);
      openTimersRef.current = [t1, t2, t3, t4];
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
      'sketchbook-love',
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
      card.timeline?.length || 0,
    ].join('|');
    useAutoTextSync(rootRef, resolvedSubControls.overrides, autoTextSyncKey);

    const wishes = getWishesBySlug(card.slug);

    useEffect(() => {
      if (lightboxIdx === null) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setLightboxIdx(null);
        if (e.key === 'ArrowRight')
          setLightboxIdx((i) => (i === null ? null : (i + 1) % galleryPhotos.length));
        if (e.key === 'ArrowLeft')
          setLightboxIdx((i) =>
            i === null ? null : (i - 1 + galleryPhotos.length) % galleryPhotos.length
          );
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [lightboxIdx, galleryPhotos.length]);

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

    const programRows = useMemo(() => {
      const defaults: Array<{
        time: string;
        title: string;
        note: string;
        doodle: 'glasses' | 'attire' | 'polaroids' | 'champagne' | 'cake';
      }> = [
        {
          time: ceremonyTime || '12:00',
          title: 'Đón Khách',
          note: 'Hãy mang theo tâm trạng thật vui và những nụ cười rạng rỡ nhất nhé!',
          doodle: 'glasses',
        },
        {
          time: '12:30',
          title: 'Nghi Lễ Thành Hôn',
          note: 'Khoảnh khắc thiêng liêng khi chúng mình trao lời hẹn ước trăm năm.',
          doodle: 'attire',
        },
        {
          time: '13:30',
          title: 'Chụp Ảnh Lưu Niệm',
          note: 'Cùng lưu giữ những khung hình kỷ niệm thật đẹp bên người thương.',
          doodle: 'polaroids',
        },
        {
          time: banquetTime || '18:00',
          title: 'Khai Tiệc Rượu',
          note: 'Thời gian thưởng thức ẩm thực ngon, nâng ly chúc phúc và khiêu vũ.',
          doodle: 'champagne',
        },
        {
          time: '21:30',
          title: 'Khép Lại Đêm Tiệc',
          note: 'Cắt bánh cưới, gửi trao yêu thương và những cái ôm ấm áp.',
          doodle: 'cake',
        },
      ];

      if (Array.isArray(card.timeline) && card.timeline.length >= 3) {
        const doodles: Array<'glasses' | 'attire' | 'polaroids' | 'champagne' | 'cake'> = [
          'glasses',
          'attire',
          'polaroids',
          'champagne',
          'cake',
        ];
        return card.timeline.slice(0, 5).map((item, idx) => ({
          time: item.time || defaults[idx % defaults.length].time,
          title: item.title || defaults[idx % defaults.length].title,
          note: defaults[idx % defaults.length].note,
          doodle: doodles[idx % doodles.length],
        }));
      }
      return defaults;
    }, [card.timeline, ceremonyTime, banquetTime]);

    return (
      <div
        className={
          isMobileFrame
            ? 'w-full'
            : 'min-h-[100dvh] w-full bg-gradient-to-b from-[#F5DCE0] via-[#F7E3E5] to-[#F3D7DB]'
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
            backgroundColor: '#FDFBF4',
            backgroundImage: `url("${SKETCH_COTTON_BG}")`,
            backgroundSize: '320px 320px',
            backgroundRepeat: 'repeat',
            backgroundPosition: 'top center',
            fontFamily: bodyFont,
            color: '#4E1D15',
          }}
          className={`relative mx-auto w-full overflow-x-clip ${
            isMobileFrame
              ? 'max-w-full'
              : 'max-w-[448px] shadow-[0_30px_84px_-24px_rgba(86,26,20,0.24)]'
          } ${!isOpen ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'}`}
        >
          <style>{SKETCH_KEYFRAMES}</style>

          {/* Soft Dreamy Pastel Watercolor Aura Clouds Floating Gently Under Seamless Paper */}
          {isOpen && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
              <div
                style={{
                  background:
                    'radial-gradient(circle, rgba(247,232,190,0.58) 0%, rgba(247,232,190,0) 70%)',
                }}
                className="absolute -right-12 top-8 h-64 w-64 rounded-full"
              />
              <div
                style={{
                  background:
                    'radial-gradient(circle, rgba(210,220,252,0.55) 0%, rgba(210,220,252,0) 70%)',
                }}
                className="absolute -left-16 top-[220px] h-64 w-64 rounded-full"
              />
              <div
                style={{
                  background:
                    'radial-gradient(circle, rgba(246,236,196,0.55) 0%, rgba(246,236,196,0) 70%)',
                }}
                className="absolute left-6 top-[460px] h-72 w-72 rounded-full"
              />
              <div
                style={{
                  background:
                    'radial-gradient(circle, rgba(210,220,252,0.52) 0%, rgba(210,220,252,0) 70%)',
                }}
                className="absolute -right-12 top-[960px] h-72 w-72 rounded-full"
              />
              <div
                style={{
                  background:
                    'radial-gradient(circle, rgba(247,233,192,0.58) 0%, rgba(247,233,192,0) 70%)',
                }}
                className="absolute left-4 top-[1420px] h-80 w-80 rounded-full"
              />
              <div
                style={{
                  background:
                    'radial-gradient(circle, rgba(214,224,252,0.48) 0%, rgba(214,224,252,0) 70%)',
                }}
                className="absolute -left-14 top-[1980px] h-72 w-72 rounded-full"
              />
              <div
                style={{
                  background:
                    'radial-gradient(circle, rgba(248,220,226,0.48) 0%, rgba(248,220,226,0) 70%)',
                }}
                className="absolute -right-12 bottom-[360px] h-72 w-72 rounded-full"
              />
            </div>
          )}

          {/* Studio Universal Direct Click-to-Edit Text Layer */}
          <UniversalTextEditLayer
            rootRef={rootRef}
            controls={resolvedSubControls}
            syncKey={autoTextSyncKey}
          />

          {/* ====================================================================
              TACTILE PHOTOREALISTIC FOLDED COTTON ENVELOPE & ESPRESSO WAX SEAL
              (100% real paper fold creases, genuine cotton grain, slow calm 2D
               unfolding physics — ZERO cartoon 3D hinges, ZERO square boxes!)
             ==================================================================== */}
          {!isOpen && (
            <div
              style={{
                opacity: isDissolving ? 0 : 1,
                transition: reducedMotion
                  ? 'none'
                  : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1)',
                backgroundColor: '#FAF3E7',
                backgroundImage: `url("${SKETCH_COTTON_BG}")`,
                backgroundSize: '320px 320px',
                backgroundRepeat: 'repeat',
              }}
              className={`${
                isMobileFrame ? 'absolute' : 'fixed'
              } inset-0 z-50 mx-auto flex h-full w-full ${
                isMobileFrame ? 'max-w-full' : 'max-w-[448px]'
              } flex-col items-center justify-between overflow-hidden px-5 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2.2rem,env(safe-area-inset-top))]`}
            >
              {/* Soft Pastel Watercolor Light Wash Behind Envelope */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(circle at 18% 18%, rgba(246,232,188,0.6) 0%, transparent 50%), radial-gradient(circle at 86% 24%, rgba(212,222,252,0.52) 0%, transparent 48%), radial-gradient(circle at 50% 84%, rgba(248,220,226,0.52) 0%, transparent 54%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Subtle Watercolor Stars Around Envelope */}
              {!reducedMotion && (
                <>
                  <WatercolorStar
                    color="#E8CF84"
                    delay="0s"
                    className="absolute right-8 top-16 h-6 w-6"
                  />
                  <WatercolorStar
                    color="#B4C4F4"
                    delay="1.1s"
                    className="absolute left-7 top-32 h-5 w-5"
                  />
                  <WatercolorStar
                    color="#E9B9BD"
                    delay="2.0s"
                    className="absolute bottom-28 right-9 h-5 w-5"
                  />
                </>
              )}

              {/* TOP EDITORIAL HEADER ON ENVELOPE SCREEN */}
              <div
                style={{
                  opacity: isUnfolding ? 0 : 1,
                  transform: isUnfolding ? 'translate3d(0, -10px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 520ms ease, transform 560ms ease',
                }}
                className="relative z-20 flex flex-col items-center text-center"
              >
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.34em] text-[#7D4A3F]">
                  THIỆP MỜI ĐÁM CƯỚI · SAVE THE DATE
                </p>
                <div className="mt-2">
                  <SketchOutlineHeading className="text-[22px] leading-none">
                    LET&apos;S GET MARRIED
                  </SketchOutlineHeading>
                </div>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-1.5 text-[30px] leading-tight text-[#4E1D15]"
                >
                  <SmartCoupleNames
                    left={groomShort}
                    sep={<span className="text-[0.76em] text-[#8E4B3E]">&amp;</span>}
                    right={brideShort}
                  />
                </p>
              </div>

              {/* CENTERPIECE: REAL FOLDED 600GSM COTTON ENVELOPE WITH TWO EMERGING GROOM & BRIDE PHOTOS */}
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
                aria-label="Chạm dấu sáp để mở phong bì thiệp cưới"
                className="group relative z-30 my-auto w-full max-w-[344px] cursor-pointer select-none focus:outline-none"
              >
                <div
                  style={{
                    transform: isDissolving
                      ? 'translate3d(0, 38px, 0)'
                      : isPeeking
                        ? 'translate3d(0, 32px, 0)'
                        : 'translate3d(0, 0, 0)',
                    transition: 'transform 900ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="relative aspect-[3/2] w-full"
                >
                  {/* Back Inner Cotton Cavity (physically behind the two emerging couple photos!) */}
                  <div className="pointer-events-none absolute inset-0 z-[5] overflow-hidden rounded-[4px] shadow-[0_24px_52px_-20px_rgba(78,29,21,0.34)]">
                    <img
                      src={ENV_CAVITY_IMG}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  {/* TWO REAL GROOM & BRIDE KEEPSAKE PRINTS PHYSICALLY TUCKED INSIDE THE COTTON POCKET! */}
                  <div
                    style={{ clipPath: 'inset(-220% -35% 0% -35%)' }}
                    className="pointer-events-none absolute inset-0 z-[15] flex items-center justify-center"
                  >
                    {/* LEFT EMERGING PRINT — CHÚ RỂ */}
                    <div
                      style={{
                        transform: isDissolving
                          ? 'translate3d(-34%, -62%, 0) rotate(-9deg) scale(1.02)'
                          : isPeeking
                            ? 'translate3d(-32%, -46%, 0) rotate(-8deg) scale(1)'
                            : isUnfolding
                              ? 'translate3d(-24%, -10%, 0) rotate(-4deg) scale(0.96)'
                              : 'translate3d(-16%, 22%, 0) rotate(-2deg) scale(0.92)',
                        opacity: isUnfolding ? 1 : 0,
                        transition:
                          'transform 960ms cubic-bezier(0.22, 1, 0.36, 1), opacity 380ms ease',
                      }}
                      className="absolute w-[42%] rounded-[2px] border border-[#C9B8A3]/75 bg-[#FFFDF9] p-1.5 pb-4 shadow-[0_14px_28px_-12px_rgba(78,38,22,0.34)]"
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-[#EFE7DA]">
                        <img
                          src={groomAvatar}
                          alt={`Chú rể ${groomShort}`}
                          draggable={false}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </div>

                    {/* RIGHT EMERGING PRINT — CÔ DÂU */}
                    <div
                      style={{
                        transform: isDissolving
                          ? 'translate3d(34%, -56%, 0) rotate(9deg) scale(1.02)'
                          : isPeeking
                            ? 'translate3d(32%, -40%, 0) rotate(8deg) scale(1)'
                            : isUnfolding
                              ? 'translate3d(24%, -6%, 0) rotate(4deg) scale(0.96)'
                              : 'translate3d(16%, 24%, 0) rotate(2deg) scale(0.92)',
                        opacity: isUnfolding ? 1 : 0,
                        transition:
                          'transform 1020ms cubic-bezier(0.22, 1, 0.36, 1) 70ms, opacity 380ms ease 50ms',
                      }}
                      className="absolute w-[42%] rounded-[2px] border border-[#C9B8A3]/75 bg-[#FFFDF9] p-1.5 pb-4 shadow-[0_14px_28px_-12px_rgba(78,38,22,0.34)]"
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-[#EFE7DA]">
                        <img
                          src={brideAvatar}
                          alt={`Cô dâu ${brideShort}`}
                          draggable={false}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Front V-Cut Cotton Envelope Pocket (100% transparent top V-mouth, solid cotton below!) */}
                  <div className="pointer-events-none relative z-20 h-full w-full overflow-hidden rounded-[4px]">
                    <img
                      src={ENV_FRONT_POCKET_IMG}
                      alt="Phong bì giấy cotton"
                      draggable={false}
                      className="h-full w-full object-cover"
                    />
                    {/* Fine Handwritten Date Stamp Gently Inked on Lower Pocket */}
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="pointer-events-none absolute bottom-3 left-0 right-0 text-center text-[17px] text-[#5C251C]/82"
                    >
                      {dateParts.dotStamp}
                    </p>
                  </div>

                  {/* Real Folded Cotton Triangular Top Flap — Connected Seamlessly Along Top Crease! */}
                  <div
                    style={{
                      transformOrigin: 'top center',
                      transform: isUnfolding ? 'scaleY(-1)' : 'scaleY(1)',
                      transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
                      zIndex: isUnfolding ? 4 : 30,
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 w-full"
                  >
                    <img
                      src={ENV_FLAP_IMG}
                      alt=""
                      draggable={false}
                      className="w-full object-contain"
                    />
                  </div>

                  {/* Real Photographed Espresso-Burgundy Rose Wax Seal (ZERO square box!) */}
                  <div
                    style={{
                      opacity: isUnsealing ? 0 : 1,
                      transform: isUnsealing
                        ? 'translate(-50%, -50%) translate3d(0, -16px, 0) scale(1.16)'
                        : 'translate(-50%, -50%) scale(1)',
                      transition: 'opacity 480ms ease, transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="absolute left-1/2 top-[51%] z-40 h-[72px] w-[72px]"
                  >
                    <div
                      style={{
                        animation:
                          !reducedMotion && !isUnsealing
                            ? 'skSealPulse 3.6s ease-in-out infinite'
                            : undefined,
                      }}
                      className="h-full w-full transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                    >
                      <img
                        src={ESPRESSO_WAX_SEAL}
                        alt="Dấu sáp mở thiệp"
                        draggable={false}
                        style={{
                          filter: 'drop-shadow(0 8px 14px rgba(64, 20, 14, 0.36))',
                        }}
                        className="h-full w-full object-contain"
                      />
                    </div>
                  </div>

                  {/* Soft Watercolor Confetti Flakes Drifting Gently Out When Unsealed */}
                  {!reducedMotion && isUnsealing && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 top-[51%] z-40 h-0 w-0"
                    >
                      {UNSEAL_FLAKES.map((fl, i) => (
                        <span
                          key={i}
                          style={
                            {
                              '--dx': fl.dx,
                              '--dy': fl.dy,
                              '--rot': fl.rot,
                              width: `${fl.w}px`,
                              height: `${fl.h}px`,
                              backgroundColor: fl.color,
                              borderRadius: '64% 36% 68% 32%',
                              animation: `skPetalDrift 1250ms cubic-bezier(0.22, 1, 0.36, 1) ${fl.delay}ms forwards`,
                            } as React.CSSProperties
                          }
                          className="absolute -left-1 -top-1"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* BOTTOM PERSONALIZED GUEST LINE & CTA */}
              <div
                style={{
                  opacity: isUnfolding ? 0 : 1,
                  transform: isUnfolding ? 'translate3d(0, 10px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 480ms ease, transform 520ms ease',
                }}
                className="relative z-20 flex w-full max-w-[300px] flex-col items-center text-center"
              >
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#7D4A3F]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-0.5 text-[26px] leading-tight text-[#4E1D15]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>

                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#561A14] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FDFBF4] shadow-[0_12px_26px_-10px_rgba(86,26,20,0.48)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#6D231B] active:scale-[0.98]"
                >
                  <span>Chạm Dấu Sáp Mở Thiệp</span>
                </button>
              </div>
            </div>
          )}

          {/* ====================================================================
              MAIN SEAMLESS HAND-DRAWN SKETCHBOOK WEDDING INVITATION BODY
              100% Continuous Cotton Paper + Pastel Auras — ZERO Box Frames!
             ==================================================================== */}
          <main
            aria-hidden={!isOpen}
            style={{
              opacity: isOpen || isDissolving ? 1 : 0,
              transition: reducedMotion ? 'none' : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`relative z-10 ${
              !isOpen && !isDissolving
                ? 'pointer-events-none invisible select-none'
                : !isOpen
                  ? 'pointer-events-none select-none'
                  : 'visible'
            }`}
          >
            {/* TOP CONTINUOUS CALLIGRAPHY TICKER RIBBON */}
            <SketchTickerRibbon
              text={`thiệp mời đám cưới · ${groomShort} & ${brideShort}`}
              reducedMotion={reducedMotion}
            />

            {/* ------------------------------------------------------------------
                SECTION 1: HERO — "LET'S GET MARRIED" + HAND-DRAWN COUPLE HOLDING REAL FRAMES
               ------------------------------------------------------------------ */}
            <InteractiveSectionBlock
              blockId="hero"
              label="Bìa chính Let's Get Married"
              controls={blockControls}
            >
              <header className="relative px-5 pb-6 pt-7">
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

                {!reducedMotion && (
                  <>
                    <WatercolorStar
                      color="#ECD48B"
                      delay="0.2s"
                      className="absolute right-4 top-5 h-6 w-6"
                    />
                    <WatercolorStar
                      color="#B5C5F5"
                      delay="1.4s"
                      className="absolute left-3 top-24 h-5 w-5"
                    />
                  </>
                )}

                {/* Stacked Outlined Headline + Hand-Drawn Interlocking Rings Doodle */}
                <div className="relative z-10 text-left">
                  <div className="flex items-start justify-between gap-2">
                    <h1 className="flex flex-col leading-[0.98]">
                      <SketchOutlineHeading className="text-[clamp(34px,10vw,44px)]">
                        LET&apos;S
                      </SketchOutlineHeading>
                      <span className="mt-1 flex items-center gap-3">
                        <SketchOutlineHeading className="text-[clamp(34px,10vw,44px)]">
                          GET
                        </SketchOutlineHeading>
                        <SketchRingsDoodle className="-mt-2 h-11 w-16 shrink-0" />
                      </span>
                      <SketchOutlineHeading className="mt-1 text-[clamp(34px,10vw,44px)]">
                        MARRIED
                      </SketchOutlineHeading>
                    </h1>
                  </div>
                </div>

                {/* SIGNATURE HAND-DRAWN WATERCOLOR GROOM & BRIDE HOLDING BEVELED WOODEN FRAMES WITH LIVE STUDIO PHOTOS! */}
                <div className="relative z-10 mt-5 grid grid-cols-2 items-end gap-1">
                  {/* Soft Dreamy Buttercream Heart Aura Glowing Gently Behind the Couple */}
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'radial-gradient(ellipse 68% 64% at 50% 48%, rgba(244,232,198,0.68) 0%, rgba(244,232,198,0) 72%)',
                    }}
                    className="pointer-events-none absolute -inset-x-2 inset-y-0 z-0"
                  />

                  {/* LEFT: GROOM WATERCOLOR SUIT & BOW TIE HOLDING WOODEN FRAME */}
                  <div className="relative z-10 flex flex-col items-center">
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="mb-0.5 text-[24px] leading-tight text-[#4E1D15]"
                    >
                      {groomShort}
                    </p>

                    <div
                      data-image-asset="groom-avatar"
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        isEditing && onSelectImageAsset
                          ? onSelectImageAsset('groom-avatar')
                          : setLightboxIdx(0)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (isEditing && onSelectImageAsset) onSelectImageAsset('groom-avatar');
                          else setLightboxIdx(0);
                        }
                      }}
                      className="group relative aspect-[541/760] w-full max-w-[196px] cursor-pointer select-none focus:outline-none"
                    >
                      {/* Live Studio-Editable Groom Photo Positioned Precisely Behind the Tilted Wooden Frame Window */}
                      <div
                        style={{
                          left: '31.4%',
                          top: '6.8%',
                          width: '40.0%',
                          height: '35.2%',
                          transform: 'rotate(3.6deg)',
                        }}
                        className="absolute z-10 overflow-hidden bg-[#ECE5DA]"
                      >
                        <img
                          src={groomAvatar}
                          alt={`Chú rể ${groomShort}`}
                          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                        />
                      </div>

                      {/* Transparent RGBA Watercolor & Ink Groom Illustration Overlapping In Front (Frame + Fingers!) */}
                      <img
                        src={GROOM_FRAME_SKETCH_RGBA}
                        alt=""
                        draggable={false}
                        className="pointer-events-none relative z-20 h-full w-full object-contain"
                      />

                      {isEditing && onSelectImageAsset && (
                        <span
                          data-studio-chrome="true"
                          className="absolute right-[26%] top-[9%] z-30 inline-flex items-center gap-0.5 rounded-full bg-black/75 px-1.5 py-0.5 text-[8.5px] font-semibold text-white"
                        >
                          <Camera className="h-2.5 w-2.5" /> Đổi
                        </span>
                      )}
                    </div>
                  </div>

                  {/* RIGHT: BRIDE FINE-INK SWEETHEART GOWN HOLDING WOODEN FRAME */}
                  <div className="relative z-10 flex flex-col items-center">
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="mb-0.5 text-[24px] leading-tight text-[#4E1D15]"
                    >
                      {brideShort}
                    </p>

                    <div
                      data-image-asset="bride-avatar"
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        isEditing && onSelectImageAsset
                          ? onSelectImageAsset('bride-avatar')
                          : setLightboxIdx(1)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (isEditing && onSelectImageAsset) onSelectImageAsset('bride-avatar');
                          else setLightboxIdx(1);
                        }
                      }}
                      className="group relative aspect-[529/760] w-full max-w-[192px] cursor-pointer select-none focus:outline-none"
                    >
                      {/* Live Studio-Editable Bride Photo Positioned Precisely Behind the Tilted Wooden Frame Window */}
                      <div
                        style={{
                          left: '24.2%',
                          top: '7.8%',
                          width: '49.2%',
                          height: '28.0%',
                          transform: 'rotate(-4.8deg)',
                        }}
                        className="absolute z-10 overflow-hidden bg-[#ECE5DA]"
                      >
                        <img
                          src={brideAvatar}
                          alt={`Cô dâu ${brideShort}`}
                          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                        />
                      </div>

                      {/* Transparent RGBA Watercolor & Ink Bride Illustration Overlapping In Front (Frame + Fingers!) */}
                      <img
                        src={BRIDE_FRAME_SKETCH_RGBA}
                        alt=""
                        draggable={false}
                        className="pointer-events-none relative z-20 h-full w-full object-contain"
                      />

                      {isEditing && onSelectImageAsset && (
                        <span
                          data-studio-chrome="true"
                          className="absolute right-[24%] top-[9%] z-30 inline-flex items-center gap-0.5 rounded-full bg-black/75 px-1.5 py-0.5 text-[8.5px] font-semibold text-white"
                        >
                          <Camera className="h-2.5 w-2.5" /> Đổi
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </header>
            </InteractiveSectionBlock>

            {/* ------------------------------------------------------------------
                SECTION 2: KÍNH GỬI QUÝ KHÁCH + GIA ĐÌNH + THÁNG & DẢI LỊCH TRÁI TIM
               ------------------------------------------------------------------ */}
            {renderSection(
              'couple',
              'Lời Mời & Ngày Cưới',
              <SketchReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-7">
                  {/* Heading + Hand-Drawn Dove with Ribbon */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex-1 text-center">
                      <h2
                        style={{ fontFamily: scriptFont }}
                        className="text-[32px] leading-tight text-[#4E1D15]"
                      >
                        Kính gửi {effectiveGuestName || 'Quý Khách'}!
                      </h2>
                    </div>
                    <SketchDoveDoodle className="-mr-2 -mt-2 h-16 w-16 shrink-0" />
                  </div>

                  {/* Warm Invitation Paragraph */}
                  <p className="mx-auto mt-2 max-w-[330px] text-center text-[12.5px] leading-[1.8] text-[#5B2E24]">
                    {card.loveStoryText ||
                      'Trong cuộc đời chúng mình sắp đón một cột mốc thật hạnh phúc. Chúng mình mong muốn được sẻ chia niềm vui trọn vẹn này cùng những người thân yêu nhất trong ngày lễ thành hôn:'}
                  </p>

                  {/* Two Families Summary (Synced with Studio!) */}
                  <div className="mx-auto mt-5 grid max-w-[340px] grid-cols-[1fr_1px_1fr] items-start gap-3 border-y border-[#4E1D15]/15 py-3.5 text-center">
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#8A4E41]">
                        Nhà Trai
                      </p>
                      <p className="mt-1 text-[11.5px] font-semibold leading-snug text-[#4E1D15]">
                        {card.groom?.fatherName || 'Ông Nguyễn Văn Minh'}
                      </p>
                      <p className="text-[11.5px] font-semibold leading-snug text-[#4E1D15]">
                        {card.groom?.motherName || 'Bà Lê Thị Thu Hằng'}
                      </p>
                    </div>
                    <div className="mt-1 h-12 w-px bg-[#4E1D15]/20" />
                    <div>
                      <p className="text-[9px] font-bold uppercase tracking-[0.22em] text-[#8A4E41]">
                        Nhà Gái
                      </p>
                      <p className="mt-1 text-[11.5px] font-semibold leading-snug text-[#4E1D15]">
                        {card.bride?.fatherName || 'Ông Trần Quốc Tuấn'}
                      </p>
                      <p className="text-[11.5px] font-semibold leading-snug text-[#4E1D15]">
                        {card.bride?.motherName || 'Bà Phạm Ngọc Lan'}
                      </p>
                    </div>
                  </div>

                  {/* SIGNATURE OUTLINED MONTH + 7-DAY HORIZONTAL WEEK STRIP WITH INK HEART! */}
                  <div className="mt-8 text-center">
                    <SketchOutlineHeading className="py-0.5 text-[32px] leading-[1.35]">
                      THÁNG {dateParts.monthPadded}
                    </SketchOutlineHeading>
                    <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#8A4E41]">
                      {dateParts.weekday} · NĂM {dateParts.year}
                    </p>

                    <div className="mx-auto mt-4 flex max-w-[340px] items-center justify-between px-2">
                      {dateParts.stripDays.map((item, idx) => (
                        <div
                          key={idx}
                          className="relative flex h-12 w-11 items-center justify-center"
                        >
                          {item.isWeddingDay && (
                            <svg
                              viewBox="0 0 64 58"
                              fill="none"
                              aria-hidden="true"
                              style={{
                                animation: reducedMotion
                                  ? 'none'
                                  : 'skHeartPulse 3.6s ease-in-out infinite',
                              }}
                              className="pointer-events-none absolute -inset-1.5 h-[56px] w-[58px]"
                            >
                              <path
                                d="M32 52 C18 43, 6 31, 6 18 C6 9, 14 4, 22 6 C27 7, 30 11, 32 15 C34 10, 39 5, 46 6 C54 7, 59 14, 57 23 C55 34, 43 44, 32 52 Z"
                                stroke="#561A14"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                              <path
                                d="M31 50 C19 42, 9 31, 9 19 C9 11, 15 7, 22 8 C26 9, 30 13, 32 16 C35 12, 40 7, 46 8 C52 9, 56 15, 54 23 C52 33, 42 42, 31 50"
                                stroke="#561A14"
                                strokeWidth="0.95"
                                strokeOpacity="0.65"
                              />
                            </svg>
                          )}
                          <span
                            style={{ fontFamily: scriptFont }}
                            className={`relative z-10 leading-none ${
                              item.isWeddingDay
                                ? 'text-[30px] font-bold text-[#4E1D15]'
                                : 'text-[23px] text-[#6B3B31]'
                            }`}
                          >
                            {item.dayNum}
                          </span>
                        </div>
                      ))}
                    </div>

                    {card.lunarDateDisplay && (
                      <p className="mt-2 text-[11px] italic text-[#8A4E41]">
                        ({card.lunarDateDisplay})
                      </p>
                    )}
                  </div>
                </section>
              </SketchReveal>
            )}

            {/* ------------------------------------------------------------------
                SECTION 3: ĐỊA ĐIỂM — BANQUET TABLE SKETCH LEFT + VENUE RIGHT
               ------------------------------------------------------------------ */}
            {renderSection(
              'events',
              'Địa Điểm Tổ Chức',
              <SketchReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-5 py-7">
                  {!reducedMotion && (
                    <WatercolorStar
                      color="#B5C5F5"
                      delay="0.7s"
                      className="absolute right-8 top-2 h-5 w-5"
                    />
                  )}
                  <div className="grid grid-cols-[136px_1fr] items-center gap-3">
                    <div className="-ml-2 flex justify-center">
                      <SketchBanquetTableDoodle className="h-44 w-36" />
                    </div>
                    <div className="text-left">
                      <SketchOutlineHeading className="py-0.5 text-[28px] leading-[1.35]">
                        ĐỊA ĐIỂM
                      </SketchOutlineHeading>
                      <p className="mt-3 text-[13px] font-bold leading-snug text-[#4E1D15]">
                        {venueName}
                      </p>
                      <p className="mt-1.5 text-[11.5px] leading-[1.7] text-[#66392E]">
                        {venueAddress}
                      </p>
                      <div className="mt-3.5 flex flex-wrap items-center gap-2">
                        <a
                          href={venueMapUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#4E1D15] bg-[#561A14] px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#FDFBF4] transition hover:bg-[#6E231B]"
                        >
                          <Navigation className="h-3 w-3" />
                          <span>Chỉ Đường</span>
                          <ExternalLink className="h-2.5 w-2.5 opacity-80" />
                        </a>
                        <button
                          type="button"
                          onClick={handleAddCalendar}
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1 rounded-full border border-[#4E1D15]/60 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#4E1D15] transition hover:bg-[#4E1D15]/8"
                        >
                          <span>Lưu Lịch</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </section>
              </SketchReveal>
            )}

            {/* ------------------------------------------------------------------
                SECTION 4: LỊCH TRÌNH (CHƯƠNG TRÌNH) — ALTERNATING SKETCH DOODLES
               ------------------------------------------------------------------ */}
            {renderSection(
              'story',
              'Lịch Trình Hôn Lễ',
              <SketchReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-7">
                  <div className="text-center">
                    <SketchOutlineHeading className="py-0.5 text-[30px] leading-[1.35]">
                      LỊCH TRÌNH
                    </SketchOutlineHeading>
                  </div>

                  <div className="mt-7 space-y-6">
                    {programRows.map((row, idx) => {
                      const doodleOnRight = idx % 2 === 0;
                      return (
                        <div
                          key={`${row.time}-${idx}`}
                          className={`flex items-center justify-between gap-4 ${
                            doodleOnRight ? 'flex-row' : 'flex-row-reverse'
                          }`}
                        >
                          <div className={`flex-1 ${doodleOnRight ? 'text-left' : 'text-right'}`}>
                            <p className="text-[19px] font-extrabold italic leading-none tracking-[0.04em] text-[#561A14]">
                              {row.time}
                            </p>
                            <p
                              style={{ fontFamily: scriptFont }}
                              className="mt-1 text-[25px] leading-tight text-[#4E1D15]"
                            >
                              {row.title}
                            </p>
                            <p className="mt-1 text-[11px] leading-relaxed text-[#6E3E33]">
                              {row.note}
                            </p>
                          </div>

                          <div className="flex w-20 shrink-0 items-center justify-center">
                            <SketchTimelineDoodle kind={row.doodle} className="h-16 w-16" />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </SketchReveal>
            )}

            {/* ------------------------------------------------------------------
                SECTION 5: ALBUM ẢNH CƯỚI — BALANCED 3:4 PORTRAIT SKETCH POLAROIDS
               ------------------------------------------------------------------ */}
            {renderSection(
              'gallery',
              'Album Ảnh Cưới',
              <SketchReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-7 text-center">
                  <SketchOutlineHeading className="text-[28px] leading-none">
                    ALBUM ẢNH
                  </SketchOutlineHeading>
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="mt-1 text-[24px] text-[#66392E]"
                  >
                    Những khoảnh khắc ngọt ngào
                  </p>

                  {hasCustomGalleryDesign ? (
                    <div className="mt-5">
                      <WeddingGalleryCarousel
                        gallery={galleryPhotos}
                        focalPoints={card.customDesign?.galleryImageFocalPoints}
                        coverLayout="vn-so-tay-ve-tay-lets-get-married"
                        galleryStyleOverride={card.customDesign?.galleryStyle}
                        galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                        galleryTransitionOverride={card.customDesign?.galleryTransition}
                        tokens={resolveCardVisualTokens(
                          card.themeId,
                          'vn-so-tay-ve-tay-lets-get-married'
                        )}
                        isPreview={isPreview}
                        isMobileFrame
                        pauseAutoPlay={lightboxIdx !== null || !isOpen}
                        onSelectPhoto={(idx) => {
                          const targetRawIdx = galleryEntries[idx]?.rawIdx ?? idx;
                          if (isEditing && onSelectImageAsset) {
                            onSelectImageAsset(`gallery:${targetRawIdx}`);
                          } else {
                            setLightboxIdx(idx);
                          }
                        }}
                      />
                    </div>
                  ) : (
                    /* Uniform 3:4 Portrait Polaroid Grid (Zero cropped faces!) */
                    <div className="mt-5 grid grid-cols-2 gap-3">
                      {galleryEntries.map((entry, idx) => {
                        const fp = card.customDesign?.galleryImageFocalPoints?.[entry.url];
                        return (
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
                                setLightboxIdx(idx);
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                if (isEditing && onSelectImageAsset)
                                  onSelectImageAsset(`gallery:${entry.rawIdx}`);
                                else setLightboxIdx(idx);
                              }
                            }}
                            className={`group relative cursor-pointer border-[1.5px] border-[#4E1D15]/75 bg-[#FFFDF8] p-1.5 pb-4 shadow-[0_10px_22px_-14px_rgba(78,29,21,0.28)] transition duration-500 hover:rotate-0 ${
                              idx % 2 === 0 ? '-rotate-[1.2deg]' : 'rotate-[1.2deg]'
                            }`}
                          >
                            <div className="aspect-[3/4] w-full overflow-hidden bg-[#EFE7DA]">
                              <img
                                loading="lazy"
                                decoding="async"
                                src={entry.url}
                                alt={`Ảnh cưới ${idx + 1}`}
                                style={{
                                  objectPosition: fp ? `${fp.x}% ${fp.y}%` : '50% 20%',
                                }}
                                className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                              />
                            </div>
                            {isEditing && onSelectImageAsset && (
                              <span
                                data-studio-chrome="true"
                                className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold text-white"
                              >
                                <Camera className="h-2.5 w-2.5" /> Đổi
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>
              </SketchReveal>
            )}

            {/* ------------------------------------------------------------------
                SECTION 6: TRANG PHỤC (DRESS CODE) — FLANKING CANDELABRAS + SKETCH SWATCHES
               ------------------------------------------------------------------ */}
            {renderSection(
              'countdown',
              'Trang Phục (Dress Code)',
              <SketchReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-5 py-7 text-center">
                  <SketchOutlineHeading className="text-[28px] leading-none">
                    TRANG PHỤC
                  </SketchOutlineHeading>

                  <div className="mt-4 grid grid-cols-[54px_1fr_54px] items-center gap-2">
                    <SketchCandelabraDoodle className="mx-auto h-32 w-14" />
                    <p className="text-[11.5px] leading-[1.78] text-[#5B2E24]">
                      Chúng mình sẽ rất vui nếu Quý khách lựa chọn trang phục dự tiệc đồng điệu theo
                      bảng màu nhẹ nhàng bên dưới để những bức ảnh kỷ niệm thêm phần trọn vẹn.
                    </p>
                    <SketchCandelabraDoodle className="mx-auto h-32 w-14" />
                  </div>

                  {/* 4 Organic Multi-Stroke Hand-Sketched Dress Code Color Swatches */}
                  <div className="mx-auto mt-5 flex max-w-[320px] items-center justify-center gap-4">
                    {dressSwatches.map((hex, i) => (
                      <div
                        key={`${hex}-${i}`}
                        className="relative flex h-14 w-14 items-center justify-center"
                      >
                        <span
                          style={{ backgroundColor: hex }}
                          className="h-11 w-11 rounded-[48%_52%_50%_50%/52%_48%_52%_48%]"
                        />
                        <svg
                          viewBox="0 0 60 60"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                          <path
                            d="M30 4 C45 3, 56 14, 55 30 C56 46, 44 56, 29 55 C14 56, 4 45, 5 29 C4 14, 16 5, 30 4 Z"
                            stroke="#4E1D15"
                            strokeWidth="1.25"
                          />
                          <path
                            d="M28 6 C44 6, 54 17, 53 31 C53 45, 42 54, 28 53 C15 53, 6 43, 7 30 C7 16, 17 6, 28 6"
                            stroke="#4E1D15"
                            strokeWidth="0.75"
                            strokeOpacity="0.65"
                          />
                        </svg>
                      </div>
                    ))}
                  </div>
                </section>
              </SketchReveal>
            )}

            {/* ------------------------------------------------------------------
                SECTION 7: XÁC NHẬN THAM DỰ (RSVP) — CHAMPAGNE TOWER + MULTI-STROKE OVAL CTA
               ------------------------------------------------------------------ */}
            {renderSection(
              'rsvp',
              'Xác Nhận Tham Dự & Lời Chúc',
              <SketchReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section ref={rsvpSectionRef} className="relative px-6 py-7">
                  <div className="grid grid-cols-[1fr_114px] items-center gap-2">
                    <div className="text-left">
                      <SketchOutlineHeading className="text-[28px] leading-none">
                        XÁC NHẬN
                      </SketchOutlineHeading>
                      <p className="mt-3 text-[12px] leading-[1.75] text-[#5B2E24]">
                        Chúng mình sẽ rất hạnh phúc khi được đón tiếp bạn và gửi trao những lời chúc
                        ngọt ngào trong ngày chung đôi!
                      </p>
                    </div>
                    <SketchChampagneTowerDoodle className="-mr-2 h-36 w-28 justify-self-end" />
                  </div>

                  {/* SIGNATURE MULTI-STROKE HAND-DRAWN OVAL SKETCH CTA BUTTON */}
                  {!rsvpFormExpanded && !rsvpDone && (
                    <div className="mt-5 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setRsvpFormExpanded(true)}
                        className="group relative flex h-[74px] w-[276px] cursor-pointer items-center justify-center focus:outline-none"
                      >
                        <svg
                          viewBox="0 0 280 76"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full transition duration-300 group-hover:scale-[1.03]"
                        >
                          <ellipse
                            cx="140"
                            cy="38"
                            rx="130"
                            ry="29"
                            fill="#F4E7C8"
                            fillOpacity="0.62"
                          />
                          <path
                            d="M20 38 C22 14, 92 8, 146 9 C206 10, 262 17, 264 38 C266 58, 206 67, 138 67 C76 67, 18 59, 20 38 Z"
                            stroke="#4E1D15"
                            strokeWidth="1.5"
                          />
                          <path
                            d="M14 40 C17 17, 88 12, 142 12 C202 12, 266 20, 268 37 C270 55, 204 64, 140 64 C78 64, 12 56, 14 40"
                            stroke="#4E1D15"
                            strokeWidth="0.95"
                            strokeOpacity="0.72"
                          />
                          <path
                            d="M26 35 C30 16, 98 6, 152 8 C212 10, 258 20, 258 40 C258 60, 198 69, 132 68 C70 67, 22 54, 26 35"
                            stroke="#4E1D15"
                            strokeWidth="0.75"
                            strokeOpacity="0.55"
                          />
                        </svg>
                        <span className="relative z-10 text-[13.5px] font-bold tracking-[0.06em] text-[#4E1D15]">
                          Điền phiếu tham dự
                        </span>
                      </button>
                    </div>
                  )}

                  {rsvpDone ? (
                    <div className="mx-auto mt-5 max-w-[330px] border-y border-[#4E1D15]/30 py-4 text-center">
                      <CheckCircle2 className="mx-auto h-6 w-6 text-[#561A14]" />
                      <p className="mt-1.5 text-[14px] font-semibold text-[#4E1D15]">
                        Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          setRsvpDone(false);
                          setRsvpFormExpanded(true);
                        }}
                        className="mt-2 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.16em] text-[#7D4A3F] underline underline-offset-4 hover:text-[#4E1D15]"
                      >
                        Gửi thêm lời chúc khác
                      </button>
                    </div>
                  ) : (
                    rsvpFormExpanded && (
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
                            className="w-full border-0 border-b border-[#4E1D15]/45 bg-transparent px-1 py-2 text-[13px] text-[#4E1D15] outline-none placeholder:text-[#8E655A] focus:border-[#561A14]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRsvpSide('groom')}
                            className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                              rsvpSide === 'groom'
                                ? 'border-[#561A14] bg-[#561A14] text-[#FDFBF4]'
                                : 'border-[#4E1D15]/40 text-[#5B2E24] hover:border-[#561A14]'
                            }`}
                          >
                            Khách Nhà Trai
                          </button>
                          <button
                            type="button"
                            onClick={() => setRsvpSide('bride')}
                            className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                              rsvpSide === 'bride'
                                ? 'border-[#561A14] bg-[#561A14] text-[#FDFBF4]'
                                : 'border-[#4E1D15]/40 text-[#5B2E24] hover:border-[#561A14]'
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
                                ? 'border-[#561A14] bg-[#F4E7C8]/80 text-[#4E1D15]'
                                : 'border-[#4E1D15]/30 text-[#7D4A3F]'
                            }`}
                          >
                            Sẽ Tham Dự
                          </button>
                          <button
                            type="button"
                            onClick={() => setRsvpStatus('declined')}
                            className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                              rsvpStatus === 'declined'
                                ? 'border-[#561A14] bg-[#F4E7C8]/80 text-[#4E1D15]'
                                : 'border-[#4E1D15]/30 text-[#7D4A3F]'
                            }`}
                          >
                            Gửi Lời Chúc
                          </button>
                        </div>

                        {rsvpStatus === 'attending' && (
                          <div className="flex items-center justify-between border-b border-[#4E1D15]/30 pb-2 text-[12px] text-[#5B2E24]">
                            <span>Số lượng người tham dự:</span>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#4E1D15]/50 text-sm font-bold text-[#4E1D15]"
                              >
                                −
                              </button>
                              <span className="w-5 text-center font-bold tabular-nums text-[#4E1D15]">
                                {rsvpCount}
                              </span>
                              <button
                                type="button"
                                onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#4E1D15]/50 text-sm font-bold text-[#4E1D15]"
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
                            className="w-full resize-none border-0 border-b border-[#4E1D15]/45 bg-transparent px-1 py-2 text-[13px] text-[#4E1D15] outline-none placeholder:text-[#8E655A] focus:border-[#561A14]"
                          />
                        </div>

                        {rsvpError && (
                          <p className="text-[11.5px] font-medium text-[#B91C1C]">{rsvpError}</p>
                        )}

                        <button
                          type="submit"
                          disabled={rsvpSubmitting}
                          className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#561A14] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FDFBF4] shadow-sm transition hover:bg-[#6D231B] disabled:opacity-60"
                        >
                          <PenLine className="h-3.5 w-3.5" />
                          <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                        </button>
                      </form>
                    )
                  )}

                  {wishes.length > 0 && (
                    <div className="mx-auto mt-6 max-w-[330px] divide-y divide-[#4E1D15]/15 border-t border-[#4E1D15]/20 text-left">
                      {wishes.slice(0, 6).map((w) => (
                        <div key={w.id} className="py-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <p className="text-[13px] font-bold text-[#561A14]">{w.authorName}</p>
                            <span className="text-[10px] text-[#8E655A]">
                              {formatRelativeDateVi(w.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] leading-relaxed text-[#5B2E24]">
                            {w.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </SketchReveal>
            )}

            {/* ------------------------------------------------------------------
                SECTION 8: MỪNG CƯỚI VIETQR & FOOTER WITH BOUQUETS + BOTTOM RIBBON
               ------------------------------------------------------------------ */}
            {renderSection(
              'gift',
              'Hộp Mừng Cưới (VietQR)',
              <SketchReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-4 text-center">
                  <button
                    type="button"
                    onClick={() => setGiftModalOpen(true)}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#4E1D15]/55 px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#4E1D15] transition hover:bg-[#561A14] hover:text-[#FDFBF4]"
                  >
                    <span>Gửi Mừng Cưới VietQR</span>
                  </button>
                </section>
              </SketchReveal>
            )}

            {/* FOOTER FLANKED BY HAND-DRAWN WEDDING BOUQUETS */}
            <footer className="relative z-10 px-4 pb-6 pt-5 text-center">
              <div className="flex items-center justify-between gap-1">
                <SketchBouquetDoodle className="h-20 w-16 shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-medium tracking-[0.1em] text-[#7D4A3F]">
                    Với tất cả yêu thương,
                  </p>
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="mt-1 text-[28px] leading-tight text-[#4E1D15]"
                  >
                    <SmartCoupleNames
                      left={brideShort}
                      sep={<span className="text-[0.75em] text-[#8A4E41]">&amp;</span>}
                      right={groomShort}
                    />
                  </p>
                </div>
                <SketchBouquetDoodle flip className="h-20 w-16 shrink-0" />
              </div>

              {!isEditing && (
                <button
                  type="button"
                  onClick={handleReplayEnvelope}
                  className="mt-3 inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#7D4A3F] transition hover:text-[#4E1D15]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Xem lại mở phong bì</span>
                </button>
              )}

              {shouldShowWatermark(card) && (
                <p className="mt-3 text-[10px] tracking-[0.16em] text-[#8E655A]">
                  Thiết kế bởi Thiệp 2T
                </p>
              )}
            </footer>

            {/* BOTTOM CONTINUOUS CALLIGRAPHY TICKER RIBBON */}
            <SketchTickerRibbon
              text={`thiệp mời đám cưới · ${dateParts.dotStamp}`}
              reducedMotion={reducedMotion}
            />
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
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#4E1D15]/40 bg-[#FDFBF4]/95 text-[#561A14] shadow-md backdrop-blur-md transition hover:scale-105"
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
                  setLightboxIdx((lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length);
                }}
                aria-label="Ảnh trước"
                className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <img
                src={galleryPhotos[lightboxIdx]}
                alt={`Ảnh cưới ${idxLabel(lightboxIdx)}`}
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
      </div>
    );
  }
);

function idxLabel(idx: number): string {
  return String(idx + 1);
}

SketchbookLoveCardView.displayName = 'SketchbookLoveCardView';
