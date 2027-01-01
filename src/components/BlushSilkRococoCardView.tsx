import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  Music,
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
import { normalizeDressCode, toSafeYouTubeEmbedUrl } from '../utils/vipFeatures';
import { isCatalogDemoCard, shouldShowWatermark } from '../utils/vipRules';
import {
  extractYmdHmFromIso,
  parseVietnameseDateToYmd,
  resolveFeaturedWeddingEvent,
} from '../utils/weddingDateSync';
import { useCardAutoScroll } from '../hooks/useCardAutoScroll';
import { CanvasElementsLayer } from './CanvasElementsLayer';
import { HeroCanvasOverlayProps } from './CardHeroSection';
import { CompactAutoScrollButton } from './CompactAutoScrollButton';
import { SubElementControls } from './EditableSlot';
import { CalendarDateSelection } from './EventCalendarCard';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { OfficialSpotifyDock } from './OfficialSpotifyDock';
import { SmartCoupleNames } from './SmartCoupleNames';
import { resolveCardVisualTokens } from './ThemeTokens';
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';
import { WeddingGalleryCarousel } from './WeddingGalleryCarousel';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface BlushSilkRococoCardViewProps {
  card: WeddingCardData;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  envelopeOpenExternal?: boolean;
  onEnvelopeOpenChange?: (open: boolean) => void;
  canvasOverlay?: HeroCanvasOverlayProps;
  blockControls?: InteractiveBlockControls;
  subElementControls?: SubElementControls;
  guestName?: string;
  animationReplayNonce?: number;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  onCalendarDateChange?: (next: CalendarDateSelection) => void;
  onSelectImageAsset?: (
    asset: 'hero' | 'groom-avatar' | 'bride-avatar' | `gallery:${number}`
  ) => void;
}

const BLUSH_TOILE_IMG = '/images/blush-silk-rococo/blush-toile-wallpaper.webp';
const ENV_CLOSED_IMG = '/images/blush-silk-rococo/blush-env-closed-rgba.webp';
const ENV_OPEN_BACK_IMG = '/images/blush-silk-rococo/blush-env-open-back-rgba.webp';
const ENV_OPEN_POCKET_IMG = '/images/blush-silk-rococo/blush-env-open-pocket-rgba.webp';
const WINE_SWAN_SEAL_IMG = '/images/blush-silk-rococo/wine-swan-wax-seal-rgba.webp';

const DEMO_GALLERY = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
];

const DEFAULT_DRESS_SWATCHES = ['#6E1938', '#E7B7C4', '#F8ECEE', '#99A886', '#421728'];
const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const DEFAULT_SECTION_ORDER: CardSectionKey[] = [
  'couple',
  'story',
  'events',
  'countdown',
  'gallery',
  'rsvp',
  'gift',
];

const BSR_KEYFRAMES = `
@keyframes bsrSealGleam {
  0%, 100% { transform: translate3d(-140%, 0, 0) rotate(22deg); opacity: 0; }
  42% { opacity: 0.5; }
  72% { transform: translate3d(175%, 0, 0) rotate(22deg); opacity: 0; }
}
@keyframes bsrSealHalo {
  0%, 100% { transform: scale(0.95); opacity: 0.28; }
  50% { transform: scale(1.12); opacity: 0.65; }
}
@keyframes bsrRippleWave {
  0% { transform: scale(0.6); opacity: 0.65; }
  100% { transform: scale(2.4); opacity: 0; }
}
@keyframes bsrMoteDrift {
  0% { transform: translate3d(0, 0, 0) scale(0.45) rotate(0deg); opacity: 0; }
  22% { opacity: 0.85; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.95) rotate(var(--rot)); opacity: 0; }
}
@keyframes bsrSilkSparkleRise {
  0% { transform: translate3d(0, 12px, 0) scale(0.5); opacity: 0; }
  30% { opacity: 0.78; }
  100% { transform: translate3d(var(--sx), -78px, 0) scale(1); opacity: 0; }
}
@keyframes bsrAmbientDust {
  0%, 100% { transform: translate3d(0, 0, 0) scale(0.92); opacity: 0.24; }
  50% { transform: translate3d(4px, -11px, 0) scale(1.06); opacity: 0.56; }
}
@keyframes bsrGentleFloat {
  0%, 100% { transform: translate3d(0, 0, 0); }
  50% { transform: translate3d(0, -4px, 0); }
}
`;

const UNSEAL_MOTES = [
  { dx: '-94px', dy: '-62px', rot: '-26deg', w: 7, h: 4, color: '#E8B5C4', delay: 20 },
  { dx: '96px', dy: '-58px', rot: '32deg', w: 6.5, h: 4, color: '#9BA989', delay: 45 },
  { dx: '-108px', dy: '14px', rot: '-40deg', w: 7.5, h: 3.8, color: '#6E1938', delay: 65 },
  { dx: '102px', dy: '18px', rot: '38deg', w: 7, h: 3.8, color: '#F6E4E8', delay: 55 },
  { dx: '-54px', dy: '-86px', rot: '-18deg', w: 5.5, h: 5.5, color: '#D498AA', delay: 35 },
  { dx: '56px', dy: '-80px', rot: '22deg', w: 5.5, h: 5.5, color: '#B3C0A1', delay: 80 },
];

const FAN_SPARKLES = [
  { left: '18%', top: '42%', sx: '-16px', size: 5, delay: 80, color: '#F7E7EC' },
  { left: '34%', top: '34%', sx: '-8px', size: 4, delay: 210, color: '#E5B2C2' },
  { left: '50%', top: '28%', sx: '4px', size: 5.5, delay: 140, color: '#FFF8FA' },
  { left: '66%', top: '35%', sx: '12px', size: 4, delay: 280, color: '#C2CFAF' },
  { left: '82%', top: '43%', sx: '18px', size: 5, delay: 160, color: '#E5B2C2' },
];

const AMBIENT_DUST = [
  { left: '11%', top: '16%', size: 4, dur: 6.2, delay: 0.3 },
  { left: '88%', top: '20%', size: 3.5, dur: 6.8, delay: 1.0 },
  { left: '17%', top: '76%', size: 3.5, dur: 7.2, delay: 1.8 },
  { left: '84%', top: '79%', size: 4, dur: 6.4, delay: 2.4 },
  { left: '50%', top: '9%', size: 3, dur: 7.6, delay: 0.7 },
];

type RoseSilkIconName =
  | 'swans'
  | 'pearl-shell'
  | 'rings'
  | 'villa'
  | 'champagne'
  | 'dining'
  | 'dance'
  | 'cake'
  | 'car'
  | 'heart-locket'
  | 'dress'
  | 'gift-bow'
  | 'map-pin'
  | 'calendar'
  | 'phone'
  | 'rsvp-quill';

/**
 * 100% frameless pure inline `<svg>` icons tailored to Blush Silk Rococo aesthetic.
 * Zero square borders, zero solid card wrappers, zero emojis, transparent background.
 */
const RoseSilkIcon: React.FC<{
  name: RoseSilkIconName;
  className?: string;
}> = ({ name, className = 'h-6 w-6' }) => {
  switch (name) {
    case 'swans':
      return (
        <svg viewBox="0 0 88 46" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          {/* Left swan gracefully arching neck to form a center heart */}
          <path
            d="M44 19C41.5 11.5 34.5 7 29.5 10.5C25.5 13.3 27.5 19.5 31 23.5C24.5 23 16 25 11 31.5C14.5 37 24.5 39 36.5 37.5C40.5 37 42.5 35.5 44 33"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M17 31C21.5 28.8 27 29.2 31.5 31.2M20 34.2C24.5 32.8 29 33 33.5 34.2"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Right swan mirroring left */}
          <path
            d="M44 19C46.5 11.5 53.5 7 58.5 10.5C62.5 13.3 60.5 19.5 57 23.5C63.5 23 72 25 77 31.5C73.5 37 63.5 39 51.5 37.5C47.5 37 45.5 35.5 44 33"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M71 31C66.5 28.8 61 29.2 56.5 31.2M68 34.2C63.5 32.8 59 33 54.5 34.2"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinecap="round"
            opacity="0.72"
          />
          {/* Delicate water ripple under swans */}
          <path
            d="M22 41.5C30 43.2 38 40.5 44 42C50 40.5 58 43.2 66 41.5"
            stroke="currentColor"
            strokeWidth="1"
            strokeLinecap="round"
            opacity="0.5"
          />
        </svg>
      );
    case 'pearl-shell':
      return (
        <svg viewBox="0 0 40 34" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path
            d="M20 29C12 29 6 24 4.5 17C3.8 13.5 6.2 10.5 9 10.8C9.8 7.6 13.2 6 16 7.4C17.4 4.8 22.6 4.8 24 7.4C26.8 6 30.2 7.6 31 10.8C33.8 10.5 36.2 13.5 35.5 17C34 24 28 29 20 29Z"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M20 28V9M20 28L12.5 11.5M20 28L27.5 11.5M20 28L7.5 16.5M20 28L32.5 16.5"
            stroke="currentColor"
            strokeWidth="0.95"
            strokeLinecap="round"
            opacity="0.58"
          />
          <circle cx="20" cy="22" r="3.4" stroke="currentColor" strokeWidth="1.3" fill="currentColor" fillOpacity="0.14" />
        </svg>
      );
    case 'rings':
      return (
        <svg viewBox="0 0 36 28" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <circle cx="13.5" cy="16" r="7.5" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="22.5" cy="16" r="7.5" stroke="currentColor" strokeWidth="1.35" />
          <path d="M22.5 4.2L25.2 7L22.5 9.2L19.8 7L22.5 4.2Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
          <path d="M18 2.8V4.4M27.4 4.2L26.2 5.4M17.6 4.2L18.8 5.4" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'villa':
      return (
        <svg viewBox="0 0 36 32" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path d="M5 12.5L18 5L31 12.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M7.5 12.5H28.5M6 27H30" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M9.5 12.5V27M14.5 12.5V27M21.5 12.5V27M26.5 12.5V27" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M15.8 27V21.5C15.8 20.2 16.8 19.2 18 19.2C19.2 19.2 20.2 20.2 20.2 21.5V27" stroke="currentColor" strokeWidth="1.2" />
        </svg>
      );
    case 'champagne':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path d="M8.5 7.5L13 15.8C13.9 17.5 13 19.6 11.2 20.3C9.4 21 7.4 20 6.8 18.2L4.8 9.2L8.5 7.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M10.4 20.5L12.6 26.5M9.8 27.2L15.2 25.4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M23.5 7.5L19 15.8C18.1 17.5 19 19.6 20.8 20.3C22.6 21 24.6 20 25.2 18.2L27.2 9.2L23.5 7.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M21.6 20.5L19.4 26.5M22.2 27.2L16.8 25.4" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          <path d="M16 4.5V7.2M13.4 5.5L14.5 7.4M18.6 5.5L17.5 7.4" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" opacity="0.7" />
        </svg>
      );
    case 'dining':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <circle cx="16" cy="16" r="6.8" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="16" cy="16" r="4" stroke="currentColor" strokeWidth="0.95" opacity="0.55" />
          <path d="M5.5 9V14.5C5.5 15.8 6.4 16.8 7.5 16.8V24M7.5 9V14.2M9.5 9V14.5C9.5 15.8 8.6 16.8 7.5 16.8" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M25.5 9V24M25.5 9C27 10.6 27.2 14.2 25.5 16.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        </svg>
      );
    case 'dance':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path d="M12 22.5V9.5L23 7V19.5" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 13.5L23 11" stroke="currentColor" strokeWidth="1.15" opacity="0.7" />
          <circle cx="9.5" cy="22.5" r="2.6" stroke="currentColor" strokeWidth="1.3" />
          <circle cx="20.5" cy="19.8" r="2.6" stroke="currentColor" strokeWidth="1.3" />
        </svg>
      );
    case 'cake':
      return (
        <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path d="M6 26H26" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <rect x="8" y="19" width="16" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
          <rect x="10.8" y="13" width="10.4" height="6" rx="1.5" stroke="currentColor" strokeWidth="1.3" />
          <path d="M16 13V9.5M16 6.2C17.2 7.3 17.2 8.7 16 9.5C14.8 8.7 14.8 7.3 16 6.2Z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'car':
      return (
        <svg viewBox="0 0 36 26" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path d="M5 18H31V14.5C31 12.8 29.8 11.5 28 11.2L24.5 10.6L21.5 6.8C20.6 5.7 19.3 5 17.8 5H13.5C11.8 5 10.4 5.9 9.6 7.4L7.8 11L5.8 11.6C5.2 11.8 5 12.4 5 13V18Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <circle cx="11" cy="18.5" r="2.8" stroke="currentColor" strokeWidth="1.3" fill="#F8ECEE" />
          <circle cx="25" cy="18.5" r="2.8" stroke="currentColor" strokeWidth="1.3" fill="#F8ECEE" />
          <path d="M15.8 5.2V10.8" stroke="currentColor" strokeWidth="1.1" opacity="0.65" />
        </svg>
      );
    case 'heart-locket':
      return (
        <svg viewBox="0 0 28 24" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path
            d="M14 21C14 21 4.5 14.8 4.5 8.8C4.5 5.9 6.8 3.8 9.5 3.8C11.4 3.8 13.1 4.9 14 6.5C14.9 4.9 16.6 3.8 18.5 3.8C21.2 3.8 23.5 5.9 23.5 8.8C23.5 14.8 14 21 14 21Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
          <path d="M10.5 7.2C9.2 7.5 8.3 8.5 8.2 9.8" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.65" />
        </svg>
      );
    case 'dress':
      return (
        <svg viewBox="0 0 40 36" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          {/* Minimalist gown silhouette */}
          <path d="M12.5 8.5L15 11.5L17.5 8.5M11.8 12.2L14 17L9 28.5H21L16 17L18.2 12.2" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          {/* Minimalist tuxedo lapel silhouette */}
          <path d="M25 10.5L28 14.5L31 10.5M23.5 12L25 28.5H31L32.5 12" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M26.5 10.2L28 11.3L29.5 10.2" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" />
        </svg>
      );
    case 'gift-bow':
      return (
        <svg viewBox="0 0 36 28" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path d="M18 11C15 6 8.5 5.5 8.5 9.2C8.5 12.2 13.5 12.2 18 11ZM18 11C21 6 27.5 5.5 27.5 9.2C27.5 12.2 22.5 12.2 18 11Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M18 11L12.5 22.5M18 11L23.5 22.5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
          <circle cx="18" cy="11" r="1.6" fill="currentColor" />
        </svg>
      );
    case 'map-pin':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path d="M12 21C12 21 18 15.2 18 10C18 6.7 15.3 4 12 4C8.7 4 6 6.7 6 10C6 15.2 12 21 12 21Z" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          <circle cx="12" cy="10" r="2.2" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      );
    case 'calendar':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <rect x="4" y="5.5" width="16" height="14.5" rx="2.2" stroke="currentColor" strokeWidth="1.35" />
          <path d="M8 3.8V7M16 3.8V7M4 10H20" stroke="currentColor" strokeWidth="1.35" strokeLinecap="round" />
          <path d="M12 16.5C12 16.5 9.6 15 9.6 13.5C9.6 12.7 10.2 12.1 11 12.1C11.5 12.1 11.8 12.4 12 12.8C12.2 12.4 12.5 12.1 13 12.1C13.8 12.1 14.4 12.7 14.4 13.5C14.4 15 12 16.5 12 16.5Z" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />
        </svg>
      );
    case 'phone':
      return (
        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path d="M6.8 4.8L9.6 4.2L11.2 8.2L9.2 9.6C10.2 11.7 12.3 13.8 14.4 14.8L15.8 12.8L19.8 14.4L19.2 17.2C18.9 18.6 17.6 19.6 16.1 19.4C10.2 18.7 5.3 13.8 4.6 7.9C4.4 6.4 5.4 5.1 6.8 4.8Z" stroke="currentColor" strokeWidth="1.35" strokeLinejoin="round" />
        </svg>
      );
    case 'rsvp-quill':
    default:
      return (
        <svg viewBox="0 0 28 28" fill="none" aria-hidden="true" className={`bg-transparent ${className}`}>
          <path d="M22.5 5.5C17 6 11.5 10.5 8.5 17.5L6.5 22.5L11.5 20.5C18.5 17.5 23 12 22.5 5.5Z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M8.5 17.5L17.5 9.5M6.5 22.5H19" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" opacity="0.72" />
        </svg>
      );
  }
};

/** Delicate hairline divider with central swan/pearl flourish (no boxes) */
const SilkHairlineDivider: React.FC<{ icon?: 'swans' | 'pearl-shell' | 'rings' | 'heart-locket' }> = ({
  icon = 'heart-locket',
}) => (
  <div className="my-7 flex items-center justify-center gap-3 px-8" aria-hidden="true">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C99AA8]/65 to-[#6E1938]/40" />
    <RoseSilkIcon
      name={icon}
      className={icon === 'swans' ? 'h-7 w-14 text-[#6E1938]/80' : 'h-4 w-4 text-[#6E1938]/75'}
    />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C99AA8]/65 to-[#6E1938]/40" />
  </div>
);

function buildMonthCalendar(year: number, month1To12: number) {
  const firstDay = new Date(year, month1To12 - 1, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month1To12, 0).getDate();
  const cells: (number | null)[] = [];
  for (let i = 0; i < startOffset; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function sanitizeSafeMapLink(rawUrl?: string | null, fallbackQuery?: string): string {
  const cleaned = rawUrl ? sanitizeExternalUrl(rawUrl) : '#';
  if (cleaned && cleaned !== '#') return cleaned;
  const q = (fallbackQuery || '').trim();
  if (!q) return '';
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;
}

function sanitizeTelHref(raw?: string | null): string {
  const filtered = (raw || '').replace(/[^\d+*#-]/g, '');
  return filtered.length >= 7 ? `tel:${filtered}` : '';
}

function getMonogramInitials(groomShort: string, brideShort: string): string {
  const gWords = groomShort.trim().split(/\s+/).filter(Boolean);
  const bWords = brideShort.trim().split(/\s+/).filter(Boolean);
  const gInit = (gWords[gWords.length - 1] || 'G').charAt(0).toUpperCase();
  const bInit = (bWords[bWords.length - 1] || 'N').charAt(0).toUpperCase();
  return `${gInit} & ${bInit}`;
}

export const BlushSilkRococoCardView: React.FC<BlushSilkRococoCardViewProps> = React.memo(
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
    animationReplayNonce = 0,
    scrollContainerRef,
    onCalendarDateChange,
    onSelectImageAsset,
  }) => {
    const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();
    const isDemoCard = isCatalogDemoCard(card);
    const rootRef = useRef<HTMLDivElement | null>(null);
    const internalScrollRef = useRef<HTMLDivElement | null>(null);

    // Sync guestbook wishes & RSVP from server on live view
    useEffect(() => {
      if (!isPreview && card.slug) {
        void syncCardFeedback(card.slug);
      }
    }, [isPreview, card.slug, syncCardFeedback]);

    // Fonts & DIY tokens
    const customDesign = card.customDesign;
    useEffect(() => {
      ensureCardFontLoaded(customDesign?.fontFamily);
      ensureCardFontLoaded(customDesign?.scriptFontFamily);
      ensureCardFontLoaded(customDesign?.bodyFontFamily);
    }, [customDesign?.fontFamily, customDesign?.scriptFontFamily, customDesign?.bodyFontFamily]);

    const headingFontCss =
      resolveCardFontCss(customDesign?.fontFamily) ||
      '"Cormorant Garamond", "Playfair Display", Georgia, serif';
    const scriptFontCss =
      resolveCardFontCss(customDesign?.scriptFontFamily) ||
      '"Great Vibes", "Dancing Script", cursive';
    const bodyFontCss =
      resolveCardFontCss(customDesign?.bodyFontFamily) ||
      '"Be Vietnam Pro", "Montserrat", sans-serif';

    const accentWine = customDesign?.customAccentColor || '#6E1938';
    const pageBg = customDesign?.customBgColor || '#F8ECEE';
    const tokens = resolveCardVisualTokens(card.themeId, 'vn-lua-hong-phan-dau-sap-ruou-vang');

    // Reduced motion preference
    const [reducedMotion, setReducedMotion] = useState(false);
    useEffect(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const apply = () => setReducedMotion(mq.matches);
      apply();
      mq.addEventListener?.('change', apply);
      return () => mq.removeEventListener?.('change', apply);
    }, []);

    // Envelope 5-beat 2D flat-lay choreography state (NO 3D polygons)
    type EnvelopeStage = 'sealed' | 'unsealing' | 'flap-open' | 'card-rise' | 'reveal' | 'opened';
    const [stage, setStage] = useState<EnvelopeStage>(isPreview ? 'opened' : 'sealed');
    const stageTimersRef = useRef<number[]>([]);

    const clearStageTimers = useCallback(() => {
      stageTimersRef.current.forEach((id) => window.clearTimeout(id));
      stageTimersRef.current = [];
    }, []);

    const isEnvelopeOpen =
      envelopeOpenExternal !== undefined ? envelopeOpenExternal : stage === 'opened';

    useEffect(() => {
      if (envelopeOpenExternal === true && stage !== 'opened') {
        clearStageTimers();
        setStage('opened');
      } else if (envelopeOpenExternal === false && stage !== 'sealed') {
        clearStageTimers();
        setStage('sealed');
      }
    }, [envelopeOpenExternal, stage, clearStageTimers]);

    useEffect(() => {
      if (!isPreview) {
        clearStageTimers();
        setStage('sealed');
      }
    }, [card.slug, isPreview, clearStageTimers]);

    useEffect(() => {
      if (animationReplayNonce > 0) {
        clearStageTimers();
        setStage('sealed');
        onEnvelopeOpenChange?.(false);
      }
    }, [animationReplayNonce, clearStageTimers, onEnvelopeOpenChange]);

    useEffect(() => () => clearStageTimers(), [clearStageTimers]);

    // Lock background scroll cleanly while envelope cover is active
    useEffect(() => {
      if (isPreview || isMobileFrame) return;
      if (stage !== 'opened') {
        const prev = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
          document.body.style.overflow = prev;
        };
      }
      return undefined;
    }, [stage, isPreview, isMobileFrame]);

    // PIN Lock support (VIP)
    const configuredPasscode = (customDesign?.vipPasscode || '').trim();
    const requiresPin = Boolean(
      !isPreview &&
        (card.locked || card.hasPasscode || (customDesign?.requiresPasscode && configuredPasscode))
    );
    const [pinUnlocked, setPinUnlocked] = useState(!requiresPin);
    const [pinInput, setPinInput] = useState('');
    const [pinError, setPinError] = useState('');

    useEffect(() => {
      setPinUnlocked(!requiresPin);
      setPinInput('');
      setPinError('');
    }, [requiresPin, card.slug]);

    const handleVerifyPin = (e: React.FormEvent) => {
      e.preventDefault();
      if (!configuredPasscode || pinInput.trim() === configuredPasscode) {
        setPinUnlocked(true);
        setPinError('');
      } else {
        setPinError('Mã PIN chưa chính xác, vui lòng thử lại.');
      }
    };

    // Music player sync (ONLY starts inside tap gesture after PIN unlock)
    const musicSpec = useMemo(() => resolveMusicPlaybackSpec(card.music), [card.music]);
    const [isPlayingMusic, setIsPlayingMusic] = useState(() => musicPlayer.getPlayingState());
    const userMutedRef = useRef(false);

    useEffect(() => {
      const unsub = musicPlayer.subscribe((playing) => setIsPlayingMusic(playing));
      return unsub;
    }, []);

    useEffect(() => {
      if (isPreview) return;
      if (card.music?.enabled && musicSpec.source !== 'spotify') {
        musicPlayer.prepare(
          musicSpec.trackId,
          musicSpec.customAudioUrl,
          musicSpec.youtubeVideoId,
          { startSeconds: musicSpec.startSeconds, endSeconds: musicSpec.endSeconds }
        );
      }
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

    const startCardMusicOnGesture = useCallback(() => {
      if (isPreview || !card.music?.enabled || musicSpec.source === 'spotify' || userMutedRef.current) {
        return;
      }
      musicPlayer.start(
        musicSpec.trackId,
        musicSpec.customAudioUrl,
        musicSpec.youtubeVideoId,
        { startSeconds: musicSpec.startSeconds, endSeconds: musicSpec.endSeconds }
      );
    }, [isPreview, card.music?.enabled, musicSpec]);

    const toggleMusic = useCallback(() => {
      if (isPlayingMusic) {
        userMutedRef.current = true;
        musicPlayer.stop();
      } else {
        userMutedRef.current = false;
        musicPlayer.start(
          musicSpec.trackId,
          musicSpec.customAudioUrl,
          musicSpec.youtubeVideoId,
          { startSeconds: musicSpec.startSeconds, endSeconds: musicSpec.endSeconds }
        );
      }
    }, [isPlayingMusic, musicSpec]);

    // Trigger unhurried 5-beat 2D flat-lay Blush Silk Envelope opening (~3.65s)
    const handleOpenEnvelope = useCallback(() => {
      if (stage !== 'sealed') return;
      if (requiresPin && !pinUnlocked) return;

      // Start music synchronously inside user tap gesture (iOS Safari / Zalo compliant)
      startCardMusicOnGesture();
      clearStageTimers();

      if (reducedMotion) {
        setStage('reveal');
        stageTimersRef.current.push(
          window.setTimeout(() => {
            setStage('opened');
            onEnvelopeOpenChange?.(true);
          }, 220)
        );
        return;
      }

      setStage('unsealing');
      stageTimersRef.current.push(
        window.setTimeout(() => setStage('flap-open'), 780),
        window.setTimeout(() => setStage('card-rise'), 1520),
        window.setTimeout(() => setStage('reveal'), 3080),
        window.setTimeout(() => {
          setStage('opened');
          onEnvelopeOpenChange?.(true);
        }, 3950)
      );
    }, [
      stage,
      requiresPin,
      pinUnlocked,
      startCardMusicOnGesture,
      clearStageTimers,
      reducedMotion,
      onEnvelopeOpenChange,
    ]);

    const handleReplayEnvelope = useCallback(() => {
      clearStageTimers();
      setStage('sealed');
      onEnvelopeOpenChange?.(false);
      if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, [clearStageTimers, onEnvelopeOpenChange]);

    // Core Data Resolution (Single Source of Truth — zero demo leaks on real customer cards!)
    const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || 'Chú Rể';
    const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || 'Cô Dâu';
    const groomFull = card.groom.fullName.trim() || groomShort;
    const brideFull = card.bride.fullName.trim() || brideShort;
    const monogramText = getMonogramInitials(groomShort, brideShort);

    const displayGuestName = (
      guestName ||
      (isPreview ? customDesign?.vipGuestPreviewName : '') ||
      ''
    ).trim();

    const featuredEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
    const ymdHm = useMemo(() => {
      const fallbackYmd =
        parseVietnameseDateToYmd(featuredEvent?.date || '') ||
        parseVietnameseDateToYmd(card.weddingDateDisplay) ||
        '2027-07-17';
      const extracted = extractYmdHmFromIso(
        card.targetIsoDate,
        fallbackYmd,
        card.weddingTimeDisplay || featuredEvent?.time || '17:30'
      );
      const [yrNum, moNum, dyNum] = extracted.ymd.split('-').map((n) => parseInt(n, 10));
      const [hNum, mNum] = (extracted.hm || '17:30').split(':').map((n) => parseInt(n, 10));
      return {
        year: Number.isFinite(yrNum) && yrNum > 1900 ? yrNum : 2027,
        month: Number.isFinite(moNum) && moNum >= 1 && moNum <= 12 ? moNum : 7,
        day: Number.isFinite(dyNum) && dyNum >= 1 && dyNum <= 31 ? dyNum : 17,
        hour: Number.isFinite(hNum) ? hNum : 17,
        minute: Number.isFinite(mNum) ? mNum : 30,
      };
    }, [card.targetIsoDate, card.weddingDateDisplay, card.weddingTimeDisplay, featuredEvent?.date, featuredEvent?.time]);

    const formattedDotDate = `${String(ymdHm.day).padStart(2, '0')}.${String(ymdHm.month).padStart(2, '0')}.${ymdHm.year}`;
    const calendarCells = useMemo(() => buildMonthCalendar(ymdHm.year, ymdHm.month), [ymdHm.year, ymdHm.month]);

    // Live Asia/Ho_Chi_Minh Countdown
    const [countdown, setCountdown] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });
    useEffect(() => {
      const targetMs = Date.parse(
        `${ymdHm.year}-${String(ymdHm.month).padStart(2, '0')}-${String(ymdHm.day).padStart(2, '0')}T${String(ymdHm.hour).padStart(2, '0')}:${String(ymdHm.minute).padStart(2, '0')}:00+07:00`
      );
      const tick = () => {
        if (Number.isNaN(targetMs)) {
          setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0 });
          return;
        }
        const diff = Math.max(0, targetMs - Date.now());
        const totalSec = Math.floor(diff / 1000);
        setCountdown({
          days: Math.floor(totalSec / 86400),
          hours: Math.floor((totalSec % 86400) / 3600),
          minutes: Math.floor((totalSec % 3600) / 60),
          seconds: totalSec % 60,
        });
      };
      tick();
      const id = window.setInterval(tick, 1000);
      return () => window.clearInterval(id);
    }, [ymdHm]);

    // Photos (strictly respect customer uploads; demo defaults only on catalog demo)
    const heroPhoto = card.heroPhotoUrl || (isDemoCard ? DEMO_GALLERY[0] : '');
    const groomAvatar = card.groom.avatarUrl || heroPhoto;
    const brideAvatar = card.bride.avatarUrl || heroPhoto;
    const galleryPhotos = useMemo(() => {
      const valid = (card.gallery || []).filter((u) => typeof u === 'string' && u.trim().length > 0);
      if (valid.length > 0) return valid;
      return isDemoCard ? DEMO_GALLERY : heroPhoto ? [heroPhoto] : [];
    }, [card.gallery, isDemoCard, heroPhoto]);

    // Lightbox state
    const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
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

    // Dress code & VIP Pre-Wedding Video (strictly gated on card.isVip)
    const dressCode = useMemo(() => {
      const norm = normalizeDressCode(customDesign?.vipDressCode);
      return {
        title: norm?.title?.trim() || 'Quy Định Trang Phục',
        note:
          norm?.note?.trim() ||
          'Sự đồng điệu trong sắc hồng phấn, đỏ rượu vang, kem ngà và xanh xô thơm của Quý khách sẽ giúp khung hình ngày vui thêm trọn vẹn.',
        colors: norm?.colors && norm.colors.length > 0 ? norm.colors : DEFAULT_DRESS_SWATCHES,
      };
    }, [customDesign?.vipDressCode]);

    const safeVipVideoEmbed = useMemo(() => {
      if (!card.isVip) return null;
      return toSafeYouTubeEmbedUrl(customDesign?.vipVideoUrl);
    }, [card.isVip, customDesign?.vipVideoUrl]);

    // Timeline items
    const timelineItems = useMemo(() => {
      if (card.timeline && card.timeline.length > 0) return card.timeline;
      return [
        { id: 'tl-1', time: '16:30', title: 'Đón Khách & Chụp Ảnh', icon: 'home' as const },
        { id: 'tl-2', time: '17:30', title: 'Nghi Lễ Thành Hôn', icon: 'rings' as const },
        { id: 'tl-3', time: '18:15', title: 'Nâng Ly Khai Tiệc', icon: 'wine' as const },
        { id: 'tl-4', time: '18:45', title: 'Dùng Tiệc Tối Thân Mật', icon: 'utensils' as const },
        { id: 'tl-5', time: '19:45', title: 'Khiêu Vũ & Cắt Bánh Cưới', icon: 'cake' as const },
        { id: 'tl-6', time: '21:00', title: 'Giao Lưu & Tiễn Khách', icon: 'car' as const },
      ];
    }, [card.timeline]);

    const mapTimelineIcon = (icon?: string): RoseSilkIconName => {
      switch (icon) {
        case 'home':
          return 'villa';
        case 'rings':
          return 'rings';
        case 'wine':
          return 'champagne';
        case 'utensils':
          return 'dining';
        case 'music':
          return 'dance';
        case 'cake':
          return 'cake';
        case 'car':
          return 'car';
        default:
          return 'heart-locket';
      }
    };

    // RSVP & Guestbook state (with 1-time seededGuestNameRef + 5s anti-double-submit cooldown)
    const [rsvpName, setRsvpName] = useState(displayGuestName);
    const seededGuestNameRef = useRef<string>(displayGuestName);
    useEffect(() => {
      if (displayGuestName && displayGuestName !== seededGuestNameRef.current) {
        seededGuestNameRef.current = displayGuestName;
        setRsvpName(displayGuestName);
      }
    }, [displayGuestName]);

    const [rsvpPhone, setRsvpPhone] = useState('');
    const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
    const [rsvpCount, setRsvpCount] = useState(1);
    const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
    const [rsvpNote, setRsvpNote] = useState('');
    const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
    const [rsvpCooldown, setRsvpCooldown] = useState(false);
    const hasSubmittedRsvpRef = useRef(false);

    const handleSubmitRsvp = async (e: React.FormEvent) => {
      e.preventDefault();
      if (hasSubmittedRsvpRef.current || rsvpCooldown) return;
      const cleanName = rsvpName.trim();
      if (!cleanName) return;
      hasSubmittedRsvpRef.current = true;
      setRsvpCooldown(true);
      try {
        await submitRsvp({
          slug: card.slug,
          guestName: cleanName,
          phone: rsvpPhone.trim(),
          status: rsvpStatus,
          guestCount: rsvpStatus === 'attending' ? Math.max(1, rsvpCount) : 0,
          side: rsvpSide,
          note: rsvpNote.trim(),
        });
        setRsvpSubmitted(true);
        setRsvpNote('');
      } finally {
        window.setTimeout(() => {
          hasSubmittedRsvpRef.current = false;
          setRsvpCooldown(false);
        }, 5000);
      }
    };

    // Guestbook wishes
    const [wishAuthor, setWishAuthor] = useState(displayGuestName);
    const [wishRelation, setWishRelation] = useState('Bạn thân');
    const [wishMessage, setWishMessage] = useState('');
    const [wishSending, setWishSending] = useState(false);
    const wishes = getWishesBySlug(card.slug);

    const handleSendWish = async (e: React.FormEvent) => {
      e.preventDefault();
      if (wishSending || !wishAuthor.trim() || !wishMessage.trim()) return;
      setWishSending(true);
      try {
        await submitWish({
          slug: card.slug,
          authorName: wishAuthor.trim(),
          relationship: wishRelation.trim() || 'Khách mời',
          message: wishMessage.trim(),
        });
        setWishMessage('');
      } finally {
        setWishSending(false);
      }
    };

    // Gift modal
    const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);

    // Auto-scroll hook
    const activeScrollRef = scrollContainerRef || internalScrollRef;
    const isEditing = Boolean(
      isPreview &&
        (blockControls?.enabled ||
          subElementControls?.enabled ||
          canvasOverlay?.interactive ||
          onSelectImageAsset)
    );
    const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
      enabled: Boolean(!isPreview && isEnvelopeOpen && !reducedMotion && !isEditing),
      isPreview,
      isPaused: Boolean(lightboxIdx !== null || isGiftModalOpen),
      speed: customDesign?.autoScrollSpeed || 'gentle',
      scrollContainerRef: isMobileFrame ? activeScrollRef : undefined,
    });

    // Inline universal text edit layer (always mounted so guest custom text overrides apply!)
    const resolvedSubControls: SubElementControls = useMemo(
      () =>
        subElementControls ?? {
          enabled: false,
          selectedSlotId: null,
          overrides: customDesign?.subElementOverrides ?? {},
          onSelect: () => {},
          onUpdate: () => {},
          onReset: () => {},
        },
      [subElementControls, customDesign?.subElementOverrides]
    );
    const autoTextSyncKey = [
      card.slug,
      groomFull,
      brideFull,
      card.weddingDateDisplay,
      card.weddingTimeDisplay,
      card.lunarDateDisplay,
      featuredEvent?.venueName || '',
      featuredEvent?.address || '',
      card.loveStoryTitle,
      card.events?.length || 0,
    ].join('|');
    useAutoTextSync(rootRef, resolvedSubControls.overrides, autoTextSyncKey);

    // Ordered & visible sections
    const hiddenSet = useMemo(
      () => new Set<CardSectionKey>(customDesign?.hiddenSections || []),
      [customDesign?.hiddenSections]
    );
    const sectionOrder = useMemo(() => {
      const configured = customDesign?.sectionOrder || DEFAULT_SECTION_ORDER;
      const merged = [...configured];
      DEFAULT_SECTION_ORDER.forEach((k) => {
        if (!merged.includes(k)) merged.push(k);
      });
      return merged.filter((k) => !hiddenSet.has(k));
    }, [customDesign?.sectionOrder, hiddenSet]);

    const showWatermark = shouldShowWatermark(card);
    const showFloatingMusicBtn = Boolean(
      !isPreview && isEnvelopeOpen && card.music?.enabled && musicSpec.source !== 'spotify'
    );

    const groomTelHref = sanitizeTelHref(card.bankGroom?.accountNumber);
    const hasCustomGalleryStyle =
      Boolean(customDesign?.galleryStyle && customDesign.galleryStyle !== 'auto');

    // Envelope phase booleans for smooth pure-2D transitions
    const isSealLifted = stage !== 'sealed';
    const isOpenEnvelopeVisible =
      stage === 'flap-open' || stage === 'card-rise' || stage === 'reveal';
    const areCardsRising = stage === 'card-rise' || stage === 'reveal';
    const isFadingOut = stage === 'reveal';

    const paperSurfaceStyle: React.CSSProperties = {
      backgroundColor: pageBg,
      backgroundImage: `linear-gradient(180deg, rgba(248,236,238,0.52) 0%, rgba(248,236,238,0.34) 50%, rgba(245,228,232,0.56) 100%), url(${BLUSH_TOILE_IMG})`,
      backgroundSize: 'auto, 420px 420px',
      backgroundRepeat: 'no-repeat, repeat',
      fontFamily: bodyFontCss,
      color: '#421728',
    };

    const renderSection = (key: CardSectionKey) => {
      let content: React.ReactNode = null;

      if (key === 'couple') {
        content = (
          <section data-card-section="couple" className="relative px-5 pb-4 pt-6 text-center">
            {/* TOP OPEN BLUSH SILK ENVELOPE PEEKING COUPLE PORTRAIT (Honoring Reference Collage Top!) */}
            <div className="relative mx-auto w-[238px] sm:w-[258px]">
              <div className="relative aspect-[720/912] w-full">
                {/* Back open blush pleated envelope with French Toile lining */}
                <img
                  src={ENV_OPEN_BACK_IMG}
                  alt=""
                  className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain"
                />
                {/* Couple Hero Photo rising gently inside the pleated silk envelope */}
                {heroPhoto && (
                  <button
                    type="button"
                    data-image-asset="hero"
                    onClick={() => onSelectImageAsset?.('hero')}
                    className={`group absolute left-1/2 top-[23%] z-20 aspect-[4/4.8] w-[62%] -translate-x-1/2 overflow-hidden rounded-t-full border-2 border-[#FAF3F4] bg-[#F5E6E9] shadow-[0_12px_26px_-10px_rgba(66,23,40,0.32)] ${
                      onSelectImageAsset ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    <img
                      src={heroPhoto}
                      alt={`${groomShort} & ${brideShort}`}
                      className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                    />
                  </button>
                )}
                {/* Foreground pleated blush silk pocket sandwiching the photo seamlessly */}
                <img
                  src={ENV_OPEN_POCKET_IMG}
                  alt="Phong bì lụa hồng gấp nếp"
                  className="pointer-events-none absolute inset-0 z-30 h-full w-full object-contain drop-shadow-[0_12px_22px_rgba(74,24,42,0.22)]"
                />
                {/* Miniature wine swan wax seal resting gently at bottom V-seam */}
                <img
                  src={WINE_SWAN_SEAL_IMG}
                  alt=""
                  className="pointer-events-none absolute left-1/2 top-[69%] z-40 h-11 w-11 -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_5px_9px_rgba(58,14,30,0.36)]"
                />
              </div>
            </div>

            {/* Personalized VIP Guest Greeting */}
            {displayGuestName && (
              <div className="mt-4">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#7A5462]">
                  Trân trọng kính mời
                </p>
                <p
                  style={{ fontFamily: headingFontCss }}
                  className="mt-1 text-xl font-semibold leading-[1.35] text-[#6E1938]"
                >
                  {displayGuestName}
                </p>
              </div>
            )}

            {/* Main Couple Names & Wedding Date */}
            <p className="mt-4 text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#7C8C68]">
              Lễ Thành Hôn · Save The Date
            </p>
            <div
              className="mt-2 px-2 text-center text-[2.1rem] font-normal leading-[1.38] text-[#6E1938] sm:text-[2.45rem]"
              style={{ fontFamily: scriptFontCss }}
            >
              <SmartCoupleNames
                left={groomShort}
                sep={<span className="mx-1.5 text-2xl italic text-[#99A886]">&amp;</span>}
                sepText="&"
                right={brideShort}
              />
            </div>

            {/* Soft Sage & Blush Paired Keepsake Ribbon (No heavy boxes — flat watercolor tint directly on toile) */}
            <div className="mx-auto mt-5 flex max-w-[340px] items-center justify-center gap-4">
              <div className="flex-1 border-y border-[#99A886]/55 py-2.5 text-center">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#6D7C5B]">
                  Ngày chung đôi
                </p>
                <p
                  style={{ fontFamily: headingFontCss }}
                  className="mt-0.5 text-lg font-semibold leading-[1.35] text-[#421728]"
                >
                  {formattedDotDate}
                </p>
              </div>
              <RoseSilkIcon name="pearl-shell" className="h-8 w-8 shrink-0 text-[#6E1938]/80" />
              <div className="flex-1 border-y border-[#C996A6]/65 py-2.5 text-center">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8E5366]">
                  Khung giờ tiệc
                </p>
                <p
                  style={{ fontFamily: headingFontCss }}
                  className="mt-0.5 text-lg font-semibold leading-[1.35] text-[#421728]"
                >
                  {card.weddingTimeDisplay || featuredEvent?.time || '17:30'}
                </p>
              </div>
            </div>

            {card.lunarDateDisplay && (
              <p className="mt-2.5 text-xs italic leading-[1.45] text-[#6D4453]">
                ({card.lunarDateDisplay})
              </p>
            )}

            {/* Twin Heart-Locket Couple Portraits + Two Families Info */}
            <div className="mx-auto mt-7 grid max-w-[360px] grid-cols-2 items-start gap-4">
              <div className="flex flex-col items-center">
                <button
                  type="button"
                  data-image-asset="groom-avatar"
                  onClick={() => onSelectImageAsset?.('groom-avatar')}
                  className={`group relative h-24 w-24 overflow-hidden rounded-full border-2 border-[#D498AA] p-1 shadow-[0_10px_22px_-12px_rgba(66,23,40,0.34)] ${
                    onSelectImageAsset ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {groomAvatar ? (
                    <img
                      src={groomAvatar}
                      alt={groomFull}
                      className="h-full w-full rounded-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#F2DFE4] text-[#6E1938]">
                      <Camera className="h-5 w-5" />
                    </div>
                  )}
                </button>
                <p className="mt-2.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#7C8C68]">
                  Nhà Trai
                </p>
                <p
                  style={{ fontFamily: headingFontCss }}
                  className="mt-0.5 text-base font-semibold leading-[1.35] text-[#421728]"
                >
                  {groomFull}
                </p>
                {(card.groom.fatherName || card.groom.motherName) && (
                  <p className="mt-1 text-[11px] leading-[1.5] text-[#6D4453]">
                    {card.groom.fatherName}
                    {card.groom.fatherName && card.groom.motherName ? <br /> : null}
                    {card.groom.motherName}
                  </p>
                )}
                {card.groom.familyAddress && (
                  <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#8A6370]">
                    {card.groom.familyAddress}
                  </p>
                )}
              </div>

              <div className="flex flex-col items-center">
                <button
                  type="button"
                  data-image-asset="bride-avatar"
                  onClick={() => onSelectImageAsset?.('bride-avatar')}
                  className={`group relative h-24 w-24 overflow-hidden rounded-full border-2 border-[#99A886] p-1 shadow-[0_10px_22px_-12px_rgba(66,23,40,0.34)] ${
                    onSelectImageAsset ? 'cursor-pointer' : 'cursor-default'
                  }`}
                >
                  {brideAvatar ? (
                    <img
                      src={brideAvatar}
                      alt={brideFull}
                      className="h-full w-full rounded-full object-cover object-top transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-[#E8EFE1] text-[#6D7C5B]">
                      <Camera className="h-5 w-5" />
                    </div>
                  )}
                </button>
                <p className="mt-2.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8E5366]">
                  Nhà Gái
                </p>
                <p
                  style={{ fontFamily: headingFontCss }}
                  className="mt-0.5 text-base font-semibold leading-[1.35] text-[#421728]"
                >
                  {brideFull}
                </p>
                {(card.bride.fatherName || card.bride.motherName) && (
                  <p className="mt-1 text-[11px] leading-[1.5] text-[#6D4453]">
                    {card.bride.fatherName}
                    {card.bride.fatherName && card.bride.motherName ? <br /> : null}
                    {card.bride.motherName}
                  </p>
                )}
                {card.bride.familyAddress && (
                  <p className="mt-0.5 text-[10.5px] leading-[1.45] text-[#8A6370]">
                    {card.bride.familyAddress}
                  </p>
                )}
              </div>
            </div>

            <SilkHairlineDivider icon="swans" />
          </section>
        );
      } else if (key === 'story') {
        const storyPhotoA = galleryPhotos[1] || heroPhoto;
        const storyPhotoB = galleryPhotos[2] || galleryPhotos[0] || heroPhoto;
        content = (
          <section data-card-section="story" className="relative px-6 py-3 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#7C8C68]">
              Our Story
            </p>
            <h2
              style={{ fontFamily: scriptFontCss }}
              className="mt-1 text-[2.1rem] font-normal leading-[1.38] text-[#6E1938]"
            >
              {card.loveStoryTitle || 'Câu Chuyện Tình Yêu'}
            </h2>

            {/* Oval Wine-Velvet Cameo Portrait (Matching Reference Lower-Left Oval Mirror!) */}
            {heroPhoto && (
              <div className="relative mx-auto mt-4 w-[184px]">
                <div
                  className="relative mx-auto aspect-[3/3.65] w-full overflow-hidden rounded-full p-2"
                  style={{
                    border: `2px solid ${accentWine}`,
                    boxShadow: `inset 0 0 0 4px rgba(110,25,56,0.14), 0 14px 28px -14px rgba(66,23,40,0.34)`,
                  }}
                >
                  <img
                    src={heroPhoto}
                    alt={`${groomShort} & ${brideShort}`}
                    className="h-full w-full rounded-full object-cover object-top"
                  />
                </div>
                <RoseSilkIcon
                  name="heart-locket"
                  className="mx-auto -mt-3 h-5 w-5 text-[#6E1938]"
                />
              </div>
            )}

            {card.loveStoryText && (
              <p
                style={{ fontFamily: headingFontCss }}
                className="mx-auto mt-4 max-w-[340px] text-[15.5px] italic leading-[1.7] text-[#4C2232]"
              >
                “{card.loveStoryText}”
              </p>
            )}

            {/* Staggered 2-Photo Fine-Art Editorial Duo right on the blush toile */}
            {(storyPhotoA || storyPhotoB) && (
              <div className="mx-auto mt-6 grid max-w-[340px] grid-cols-12 items-end gap-3">
                {storyPhotoA && (
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(Math.min(1, Math.max(0, galleryPhotos.length - 1)))}
                    className="col-span-5 aspect-square -rotate-2 cursor-pointer overflow-hidden rounded-[2px] border-[3px] border-[#FFFDFD] shadow-[0_10px_22px_-10px_rgba(66,23,40,0.32)] transition hover:rotate-0"
                  >
                    <img
                      src={storyPhotoA}
                      alt="Khoảnh khắc kỷ niệm 1"
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                )}
                {storyPhotoB && (
                  <button
                    type="button"
                    onClick={() => setLightboxIdx(Math.min(2, Math.max(0, galleryPhotos.length - 1)))}
                    className="col-span-7 aspect-[4/4.4] rotate-1 cursor-pointer overflow-hidden rounded-[2px] border-[3px] border-[#FFFDFD] shadow-[0_12px_24px_-10px_rgba(66,23,40,0.34)] transition hover:rotate-0"
                  >
                    <img
                      src={storyPhotoB}
                      alt="Khoảnh khắc kỷ niệm 2"
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                )}
              </div>
            )}

            <SilkHairlineDivider icon="pearl-shell" />
          </section>
        );
      } else if (key === 'events') {
        const eventsToRender = card.events && card.events.length > 0 ? card.events : featuredEvent ? [featuredEvent] : [];
        content = (
          <section data-card-section="events" className="relative px-6 py-2 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#7C8C68]">
              The Details · Venue &amp; Time
            </p>
            <h2
              style={{ fontFamily: scriptFontCss }}
              className="mt-1 text-[2.1rem] font-normal leading-[1.38] text-[#6E1938]"
            >
              Thời Gian &amp; Địa Điểm
            </h2>

            {/* Frameless Event Entries directly on blush toile with fine hairline separators */}
            <div className="mx-auto mt-5 max-w-[350px] divide-y divide-[#C99AA8]/45">
              {eventsToRender.map((ev, idx) => {
                const safeMap = sanitizeSafeMapLink(
                  ev.mapUrl,
                  [ev.venueName, ev.address].filter(Boolean).join(', ')
                );
                return (
                  <div key={ev.id || idx} className="py-5 first:pt-1">
                    <div className="flex items-center justify-center gap-2 text-[#6E1938]">
                      <RoseSilkIcon
                        name={idx === 0 ? 'villa' : 'champagne'}
                        className="h-6 w-6"
                      />
                      <span className="text-[11px] font-semibold uppercase tracking-[0.22em]">
                        {ev.title || (idx === 0 ? 'Lễ Thành Hôn' : 'Tiệc Cưới Thân Mật')}
                      </span>
                    </div>

                    <p
                      style={{ fontFamily: headingFontCss }}
                      className="mt-2 text-2xl font-semibold leading-[1.3] text-[#421728]"
                    >
                      {ev.time || card.weddingTimeDisplay || '17:30'}
                    </p>
                    <p className="mt-1 text-xs font-medium leading-[1.45] text-[#6D4453]">
                      {ev.date || card.weddingDateDisplay}
                    </p>
                    {ev.venueName && (
                      <p
                        style={{ fontFamily: headingFontCss }}
                        className="mt-2 text-lg font-semibold leading-[1.35] text-[#6E1938]"
                      >
                        {ev.venueName}
                      </p>
                    )}
                    {ev.address && (
                      <p className="mt-1 text-xs leading-[1.55] text-[#6D4453]">{ev.address}</p>
                    )}

                    <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2.5">
                      {safeMap && (
                        <a
                          href={safeMap}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#6E1938]/55 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#6E1938] transition hover:bg-[#6E1938] hover:text-[#FAF3F4]"
                        >
                          <RoseSilkIcon name="map-pin" className="h-3.5 w-3.5" />
                          <span>Xem bản đồ</span>
                        </a>
                      )}
                      {idx === 0 && (
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcsFile(
                              {
                                title: `Lễ Cưới ${groomShort} & ${brideShort}`,
                                targetIsoDate: card.targetIsoDate,
                                eventTime: ev.time || card.weddingTimeDisplay,
                                venueName: ev.venueName,
                                address: ev.address,
                                description: `Trân trọng kính mời Quý khách tới chung vui cùng ${groomFull} & ${brideFull}.`,
                              },
                              card.slug
                            )
                          }
                          className="inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#7C8C68]/65 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#556445] transition hover:bg-[#7C8C68] hover:text-[#FAF6F0]"
                        >
                          <RoseSilkIcon name="calendar" className="h-3.5 w-3.5" />
                          <span>Lưu vào lịch</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* WEDDING TIMELINE (Alternating 2-column delicate dotted trail right on the blush toile!) */}
            <div className="mx-auto mt-6 max-w-[350px] pt-2">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#7C8C68]">
                Wedding Timeline
              </p>
              <h3
                style={{ fontFamily: scriptFontCss }}
                className="mt-0.5 text-[1.85rem] font-normal leading-[1.38] text-[#6E1938]"
              >
                Lịch Trình Ngày Vui
              </h3>

              <div className="relative mt-5 grid grid-cols-2 gap-x-5 gap-y-6">
                {/* Delicate center dotted ribbon spine */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-3 left-1/2 w-px -translate-x-1/2 border-l border-dashed border-[#C592A3]/80"
                />
                {timelineItems.map((item, idx) => (
                  <div
                    key={item.id || idx}
                    className={`flex flex-col items-center text-center ${idx % 2 === 1 ? 'mt-4' : ''}`}
                  >
                    <RoseSilkIcon
                      name={mapTimelineIcon(item.icon)}
                      className="h-7 w-7 text-[#6E1938]"
                    />
                    <p
                      style={{ fontFamily: headingFontCss }}
                      className="mt-1.5 text-sm font-semibold tracking-wider text-[#6E1938]"
                    >
                      {item.time}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium leading-[1.4] text-[#4C2232]">
                      {item.title}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* DRESS CODE (Frameless Sage Scallop Swatches directly on the background) */}
            <div className="mx-auto mt-9 max-w-[340px] border-t border-[#99A886]/45 pt-6">
              <RoseSilkIcon name="dress" className="mx-auto h-8 w-9 text-[#6D7C5B]" />
              <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#7C8C68]">
                Dress Code
              </p>
              <h3
                style={{ fontFamily: headingFontCss }}
                className="mt-1 text-lg font-semibold leading-[1.35] text-[#421728]"
              >
                {dressCode.title}
              </h3>
              <p className="mt-1.5 text-xs leading-[1.55] text-[#6D4453]">{dressCode.note}</p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                {dressCode.colors.map((hex, i) => (
                  <span
                    key={`${hex}-${i}`}
                    title={hex}
                    className="h-7 w-7 rounded-full border border-[#FFFDFD]/85 shadow-[0_4px_10px_rgba(66,23,40,0.2)]"
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            {/* VIP PRE-WEDDING VIDEO (Strictly gated on card.isVip) */}
            {safeVipVideoEmbed && (
              <div className="mx-auto mt-8 max-w-[360px]">
                <p className="mb-2.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#6E1938]">
                  Phim Ngắn Pre-Wedding · VIP
                </p>
                <div className="aspect-video w-full overflow-hidden rounded-xl border border-[#C99AA8]/65 shadow-[0_12px_28px_-12px_rgba(66,23,40,0.28)]">
                  <iframe
                    src={safeVipVideoEmbed}
                    title="Pre-Wedding Video"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full"
                  />
                </div>
              </div>
            )}

            <SilkHairlineDivider icon="rings" />
          </section>
        );
      } else if (key === 'countdown') {
        content = (
          <section data-card-section="countdown" className="relative py-3 text-center">
            {/* FULL-BLEED DEEP WINE-BURGUNDY SATIN COUNTDOWN RIBBON (Signature Element from Reference!) */}
            <div
              className="relative px-5 py-7 text-[#FAF2F4]"
              style={{
                background: `linear-gradient(135deg, ${accentWine} 0%, #57122B 55%, #7B1E40 100%)`,
              }}
            >
              <p
                style={{ fontFamily: scriptFontCss }}
                className="text-xl leading-[1.4] text-[#F5D6DF]"
              >
                Từng khoảnh khắc đưa chúng mình đến gần ngày chung đôi
              </p>
              <div className="mx-auto mt-4 grid max-w-[340px] grid-cols-4 items-center gap-2">
                {[
                  { val: countdown.days, label: 'Ngày' },
                  { val: countdown.hours, label: 'Giờ' },
                  { val: countdown.minutes, label: 'Phút' },
                  { val: countdown.seconds, label: 'Giây' },
                ].map((unit, idx) => (
                  <div key={unit.label} className="relative flex flex-col items-center">
                    <span
                      style={{ fontFamily: headingFontCss }}
                      className="text-3xl font-light tabular-nums leading-[1.2] tracking-wider text-[#FFF9FA] sm:text-4xl"
                    >
                      {String(unit.val).padStart(2, '0')}
                    </span>
                    <span className="mt-1 text-[9.5px] uppercase tracking-[0.2em] text-[#E9C1CD]">
                      {unit.label}
                    </span>
                    {idx < 3 && (
                      <span
                        aria-hidden="true"
                        className="absolute -right-1 top-1.5 font-serif text-xl text-[#E9C1CD]/55"
                      >
                        :
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* FRAMELESS MONTHLY CALENDAR DIRECTLY ON BLUSH TOILE */}
            <div className="mx-auto mt-7 max-w-[330px] px-4">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#7C8C68]">
                Tháng {String(ymdHm.month).padStart(2, '0')} · {ymdHm.year}
              </p>
              <div className="mt-3 grid grid-cols-7 gap-y-2 text-[11px] font-semibold text-[#8E6272]">
                {WEEKDAYS_VI.map((d) => (
                  <span key={d}>{d}</span>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-xs">
                {calendarCells.map((dayNum, idx) => {
                  if (!dayNum) return <span key={`empty-${idx}`} />;
                  const isWeddingDay = dayNum === ymdHm.day;
                  return (
                    <button
                      key={dayNum}
                      type="button"
                      disabled={!onCalendarDateChange}
                      onClick={() =>
                        onCalendarDateChange?.({
                          year: ymdHm.year,
                          month: ymdHm.month,
                          day: dayNum,
                        })
                      }
                      className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full transition ${
                        onCalendarDateChange ? 'cursor-pointer hover:bg-[#6E1938]/12' : 'cursor-default'
                      } ${isWeddingDay ? 'font-bold text-[#FAF2F4]' : 'text-[#4C2232]'}`}
                      style={isWeddingDay ? { backgroundColor: accentWine } : undefined}
                    >
                      {dayNum}
                    </button>
                  );
                })}
              </div>
            </div>

            <SilkHairlineDivider icon="swans" />
          </section>
        );
      } else if (key === 'gallery') {
        content = (
          <section data-card-section="gallery" className="relative px-5 py-2 text-center">
            <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#7C8C68]">
              Wedding Album
            </p>
            <h2
              style={{ fontFamily: scriptFontCss }}
              className="mt-1 text-[2.1rem] font-normal leading-[1.38] text-[#6E1938]"
            >
              Khoảnh Khắc Hạnh Phúc
            </h2>

            {hasCustomGalleryStyle ? (
              <div className="mt-5">
                <WeddingGalleryCarousel
                  gallery={galleryPhotos}
                  focalPoints={card.customDesign?.galleryImageFocalPoints}
                  tokens={tokens}
                  coverLayout="vn-lua-hong-phan-dau-sap-ruou-vang"
                  galleryStyleOverride={customDesign?.galleryStyle}
                  galleryPhotoShapeOverride={customDesign?.galleryPhotoShape}
                  galleryTransitionOverride={customDesign?.galleryTransition}
                  isPreview={isPreview}
                  isMobileFrame
                  pauseAutoPlay={lightboxIdx !== null || !isEnvelopeOpen}
                  onSelectPhoto={(idx) => {
                    if (onSelectImageAsset) {
                      onSelectImageAsset(`gallery:${idx}`);
                    } else {
                      setLightboxIdx(idx);
                    }
                  }}
                />
              </div>
            ) : (
              /* Editorial Blush Silk Photostrip + Collage directly on the sheet */
              <div className="mx-auto mt-5 grid max-w-[360px] grid-cols-2 gap-3">
                {galleryPhotos.slice(0, 6).map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    data-image-asset={`gallery:${idx}`}
                    onClick={() => {
                      if (onSelectImageAsset) {
                        onSelectImageAsset(`gallery:${idx}`);
                      } else {
                        setLightboxIdx(idx);
                      }
                    }}
                    className={`group relative cursor-pointer overflow-hidden rounded-[2px] border-[3px] border-[#FFFDFD] bg-[#F4E3E7] shadow-[0_10px_22px_-12px_rgba(66,23,40,0.34)] transition duration-300 hover:scale-[1.02] ${
                      idx === 0 ? 'col-span-2 aspect-[16/10]' : 'aspect-[4/5]'
                    }`}
                  >
                    <img
                      src={url}
                      alt={`Ảnh cưới ${idx + 1}`}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-cover object-top"
                    />
                  </button>
                ))}
              </div>
            )}

            <SilkHairlineDivider icon="pearl-shell" />
          </section>
        );
      } else if (key === 'rsvp') {
        content = (
          <section data-card-section="rsvp" className="relative px-6 py-2 text-center">
            <RoseSilkIcon name="rsvp-quill" className="mx-auto h-7 w-7 text-[#6E1938]" />
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#7C8C68]">
              Kindly Reply · RSVP
            </p>
            <h2
              style={{ fontFamily: scriptFontCss }}
              className="mt-1 text-[2.1rem] font-normal leading-[1.38] text-[#6E1938]"
            >
              Xác Nhận Tham Dự
            </h2>
            <p className="mx-auto mt-1.5 max-w-[320px] text-xs leading-[1.55] text-[#6D4453]">
              Sự hiện diện của Quý khách là món quà quý giá nhất đối với gia đình chúng tôi.
            </p>

            {/* FRAMELESS LINE-ONLY RSVP FORM DIRECTLY ON BLUSH TOILE */}
            {rsvpSubmitted ? (
              <div className="mx-auto mt-5 max-w-[330px] border-y border-[#99A886]/65 py-5 text-center">
                <CheckCircle2 className="mx-auto h-7 w-7 text-[#6D7C5B]" />
                <p
                  style={{ fontFamily: headingFontCss }}
                  className="mt-2 text-lg font-semibold text-[#421728]"
                >
                  Cảm ơn bạn đã xác nhận!
                </p>
                <p className="mt-1 text-xs leading-[1.5] text-[#6D4453]">
                  Chúng mình rất mong được đón tiếp bạn trong ngày chung đôi.
                </p>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitRsvp}
                className="mx-auto mt-5 max-w-[340px] space-y-3.5 text-left"
              >
                <div>
                  <label className="block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7A5060]">
                    Họ và tên khách mời *
                  </label>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Nhập tên của bạn..."
                    className="mt-1 w-full border-b border-[#B98596] bg-transparent py-2 text-sm text-[#421728] placeholder:text-[#A47D8B] focus:border-[#6E1938] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7A5060]">
                      Điện thoại
                    </label>
                    <input
                      type="tel"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder="Không bắt buộc"
                      className="mt-1 w-full border-b border-[#B98596] bg-transparent py-2 text-sm text-[#421728] placeholder:text-[#A47D8B] focus:border-[#6E1938] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#7A5060]">
                      Số người dự
                    </label>
                    <select
                      value={rsvpCount}
                      onChange={(e) => setRsvpCount(Number(e.target.value) || 1)}
                      className="mt-1 w-full border-b border-[#B98596] bg-[#F8ECEE] py-2 text-sm text-[#421728] focus:border-[#6E1938] focus:outline-none"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} người
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('attending')}
                    className={`min-h-[38px] cursor-pointer rounded-full border text-xs font-semibold transition ${
                      rsvpStatus === 'attending'
                        ? 'border-[#6E1938] bg-[#6E1938] text-[#FAF2F4]'
                        : 'border-[#C99AA8] text-[#6E1938]'
                    }`}
                  >
                    Sẽ tham dự
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('declined')}
                    className={`min-h-[38px] cursor-pointer rounded-full border text-xs font-semibold transition ${
                      rsvpStatus === 'declined'
                        ? 'border-[#7C8C68] bg-[#7C8C68] text-[#FAF6F0]'
                        : 'border-[#B6C0A8] text-[#5B6B4A]'
                    }`}
                  >
                    Rất tiếc bận
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRsvpSide('groom')}
                    className={`min-h-[34px] cursor-pointer rounded-full border text-[11px] font-medium transition ${
                      rsvpSide === 'groom'
                        ? 'border-[#6E1938]/75 bg-[#6E1938]/12 text-[#6E1938]'
                        : 'border-[#C99AA8]/55 text-[#7A5060]'
                    }`}
                  >
                    Khách Nhà Trai
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpSide('bride')}
                    className={`min-h-[34px] cursor-pointer rounded-full border text-[11px] font-medium transition ${
                      rsvpSide === 'bride'
                        ? 'border-[#7C8C68]/75 bg-[#7C8C68]/15 text-[#556445]'
                        : 'border-[#C99AA8]/55 text-[#7A5060]'
                    }`}
                  >
                    Khách Nhà Gái
                  </button>
                </div>

                <div>
                  <input
                    type="text"
                    value={rsvpNote}
                    onChange={(e) => setRsvpNote(e.target.value)}
                    placeholder="Ghi chú thêm (ăn chay, đi cùng bé...)"
                    className="w-full border-b border-[#B98596] bg-transparent py-2 text-sm text-[#421728] placeholder:text-[#A47D8B] focus:border-[#6E1938] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={rsvpCooldown}
                  style={{ backgroundColor: accentWine }}
                  className="mt-2 inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center rounded-full px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-[#FAF2F4] shadow-[0_12px_24px_-12px_rgba(110,25,56,0.55)] transition hover:opacity-95 disabled:opacity-60"
                >
                  {rsvpCooldown ? 'Đang gửi xác nhận...' : 'Gửi xác nhận tham dự'}
                </button>
              </form>
            )}

            {/* GUESTBOOK WISHES (Frameless direct on blush toile) */}
            <div className="mx-auto mt-9 max-w-[340px] border-t border-[#C99AA8]/50 pt-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#7C8C68]">
                Guestbook
              </p>
              <h3
                style={{ fontFamily: scriptFontCss }}
                className="mt-1 text-[1.9rem] font-normal leading-[1.38] text-[#6E1938]"
              >
                Sổ Lưu Bút Chúc Phúc
              </h3>

              <form onSubmit={handleSendWish} className="mt-4 space-y-3 text-left">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={wishAuthor}
                    onChange={(e) => setWishAuthor(e.target.value)}
                    placeholder="Tên của bạn *"
                    className="w-full border-b border-[#B98596] bg-transparent py-2 text-xs text-[#421728] placeholder:text-[#A47D8B] focus:border-[#6E1938] focus:outline-none"
                  />
                  <input
                    type="text"
                    value={wishRelation}
                    onChange={(e) => setWishRelation(e.target.value)}
                    placeholder="Mối quan hệ"
                    className="w-full border-b border-[#B98596] bg-transparent py-2 text-xs text-[#421728] placeholder:text-[#A47D8B] focus:border-[#6E1938] focus:outline-none"
                  />
                </div>
                <textarea
                  required
                  rows={2}
                  value={wishMessage}
                  onChange={(e) => setWishMessage(e.target.value)}
                  placeholder="Gửi lời chúc trăm năm hạnh phúc tới cô dâu & chú rể..."
                  className="w-full resize-none border-b border-[#B98596] bg-transparent py-2 text-xs leading-[1.55] text-[#421728] placeholder:text-[#A47D8B] focus:border-[#6E1938] focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={wishSending}
                  className="inline-flex min-h-[38px] w-full cursor-pointer items-center justify-center rounded-full border border-[#6E1938] px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E1938] transition hover:bg-[#6E1938] hover:text-[#FAF2F4] disabled:opacity-60"
                >
                  {wishSending ? 'Đang gửi...' : 'Gửi lời chúc phúc'}
                </button>
              </form>

              {wishes.length > 0 && (
                <div className="mt-5 max-h-[240px] space-y-3 overflow-y-auto pr-1 text-left">
                  {wishes.map((w) => (
                    <div
                      key={w.id}
                      className="border-b border-[#C99AA8]/35 pb-2.5 last:border-b-0"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-[#6E1938]">
                          {w.authorName}
                          {w.relationship ? (
                            <span className="ml-1.5 font-normal text-[#7C8C68]">
                              · {w.relationship}
                            </span>
                          ) : null}
                        </span>
                        <span className="text-[10px] text-[#9A7280]">
                          {formatRelativeDateVi(w.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-[1.55] text-[#4C2232]">{w.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <SilkHairlineDivider icon="heart-locket" />
          </section>
        );
      } else if (key === 'gift') {
        content = (
          <section data-card-section="gift" className="relative px-6 pb-4 pt-2 text-center">
            <RoseSilkIcon name="gift-bow" className="mx-auto h-8 w-10 text-[#6E1938]" />
            <p className="mt-1.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#7C8C68]">
              Wedding Gift · VietQR
            </p>
            <h2
              style={{ fontFamily: scriptFontCss }}
              className="mt-1 text-[2rem] font-normal leading-[1.38] text-[#6E1938]"
            >
              Hộp Mừng Cưới Yêu Thương
            </h2>
            <p className="mx-auto mt-1.5 max-w-[310px] text-xs leading-[1.55] text-[#6D4453]">
              Sự hiện diện của bạn là niềm hạnh phúc lớn nhất. Nếu ở xa không thể chung vui, bạn có thể gửi lời chúc qua hộp mừng cưới nhỏ bên dưới.
            </p>
            <button
              type="button"
              onClick={() => setIsGiftModalOpen(true)}
              style={{ backgroundColor: accentWine }}
              className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full px-6 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF2F4] shadow-[0_12px_24px_-12px_rgba(110,25,56,0.5)] transition hover:opacity-95"
            >
              <RoseSilkIcon name="gift-bow" className="h-4 w-4 text-[#F3CFD9]" />
              <span>Mở hộp mừng cưới VietQR</span>
            </button>
          </section>
        );
      }

      if (!content) return null;

      const sectionLabels: Record<CardSectionKey, string> = {
        couple: 'Cặp đôi & Hai gia đình',
        story: 'Câu chuyện tình yêu',
        events: 'Thời gian, Địa điểm & Lịch trình',
        countdown: 'Đếm ngược & Lịch cưới',
        gallery: 'Album ảnh cưới',
        rsvp: 'Xác nhận RSVP & Lưu bút',
        gift: 'Hộp mừng cưới VietQR',
      };

      return (
        <InteractiveSectionBlock
          key={key}
          blockId={key}
          label={sectionLabels[key]}
          controls={blockControls}
          transform={customDesign?.sectionTransforms?.[key]}
        >
          {content}
        </InteractiveSectionBlock>
      );
    };

    return (
      <div
        ref={rootRef}
        data-studio-card-root="true"
        onClickCapture={(e) => {
          if (!isPreview || !onSelectImageAsset) return;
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
        className={`relative mx-auto w-full ${
          isMobileFrame ? 'min-h-full max-w-full' : 'min-h-[100dvh] max-w-[460px]'
        } overflow-x-clip shadow-[0_24px_70px_-24px_rgba(66,23,40,0.34)]`}
        style={paperSurfaceStyle}
      >
        <style>{BSR_KEYFRAMES}</style>

        {/* UNIVERSAL INLINE TEXT EDIT LAYER (Always mounted so saved customer text overrides render cleanly) */}
        <UniversalTextEditLayer
          rootRef={rootRef}
          controls={resolvedSubControls}
          syncKey={autoTextSyncKey}
        />

        {/* FREE-DRAG CANVAS ELEMENTS LAYER */}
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

        {/* ========================================================================
            REALISTIC 2D FLAT-LAY BLUSH PLEATED SILK ENVELOPE OPENING STAGE
            (ZERO 3D cartoon polygons, ~3.65s silky choreography, 100dvh + safe-area)
           ======================================================================== */}
        {stage !== 'opened' && (
          <div
            role="dialog"
            aria-modal={!isPreview}
            aria-label="Mở phong bì thiệp cưới Lụa Hồng Phấn"
            className={`${
              isPreview || isMobileFrame ? 'absolute inset-0' : 'fixed inset-0'
            } z-50 flex min-h-[100dvh] flex-col items-center justify-center overflow-hidden px-5 text-center transition-opacity duration-700`}
            style={{
              ...paperSurfaceStyle,
              paddingTop: 'max(1.5rem, env(safe-area-inset-top))',
              paddingBottom: 'max(1.75rem, env(safe-area-inset-bottom))',
              opacity: isFadingOut ? 0 : 1,
              pointerEvents: isFadingOut ? 'none' : 'auto',
            }}
          >
            {/* Subtle warm silk ambient dust */}
            {!reducedMotion &&
              AMBIENT_DUST.map((d, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className="pointer-events-none absolute rounded-full bg-[#D9A2B3]"
                  style={{
                    left: d.left,
                    top: d.top,
                    width: d.size,
                    height: d.size,
                    animation: `bsrAmbientDust ${d.dur}s ease-in-out ${d.delay}s infinite`,
                  }}
                />
              ))}

            {/* Top Couple Announcement on Cover (Fades cleanly out as soon as ribbon unties so zero text clashes behind open envelope) */}
            <div
              className="relative z-20 mb-4 max-w-[340px] transition-all duration-500"
              style={{
                opacity: isSealLifted ? 0 : 1,
                transform: isSealLifted ? 'translate3d(0, -14px, 0)' : 'translate3d(0, 0, 0)',
              }}
            >
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#7C8C68]">
                {displayGuestName ? `Trân trọng kính mời · ${displayGuestName}` : "We're Getting Married"}
              </p>
              <div
                className="mt-1.5 text-center text-[2rem] font-normal leading-[1.35] text-[#421728] sm:text-[2.3rem]"
                style={{ fontFamily: scriptFontCss }}
              >
                <SmartCoupleNames
                  left={groomShort}
                  sep={<span className="mx-1.5 text-xl italic text-[#6E1938]">&amp;</span>}
                  sepText="&"
                  right={brideShort}
                />
              </div>
              <p className="mt-1 text-[11px] tracking-[0.24em] text-[#7A5060]">
                {formattedDotDate}
              </p>
            </div>

            {/* CENTERPIECE STAGE (Strictly Flexbox-Centered — Zero Tailwind translate + inline transform stacking bug!) */}
            <div className="relative z-20 mx-auto flex h-[380px] w-full max-w-[336px] items-center justify-center sm:h-[410px]">
              {/* Layer A: Closed Pleated Blush Silk Envelope Wrapped in Sheer Wine Silk Ribbon + Twin-Swans Wax Seal */}
              <div
                className="absolute inset-0 flex items-center justify-center transition-all duration-[880ms]"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  opacity: isOpenEnvelopeVisible ? 0 : 1,
                  transform: isOpenEnvelopeVisible
                    ? 'translate3d(0, 18px, 0) scale(0.97)'
                    : 'translate3d(0, 0, 0) scale(1)',
                  pointerEvents: isOpenEnvelopeVisible ? 'none' : 'auto',
                }}
              >
                <div className="relative aspect-[760/568] w-full">
                  <img
                    src={ENV_CLOSED_IMG}
                    alt="Phong bì lụa hồng gấp nếp"
                    className="h-full w-full object-contain drop-shadow-[0_22px_36px_rgba(74,24,42,0.24)]"
                  />

                  {/* Sheer Rose-Wine Silk Ribbon Band Wrapping the Envelope — Unties & Glides Outward Left/Right! */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 top-[56%] z-20 flex h-[22px] -translate-y-1/2 items-center overflow-visible"
                  >
                    {/* Left Silk Ribbon Half */}
                    <div
                      className="h-full flex-1"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(145,42,78,0.22) 0%, rgba(110,25,56,0.58) 48%, rgba(86,16,42,0.42) 100%)',
                        boxShadow:
                          'inset 0 1px 0 rgba(255,236,242,0.45), 0 4px 10px rgba(66,23,40,0.16)',
                        transition:
                          'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms ease-out',
                        transform: isSealLifted
                          ? 'translate3d(-72%, 6px, 0) rotate(-4deg)'
                          : 'translate3d(0, 0, 0)',
                        opacity: isSealLifted ? 0 : 1,
                      }}
                    />
                    {/* Right Silk Ribbon Half */}
                    <div
                      className="h-full flex-1"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(145,42,78,0.22) 0%, rgba(110,25,56,0.58) 48%, rgba(86,16,42,0.42) 100%)',
                        boxShadow:
                          'inset 0 1px 0 rgba(255,236,242,0.45), 0 4px 10px rgba(66,23,40,0.16)',
                        transition:
                          'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms ease-out',
                        transform: isSealLifted
                          ? 'translate3d(72%, 6px, 0) rotate(4deg)'
                          : 'translate3d(0, 0, 0)',
                        opacity: isSealLifted ? 0 : 1,
                      }}
                    />
                  </div>

                  {/* Flat letterpress couple monogram printed onto silk flap (mix-blend-mode: multiply, zero 3D!) */}
                  <span
                    aria-hidden="true"
                    style={{
                      fontFamily: headingFontCss,
                      mixBlendMode: 'multiply',
                    }}
                    className="pointer-events-none absolute inset-x-0 top-[30%] text-center text-base font-medium italic tracking-[0.22em] text-[#6E1938]/85"
                  >
                    {monogramText}
                  </span>

                  {/* Interactive Deep Wine-Burgundy Twin-Swans Wax Seal (Flexbox-Centered Wrapper -> Clean Transform!) */}
                  <div className="pointer-events-none absolute inset-x-0 top-[56%] z-30 flex -translate-y-1/2 items-center justify-center">
                    <button
                      type="button"
                      onClick={handleOpenEnvelope}
                      disabled={stage !== 'sealed' || (requiresPin && !pinUnlocked)}
                      aria-label="Chạm dấu sáp thiên nga để tháo dải lụa mở thiệp"
                      className="pointer-events-auto group relative flex h-[88px] w-[88px] cursor-pointer items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6E1938]"
                      style={{
                        transition:
                          'transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 600ms ease-out',
                        transform: isSealLifted
                          ? 'translate3d(0, -44px, 0) scale(0.76) rotate(-10deg)'
                          : 'translate3d(0, 0, 0) scale(1)',
                        opacity: isSealLifted ? 0 : 1,
                      }}
                    >
                      {!reducedMotion && stage === 'sealed' && (
                        <span
                          aria-hidden="true"
                          className="pointer-events-none absolute -inset-2 rounded-full border border-[#6E1938]/40"
                          style={{ animation: 'bsrSealHalo 2.8s ease-in-out infinite' }}
                        />
                      )}
                      <span className="relative flex h-[78px] w-[78px] items-center justify-center overflow-hidden rounded-full transition-transform duration-300 group-hover:scale-[1.06] group-active:scale-95">
                        <img
                          src={WINE_SWAN_SEAL_IMG}
                          alt="Dấu sáp đỏ rượu đôi thiên nga"
                          className="h-full w-full object-contain drop-shadow-[0_10px_18px_rgba(58,12,28,0.44)]"
                        />
                        {!reducedMotion && stage === 'sealed' && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-y-0 left-0 w-7 bg-gradient-to-r from-transparent via-white/45 to-transparent"
                            style={{ animation: 'bsrSealGleam 4.2s ease-in-out infinite' }}
                          />
                        )}
                      </span>
                    </button>
                  </div>

                  {/* Soft Expanding Ripple & Silk Pearl Unseal Motes */}
                  {isSealLifted && !reducedMotion && (
                    <div className="pointer-events-none absolute inset-x-0 top-[56%] z-40 flex -translate-y-1/2 items-center justify-center">
                      <span
                        aria-hidden="true"
                        className="absolute h-16 w-16 rounded-full border border-[#C996A6]/75"
                        style={{ animation: 'bsrRippleWave 900ms ease-out forwards' }}
                      />
                      {UNSEAL_MOTES.map((m, idx) => (
                        <span
                          key={idx}
                          aria-hidden="true"
                          className="absolute rounded-full"
                          style={
                            {
                              width: m.w,
                              height: m.h,
                              backgroundColor: m.color,
                              '--dx': m.dx,
                              '--dy': m.dy,
                              '--rot': m.rot,
                              animation: `bsrMoteDrift 1150ms cubic-bezier(0.22,1,0.36,1) ${m.delay}ms forwards`,
                            } as React.CSSProperties
                          }
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Layer B: Perfectly Centered Open Pleated Blush Silk Envelope + Creative Trio Photo Fan (ZERO 3D Name Card!) */}
              <div
                aria-hidden={!isOpenEnvelopeVisible}
                className="pointer-events-none absolute inset-0 flex items-center justify-center transition-all duration-[950ms]"
                style={{
                  transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
                  opacity: isOpenEnvelopeVisible ? (isFadingOut ? 0 : 1) : 0,
                  transform: isFadingOut
                    ? 'translate3d(0, 22px, 0) scale(0.97)'
                    : isOpenEnvelopeVisible
                      ? 'translate3d(0, 14px, 0) scale(1)'
                      : 'translate3d(0, 26px, 0) scale(0.94)',
                }}
              >
                <div className="relative aspect-[720/912] w-[86%]">
                  {/* Soft Warm Champagne-Blush Glow Radiating Out of Open French Toile Pocket */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[10%] top-[14%] z-[15] h-[44%] rounded-full bg-[radial-gradient(circle,rgba(255,248,250,0.92)_0%,rgba(235,190,204,0.38)_54%,transparent_76%)] blur-xl transition-opacity duration-1000"
                    style={{ opacity: areCardsRising ? 0.9 : 0.25 }}
                  />

                  {/* Back Open Flap with Vintage French Toile Lining */}
                  <img
                    src={ENV_OPEN_BACK_IMG}
                    alt=""
                    className="absolute inset-0 z-10 h-full w-full object-contain"
                  />

                  {/* Left Rising Fine-Art Photo Print: Chú Rể (Live Synced!) */}
                  <div
                    className="absolute left-[8%] top-[35%] z-20 w-[37%] rounded-[2px] border-[3px] border-[#FFFDFD] bg-[#FFFDFD] pb-2.5 shadow-[0_14px_26px_-10px_rgba(66,23,40,0.3)]"
                    style={{
                      transition:
                        'transform 1250ms cubic-bezier(0.22, 1, 0.36, 1), opacity 850ms ease',
                      transform: isFadingOut
                        ? 'translate3d(-24px, -96px, 0) rotate(-14deg)'
                        : areCardsRising
                          ? 'translate3d(-18px, -68px, 0) rotate(-13deg)'
                          : 'translate3d(24px, 34px, 0) rotate(-3deg)',
                      opacity: areCardsRising ? 1 : 0,
                    }}
                  >
                    <div className="aspect-[4/4.8] overflow-hidden bg-[#F5E6EA]">
                      {groomAvatar && (
                        <img
                          src={groomAvatar}
                          alt={groomShort}
                          className="h-full w-full object-cover object-top"
                        />
                      )}
                    </div>
                  </div>

                  {/* Right Rising Fine-Art Photo Print: Cô Dâu (Live Synced!) */}
                  <div
                    className="absolute right-[8%] top-[35%] z-20 w-[37%] rounded-[2px] border-[3px] border-[#FFFDFD] bg-[#FFFDFD] pb-2.5 shadow-[0_14px_26px_-10px_rgba(66,23,40,0.3)]"
                    style={{
                      transition:
                        'transform 1280ms cubic-bezier(0.22, 1, 0.36, 1) 80ms, opacity 850ms ease 80ms',
                      transform: isFadingOut
                        ? 'translate3d(24px, -96px, 0) rotate(14deg)'
                        : areCardsRising
                          ? 'translate3d(18px, -68px, 0) rotate(13deg)'
                          : 'translate3d(-24px, 34px, 0) rotate(3deg)',
                      opacity: areCardsRising ? 1 : 0,
                    }}
                  >
                    <div className="aspect-[4/4.8] overflow-hidden bg-[#F5E6EA]">
                      {brideAvatar && (
                        <img
                          src={brideAvatar}
                          alt={brideShort}
                          className="h-full w-full object-cover object-top"
                        />
                      )}
                    </div>
                  </div>

                  {/* Center Arched Hero Couple Photograph — Pure Fine-Art Photo, ZERO 3D Name Card! */}
                  {heroPhoto && (
                    <div className="pointer-events-none absolute inset-x-0 top-[29%] z-[25] flex justify-center">
                      <div
                        className="w-[46%] overflow-hidden rounded-t-full border-[3px] border-[#FFFDFD] bg-[#FFFDFD] p-[2px] shadow-[0_18px_34px_-12px_rgba(66,23,40,0.38)]"
                        style={{
                          transition:
                            'transform 1350ms cubic-bezier(0.22, 1, 0.36, 1) 150ms, opacity 900ms ease 150ms',
                          transform: isFadingOut
                            ? 'translate3d(0, -112px, 0) scale(1.03)'
                            : areCardsRising
                              ? 'translate3d(0, -86px, 0) scale(1)'
                              : 'translate3d(0, 34px, 0) scale(0.92)',
                          opacity: areCardsRising ? 1 : 0,
                        }}
                      >
                        <div className="aspect-[3/3.85] overflow-hidden rounded-t-full bg-[#F5E6EA]">
                          <img
                            src={heroPhoto}
                            alt={`${groomShort} & ${brideShort}`}
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Rising Silk Pearl Light Sparkles Accompanying the Photo Fan */}
                  {areCardsRising &&
                    !reducedMotion &&
                    FAN_SPARKLES.map((sp, idx) => (
                      <span
                        key={idx}
                        aria-hidden="true"
                        className="pointer-events-none absolute z-[35] rounded-full"
                        style={
                          {
                            left: sp.left,
                            top: sp.top,
                            width: sp.size,
                            height: sp.size,
                            backgroundColor: sp.color,
                            boxShadow: '0 0 8px rgba(255,248,250,0.85)',
                            '--sx': sp.sx,
                            animation: `bsrSilkSparkleRise 1600ms cubic-bezier(0.22,1,0.36,1) ${sp.delay}ms forwards`,
                          } as React.CSSProperties
                        }
                      />
                    ))}

                  {/* Foreground Pleated Blush Silk Pocket Masking the Lower Photo Edges Naturally! */}
                  <img
                    src={ENV_OPEN_POCKET_IMG}
                    alt=""
                    className="absolute inset-0 z-30 h-full w-full object-contain drop-shadow-[0_16px_28px_rgba(66,23,40,0.26)]"
                  />
                </div>
              </div>
            </div>

            {/* PIN Unlock Gate (VIP Private Card) or Subtle Open Prompt */}
            <div
              className="relative z-20 mt-4 w-full max-w-[310px] transition-all duration-500"
              style={{
                opacity: isSealLifted ? 0 : 1,
                transform: isSealLifted ? 'translate3d(0, 12px, 0)' : 'translate3d(0, 0, 0)',
                pointerEvents: isSealLifted ? 'none' : 'auto',
              }}
            >
              {requiresPin && !pinUnlocked ? (
                <form onSubmit={handleVerifyPin} className="space-y-2.5">
                  <div className="flex items-center justify-center gap-1.5 text-xs font-semibold text-[#6E1938]">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Thiệp riêng tư — Nhập mã PIN để mở</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="password"
                      inputMode="numeric"
                      value={pinInput}
                      onChange={(e) => setPinInput(e.target.value)}
                      placeholder="Nhập mã PIN..."
                      className="flex-1 rounded-full border border-[#C99AA8] bg-[#FFFDFD]/85 px-4 py-2 text-center text-xs text-[#421728] focus:border-[#6E1938] focus:outline-none"
                    />
                    <button
                      type="submit"
                      style={{ backgroundColor: accentWine }}
                      className="min-h-[36px] cursor-pointer rounded-full px-4 text-xs font-semibold text-[#FAF2F4]"
                    >
                      Mở khóa
                    </button>
                  </div>
                  {pinError && <p className="text-[11px] font-medium text-rose-700">{pinError}</p>}
                </form>
              ) : (
                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  disabled={stage !== 'sealed'}
                  className="inline-flex min-h-[40px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#6E1938]/40 bg-[#FAF3F4]/75 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6E1938] backdrop-blur-xs transition duration-300 hover:border-[#6E1938] hover:bg-[#6E1938] hover:text-[#FAF2F4]"
                  style={{
                    opacity: stage === 'sealed' ? 1 : 0,
                    pointerEvents: stage === 'sealed' ? 'auto' : 'none',
                  }}
                >
                  <span>Chạm dấu sáp để mở thiệp</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* ========================================================================
            MAIN CONTINUOUS FRAMELESS BLUSH SILK ROCOCO INVITATION BODY
           ======================================================================== */}
        <div
          ref={internalScrollRef}
          className="relative z-10 pb-[calc(3.5rem+env(safe-area-inset-bottom))] pt-2 transition-opacity duration-700"
          style={{
            opacity: stage === 'opened' || stage === 'reveal' ? 1 : 0,
          }}
        >
          {/* Official Spotify Dock (only when user chose Spotify) */}
          <OfficialSpotifyDock
            visible={Boolean(
              !isPreview &&
                isEnvelopeOpen &&
                card.music?.enabled &&
                musicSpec.source === 'spotify' &&
                musicSpec.spotifyTrackId
            )}
            spotifyTrackId={musicSpec.spotifyTrackId}
            trackTitle={card.music?.trackTitle}
            contained={isMobileFrame}
          />

          {/* Render Ordered Sections Continuously on Blush Toile Sheet */}
          {sectionOrder.map((sectionKey) => renderSection(sectionKey))}

          {/* HEIRLOOM MONOGRAM FOOTER + CONTACT + REPLAY ENVELOPE + WATERMARK */}
          <footer className="relative px-6 pb-8 pt-6 text-center">
            <SilkHairlineDivider icon="swans" />
            <p
              style={{ fontFamily: headingFontCss }}
              className="text-3xl font-light italic tracking-[0.2em] text-[#6E1938]"
            >
              {monogramText}
            </p>
            <p
              style={{ fontFamily: scriptFontCss }}
              className="mt-2 text-2xl leading-[1.38] text-[#421728]"
            >
              Cảm ơn bạn đã chung vui cùng {groomShort} &amp; {brideShort}
            </p>

            {groomTelHref && (
              <div className="mt-3 flex justify-center">
                <a
                  href={groomTelHref}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full border border-[#6E1938]/40 px-4 py-1 text-[11px] font-medium text-[#6E1938] transition hover:bg-[#6E1938] hover:text-[#FAF2F4]"
                >
                  <RoseSilkIcon name="phone" className="h-3.5 w-3.5" />
                  <span>Liên hệ gia đình</span>
                </a>
              </div>
            )}

            {!isPreview && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={handleReplayEnvelope}
                  className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C99AA8]/75 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#6D4453] transition hover:border-[#6E1938] hover:text-[#6E1938]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Xem lại mở phong bì</span>
                </button>
              </div>
            )}

            {showWatermark && (
              <p className="mt-6 text-[10px] tracking-[0.18em] text-[#8E6775]">
                Thiết kế bởi{' '}
                <a
                  href="https://thiep2t.id.vn"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-semibold text-[#6E1938] underline decoration-[#C99AA8] underline-offset-2"
                >
                  Thiệp 2T (thiep2t.id.vn)
                </a>
              </p>
            )}
          </footer>
        </div>

        {/* FLOATING SINGLE MUSIC BUTTON & AUTO-SCROLL (Respects safe-area-inset-bottom) */}
        {showFloatingMusicBtn && (
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={isPlayingMusic ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            title={isPlayingMusic ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] left-4 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D498AA] bg-[#FAF2F4]/92 text-[#6E1938] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
          >
            {isPlayingMusic ? <Music className="h-4 w-4 animate-spin" /> : <VolumeX className="h-4 w-4" />}
          </button>
        )}

        {!isPreview && isEnvelopeOpen && !reducedMotion && (
          <div className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 z-40">
            <CompactAutoScrollButton
              isAutoScrolling={isAutoScrolling}
              onToggle={toggleAutoScroll}
              variant="ivory-gold"
            />
          </div>
        )}

        {/* FULLSCREEN GALLERY LIGHTBOX (Safe-area close button) */}
        {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh phóng to"
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#240B15]/92 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Đóng xem ảnh"
              style={{ top: 'max(1rem, env(safe-area-inset-top))' }}
              className="fixed right-4 z-10 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/25 bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            {galleryPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) =>
                      i === null ? null : (i - 1 + galleryPhotos.length) % galleryPhotos.length
                    );
                  }}
                  aria-label="Ảnh trước"
                  className="fixed left-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((i) => (i === null ? null : (i + 1) % galleryPhotos.length));
                  }}
                  aria-label="Ảnh sau"
                  className="fixed right-3 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
            <img
              src={galleryPhotos[lightboxIdx]}
              alt={`Ảnh cưới ${lightboxIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82dvh] max-w-[92vw] rounded-sm object-contain shadow-2xl"
            />
          </div>
        )}

        {/* DIGITAL GIFT MODAL (VietQR) */}
        {isGiftModalOpen && (
          <Suspense fallback={null}>
            <DigitalGiftModal
              isOpen={isGiftModalOpen}
              onClose={() => setIsGiftModalOpen(false)}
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
