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

export interface SaveOurDatePearlCardViewProps {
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

const PEARL_COTTON_BG = '/images/save-our-date-pearl/alabaster-cotton-seamless-v2.webp';
const SUNLIT_LINEN_BG = '/images/save-our-date-pearl/sunlit-linen-drape.webp';
const BRASS_WAX_SEAL_RGBA = '/images/champagne-classic/champagne-wax-seal-rgba.webp';

const DEFAULT_PEARL_GALLERY = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
];

const WEEKDAYS_SHORT_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const PEARL_KEYFRAMES = `
@keyframes sodSunMote {
  0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.22; }
  50% { transform: translate3d(6px, -12px, 0); opacity: 0.72; }
}
@keyframes sodSealBreathe {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.035); }
}
@keyframes sodGoldRipple {
  0% { transform: scale(0.7); opacity: 0.75; }
  100% { transform: scale(2.3); opacity: 0; }
}
@keyframes sodPetalFloat {
  0% { transform: translate3d(0, 0, 0) scale(0.45) rotate(0deg); opacity: 0; }
  22% { opacity: 0.92; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.86) rotate(var(--rot)); opacity: 0; }
}
@keyframes sodSunbeamSweep {
  0%, 100% { opacity: 0.22; transform: translate3d(-4%, 0, 0); }
  50% { opacity: 0.42; transform: translate3d(4%, 0, 0); }
}
`;

const UNSEAL_MOTES = [
  { dx: '-84px', dy: '-58px', rot: '-38deg', w: 9, h: 6, color: '#DEC189', delay: 20 },
  { dx: '88px', dy: '-54px', rot: '44deg', w: 8, h: 5, color: '#EAD6AE', delay: 50 },
  { dx: '-102px', dy: '14px', rot: '-62deg', w: 8, h: 5, color: '#C9A462', delay: 75 },
  { dx: '100px', dy: '20px', rot: '56deg', w: 9, h: 6, color: '#F2E5C9', delay: 60 },
  { dx: '-60px', dy: '74px', rot: '-28deg', w: 7, h: 5, color: '#D4A8B2', delay: 95 },
  { dx: '68px', dy: '78px', rot: '34deg', w: 7, h: 5, color: '#D8BA80', delay: 110 },
  { dx: '-24px', dy: '-86px', rot: '-16deg', w: 6, h: 4, color: '#FFF6E2', delay: 35 },
  { dx: '28px', dy: '-84px', rot: '24deg', w: 6, h: 4, color: '#C49A55', delay: 70 },
  { dx: '-76px', dy: '-14px', rot: '-22deg', w: 5, h: 4, color: '#E8D5B0', delay: 120 },
  { dx: '78px', dy: '-12px', rot: '28deg', w: 5, h: 4, color: '#DFC38D', delay: 135 },
];

const SUN_DUST = [
  { left: '14%', top: '16%', size: 4, dur: 4.8, delay: 0.2 },
  { left: '84%', top: '20%', size: 5, dur: 5.4, delay: 0.9 },
  { left: '18%', top: '76%', size: 4, dur: 5.1, delay: 1.4 },
  { left: '82%', top: '78%', size: 4, dur: 4.6, delay: 0.6 },
  { left: '54%', top: '11%', size: 3, dur: 4.9, delay: 1.2 },
];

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
   PURE INLINE VECTOR EDITORIAL ICONS & SIGNATURE LOCKUPS
   100% transparent <svg fill="none"> — GUARANTEED ZERO square boxes/frames!
   ============================================================================ */

/** Signature Handwritten "Save our Date" Lockup Matching Image 1 1:1 */
const SaveOurDateCalligraphyLockup: React.FC<{
  scriptFont: string;
  serifFont: string;
  compact?: boolean;
}> = ({ scriptFont, serifFont, compact = false }) => (
  <div className="relative inline-flex flex-col items-center select-none leading-none text-[#8B6A37]">
    <span
      style={{ fontFamily: scriptFont }}
      className={`-rotate-[8deg] -translate-x-5 font-normal tracking-wide ${
        compact ? 'text-[34px]' : 'text-[46px] sm:text-[52px]'
      }`}
    >
      Save
    </span>
    <div className="relative -mt-2.5 flex items-start justify-center translate-x-4">
      <span
        style={{ fontFamily: scriptFont }}
        className={`-rotate-[7deg] font-normal ${
          compact ? 'text-[36px]' : 'text-[48px] sm:text-[54px]'
        }`}
      >
        Date
      </span>
      <span
        style={{ fontFamily: serifFont }}
        className={`absolute -top-1 right-1 font-semibold uppercase tracking-[0.26em] text-[#7D5E2F] ${
          compact ? 'text-[6.5px]' : 'text-[8px]'
        }`}
      >
        OUR
      </span>
    </div>
  </div>
);

/** Iconic Architectural Horizontal Date Lockup From Image 1:
 *                NGÀY
 *   CHỦ NHẬT  |   04   |  THÁNG 09
 *                2027
 */
const ArchitecturalDateLockup: React.FC<{
  weekday: string;
  dayPadded: string;
  monthPadded: string;
  year: number;
  serifFont: string;
  compact?: boolean;
}> = ({ weekday, dayPadded, monthPadded, year, serifFont, compact = false }) => (
  <div
    style={{ fontFamily: serifFont }}
    className={`mx-auto flex w-full flex-col items-center text-[#262321] ${
      compact ? 'max-w-[218px]' : 'max-w-[276px]'
    }`}
  >
    <span
      className={`font-semibold uppercase tracking-[0.26em] text-[#7A6A55] ${
        compact ? 'text-[7.5px]' : 'text-[9px]'
      }`}
    >
      NGÀY
    </span>
    <div className="mt-1 grid w-full grid-cols-[1fr_auto_1fr] items-center gap-2.5">
      <span
        className={`whitespace-nowrap border-y border-[#8E744B]/55 py-1 text-center font-semibold uppercase tracking-[0.16em] text-[#352F2A] ${
          compact ? 'text-[8px]' : 'text-[10px]'
        }`}
      >
        {weekday}
      </span>
      <span
        className={`px-1 font-bold leading-none tabular-nums tracking-[0.04em] text-[#262321] ${
          compact ? 'text-[26px]' : 'text-[34px]'
        }`}
      >
        {dayPadded}
      </span>
      <span
        className={`whitespace-nowrap border-y border-[#8E744B]/55 py-1 text-center font-semibold uppercase tracking-[0.16em] text-[#352F2A] ${
          compact ? 'text-[8px]' : 'text-[10px]'
        }`}
      >
        THÁNG {monthPadded}
      </span>
    </div>
    <span
      className={`mt-1 font-semibold tracking-[0.28em] text-[#5B4F40] ${
        compact ? 'text-[9px]' : 'text-[11px]'
      }`}
    >
      {year}
    </span>
  </div>
);

/** Bespoke Fine-Line Antique-Brass Editorial Wedding Icons — 100% Pure Transparent SVG (ZERO square boxes!) */
const PearlCoutureLineIcon: React.FC<{
  kind:
    | 'wax-stamp'
    | 'rings'
    | 'ceremony'
    | 'banquet'
    | 'calendar'
    | 'location'
    | 'camera'
    | 'rsvp'
    | 'gift'
    | 'heart'
    | 'olive';
  className?: string;
}> = ({ kind, className = 'h-5 w-5' }) => {
  const shared = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: `shrink-0 ${className}`,
  };

  if (kind === 'wax-stamp') {
    return (
      <svg {...shared}>
        <path d="M9.5 3.5 H14.5 C15 3.5, 15.2 5, 14 7.2 C13.2 8.8, 13.2 10.2, 13.8 11.5 L15.5 14 H8.5 L10.2 11.5 C10.8 10.2, 10.8 8.8, 10 7.2 C8.8 5, 9 3.5, 9.5 3.5 Z" />
        <path d="M6.5 14 H17.5 V17 A1 1 0 0 1 16.5 18 H7.5 A1 1 0 0 1 6.5 17 Z" />
        <path d="M5 20.5 H19" />
      </svg>
    );
  }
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
  if (kind === 'olive') {
    return (
      <svg {...shared}>
        <path d="M4 20 C8 15, 13 10, 20 4" />
        <path d="M10 14 C7 12, 7 8.5, 10 8 C12.5 8, 12 11.5, 10 14 Z" />
        <path d="M14 10 C15 7, 18.5 6.5, 19 9 C19 11.5, 16 11.5, 14 10 Z" />
        <path d="M8 16 C10.5 17.5, 13.5 16.5, 13 14.2" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <path d="M12 19.5 C12 19.5, 4.5 14.5, 4.5 9.2 A4.1 4.1 0 0 1 12 6.8 A4.1 4.1 0 0 1 19.5 9.2 C19.5 14.5, 12 19.5, 12 19.5 Z" />
    </svg>
  );
};

/** Delicate Inline SVG Hairline & Olive Leaf Divider (ZERO boxes!) */
const PearlOliveDivider: React.FC<{ className?: string }> = ({ className = 'my-2' }) => (
  <div
    aria-hidden="true"
    className={`relative z-10 mx-auto flex max-w-[260px] items-center justify-center gap-3 px-4 text-[#8E6E3B] ${className}`}
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#B89B67]/45 to-[#B89B67]/60" />
    <svg viewBox="0 0 40 16" fill="none" className="h-3.5 w-9 shrink-0">
      <path
        d="M3 8 C9 4.5, 14 5, 20 8 C26 5, 31 4.5, 37 8 C31 11.5, 26 11, 20 8 C14 11, 9 11.5, 3 8 Z"
        stroke="currentColor"
        strokeWidth="1"
        strokeOpacity="0.7"
      />
      <circle cx="20" cy="8" r="1.5" fill="currentColor" fillOpacity="0.8" />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#B89B67]/45 to-[#B89B67]/60" />
  </div>
);

/** Subtle GPU-only Scroll Reveal */
const PearlReveal: React.FC<{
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
   MAIN COMPONENT — SAVE OUR DATE PEARL & SUNLIT BRASS WAX SEAL (T2T-001 FREE)
   ============================================================================ */
export const SaveOurDatePearlCardView: React.FC<SaveOurDatePearlCardViewProps> = React.memo(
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

    // 3-Beat Flat-Lay Envelope Opening State (ZERO 3D cartoon hinges!)
    const [openPhase, setOpenPhase] = useState<
      'sealed' | 'unsealing' | 'gliding' | 'dissolving' | 'open'
    >(() => (envelopeOpenExternal ? 'open' : 'sealed'));
    const openTimersRef = useRef<number[]>([]);
    const isOpen = openPhase === 'open';
    const isUnsealing =
      openPhase === 'unsealing' || openPhase === 'gliding' || openPhase === 'dissolving';
    const isGliding = openPhase === 'gliding' || openPhase === 'dissolving';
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
      resolveCardFontCss(customScriptFontId) ||
      '"Great Vibes", "Dancing Script", cursive';

    const isDemo = isCatalogDemoCard(card, undefined, isPreview);
    // Couple & Event Data (neutral fallback on customer cards)
    const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Nguyễn Hồng Liên' : 'Cô Dâu');
    const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Trần Minh Đức' : 'Chú Rể');
    const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Hồng Liên' : 'Cô Dâu');
    const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Minh Đức' : 'Chú Rể');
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
        '2027-09-04';
      const parsed = extractYmdHmFromIso(
        card.targetIsoDate,
        fallbackYmd,
        card.weddingTimeDisplay || '18:00'
      );
      const [yrNum, moNum, dyNum] = parsed.ymd.split('-').map((n) => parseInt(n, 10));
      const year = yrNum || 2027;
      const month = moNum || 9;
      const day = dyNum || 4;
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
      banquetEvent?.venueName?.trim() ||
      (isDemo ? 'White Palace Hoàng Văn Thụ — Sảnh Alabaster' : '');
    const venueAddress =
      banquetEvent?.address?.trim() ||
      (isDemo ? '194 Hoàng Văn Thụ, Phường 9, Quận Phú Nhuận, TP. Hồ Chí Minh' : '');
    const venueMapUrl = sanitizeExternalUrl(
      banquetEvent?.mapUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueName} ${venueAddress}`)}`
    );

    const heroPhoto = card.heroPhotoUrl?.trim() || DEFAULT_PEARL_GALLERY[0];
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
      return isDemo ? DEFAULT_PEARL_GALLERY.map((url, idx) => ({ url, rawIdx: idx })) : [];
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

    // Smooth 3-Beat Tactile Envelope Opening (ZERO 3D distortion, ZERO jarring zoom!)
    const handleOpenEnvelope = useCallback(() => {
      if (openPhase !== 'sealed') return;
      startCardAudio();
      if (reducedMotion) {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
        return;
      }
      setOpenPhase('unsealing');
      const t1 = window.setTimeout(() => setOpenPhase('gliding'), 420);
      const t2 = window.setTimeout(() => setOpenPhase('dissolving'), 1600);
      const t3 = window.setTimeout(() => {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
      }, 2240);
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

    // Auto-Scroll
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
      'save-our-date-pearl',
      card.slug,
      brideFull,
      brideShort,
      groomFull,
      groomShort,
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
    const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('bride');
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
          title: `Lễ Thành Hôn ${brideShort} & ${groomShort}`,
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
        { id: 't2', time: '18:30', title: 'Nghi Lễ Thành Hôn & Trao Nhẫn' },
        { id: 't3', time: '19:00', title: 'Khai Tiệc Rượu Chung Vui' },
        { id: 't4', time: '20:30', title: 'Âm Nhạc & Gửi Trao Lời Chúc' },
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
            : 'min-h-[100dvh] w-full bg-gradient-to-b from-[#E7E3DC] via-[#ECE8E1] to-[#E5E1D9]'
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
            backgroundColor: '#F6F4F0',
            backgroundImage: `url("${PEARL_COTTON_BG}")`,
            backgroundSize: '320px 320px',
            backgroundRepeat: 'repeat',
            backgroundPosition: 'top center',
            fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, sans-serif',
            color: '#262321',
          }}
          className={`relative mx-auto w-full overflow-x-clip ${
            isMobileFrame
              ? 'max-w-full'
              : 'max-w-[448px] shadow-[0_28px_72px_-24px_rgba(44,36,28,0.24)]'
          } ${!isOpen ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'}`}
        >
        <style>{PEARL_KEYFRAMES}</style>

        {/* Studio Universal Direct Click-to-Edit Text Layer */}
        <UniversalTextEditLayer
          rootRef={rootRef}
          controls={resolvedSubControls}
          syncKey={autoTextSyncKey}
        />

        {/* ====================================================================
            PHOTOREALISTIC FLAT-LAY SUNLIT PEARL ENVELOPE & BRASS WAX SEAL
            (Exact angled minimalist pearl stationery aesthetic from Image 1 —
             ZERO fake 3D cartoon hinges, pure smooth 2D flat-lay paper physics!)
           ==================================================================== */}
        {!isOpen && (
          <div
            style={{
              opacity: isDissolving ? 0 : 1,
              transition: reducedMotion ? 'none' : 'opacity 640ms cubic-bezier(0.22, 1, 0.36, 1)',
              backgroundColor: '#EAE6E1',
              backgroundImage: `url("${SUNLIT_LINEN_BG}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
            className={`${
              isMobileFrame ? 'absolute' : 'fixed'
            } inset-0 z-50 mx-auto flex h-full w-full ${
              isMobileFrame ? 'max-w-full' : 'max-w-[448px]'
            } flex-col items-center justify-between overflow-hidden px-5 pb-[max(2.2rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]`}
          >
            {/* Soft Diagonal Morning Sunlight Beam Sweeping Gently Over Linen */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(148deg, rgba(64,56,48,0.12) 0%, transparent 28%, rgba(255,253,247,0.44) 48%, transparent 68%, rgba(72,62,52,0.14) 100%)',
                animation: reducedMotion ? 'none' : 'sodSunbeamSweep 8s ease-in-out infinite',
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Whisper Sunlit Morning Dust Motes */}
            {!reducedMotion && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
                {SUN_DUST.map((d, i) => (
                  <span
                    key={i}
                    style={{
                      left: d.left,
                      top: d.top,
                      width: `${d.size}px`,
                      height: `${d.size}px`,
                      backgroundColor: '#D4B475',
                      animation: `sodSunMote ${d.dur}s ease-in-out ${d.delay}s infinite`,
                    }}
                    className="absolute rounded-full opacity-55 blur-[0.5px]"
                  />
                ))}
              </div>
            )}

            {/* TOP MINIMAL EDITORIAL HEADER DIRECTLY ON SUNLIT LINEN */}
            <div
              style={{
                opacity: isUnsealing ? 0 : 1,
                transform: isUnsealing ? 'translate3d(0, -10px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 420ms ease, transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative z-20 flex flex-col items-center text-center"
            >
              <div className="flex items-center gap-2 text-[#7E6133]">
                <PearlCoutureLineIcon kind="wax-stamp" className="h-4 w-4" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.34em]">
                  THE WEDDING INVITATION
                </p>
              </div>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-1.5 text-[clamp(14px,4vw,17px)] font-semibold uppercase tracking-[0.2em] text-[#262321]"
              >
                <SmartCoupleNames
                  left={brideShort}
                  sep={<span className="mx-1 text-[#8E6E3B]">&amp;</span>}
                  right={groomShort}
                />
              </p>
            </div>

            {/* CENTERPIECE: ANGLED OVERLAPPING PEARL-WHITE COTTON STATIONERY STACK (Image 1!) */}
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
              aria-label="Chạm vào con dấu sáp đồng cổ để trượt mở phong bì thiệp cưới"
              className="group relative z-20 my-auto flex w-full max-w-[336px] cursor-pointer items-center justify-center py-6 focus:outline-none"
            >
              <div className="relative h-[284px] w-full sm:h-[304px]">
                {/* LAYER 1: INNER ALABASTER PEARL LETTERPRESS CARD (Settles straight to center when opened!) */}
                <div
                  style={{
                    backgroundColor: '#F9F8F5',
                    backgroundImage: `url("${PEARL_COTTON_BG}")`,
                    backgroundSize: 'cover',
                    transform: isGliding
                      ? 'translate3d(0, 0, 0) rotate(0deg) scale(1.02)'
                      : 'translate3d(8px, 24px, 0) rotate(2.5deg) scale(0.96)',
                    boxShadow: isGliding
                      ? '0 26px 52px -18px rgba(48, 38, 28, 0.30), 0 4px 12px rgba(48, 38, 28, 0.10)'
                      : '0 18px 34px -14px rgba(48, 38, 28, 0.24)',
                    transition:
                      'transform 1080ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 900ms ease',
                    willChange: 'transform',
                  }}
                  className="absolute inset-x-3 inset-y-2 z-10 flex flex-col items-center justify-between overflow-hidden rounded-[6px] border border-[#E2DDD4] px-5 py-6 text-center"
                >
                  {/* Diagonal Sunlit Shaft Across Paper Surface */}
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(142deg, transparent 22%, rgba(255,254,250,0.68) 46%, transparent 72%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />

                  <div className="relative z-10">
                    <SaveOurDateCalligraphyLockup
                      scriptFont={scriptFont}
                      serifFont={serifFont}
                      compact
                    />
                  </div>

                  <p
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 mt-1 whitespace-nowrap text-[clamp(11px,3.2vw,13px)] font-semibold uppercase tracking-[0.22em] text-[#262321]"
                  >
                    {brideShort}{' '}
                    <span className="mx-1 text-[#8E6E3B]">♥</span>{' '}
                    {groomShort}
                  </p>

                  <div className="relative z-10 mt-2 w-full">
                    <ArchitecturalDateLockup
                      weekday={dateParts.weekday}
                      dayPadded={dateParts.dayPadded}
                      monthPadded={dateParts.monthPadded}
                      year={dateParts.year}
                      serifFont={serifFont}
                      compact
                    />
                  </div>
                </div>

                {/* LAYER 2: UPPER ANGLED PEARL-WHITE ENVELOPE COVER SLEEVE
                    (Exact angled pearl envelope from Image 1 — glides smoothly up-left & dissolves!) */}
                <div
                  style={{
                    backgroundColor: '#F6F5F2',
                    backgroundImage: `url("${PEARL_COTTON_BG}")`,
                    backgroundSize: 'cover',
                    transform: isGliding
                      ? 'translate3d(-18%, -42%, 0) rotate(-13deg)'
                      : 'translate3d(-4px, -10px, 0) rotate(-5.5deg)',
                    opacity: isGliding ? 0 : 1,
                    boxShadow:
                      '0 22px 44px -14px rgba(42, 34, 24, 0.30), 0 4px 10px rgba(42, 34, 24, 0.09)',
                    transition:
                      'transform 1040ms cubic-bezier(0.22, 1, 0.36, 1), opacity 640ms ease-out 180ms',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute inset-x-2 inset-y-3 z-20 flex flex-col items-center justify-between overflow-hidden rounded-[5px] border border-[#E6E1D9] px-5 py-6 text-center"
                >
                  {/* Realistic Diagonal Morning Window Sunlight & Soft Edge Shadow */}
                  <div
                    aria-hidden="true"
                    style={{
                      background:
                        'linear-gradient(138deg, rgba(120,112,104,0.10) 0%, transparent 32%, rgba(255,254,250,0.75) 54%, transparent 74%, rgba(112,104,96,0.12) 100%)',
                    }}
                    className="pointer-events-none absolute inset-0"
                  />

                  <div className="relative z-10 mt-1">
                    <SaveOurDateCalligraphyLockup
                      scriptFont={scriptFont}
                      serifFont={serifFont}
                      compact
                    />
                  </div>

                  <p
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 whitespace-nowrap text-[clamp(11.5px,3.3vw,13.5px)] font-semibold uppercase tracking-[0.22em] text-[#262321]"
                  >
                    {brideShort} <span className="mx-1 text-[#8E6E3B]">&amp;</span> {groomShort}
                  </p>

                  <div className="relative z-10 w-full">
                    <ArchitecturalDateLockup
                      weekday={dateParts.weekday}
                      dayPadded={dateParts.dayPadded}
                      monthPadded={dateParts.monthPadded}
                      year={dateParts.year}
                      serifFont={serifFont}
                      compact
                    />
                  </div>

                  <p className="relative z-10 mt-1 text-[8px] font-semibold uppercase tracking-[0.28em] text-[#7A6A55]">
                    TRÂN TRỌNG KÍNH MỜI
                  </p>
                </div>

                {/* LAYER 3: REAL PHOTOGRAPHED ANTIQUE BRASS WAX SEAL (True RGBA, Zero White Halo!) */}
                <div
                  aria-hidden="true"
                  style={{
                    left: '84%',
                    top: '84%',
                    opacity: isUnsealing ? 0 : 1,
                    transform: isUnsealing
                      ? 'translate(-50%, -50%) translate3d(10px, -18px, 0) scale(1.08) rotate(12deg)'
                      : 'translate(-50%, -50%)',
                    filter: 'drop-shadow(0 10px 16px rgba(56, 40, 18, 0.34))',
                    transition:
                      'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease-out 100ms',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute z-30 h-[68px] w-[68px] sm:h-[74px] sm:w-[74px]"
                >
                  <img
                    src={BRASS_WAX_SEAL_RGBA}
                    alt=""
                    draggable={false}
                    style={{
                      animation:
                        !reducedMotion && !isUnsealing
                          ? 'sodSealBreathe 3.6s ease-in-out infinite'
                          : undefined,
                    }}
                    className="h-full w-full select-none object-contain transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                  />
                </div>

                {/* LAYER 4: GOLDEN SUNLIGHT RIPPLE & PETAL BURST ON UNSEAL */}
                {!reducedMotion && isUnsealing && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-[84%] top-[84%] z-40 h-0 w-0"
                  >
                    <span
                      style={{ animation: 'sodGoldRipple 680ms ease-out forwards' }}
                      className="absolute -left-8 -top-8 h-16 w-16 rounded-full border border-[#B89452]/65"
                    />
                    {UNSEAL_MOTES.map((pt, idx) => (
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
                            animation: `sodPetalFloat 1080ms cubic-bezier(0.22, 1, 0.36, 1) ${pt.delay}ms forwards`,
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
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#7A6A55]">
                TRÂN TRỌNG KÍNH MỜI
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-0.5 text-[17.5px] font-semibold italic text-[#262321]"
              >
                {effectiveGuestName || 'Quý Khách & Gia Đình'}
              </p>
              <div className="mt-1 w-44 border-b border-dotted border-[#8E6E3B]/45" />

              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#2B2622] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FAF8F4] shadow-[0_12px_26px_-10px_rgba(38,32,26,0.48)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#3F3831] active:scale-[0.98]"
              >
                <span>Chạm Mở Thiệp Ngọc Trai</span>
              </button>
              <p className="mt-2 text-[9px] uppercase tracking-[0.22em] text-[#7A6A55]">
                Chạm dấu sáp đồng cổ hoặc tấm thiệp để mở
              </p>
            </div>
          </div>
        )}

        {/* ====================================================================
            MAIN CONTINUOUS FRAMELESS ALABASTER PEARL-WHITE INVITATION BODY
            100% directly on sunlit 600gsm cotton rag paper — ZERO boxes!
           ==================================================================== */}
        <main
          aria-hidden={!isOpen}
          style={{
            opacity: isOpen || isDissolving ? 1 : 0,
            transition: reducedMotion ? 'none' : 'opacity 640ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`relative z-10 pb-10 ${
            !isOpen && !isDissolving
              ? 'pointer-events-none invisible select-none'
              : !isOpen
                ? 'pointer-events-none select-none'
                : 'visible'
          }`}
        >
          {/* ------------------------------------------------------------------
              ZONE 1: HERO "SAVE OUR DATE" + ARCHITECTURAL DATE + PORTRAIT
              (100% faithful to Image 1's pure minimalist sunlit pearl design!)
             ------------------------------------------------------------------ */}
          <InteractiveSectionBlock
            blockId="hero"
            label="Bìa chính Save Our Date"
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

              {/* Subtle Top Editorial Kicker */}
              <div className="relative z-10 flex items-center justify-center gap-2 text-[#8E6E3B]">
                <PearlCoutureLineIcon kind="olive" className="h-4 w-4" />
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.34em]">
                  THE WEDDING INVITATION
                </p>
              </div>

              {/* Signature Slanted Handwritten "Save our Date" Lockup (Exact Image 1!) */}
              <div className="relative z-10 mt-5">
                <SaveOurDateCalligraphyLockup scriptFont={scriptFont} serifFont={serifFont} />
              </div>

              {/* Spaced Uppercase Couple Names With Delicate Brass Ink Heart */}
              <h1
                style={{ fontFamily: serifFont }}
                className="relative z-10 mt-5 text-[clamp(17px,4.8vw,22px)] font-semibold uppercase tracking-[0.2em] text-[#262321]"
              >
                <SmartCoupleNames
                  left={brideShort}
                  sep={
                    <PearlCoutureLineIcon
                      kind="heart"
                      className="inline-block h-3.5 w-3.5 align-middle text-[#8E6E3B]"
                    />
                  }
                  sepText="♥"
                  right={groomShort}
                />
              </h1>

              {/* Signature Architectural Horizontal Date Lockup (Exact Image 1!) */}
              <div className="relative z-10 mt-6">
                <ArchitecturalDateLockup
                  weekday={dateParts.weekday}
                  dayPadded={dateParts.dayPadded}
                  monthPadded={dateParts.monthPadded}
                  year={dateParts.year}
                  serifFont={serifFont}
                />
              </div>

              {/* Always-Filled Personalized Guest Greeting Line */}
              <div className="relative z-10 mx-auto mt-6 max-w-[260px]">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#7A6A55]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[18.5px] font-semibold italic text-[#262321]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>
                <div className="mx-auto mt-1.5 w-full border-b border-dotted border-[#8E6E3B]/45" />
              </div>

              {/* Clean Minimalist Sunlit Couple Portrait Directly on Alabaster Cotton Paper */}
              <div className="relative z-10 mx-auto mt-8 max-w-[300px]">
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
                  className="group relative aspect-[3/3.9] w-full cursor-pointer overflow-hidden rounded-[6px] border border-[#DFD8CC] p-1.5 shadow-[0_22px_46px_-22px_rgba(38,32,24,0.30)]"
                >
                  <div className="h-full w-full overflow-hidden rounded-[3px] bg-[#ECE8E1]">
                    <img
                      src={heroPhoto}
                      alt={`Ảnh cưới ${brideShort} & ${groomShort}`}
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

          <PearlOliveDivider />

          {/* ------------------------------------------------------------------
              ZONE 2: GIA ĐÌNH HAI BÊN & BÁO TIN LỄ THÀNH HÔN (100% FRAMELESS!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'couple',
            'Báo Tin & Hai Gia Đình',
            <PearlReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <div className="flex items-center justify-center gap-2 text-[#8E6E3B]">
                  <PearlCoutureLineIcon kind="ceremony" className="h-4.5 w-4.5" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    TRÂN TRỌNG BÁO TIN
                  </p>
                </div>

                {/* Balanced 2-Column Parents Divided Only By 1px Antique-Brass Hairline */}
                <div className="mt-6 grid grid-cols-[1fr_1px_1fr] items-start gap-3">
                  <div className="px-1">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8E6E3B]">
                      Nhà Gái
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#262321]"
                    >
                      {card.bride?.fatherName || 'Ông Nguyễn Văn Quang'}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#262321]"
                    >
                      {card.bride?.motherName || 'Bà Phạm Thị Lan'}
                    </p>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#6E6358]">
                      {card.bride?.familyAddress || 'Quận Phú Nhuận, TP. Hồ Chí Minh'}
                    </p>
                  </div>

                  <div className="mt-2 h-20 w-px bg-[#B89B67]/45" />

                  <div className="px-1">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8E6E3B]">
                      Nhà Trai
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#262321]"
                    >
                      {card.groom?.fatherName || 'Ông Trần Quốc Khánh'}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#262321]"
                    >
                      {card.groom?.motherName || 'Bà Lê Ngọc Bích'}
                    </p>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#6E6358]">
                      {card.groom?.familyAddress || 'Quận 1, TP. Hồ Chí Minh'}
                    </p>
                  </div>
                </div>

                {/* Formal Full Names Announcement */}
                <div className="mt-8">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#7A6A55]">
                    LỄ THÀNH HÔN CỦA HAI CON CHÚNG TÔI
                  </p>
                  <h2
                    style={{ fontFamily: serifFont }}
                    className="mt-3 text-balance text-[clamp(22px,6.2vw,28px)] font-semibold uppercase leading-snug tracking-[0.08em] text-[#262321]"
                  >
                    {brideFull}
                  </h2>
                  <div className="my-2 flex items-center justify-center gap-3 text-[#8E6E3B]">
                    <span className="text-[9.5px] uppercase tracking-[0.22em] text-[#7A6A55]">
                      {card.bride?.roleTitle || 'Trưởng Nữ'}
                    </span>
                    <PearlCoutureLineIcon kind="rings" className="h-4.5 w-4.5" />
                    <span className="text-[9.5px] uppercase tracking-[0.22em] text-[#7A6A55]">
                      {card.groom?.roleTitle || 'Trưởng Nam'}
                    </span>
                  </div>
                  <h2
                    style={{ fontFamily: serifFont }}
                    className="text-balance text-[clamp(22px,6.2vw,28px)] font-semibold uppercase leading-snug tracking-[0.08em] text-[#262321]"
                  >
                    {groomFull}
                  </h2>
                </div>

                {/* Ceremony Timestamp Directly on Paper */}
                <div className="mt-6 space-y-1">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#7A6A55]">
                    Nghi Lễ Cử Hành Lúc {ceremonyTime} · {dateParts.weekday}
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[20px] font-bold tracking-[0.18em] text-[#8E6E3B]"
                  >
                    {dateParts.dotStamp}
                  </p>
                  {card.lunarDateDisplay && (
                    <p className="text-[11.5px] italic text-[#6E6358]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}
                </div>
              </section>
            </PearlReveal>
          )}

          <PearlOliveDivider />

          {/* ------------------------------------------------------------------
              ZONE 3: ĐẾM NGƯỢC & LỊCH THÁNG TỐI GIẢN (100% FRAMELESS!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'countdown',
            'Đếm Ngược & Lịch Ngày Cưới',
            <PearlReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <div className="flex items-center justify-center gap-2 text-[#8E6E3B]">
                  <PearlCoutureLineIcon kind="calendar" className="h-4.5 w-4.5" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    COUNTDOWN TO OUR DAY
                  </p>
                </div>

                {/* Open-Air Hairline Countdown Row (ZERO boxes!) */}
                {countdown.isPast ? (
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="mt-3 text-[28px] text-[#8E6E3B]"
                  >
                    Ngày chung đôi đã tới — Hân hạnh đón tiếp!
                  </p>
                ) : (
                  <div className="mx-auto mt-4 grid max-w-[330px] grid-cols-4 divide-x divide-[#B89B67]/30 border-y border-[#B89B67]/35 py-3">
                    {[
                      { val: countdown.days, label: 'Ngày' },
                      { val: countdown.hours, label: 'Giờ' },
                      { val: countdown.minutes, label: 'Phút' },
                      { val: countdown.seconds, label: 'Giây' },
                    ].map((c) => (
                      <div key={c.label} className="flex flex-col items-center px-1">
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-[28px] font-semibold tabular-nums leading-none text-[#262321]"
                        >
                          {String(c.val).padStart(2, '0')}
                        </span>
                        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#8E6E3B]">
                          {c.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Frameless Open-Air Month Calendar Directly on Alabaster Paper */}
                <div className="mx-auto mt-7 max-w-[320px]">
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[18px] font-semibold uppercase tracking-[0.22em] text-[#262321]"
                  >
                    Tháng {dateParts.monthPadded} · {dateParts.year}
                  </p>

                  <div className="mt-3.5 grid grid-cols-7 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#8E6E3B]">
                    {WEEKDAYS_SHORT_VI.map((w) => (
                      <span key={w}>{w}</span>
                    ))}
                  </div>

                  <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-[12.5px] font-medium text-[#352F2A]">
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
                                    stroke="#8E6E3B"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              )}
                              <span
                                className={
                                  isWeddingDay
                                    ? 'relative z-10 font-bold text-[#8E6E3B]'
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
            </PearlReveal>
          )}

          <PearlOliveDivider />

          {/* ------------------------------------------------------------------
              ZONE 4: ĐỊA ĐIỂM TIỆC CƯỚI & LỊCH TRÌNH (100% FRAMELESS!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'events',
            'Địa Điểm & Lịch Trình Tiệc',
            <PearlReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <div className="mx-auto max-w-[340px]">
                  <div className="flex items-center justify-center gap-2 text-[#8E6E3B]">
                    <PearlCoutureLineIcon kind="banquet" className="h-4.5 w-4.5" />
                    <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                      TIỆC RƯỢU CHUNG VUI
                    </p>
                  </div>

                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-2.5 text-[16px] font-bold tracking-[0.22em] text-[#262321]"
                  >
                    {banquetTime} · {dateParts.dotStamp}
                  </p>

                  <h2
                    style={{ fontFamily: serifFont }}
                    className="mt-3 text-balance text-[clamp(22px,6vw,27px)] font-semibold italic leading-snug text-[#262321]"
                  >
                    {venueName}
                  </h2>

                  <div className="mt-2 flex items-start justify-center gap-1.5 text-[12px] leading-relaxed text-[#5E544B]">
                    <PearlCoutureLineIcon kind="location" className="mt-0.5 h-4 w-4 text-[#8E6E3B]" />
                    <p className="text-balance">{venueAddress}</p>
                  </div>

                  {/* Action Buttons Directly on Paper */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <a
                      href={venueMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#2B2622] px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#FAF8F4] shadow-xs transition hover:bg-[#3F3831]"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>Chỉ đường Google Maps</span>
                      <ExternalLink className="h-3 w-3 opacity-75" />
                    </a>
                    <button
                      type="button"
                      onClick={handleAddCalendar}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#8E6E3B]/55 bg-transparent px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6E5327] transition hover:bg-[#8E6E3B]/10"
                    >
                      <PearlCoutureLineIcon kind="calendar" className="h-3.5 w-3.5" />
                      <span>Lưu Lịch</span>
                    </button>
                  </div>

                  {/* Frameless Vertical Hairline Timeline With Pure SVG Icons */}
                  <div className="relative mx-auto mt-8 max-w-[300px] border-t border-[#B89B67]/30 pt-6 text-left">
                    <p className="mb-4 text-center text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#7A6A55]">
                      LỊCH TRÌNH BUỔI LỄ
                    </p>
                    <div className="relative space-y-4 pl-7">
                      <span
                        aria-hidden="true"
                        className="absolute bottom-2 left-[11px] top-2 w-px bg-[#B89B67]/40"
                      />
                      {timelineItems.map((item, idx) => (
                        <div key={item.id || idx} className="relative flex items-start gap-3">
                          <span className="absolute -left-7 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#F6F5F2] text-[#8E6E3B]">
                            <PearlCoutureLineIcon
                              kind={timelineIconKinds[idx % timelineIconKinds.length]}
                              className="h-4 w-4"
                            />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p
                              style={{ fontFamily: serifFont }}
                              className="text-[14px] font-bold tracking-[0.14em] text-[#8E6E3B]"
                            >
                              {item.time}
                            </p>
                            <p className="text-[12.5px] font-medium leading-snug text-[#262321]">
                              {item.title}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </PearlReveal>
          )}

          <PearlOliveDivider />

          {/* ------------------------------------------------------------------
              ZONE 5: LỜI NGỎ & ALBUM ẢNH CƯỚI (GAP-FREE 6 PHOTOS)
             ------------------------------------------------------------------ */}
          {renderSection(
            'story',
            'Lời Ngỏ & Chuyện Tình',
            <PearlReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-6 text-center">
                <div className="flex items-center justify-center gap-2 text-[#8E6E3B]">
                  <PearlCoutureLineIcon kind="heart" className="h-4 w-4" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    OUR LOVE STORY
                  </p>
                </div>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 text-[32px] leading-snug text-[#8B6A37]"
                >
                  {card.loveStoryTitle || 'Hành Trình Chung Đôi'}
                </p>
                <blockquote className="mx-auto mt-3 max-w-[340px] border-l-2 border-[#B89B67]/60 pl-4 text-left text-[12.5px] italic leading-[1.85] text-[#4E453D]">
                  {card.loveStoryText ||
                    'Giữa ánh nắng dịu dàng của những ngày tháng đẹp nhất, chúng mình chọn nắm tay nhau bước sang chương mới của cuộc đời. Sự hiện diện của Quý khách là niềm vinh hạnh trọn vẹn cho gia đình chúng tôi.'}
                </blockquote>

                {vipVideoEmbed && (
                  <div className="mx-auto mt-5 overflow-hidden rounded-lg border border-[#D8CEBE]">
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
            </PearlReveal>
          )}

          {renderSection(
            'gallery',
            'Album Ảnh Cưới',
            <PearlReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 py-6 text-center">
                <div className="flex items-center justify-center gap-2 text-[#8E6E3B]">
                  <PearlCoutureLineIcon kind="camera" className="h-4 w-4" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    ALBUM KỶ NIỆM
                  </p>
                </div>

                {hasCustomGalleryDesign ? (
                  <div className="mx-auto mt-4 max-w-[356px]">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-ngoc-trai-anh-nang-save-our-date"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(
                        card.themeId,
                        'vn-ngoc-trai-anh-nang-save-our-date'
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
                  /* Balanced Editorial Grid (ZERO gaps, clean uniform aspect ratios!) */
                  <div className="mx-auto mt-4 grid max-w-[344px] grid-cols-2 gap-3">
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
                          className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-[6px] border border-[#B89B67]/28 bg-[#ECE8E1] p-1 shadow-[0_10px_24px_-16px_rgba(44,36,28,0.22)]"
                        >
                          <div className="h-full w-full overflow-hidden rounded-[4px] bg-[#ECE8E1]">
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
                              className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-semibold text-white"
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
            </PearlReveal>
          )}

          <PearlOliveDivider />

          {/* ------------------------------------------------------------------
              ZONE 6: XÁC NHẬN THAM DỰ (RSVP), LỜI CHÚC & MỪNG CƯỚI DẤU SÁP ĐỒNG
              100% Frameless Directly on Alabaster Paper!
             ------------------------------------------------------------------ */}
          {renderSection(
            'rsvp',
            'Xác Nhận Tham Dự & Lời Chúc',
            <PearlReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section ref={rsvpSectionRef} className="relative px-6 py-7 text-center">
                <div className="flex items-center justify-center gap-2 text-[#8E6E3B]">
                  <PearlCoutureLineIcon kind="rsvp" className="h-4 w-4" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    XÁC NHẬN THAM DỰ &amp; LỜI CHÚC
                  </p>
                </div>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mx-auto mt-1.5 max-w-[320px] text-[14px] italic text-[#5E544B]"
                >
                  Hân hạnh đón tiếp bạn trong ngày vui trọn vẹn của gia đình chúng tôi.
                </p>

                {rsvpDone ? (
                  <div className="mx-auto mt-5 max-w-[330px] border-y border-[#B89B67]/40 py-4 text-center">
                    <CheckCircle2 className="mx-auto h-6 w-6 text-[#8E6E3B]" />
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-[16px] font-semibold text-[#262321]"
                    >
                      Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!
                    </p>
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="mt-2 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-[#7A6A55] underline underline-offset-4 hover:text-[#262321]"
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
                        className="w-full border-0 border-b border-[#B89B67]/50 bg-transparent px-1 py-2 text-[13px] text-[#262321] outline-none placeholder:text-[#8E8275] focus:border-[#262321]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpSide('bride')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'bride'
                            ? 'border-[#2B2622] bg-[#2B2622] text-white'
                            : 'border-[#B89B67]/50 text-[#5E544B] hover:border-[#2B2622]'
                        }`}
                      >
                        Khách Nhà Gái
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpSide('groom')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'groom'
                            ? 'border-[#2B2622] bg-[#2B2622] text-white'
                            : 'border-[#B89B67]/50 text-[#5E544B] hover:border-[#2B2622]'
                        }`}
                      >
                        Khách Nhà Trai
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('attending')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpStatus === 'attending'
                            ? 'border-[#8E6E3B] bg-[#8E6E3B]/14 text-[#5C431C]'
                            : 'border-[#B89B67]/35 text-[#6E6358]'
                        }`}
                      >
                        Sẽ Tham Dự
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#8E6E3B] bg-[#8E6E3B]/14 text-[#5C431C]'
                            : 'border-[#B89B67]/35 text-[#6E6358]'
                        }`}
                      >
                        Gửi Lời Chúc
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between border-b border-[#B89B67]/35 pb-2 text-[12px] text-[#5E544B]">
                        <span>Số lượng người tham dự:</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#8E6E3B]/55 text-sm font-bold text-[#6E5327]"
                          >
                            −
                          </button>
                          <span className="w-5 text-center font-bold tabular-nums text-[#262321]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#8E6E3B]/55 text-sm font-bold text-[#6E5327]"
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
                        className="w-full resize-none border-0 border-b border-[#B89B67]/50 bg-transparent px-1 py-2 text-[13px] text-[#262321] outline-none placeholder:text-[#8E8275] focus:border-[#262321]"
                      />
                    </div>

                    {rsvpError && (
                      <p className="text-[11.5px] font-medium text-[#B91C1C]">{rsvpError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#2B2622] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF8F4] shadow-sm transition hover:bg-[#3F3831] disabled:opacity-60"
                    >
                      <PenLine className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>
                )}

                {/* Frameless Recent Wishes Feed */}
                {wishes.length > 0 && (
                  <div className="mx-auto mt-7 max-w-[330px] divide-y divide-[#B89B67]/25 border-t border-[#B89B67]/30 text-left">
                    {wishes.slice(0, 6).map((w) => (
                      <div key={w.id} className="py-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[14px] font-bold text-[#6E5327]"
                          >
                            {w.authorName}
                          </p>
                          <span className="text-[10px] text-[#8E8275]">
                            {formatRelativeDateVi(w.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] leading-relaxed text-[#4E453D]">
                          {w.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </PearlReveal>
          )}

          {/* Mừng Cưới VietQR — Real Photographed Antique Brass Wax Seal Trigger */}
          {renderSection(
            'gift',
            'Hộp Mừng Cưới (VietQR)',
            <PearlReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-6 text-center">
                <div className="flex items-center justify-center gap-2 text-[#8E6E3B]">
                  <PearlCoutureLineIcon kind="gift" className="h-4.5 w-4.5" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    GỬI TÂM Ý MỪNG HỶ
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="group mx-auto mt-4 flex cursor-pointer flex-col items-center focus:outline-none"
                >
                  <img
                    src={BRASS_WAX_SEAL_RGBA}
                    alt="Dấu sáp mừng cưới"
                    draggable={false}
                    className="h-20 w-20 object-contain drop-shadow-[0_8px_16px_rgba(68,48,18,0.24)] transition duration-300 group-hover:scale-105"
                  />
                  <span className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#8E6E3B]/60 px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#6E5327] transition group-hover:bg-[#2B2622] group-hover:border-[#2B2622] group-hover:text-white">
                    <PearlCoutureLineIcon kind="gift" className="h-3.5 w-3.5" />
                    <span>Mở Mã QR Mừng Cưới</span>
                  </span>
                </button>
              </section>
            </PearlReveal>
          )}

          {/* FOOTER */}
          <footer className="relative z-10 mt-4 px-6 pb-8 pt-6 text-center">
            <PearlOliveDivider className="mb-5" />
            <p
              style={{ fontFamily: scriptFont }}
              className="text-[32px] leading-tight text-[#8B6A37]"
            >
              Thank You!
            </p>
            <p
              style={{ fontFamily: serifFont }}
              className="mt-1 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#4E453D]"
            >
              {brideShort} &amp; {groomShort} · {dateParts.dotStamp}
            </p>

            {!isEditing && (
              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#7A6A55] transition hover:text-[#262321]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại mở phong bì</span>
              </button>
            )}

            {shouldShowWatermark(card) && (
              <p className="mt-4 text-[10px] tracking-[0.16em] text-[#8E8275]">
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
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#8E6E3B]/45 bg-[#F6F5F2]/94 text-[#6E5327] shadow-md backdrop-blur-md transition hover:scale-105"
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
      </div>
    );
  }
);

SaveOurDatePearlCardView.displayName = 'SaveOurDatePearlCardView';
