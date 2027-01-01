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

export interface BlushToilePastoralCardViewProps {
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

const IVORY_COTTON_IMG = '/images/blush-toile/ivory-cotton-paper.webp';
const PASTORAL_TOILE_IMG = '/images/blush-toile/pastoral-toile-landscape.webp';
const MOSS_WAX_SEAL_IMG = '/images/blush-toile/moss-olive-wax-seal-rgba.webp';

const DEMO_GALLERY = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
];

const DEFAULT_LADIES_SWATCHES = ['#F3E7E4', '#E6C6CF', '#C998A8', '#A5AE8D', '#6D784B'];
const DEFAULT_GENTS_SWATCHES = ['#FAF8F4', '#E7E2D7', '#9BA486', '#5A6540', '#2E3326'];
const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const DEFAULT_SECTION_ORDER: CardSectionKey[] = [
  'couple',
  'story',
  'gallery',
  'events',
  'countdown',
  'rsvp',
  'gift',
];

const BTP_KEYFRAMES = `
@keyframes btpSealGleam {
  0%, 100% { transform: translate3d(-135%, 0, 0) rotate(22deg); opacity: 0; }
  40% { opacity: 0.48; }
  70% { transform: translate3d(175%, 0, 0) rotate(22deg); opacity: 0; }
}
@keyframes btpSealHalo {
  0%, 100% { transform: scale(0.96); opacity: 0.25; }
  50% { transform: scale(1.1); opacity: 0.62; }
}
@keyframes btpMoteDrift {
  0% { transform: translate3d(0, 0, 0) scale(0.45) rotate(0deg); opacity: 0; }
  22% { opacity: 0.82; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.95) rotate(var(--rot)); opacity: 0; }
}
@keyframes btpAmbientDust {
  0%, 100% { transform: translate3d(0, 0, 0) scale(0.92); opacity: 0.22; }
  50% { transform: translate3d(5px, -11px, 0) scale(1.06); opacity: 0.54; }
}
`;

const UNSEAL_MOTES = [
  { dx: '-86px', dy: '-58px', rot: '-28deg', w: 7, h: 4, color: '#E2B9C5', delay: 20 },
  { dx: '88px', dy: '-52px', rot: '34deg', w: 6.5, h: 3.8, color: '#7D8B5C', delay: 45 },
  { dx: '-102px', dy: '14px', rot: '-42deg', w: 7.5, h: 3.8, color: '#F5EEE3', delay: 65 },
  { dx: '96px', dy: '18px', rot: '38deg', w: 7, h: 3.8, color: '#C593A1', delay: 55 },
  { dx: '-50px', dy: '-80px', rot: '-18deg', w: 5.5, h: 5.5, color: '#F8F3EA', delay: 35 },
  { dx: '52px', dy: '-76px', rot: '22deg', w: 5.5, h: 5.5, color: '#9DA97E', delay: 80 },
];

const AMBIENT_DUST = [
  { left: '12%', top: '17%', size: 4, dur: 6.2, delay: 0.3 },
  { left: '87%', top: '21%', size: 3.5, dur: 6.7, delay: 1.0 },
  { left: '15%', top: '74%', size: 3.5, dur: 5.8, delay: 1.4 },
  { left: '85%', top: '72%', size: 4, dur: 6.3, delay: 0.6 },
  { left: '24%', top: '38%', size: 3, dur: 7.1, delay: 1.8 },
  { left: '78%', top: '44%', size: 3, dur: 6.4, delay: 0.8 },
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

function getInitial(name: string, fallback: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const last = parts[parts.length - 1] || fallback;
  return (last.charAt(0) || fallback).toUpperCase();
}

function resolveSafeMapHref(
  rawMapUrl?: string,
  venueName?: string,
  address?: string
): string {
  const cleaned = sanitizeExternalUrl(rawMapUrl);
  if (cleaned && cleaned !== '#') return cleaned;
  const query = [venueName?.trim(), address?.trim()].filter(Boolean).join(', ');
  if (!query) return '';
  const built = sanitizeExternalUrl(
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
  );
  return built && built !== '#' ? built : '';
}

function constantTimePinMatch(a: string, b: string): boolean {
  const left = a.trim().toLowerCase();
  const right = b.trim().toLowerCase();
  const len = Math.max(left.length, right.length);
  let diff = left.length ^ right.length;
  for (let i = 0; i < len; i += 1) {
    diff |= (left.charCodeAt(i) || 0) ^ (right.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/* ============================================================================
   100% PURE INLINE <SVG> PASTORAL & SILK LINE-ART ICONS (ZERO FLOWERS, ZERO BOXES!)
   ============================================================================ */
type BlushToileIconKind =
  | 'silkRibbonCrest'
  | 'pastoralSprig'
  | 'eternalRings'
  | 'estatePavilion'
  | 'champagneToast'
  | 'attireCouture'
  | 'waxGiftEnvelope';

const BlushToileIcon: React.FC<{
  kind: BlushToileIconKind;
  className?: string;
}> = ({ kind, className = 'h-6 w-6' }) => {
  switch (kind) {
    case 'silkRibbonCrest':
      return (
        <svg
          viewBox="0 0 180 64"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          {/* Delicate Engraved French Silk Ribbon Bow & Calligraphic Flourishes (Zero Flowers) */}
          <path
            d="M90 30C78 16 56 12 48 22C42 30 54 38 72 34C80 32 86 31 90 30Z"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M90 30C102 16 124 12 132 22C138 30 126 38 108 34C100 32 94 31 90 30Z"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M86 32C78 44 68 52 54 58M94 32C102 44 112 52 126 58"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <path
            d="M16 32C30 32 38 26 46 28M164 32C150 32 142 26 134 28"
            stroke="currentColor"
            strokeOpacity="0.6"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          <circle cx="90" cy="30" r="2.8" stroke="currentColor" strokeWidth="1.1" />
        </svg>
      );

    case 'pastoralSprig':
      return (
        <svg
          viewBox="0 0 160 22"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M10 11C34 11 54 11 72 11M88 11C106 11 126 11 150 11"
            stroke="currentColor"
            strokeOpacity="0.45"
            strokeWidth="0.9"
            strokeLinecap="round"
          />
          <path
            d="M74 11C76 7 80 5 84 7C82 11 78 13 74 11Z"
            stroke="currentColor"
            strokeWidth="1.05"
          />
          <path
            d="M86 11C84 15 80 17 76 15C78 11 82 9 86 11Z"
            stroke="currentColor"
            strokeWidth="1.05"
          />
          <path
            d="M52 11C55 7.5 59 6.5 62 8C59 10.5 55.5 11.5 52 11Z"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="0.95"
          />
          <path
            d="M108 11C105 7.5 101 6.5 98 8C101 10.5 104.5 11.5 108 11Z"
            stroke="currentColor"
            strokeOpacity="0.7"
            strokeWidth="0.95"
          />
        </svg>
      );

    case 'eternalRings':
      return (
        <svg
          viewBox="0 0 44 28"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <circle cx="16" cy="16" r="8.2" stroke="currentColor" strokeWidth="1.2" />
          <circle cx="27.5" cy="16" r="8.2" stroke="currentColor" strokeWidth="1.2" />
          <path
            d="M27.5 4.2L30.2 6.8L27.5 9.2L24.8 6.8L27.5 4.2Z"
            stroke="#C593A1"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'estatePavilion':
      return (
        <svg
          viewBox="0 0 68 48"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path d="M8 42H60" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
          <path d="M14 42V22H54V42" stroke="currentColor" strokeWidth="1.1" />
          <path
            d="M11 22L34 10L57 22H11Z"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M24 14.5C24 9.2 28.5 5.5 34 5.5C39.5 5.5 44 9.2 44 14.5"
            stroke="currentColor"
            strokeWidth="1.05"
          />
          <path
            d="M22 22V42M30 22V42M38 22V42M46 22V42"
            stroke="currentColor"
            strokeOpacity="0.8"
            strokeWidth="1"
          />
          <path
            d="M30 42V32C30 29.8 31.8 28 34 28C36.2 28 38 29.8 38 32V42"
            stroke="currentColor"
            strokeWidth="1.1"
          />
        </svg>
      );

    case 'champagneToast':
      return (
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M11.5 7.5H17.2L15.8 18.2C15.5 20.1 13.7 21.3 12 20.9C10.3 20.5 9.4 18.8 9.8 16.9L11.5 7.5Z"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 21L10.8 29.5M8.2 29.5H13.6"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M19.2 7.5H24.9L26.6 16.9C27 18.8 26.1 20.5 24.4 20.9C22.7 21.3 20.9 20.1 20.6 18.2L19.2 7.5Z"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M23.9 21L25.6 29.5M22.8 29.5H28.2"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M18.2 3.5V5.5M15.4 4.6L16.4 5.8M21 4.6L20 5.8"
            stroke="#C593A1"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'attireCouture':
      return (
        <svg
          viewBox="0 0 64 42"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          {/* Minimalist Dress & Suit Hanger Couture Icon */}
          <path
            d="M20 9C20 7.2 21.4 6 23 6C24.6 6 26 7.2 26 9C26 10.6 24.5 11.4 23 12.2L14 17.5H32L23 12.2"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 17.5L13 36H33L29.5 17.5"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M41 11L46 16L51 11M41 11L37 16V36H55V16L51 11"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path d="M46 16V36" stroke="currentColor" strokeOpacity="0.6" strokeWidth="1" />
        </svg>
      );

    case 'waxGiftEnvelope':
      return (
        <svg
          viewBox="0 0 48 36"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <rect
            x="4"
            y="6"
            width="40"
            height="25"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.2"
          />
          <path
            d="M4.8 7L24 20.5L43.2 7"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="20" r="4.2" fill="#FAF6EE" stroke="#536337" strokeWidth="1.2" />
          <circle cx="24" cy="20" r="1.6" fill="#536337" />
        </svg>
      );
  }
};

/* ============================================================================
   ORGANIC HAND-TORN COTTON PAPER EDGE TRANSITION INTO TOILE PASTORAL TAPESTRY
   ============================================================================ */
const TornPaperWaveEdge: React.FC<{
  position: 'top' | 'bottom';
  fill?: string;
}> = ({ position, fill = '#FAF6EE' }) => (
  <svg
    viewBox="0 0 440 28"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none absolute inset-x-0 z-10 h-[24px] w-full bg-transparent ${
      position === 'top' ? '-top-[1px]' : '-bottom-[1px] rotate-180'
    }`}
  >
    <path
      d="M0 0H440V11C422 15 408 8 388 13C368 18 352 10 330 14C308 18 290 12 268 16C246 20 226 11 204 15C182 19 162 12 140 16C118 20 96 10 74 14C52 18 30 11 14 15L0 13V0Z"
      fill={fill}
    />
  </svg>
);

/* ============================================================================
   GENTLE PAPER SCROLL REVEAL (ONLY TRANSFORM + OPACITY, REDUCED-MOTION SAFE)
   ============================================================================ */
const ToileScrollReveal: React.FC<{
  children: React.ReactNode;
  disabled?: boolean;
  scrollRootRef?: React.RefObject<HTMLDivElement | null>;
}> = ({ children, disabled = false, scrollRootRef }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(disabled);

  useEffect(() => {
    if (disabled) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      {
        root: scrollRootRef?.current ?? null,
        threshold: 0.1,
        rootMargin: '0px 0px -24px 0px',
      }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [disabled, scrollRootRef]);

  return (
    <div
      ref={ref}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
        transition: disabled
          ? 'none'
          : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1), transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
};

/* ============================================================================
   MAIN COMPONENT: BLUSH TOILE PASTORAL (FREE TIER + FULL VIP & EDITOR SYNC)
   ============================================================================ */
export const BlushToilePastoralCardView: React.FC<BlushToilePastoralCardViewProps> = React.memo(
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

    // ------------------------------------------------------------------------
    // PHOTOREALISTIC 2D FRENCH COTTON GATEFOLD + MOSS WAX SEAL OPENING (~3.58s, ZERO 3D!)
    // Phases: sealed -> unseal -> part -> emerge -> dissolve -> open
    // ------------------------------------------------------------------------
    const [openPhase, setOpenPhase] = useState<
      'sealed' | 'unseal' | 'part' | 'emerge' | 'dissolve' | 'open'
    >(() => (envelopeOpenExternal ? 'open' : 'sealed'));
    const openTimersRef = useRef<number[]>([]);

    const isOpen = openPhase === 'open';
    const isUnsealing = openPhase !== 'sealed';
    const isParted =
      openPhase === 'part' ||
      openPhase === 'emerge' ||
      openPhase === 'dissolve' ||
      openPhase === 'open';
    const isEmerging = openPhase === 'emerge' || openPhase === 'dissolve';
    const isDissolving = openPhase === 'dissolve';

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

    const prevReplayRef = useRef(animationReplayNonce);
    useEffect(() => {
      if (animationReplayNonce !== prevReplayRef.current) {
        prevReplayRef.current = animationReplayNonce;
        clearOpenTimers();
        setOpenPhase('sealed');
        onEnvelopeOpenChange?.(false);
      }
    }, [animationReplayNonce, clearOpenTimers, onEnvelopeOpenChange]);

    // Optional VIP PIN lock support when card.isVip && vipPasscode is configured
    const activePasscode =
      !isPreview && card.isVip && card.customDesign?.vipPasscode
        ? card.customDesign.vipPasscode.trim()
        : '';
    const [pinInput, setPinInput] = useState('');
    const [pinUnlocked, setPinUnlocked] = useState(false);
    const [pinError, setPinError] = useState(false);

    // Typography synced with Studio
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
    const fontScale =
      typeof card.customDesign?.fontSizeScale === 'number'
        ? Math.max(0.85, Math.min(1.25, card.customDesign.fontSizeScale))
        : 1;

    // Strict Demo vs Customer Data Boundary (ZERO demo leaks on customer cards!)
    const isDemo = isCatalogDemoCard(card, undefined, isPreview);
    const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Nguyễn Đức Minh' : 'Chú Rể');
    const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Lê Ngọc Anh' : 'Cô Dâu');
    const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Đức Minh' : 'Chú Rể');
    const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Ngọc Anh' : 'Cô Dâu');
    const groomInitial = getInitial(groomShort, 'M');
    const brideInitial = getInitial(brideShort, 'A');

    // VIP personalized guest/group sync (?khach= / ?nhom=, never leaking Studio preview on public links!)
    const effectiveGuestName =
      (guestName || '').trim() ||
      (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');

    const featuredEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
    const ceremonyEvent = card.events?.[0] || featuredEvent;
    const banquetEvent =
      card.events && card.events.length > 1
        ? card.events[card.events.length - 1]
        : featuredEvent;
    const extraEvents = useMemo(
      () => (Array.isArray(card.events) && card.events.length > 2 ? card.events.slice(1, -1) : []),
      [card.events]
    );

    const dateParts = useMemo(() => {
      const fallbackYmd =
        parseVietnameseDateToYmd(featuredEvent?.date || '') ||
        parseVietnameseDateToYmd(card.weddingDateDisplay) ||
        '2027-06-17';
      const parsed = extractYmdHmFromIso(
        card.targetIsoDate,
        fallbackYmd,
        card.weddingTimeDisplay || '15:00'
      );
      const [yrNum, moNum, dyNum] = parsed.ymd.split('-').map((n) => parseInt(n, 10));
      const year = yrNum || 2027;
      const month = moNum || 6;
      const day = dyNum || 17;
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
        ymd: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        hm: parsed.hm || '15:00',
        dayPadded: String(day).padStart(2, '0'),
        monthPadded: String(month).padStart(2, '0'),
        weekday: weekdayNames[dt.getDay()] || 'Thứ Năm',
        dotStamp: `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`,
      };
    }, [card.targetIsoDate, card.weddingDateDisplay, card.weddingTimeDisplay, featuredEvent?.date]);

    const calendarCells = useMemo(
      () => buildMonthGrid(dateParts.year, dateParts.month - 1),
      [dateParts.year, dateParts.month]
    );

    const ceremonyTitle =
      ceremonyEvent?.title?.trim() || (isDemo ? 'Lễ Thành Hôn' : 'Lễ Cưới');
    const ceremonyTime = ceremonyEvent?.time?.trim() || '10:00';
    const ceremonyVenue =
      ceremonyEvent?.venueName?.trim() || (isDemo ? 'Tư Gia Hai Bên Gia Đình' : '');
    const ceremonyAddress =
      ceremonyEvent?.address?.trim() ||
      (isDemo ? 'Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh' : '');
    const ceremonyMapHref = resolveSafeMapHref(
      ceremonyEvent?.mapUrl,
      ceremonyVenue,
      ceremonyAddress
    );

    const banquetTitle = banquetEvent?.title?.trim() || 'Tiệc Cưới Chung Vui';
    const banquetTime = banquetEvent?.time?.trim() || card.weddingTimeDisplay?.trim() || '15:00';
    const banquetVenue =
      banquetEvent?.venueName?.trim() || (isDemo ? 'Grand Hall Jardin — Sảnh Mùa Xuân' : '');
    const banquetAddress =
      banquetEvent?.address?.trim() ||
      (isDemo ? '15 Lê Duẩn, Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh' : '');
    const banquetMapHref = resolveSafeMapHref(
      banquetEvent?.mapUrl,
      banquetVenue,
      banquetAddress
    );

    // Live Photos (no ghost demo stock photos when customer clears gallery!)
    const heroPhoto = card.heroPhotoUrl?.trim() || (isDemo ? DEMO_GALLERY[0] : '');

    const galleryEntries = useMemo(() => {
      const raw = Array.isArray(card.gallery) ? card.gallery : [];
      const userEntries: Array<{ url: string; rawIdx: number }> = [];
      raw.forEach((u, idx) => {
        if (typeof u === 'string' && u.trim().length > 0) {
          userEntries.push({ url: u.trim(), rawIdx: idx });
        }
      });
      if (userEntries.length > 0) return userEntries;
      return isDemo ? DEMO_GALLERY.map((url, idx) => ({ url, rawIdx: idx })) : [];
    }, [card.gallery, isDemo]);

    const galleryPhotos = useMemo(() => galleryEntries.map((e) => e.url), [galleryEntries]);

    const rawGroomAvatar = card.groom?.avatarUrl?.trim() || '';
    const rawBrideAvatar = card.bride?.avatarUrl?.trim() || '';
    const isStockGroomAvatar =
      !rawGroomAvatar ||
      rawGroomAvatar === '/images/vn-wedding/groom-vest-ivory.webp' ||
      rawGroomAvatar === '/images/vn-wedding/groom-vest-classic.webp';
    const isStockBrideAvatar =
      !rawBrideAvatar || rawBrideAvatar === '/images/vn-wedding/bride-gown-classic.webp';
    const hasCustomHeroPhoto = Boolean(heroPhoto && !DEMO_GALLERY.includes(heroPhoto));
    const customGalleryPhotos = galleryPhotos.filter((u) => !DEMO_GALLERY.includes(u));
    const hasCustomPhotos = hasCustomHeroPhoto || customGalleryPhotos.length > 0;

    const envelopeGroomPhoto =
      (!isStockGroomAvatar ? rawGroomAvatar : '') ||
      (hasCustomPhotos ? heroPhoto || customGalleryPhotos[0] : '') ||
      rawGroomAvatar ||
      heroPhoto ||
      galleryPhotos[0] ||
      (isDemo ? '/images/vn-wedding/groom-vest-ivory.webp' : '');
    const envelopeBridePhoto =
      (!isStockBrideAvatar ? rawBrideAvatar : '') ||
      (hasCustomPhotos
        ? customGalleryPhotos.find((u) => u !== envelopeGroomPhoto) ||
          customGalleryPhotos[0] ||
          heroPhoto
        : '') ||
      rawBrideAvatar ||
      galleryPhotos[1] ||
      galleryPhotos[0] ||
      heroPhoto ||
      (isDemo ? '/images/vn-wedding/bride-gown-classic.webp' : '');

    const lightboxPhotos = useMemo(() => {
      const list: string[] = [];
      if (heroPhoto) list.push(heroPhoto);
      for (const url of galleryPhotos) {
        if (!list.includes(url)) list.push(url);
      }
      return list;
    }, [heroPhoto, galleryPhotos]);

    const resolveFocalPosition = useCallback(
      (url: string, isHeroSlot = false) => {
        if (isHeroSlot) {
          const hp = card.customDesign?.heroImageFocalPoint;
          return hp ? `${hp.x}% ${hp.y}%` : '50% 22%';
        }
        const fp = card.customDesign?.galleryImageFocalPoints?.[url];
        return fp ? `${fp.x}% ${fp.y}%` : '50% 22%';
      },
      [card.customDesign?.galleryImageFocalPoints, card.customDesign?.heroImageFocalPoint]
    );

    // Dress Code synced with Studio VIP Dress Code panel
    const ladiesSwatches = useMemo(() => {
      const custom = card.customDesign?.vipDressCode?.colors;
      if (Array.isArray(custom) && custom.length > 0) {
        return custom.slice(0, 6);
      }
      return DEFAULT_LADIES_SWATCHES;
    }, [card.customDesign?.vipDressCode?.colors]);

    const dressCodeTitle =
      card.customDesign?.vipDressCode?.title?.trim() || 'Quy Định Trang Phục';
    const dressCodeNote =
      card.customDesign?.vipDressCode?.note?.trim() ||
      'Chúng mình rất trân quý nếu Quý khách đồng hành cùng bảng sắc sương hồng, kem ngà và xanh rêu dịu nhẹ trong ngày vui của hai đứa.';

    // Live Countdown anchored strictly to Vietnam timezone (+07:00)
    const [countdown, setCountdown] = useState({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: false,
    });

    useEffect(() => {
      const targetIsoVn = `${dateParts.ymd}T${dateParts.hm}:00+07:00`;
      const update = () => {
        const targetMs = Date.parse(targetIsoVn);
        const diff = targetMs - Date.now();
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
    }, [dateParts.ymd, dateParts.hm]);

    // Music Playback (100% synced with Studio — Builtin, MP3, YouTube Clip & Spotify!)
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

    const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
      enabled: Boolean(isOpen && !isPreview && !isEditing),
      isPreview,
      isPaused: Boolean(lightboxIdx !== null || giftModalOpen),
      speed: card.customDesign?.autoScrollSpeed || 'gentle',
      scrollContainerRef,
      startDelayMs: 950,
    });

    // ------------------------------------------------------------------------
    // GENTLE, REALISTIC 2D GATEFOLD COTTON OPENING (~3.58s, ZERO 3D!)
    // ------------------------------------------------------------------------
    const handleOpenEnvelope = useCallback(() => {
      if (openPhase !== 'sealed') return;

      if (activePasscode && !pinUnlocked) {
        if (!constantTimePinMatch(pinInput, activePasscode)) {
          setPinError(true);
          return;
        }
        setPinUnlocked(true);
        setPinError(false);
      }

      // Synchronously unlock & start audio inside tap gesture (after PIN passes!)
      startCardAudio();

      if (reducedMotion) {
        setOpenPhase('dissolve');
        const tFast = window.setTimeout(() => {
          setOpenPhase('open');
          onEnvelopeOpenChange?.(true);
        }, 260);
        openTimersRef.current = [tFast];
        return;
      }

      // Beat 1 (0ms): Real moss-olive wax seal lifts gently upward & aside
      setOpenPhase('unseal');
      // Beat 2 (480ms): Left & right handmade cotton gatefold leaves glide softly apart
      const t1 = window.setTimeout(() => setOpenPhase('part'), 480);
      // Beat 3 (1080ms): Groom & Bride Polaroid prints + arch keepsake slip emerge calmly on Toile lining
      const t2 = window.setTimeout(() => setOpenPhase('emerge'), 1080);
      // Beat 4 (2820ms): After ~1.74s gentle admiration pause, cross-dissolve seamlessly into invitation
      const t3 = window.setTimeout(() => setOpenPhase('dissolve'), 2820);
      // Beat 5 (3600ms): Unmount stage cleanly
      const t4 = window.setTimeout(() => {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
      }, 3600);
      openTimersRef.current = [t1, t2, t3, t4];
    }, [
      openPhase,
      activePasscode,
      pinUnlocked,
      pinInput,
      reducedMotion,
      startCardAudio,
      onEnvelopeOpenChange,
    ]);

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

    // Studio Direct Text Editing Sync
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
      'blush-toile-pastoral',
      card.slug,
      groomFull,
      groomShort,
      brideFull,
      brideShort,
      effectiveGuestName,
      card.weddingDateDisplay,
      card.weddingTimeDisplay,
      card.lunarDateDisplay,
      ceremonyVenue,
      banquetVenue,
      banquetAddress,
      card.loveStoryTitle,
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

    // RSVP & Wish State (useRef 1-time seed so guests can freely edit/clear name + 5s cooldown!)
    const [rsvpName, setRsvpName] = useState(effectiveGuestName);
    const seededGuestNameRef = useRef<string>(effectiveGuestName);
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
    const hasSubmittedRsvpRef = useRef(false);
    const lastSubmitAtRef = useRef(0);

    const handleSubmitRsvp = async (e: React.FormEvent) => {
      e.preventDefault();
      if (rsvpSubmitting) return;
      const cleanName = rsvpName.trim();
      if (!cleanName) {
        setRsvpError('Vui lòng nhập tên của bạn hoặc gia đình.');
        return;
      }
      if (hasSubmittedRsvpRef.current && Date.now() - lastSubmitAtRef.current < 5000) {
        setRsvpError('Bạn vừa gửi xác nhận, vui lòng đợi vài giây trước khi gửi lại.');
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
        hasSubmittedRsvpRef.current = true;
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
          title: `Lễ Cưới ${groomShort} & ${brideShort}`,
          targetIsoDate: card.targetIsoDate || `${dateParts.ymd}T${dateParts.hm}:00+07:00`,
          eventTime: banquetTime,
          venueName: banquetVenue,
          address: banquetAddress,
        },
        card.slug || 'vuon-suong-hong'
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

    const orderedSectionKeys = useMemo(() => {
      const customOrder = card.customDesign?.sectionOrder;
      if (!Array.isArray(customOrder) || customOrder.length === 0) {
        return DEFAULT_SECTION_ORDER;
      }
      const seen = new Set<CardSectionKey>();
      const result: CardSectionKey[] = [];
      for (const k of customOrder) {
        if (DEFAULT_SECTION_ORDER.includes(k) && !seen.has(k)) {
          seen.add(k);
          result.push(k);
        }
      }
      for (const k of DEFAULT_SECTION_ORDER) {
        if (!seen.has(k)) {
          seen.add(k);
          result.push(k);
        }
      }
      return result;
    }, [card.customDesign?.sectionOrder]);

    const renderSection = (key: CardSectionKey, label: string, content: React.ReactNode) => {
      if (hiddenSections.has(key) && !blockControls?.enabled) return null;
      return (
        <div
          key={key}
          data-card-section={key}
          className={hiddenSections.has(key) ? 'opacity-40' : undefined}
        >
          <InteractiveSectionBlock
            blockId={key}
            label={label}
            transform={card.customDesign?.sectionTransforms?.[key]}
            controls={blockControls}
          >
            {content}
          </InteractiveSectionBlock>
        </div>
      );
    };

    const hasGroomFamily = Boolean(
      card.groom?.fatherName?.trim() ||
        card.groom?.motherName?.trim() ||
        card.groom?.familyAddress?.trim()
    );
    const hasBrideFamily = Boolean(
      card.bride?.fatherName?.trim() ||
        card.bride?.motherName?.trim() ||
        card.bride?.familyAddress?.trim()
    );

    const seamlessCottonStyle: React.CSSProperties = {
      backgroundColor: '#FAF6EE',
      backgroundImage: `url(${IVORY_COTTON_IMG})`,
      backgroundSize: '260px 260px',
      backgroundRepeat: 'repeat',
    };

    const pastoralToileStyle: React.CSSProperties = {
      backgroundColor: '#D9DEC9',
      backgroundImage: `linear-gradient(180deg, rgba(114,126,82,0.22) 0%, rgba(114,126,82,0.14) 50%, rgba(102,115,72,0.26) 100%), url(${PASTORAL_TOILE_IMG})`,
      backgroundSize: 'cover',
      backgroundPosition: 'center',
    };

    const renderSectionByKey = (sectionKey: CardSectionKey) => {
      switch (sectionKey) {
        case 'couple':
          return renderSection(
            'couple',
            'Lời Kính Mời Trên Nền Tranh Khắc Xanh Rêu',
            <ToileScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section
                style={pastoralToileStyle}
                className="relative overflow-hidden px-6 py-14 text-center"
              >
                <TornPaperWaveEdge position="top" fill="#FAF6EE" />
                <TornPaperWaveEdge position="bottom" fill="#FAF6EE" />

                {/* Translucent Cream-Vellum Editorial Sheet Floating Over Vintage Toile Landscape */}
                <div className="relative z-20 mx-auto max-w-[324px] rounded-[28px] bg-[#FAF6EE]/86 px-6 py-8 backdrop-blur-[1.5px]">
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="py-0.5 text-[34px] leading-[1.28] text-[#2F3526]"
                  >
                    Kính gửi
                  </p>
                  <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#536337]">
                    {effectiveGuestName || 'Gia Đình & Bạn Bè Thân Mến!'}
                  </p>

                  {/* Optional Two-Family Parent Info (Hidden cleanly if cleared by customer!) */}
                  {(hasGroomFamily || hasBrideFamily) && (
                    <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#6E7A4E]/25 py-3.5 text-center">
                      <div className="min-w-0">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#6E7A4E]">
                          Nhà Trai
                        </p>
                        {card.groom?.fatherName?.trim() && (
                          <p
                            style={{ fontFamily: serifFont }}
                            className="mt-0.5 text-[12px] font-semibold leading-[1.4] text-[#2E3326]"
                          >
                            {card.groom.fatherName}
                          </p>
                        )}
                        {card.groom?.motherName?.trim() && (
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[12px] font-semibold leading-[1.4] text-[#2E3326]"
                          >
                            {card.groom.motherName}
                          </p>
                        )}
                        {card.groom?.familyAddress?.trim() && (
                          <p className="mt-0.5 text-[10px] leading-[1.4] text-[#5F6454]">
                            {card.groom.familyAddress}
                          </p>
                        )}
                      </div>

                      <div className="min-w-0">
                        <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#6E7A4E]">
                          Nhà Gái
                        </p>
                        {card.bride?.fatherName?.trim() && (
                          <p
                            style={{ fontFamily: serifFont }}
                            className="mt-0.5 text-[12px] font-semibold leading-[1.4] text-[#2E3326]"
                          >
                            {card.bride.fatherName}
                          </p>
                        )}
                        {card.bride?.motherName?.trim() && (
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[12px] font-semibold leading-[1.4] text-[#2E3326]"
                          >
                            {card.bride.motherName}
                          </p>
                        )}
                        {card.bride?.familyAddress?.trim() && (
                          <p className="mt-0.5 text-[10px] leading-[1.4] text-[#5F6454]">
                            {card.bride.familyAddress}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <p className="mt-4 text-[11.5px] font-medium uppercase leading-[1.65] tracking-[0.08em] text-[#353B2C]">
                    Trân trọng kính mời bạn tới dự lễ thành hôn của hai chúng mình
                  </p>

                  <div className="my-3 text-[#2E3326]">
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-[17px] font-semibold leading-[1.4] tracking-[0.04em]"
                    >
                      {groomFull}
                    </p>
                    <span
                      style={{ fontFamily: scriptFont }}
                      className="text-[22px] text-[#B87F90]"
                    >
                      &amp;
                    </span>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-[17px] font-semibold leading-[1.4] tracking-[0.04em]"
                    >
                      {brideFull}
                    </p>
                  </div>

                  <p
                    style={{ fontFamily: scriptFont }}
                    className="mt-2 py-0.5 text-[28px] leading-[1.3] text-[#4E5E36]"
                  >
                    {dateParts.dotStamp}
                  </p>

                  {card.lunarDateDisplay?.trim() && (
                    <p className="mt-0.5 text-[10.5px] leading-[1.4] text-[#646958]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}

                  <p className="mt-3 text-[11px] uppercase leading-[1.6] tracking-[0.08em] text-[#444A3B]">
                    Chúng mình vô cùng hạnh phúc khi được sẻ chia niềm vui ngày trọng đại này cùng bạn!
                  </p>
                </div>
              </section>
            </ToileScrollReveal>
          );

        case 'story': {
          const storyBody =
            card.loveStoryText?.trim() ||
            (isDemo
              ? 'Từ những buổi chiều nắng dịu đầu tiên cho tới ngày nắm tay nhau bước vào hành trình mới, mỗi khoảnh khắc bên bạn bè và gia đình đều làm nên ký ức đẹp nhất đời chúng mình.'
              : '');

          return renderSection(
            'story',
            'Quy Định Trang Phục & Chuyện Tình',
            <ToileScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                {/* Editorial Dress Code Directly on Cotton Paper (2 Rows: Nữ & Nam) */}
                <div className="flex justify-center text-[#C593A1]">
                  <BlushToileIcon kind="attireCouture" className="h-9 w-14" />
                </div>

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 py-0.5 text-[36px] leading-[1.3] text-[#C593A1]"
                >
                  {dressCodeTitle}
                </h2>
                <p className="mx-auto mt-1.5 max-w-[310px] text-[12px] leading-[1.65] text-[#484D3E]">
                  {dressCodeNote}
                </p>

                {/* Row 1: Ladies / Custom Dress Code Swatches */}
                <div className="mx-auto mt-5 max-w-[280px]">
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {ladiesSwatches.map((hex, i) => (
                      <span
                        key={`lady-${hex}-${i}`}
                        title={hex}
                        style={{ backgroundColor: hex }}
                        className="h-9 w-9 rounded-full border border-[#2E3326]/14 shadow-2xs"
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] font-medium tracking-[0.14em] text-[#5C6250]">
                    Nữ · Sương hồng &amp; Xanh rêu dịu
                  </p>
                </div>

                {/* Row 2: Gentlemen Swatches */}
                <div className="mx-auto mt-4 max-w-[280px]">
                  <div className="flex flex-wrap items-center justify-center gap-3">
                    {DEFAULT_GENTS_SWATCHES.map((hex, i) => (
                      <span
                        key={`gent-${hex}-${i}`}
                        title={hex}
                        style={{ backgroundColor: hex }}
                        className="h-9 w-9 rounded-full border border-[#2E3326]/14 shadow-2xs"
                      />
                    ))}
                  </div>
                  <p className="mt-2 text-[11px] font-medium tracking-[0.14em] text-[#5C6250]">
                    Nam · Kem ngà, Xanh rêu &amp; Than chì
                  </p>
                </div>

                {/* Love Story Narrative & VIP Video (Only rendered when card.isVip) */}
                {(storyBody || vipVideoEmbed) && (
                  <div className="mx-auto mt-7 max-w-[324px]">
                    <div className="flex justify-center text-[#6E7A4E]">
                      <BlushToileIcon kind="pastoralSprig" className="h-5 w-36" />
                    </div>
                    {storyBody && (
                      <p className="mt-3 text-pretty text-[12.5px] leading-[1.78] text-[#484D3E]">
                        {storyBody}
                      </p>
                    )}

                    {vipVideoEmbed && (
                      <div className="mx-auto mt-5 aspect-video max-w-[336px] overflow-hidden rounded-2xl shadow-[0_16px_32px_-16px_rgba(46,51,38,0.28)]">
                        <iframe
                          src={vipVideoEmbed}
                          title="Video Pre-Wedding"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      </div>
                    )}
                  </div>
                )}
              </section>
            </ToileScrollReveal>
          );
        }

        case 'gallery': {
          if (galleryEntries.length === 0 && !isEditing) return null;
          const lookbookEntries = galleryEntries.slice(0, 6);
          const showExtendedCarousel =
            Boolean(card.customDesign?.galleryStyle) || galleryEntries.length > 6;

          return renderSection(
            'gallery',
            'Album Ảnh Cưới',
            <ToileScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 pb-8 pt-2">
                {/* 3x2 Tall Editorial Lookbook Grid Matching Reference Image (Zero Bulky White Boxes) */}
                {lookbookEntries.length > 0 && (
                  <div className="mx-auto grid max-w-[356px] grid-cols-3 gap-2">
                    {lookbookEntries.map((entry, idx) => (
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
                            const lb = lightboxPhotos.indexOf(entry.url);
                            setLightboxIdx(lb >= 0 ? lb : 0);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            if (isEditing && onSelectImageAsset) {
                              onSelectImageAsset(`gallery:${entry.rawIdx}`);
                            } else {
                              const lb = lightboxPhotos.indexOf(entry.url);
                              setLightboxIdx(lb >= 0 ? lb : 0);
                            }
                          }
                        }}
                        className="group relative aspect-[3/4.1] cursor-pointer overflow-hidden rounded-[4px] bg-[#ECE6DA] shadow-[0_8px_18px_-10px_rgba(46,51,38,0.28)]"
                      >
                        <img
                          src={entry.url}
                          alt={`Ảnh cưới ${idx + 1} ${groomShort} & ${brideShort}`}
                          loading="lazy"
                          decoding="async"
                          style={{
                            objectPosition: resolveFocalPosition(entry.url, false),
                          }}
                          className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.05]"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span
                            data-studio-chrome="true"
                            className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-0.5 rounded-full bg-black/75 px-1.5 py-0.5 text-[8.5px] font-semibold text-white"
                          >
                            <Camera className="h-2.5 w-2.5" /> {idx + 1}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Full Studio-Synced 3D/Editorial Gallery Carousel when user picks a custom album style or >6 photos */}
                {showExtendedCarousel && galleryPhotos.length > 0 && (
                  <div className="mx-auto mt-6 max-w-[356px]">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-vuon-suong-hong-tranh-khac-reu"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(
                        card.themeId,
                        'vn-vuon-suong-hong-tranh-khac-reu'
                      )}
                      isPreview={isPreview}
                      isMobileFrame
                      pauseAutoPlay={lightboxIdx !== null || !isOpen}
                      onSelectPhoto={(idx) => {
                        const entry = galleryEntries[idx];
                        if (isEditing && onSelectImageAsset && entry) {
                          onSelectImageAsset(`gallery:${entry.rawIdx}`);
                        } else if (entry) {
                          const lb = lightboxPhotos.indexOf(entry.url);
                          setLightboxIdx(lb >= 0 ? lb : 0);
                        }
                      }}
                    />
                  </div>
                )}
              </section>
            </ToileScrollReveal>
          );
        }

        case 'events':
          return renderSection(
            'events',
            'Thời Gian & Địa Điểm Tổ Chức',
            <ToileScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section
                style={pastoralToileStyle}
                className="relative overflow-hidden px-6 py-16 text-center"
              >
                <TornPaperWaveEdge position="top" fill="#FAF6EE" />
                <TornPaperWaveEdge position="bottom" fill="#FAF6EE" />

                {/* Real Studio-Photographed Moss-Olive Wax Seal Pinning Cream Cotton Schedule Note */}
                <div className="relative z-20 mx-auto max-w-[324px] pt-6">
                  <img
                    src={MOSS_WAX_SEAL_IMG}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="pointer-events-none absolute left-1/2 top-0 z-30 h-14 w-14 -translate-x-1/2 object-contain drop-shadow-[0_6px_12px_rgba(32,42,20,0.34)]"
                  />

                  <div
                    style={seamlessCottonStyle}
                    className="relative rounded-[14px] px-6 pb-8 pt-11 text-center shadow-[0_20px_38px_-18px_rgba(38,46,24,0.36)]"
                  >
                    <h2
                      style={{ fontFamily: scriptFont }}
                      className="py-0.5 text-[32px] leading-[1.3] text-[#2E3326]"
                    >
                      Thời gian &amp; Địa điểm
                    </h2>

                    <div className="mt-1.5 flex justify-center text-[#536337]">
                      <BlushToileIcon kind="estatePavilion" className="h-10 w-14" />
                    </div>

                    {/* Banquet Primary Details */}
                    <div className="mt-3 space-y-1">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#536337]">
                        {banquetTitle}
                      </p>
                      {banquetVenue && (
                        <p
                          style={{ fontFamily: serifFont }}
                          className="text-[15px] font-semibold uppercase leading-[1.4] tracking-[0.06em] text-[#2E3326]"
                        >
                          {banquetVenue}
                        </p>
                      )}
                      {banquetAddress && (
                        <p className="mx-auto max-w-[250px] text-[11.5px] leading-[1.5] text-[#585D4D]">
                          {banquetAddress}
                        </p>
                      )}
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="pt-1 text-[34px] leading-[1.2] text-[#2E3326]"
                      >
                        {banquetTime}
                      </p>
                      {banquetMapHref && (
                        <div className="pt-1">
                          <a
                            href={banquetMapHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block border-b border-[#536337]/75 pb-0.5 text-[11.5px] font-medium tracking-[0.06em] text-[#2E3326] transition hover:text-[#536337]"
                          >
                            Xem chỉ đường trên bản đồ
                          </a>
                        </div>
                      )}
                    </div>

                    {/* Ceremony Secondary Details (if distinct from banquet) */}
                    {ceremonyEvent && ceremonyEvent !== banquetEvent && (
                      <div className="mt-5 border-t border-[#6E7A4E]/22 pt-4 space-y-1">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E7A4E]">
                          {ceremonyTitle} · {ceremonyTime}
                        </p>
                        {ceremonyVenue && (
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[13.5px] font-semibold leading-[1.4] text-[#2E3326]"
                          >
                            {ceremonyVenue}
                          </p>
                        )}
                        {ceremonyAddress && (
                          <p className="text-[11px] leading-[1.45] text-[#5F6454]">
                            {ceremonyAddress}
                          </p>
                        )}
                        {ceremonyMapHref && (
                          <a
                            href={ceremonyMapHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 inline-block border-b border-[#536337]/60 pb-0.5 text-[10.5px] font-medium text-[#536337]"
                          >
                            Chỉ đường lễ cưới
                          </a>
                        )}
                      </div>
                    )}

                    {/* Extra Studio Events */}
                    {extraEvents.length > 0 && (
                      <div className="mt-4 border-t border-[#6E7A4E]/20 pt-3.5 space-y-2.5">
                        {extraEvents.map((ev) => {
                          const mapHref = resolveSafeMapHref(ev.mapUrl, ev.venueName, ev.address);
                          return (
                            <div key={ev.id} className="space-y-0.5">
                              <p className="text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#2E3326]">
                                {ev.title} · {ev.time}
                              </p>
                              {ev.venueName && (
                                <p className="text-[11.5px] text-[#4E5344]">{ev.venueName}</p>
                              )}
                              {mapHref && (
                                <a
                                  href={mapHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-block border-b border-[#536337]/60 text-[10.5px] text-[#536337]"
                                >
                                  Xem bản đồ
                                </a>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}

                    <div className="mt-5">
                      <button
                        type="button"
                        onClick={handleAddCalendar}
                        className="inline-flex min-h-[34px] cursor-pointer items-center justify-center rounded-full border border-[#536337]/55 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#3F4D2A] transition hover:bg-[#536337] hover:text-[#FAF6EE]"
                      >
                        Lưu vào lịch (.ics)
                      </button>
                    </div>
                  </div>
                </div>
              </section>
            </ToileScrollReveal>
          );

        case 'countdown':
          return renderSection(
            'countdown',
            'Đếm Ngược & Lịch Ngày Cưới',
            <ToileScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <p
                  style={{ fontFamily: scriptFont }}
                  className="py-0.5 text-[36px] leading-[1.3] text-[#C593A1]"
                >
                  Hẹn gặp lại bạn
                </p>

                {/* Signature Whisper-Thin Dusty-Rose Capsule Countdown Directly on Paper */}
                <div className="mx-auto mt-3 flex max-w-[336px] items-baseline justify-center gap-2 rounded-full border border-[#C593A1]/45 px-4 py-3 text-[#C593A1] sm:gap-3">
                  {[
                    { value: countdown.days, label: 'ngày' },
                    { value: String(countdown.hours).padStart(2, '0'), label: 'giờ' },
                    { value: String(countdown.minutes).padStart(2, '0'), label: 'phút' },
                    { value: String(countdown.seconds).padStart(2, '0'), label: 'giây' },
                  ].map((unit, idx) => (
                    <React.Fragment key={unit.label}>
                      {idx > 0 && (
                        <span
                          style={{ fontFamily: serifFont }}
                          className="-translate-y-2.5 text-[24px] font-light text-[#D2A7B3]"
                        >
                          :
                        </span>
                      )}
                      <div className="flex min-w-[50px] flex-col items-center">
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-[30px] font-normal leading-[1.18] tabular-nums sm:text-[34px]"
                        >
                          {unit.value}
                        </span>
                        <span className="mt-0.5 text-[9.5px] tracking-[0.14em] text-[#9E7983]">
                          {unit.label}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                {/* Frameless Monthly Calendar Directly on Cotton Paper */}
                <div className="mx-auto mt-7 max-w-[296px] pt-1">
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[13px] font-semibold uppercase tracking-[0.22em] text-[#536337]"
                  >
                    Tháng {dateParts.monthPadded} · {dateParts.year}
                  </p>

                  <div className="mt-3 grid grid-cols-7 gap-y-1.5 text-center text-[10px] font-semibold tracking-[0.12em] text-[#7D8270]">
                    {WEEKDAYS_VI.map((wd) => (
                      <span key={wd}>{wd}</span>
                    ))}
                  </div>

                  <div className="mt-2 grid grid-cols-7 gap-y-1 text-center">
                    {calendarCells.map((dayNum, idx) => {
                      if (!dayNum) return <span key={`empty-${idx}`} className="h-8" />;
                      const isWeddingDay = dayNum === dateParts.day;
                      const isClickable = Boolean(isEditing && onCalendarDateChange);
                      return (
                        <button
                          key={`day-${dayNum}`}
                          type="button"
                          disabled={!isClickable}
                          onClick={() => {
                            if (!isClickable || !onCalendarDateChange) return;
                            onCalendarDateChange({
                              year: dateParts.year,
                              month: dateParts.month,
                              day: dayNum,
                            });
                          }}
                          className={`relative mx-auto flex h-8 w-8 items-center justify-center text-[12px] tabular-nums ${
                            isClickable ? 'cursor-pointer hover:text-[#536337]' : 'cursor-default'
                          } ${
                            isWeddingDay
                              ? 'font-bold text-[#2E3326]'
                              : 'font-normal text-[#4D5242]'
                          }`}
                        >
                          {isWeddingDay && (
                            <svg
                              viewBox="0 0 36 36"
                              fill="none"
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 h-full w-full bg-transparent text-[#C593A1]"
                            >
                              <circle
                                cx="18"
                                cy="18"
                                r="14.2"
                                stroke="currentColor"
                                strokeWidth="1.45"
                              />
                              <circle cx="18" cy="3.8" r="1.9" fill="#536337" />
                            </svg>
                          )}
                          <span className="relative z-10">{dayNum}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </ToileScrollReveal>
          );

        case 'rsvp':
          return renderSection(
            'rsvp',
            'Xác Nhận Tham Dự & Sổ Lưu Bút',
            <ToileScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section ref={rsvpSectionRef} className="relative px-6 py-6 text-center">
                <div className="flex justify-center text-[#6E7A4E]">
                  <BlushToileIcon kind="champagneToast" className="h-8 w-8" />
                </div>

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 py-0.5 text-[34px] leading-[1.3] text-[#C593A1]"
                >
                  Xác nhận tham dự
                </h2>
                <p className="mx-auto mt-1 max-w-[300px] text-[12px] leading-[1.6] text-[#4E5344]">
                  Vui lòng gửi lời xác nhận tham dự &amp; lời chúc phúc để chúng mình đón tiếp bạn chu đáo nhất.
                </p>

                {rsvpDone ? (
                  <div className="mx-auto mt-5 max-w-[310px] py-4 text-center">
                    <CheckCircle2 className="mx-auto h-7 w-7 text-[#536337]" />
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-2 text-[16px] font-semibold text-[#2E3326]"
                    >
                      Cảm ơn bạn đã gửi xác nhận &amp; lời chúc!
                    </p>
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="mt-2 cursor-pointer text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#536337] underline underline-offset-4"
                    >
                      Chỉnh sửa phản hồi
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmitRsvp}
                    className="mx-auto mt-5 max-w-[318px] space-y-3.5 text-left"
                  >
                    <input
                      type="text"
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="Tên của bạn hoặc gia đình *"
                      maxLength={100}
                      className="w-full border-b border-[#6E7A4E]/45 bg-transparent px-1 py-2 text-[12.5px] text-[#2E3326] outline-none transition placeholder:text-[#8E9281] focus:border-[#536337]"
                    />

                    <div className="grid grid-cols-2 gap-2.5 text-[11.5px]">
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('attending')}
                        className={`min-h-[34px] cursor-pointer rounded-full border px-3 py-1 font-semibold transition ${
                          rsvpStatus === 'attending'
                            ? 'border-[#536337] bg-[#536337] text-[#FAF6EE]'
                            : 'border-[#6E7A4E]/45 bg-transparent text-[#484D3E]'
                        }`}
                      >
                        Sẽ tham dự
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[34px] cursor-pointer rounded-full border px-3 py-1 font-semibold transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#B87F90] bg-[#B87F90] text-[#FAF6EE]'
                            : 'border-[#6E7A4E]/45 bg-transparent text-[#484D3E]'
                        }`}
                      >
                        Hẹn dịp khác
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 text-[11.5px]">
                      <select
                        aria-label="Khách nhà trai hoặc nhà gái"
                        value={rsvpSide}
                        onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                        className="border-b border-[#6E7A4E]/40 bg-transparent py-1.5 text-[#2E3326] outline-none"
                      >
                        <option value="groom">Khách Nhà Trai</option>
                        <option value="bride">Khách Nhà Gái</option>
                      </select>

                      {rsvpStatus === 'attending' && (
                        <select
                          aria-label="Số người tham dự"
                          value={rsvpCount}
                          onChange={(e) => setRsvpCount(Number(e.target.value) || 1)}
                          className="border-b border-[#6E7A4E]/40 bg-transparent py-1.5 text-[#2E3326] outline-none"
                        >
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              Đi {n} người
                            </option>
                          ))}
                        </select>
                      )}
                    </div>

                    <textarea
                      rows={2}
                      value={rsvpMessage}
                      onChange={(e) => setRsvpMessage(e.target.value)}
                      placeholder="Gửi lời chúc phúc tới cô dâu chú rể..."
                      maxLength={500}
                      className="w-full resize-none border-b border-[#6E7A4E]/45 bg-transparent px-1 py-1.5 text-[12px] leading-[1.5] text-[#2E3326] outline-none transition placeholder:text-[#8E9281] focus:border-[#536337]"
                    />

                    {rsvpError && (
                      <p className="text-center text-[11px] font-medium text-[#8B2635]">
                        {rsvpError}
                      </p>
                    )}

                    <div className="pt-1 text-center">
                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        className="inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full bg-[#536337] px-8 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FAF6EE] shadow-[0_10px_22px_-10px_rgba(58,72,34,0.5)] transition hover:bg-[#42502A] disabled:cursor-not-allowed disabled:opacity-55"
                      >
                        {rsvpSubmitting ? 'Đang gửi...' : 'Gửi xác nhận'}
                      </button>
                    </div>
                  </form>
                )}

                {/* Frameless Guestbook Wishes Stream */}
                {wishes.length > 0 && (
                  <div className="mx-auto mt-8 max-w-[324px] space-y-3 pt-2">
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-center text-[12px] font-semibold uppercase tracking-[0.22em] text-[#536337]"
                    >
                      Sổ Lưu Bút ({wishes.length})
                    </p>
                    <div className="max-h-[240px] divide-y divide-[#6E7A4E]/20 overflow-y-auto pr-1 text-left">
                      {wishes.slice(0, 20).map((w) => (
                        <div key={w.id} className="py-2.5">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              style={{ fontFamily: serifFont }}
                              className="text-[13.5px] font-semibold text-[#2E3326]"
                            >
                              {w.authorName}
                            </span>
                            <span className="shrink-0 text-[9.5px] text-[#7D8270]">
                              {formatRelativeDateVi(w.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] leading-[1.55] text-[#4E5344]">
                            {w.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </ToileScrollReveal>
          );

        case 'gift':
          return renderSection(
            'gift',
            'Hộp Mừng Cưới VietQR',
            <ToileScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-5 text-center">
                <div className="flex justify-center text-[#536337]">
                  <BlushToileIcon kind="waxGiftEnvelope" className="h-9 w-12" />
                </div>
                <h2
                  style={{ fontFamily: serifFont }}
                  className="mt-2 text-[14px] font-semibold uppercase tracking-[0.2em] text-[#2E3326]"
                >
                  Hộp Quà Mừng Cưới
                </h2>
                <p className="mx-auto mt-1 max-w-[280px] text-[11.5px] leading-[1.55] text-[#555A4B]">
                  Gửi lời chúc phúc và quà mừng trực tuyến tới hai gia đình qua mã VietQR.
                </p>
                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="mt-3.5 inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-full border border-[#536337] bg-transparent px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#2E3326] transition hover:bg-[#536337] hover:text-[#FAF6EE]"
                >
                  Mở Hộp Mừng Cưới
                </button>
              </section>
            </ToileScrollReveal>
          );
      }
    };

    return (
      <div
        className={`relative w-full ${
          isMobileFrame ? 'min-h-full' : 'min-h-[100dvh]'
        } bg-[#D5DAC8] text-[#2E3326]`}
      >
        <style>{BTP_KEYFRAMES}</style>

        {/* ====================================================================
            UNIFIED CONTINUOUS CREAM COTTON & VINTAGE TOILE SHEET (MAX 440PX)
           ==================================================================== */}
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
          style={{
            ...seamlessCottonStyle,
            fontSize: `${fontScale * 100}%`,
          }}
          className={`relative mx-auto w-full max-w-[440px] overflow-x-hidden ${
            isMobileFrame ? 'min-h-[640px]' : 'min-h-[100dvh]'
          } shadow-[0_24px_60px_-24px_rgba(38,46,24,0.32)]`}
        >
          {/* Universal Studio Direct Text Editing & Guest Override Layer */}
          <UniversalTextEditLayer
            rootRef={rootRef}
            controls={resolvedSubControls}
            syncKey={autoTextSyncKey}
          />

          {/* ==================================================================
              PHOTOREALISTIC 2D FRENCH COTTON GATEFOLD + MOSS-OLIVE WAX SEAL (~3.58s)
              - Matches the exact cream cotton cover & deep moss-olive wax seal in reference image
              - Zero 3D polygons, zero flowers, gentle & unhurried tactile paper parting
              - Reveals Toile pastoral lining + 2 live Groom & Bride Polaroid prints + arch slip
             ================================================================== */}
          {!isOpen && (
            <div
              role="region"
              aria-label="Mở phong bì thiệp cưới"
              style={{
                opacity: isDissolving ? 0 : 1,
                transform:
                  isDissolving && !reducedMotion
                    ? 'translate3d(0, -8px, 0) scale(1.012)'
                    : 'translate3d(0, 0, 0) scale(1)',
                transition: reducedMotion
                  ? 'opacity 260ms ease-out'
                  : 'opacity 780ms cubic-bezier(0.22, 1, 0.36, 1), transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`${
                isMobileFrame ? 'absolute' : 'fixed'
              } inset-0 z-50 mx-auto flex h-full w-full ${
                isMobileFrame ? 'max-w-full' : 'max-w-[440px]'
              } flex-col items-center justify-between overflow-hidden`}
            >
              {/* INTERIOR LAYER (z-10): VINTAGE MOSS-OLIVE TOILE PASTORAL LINING REVEALED AS GATEFOLD PARTS */}
              <div
                aria-hidden="true"
                style={pastoralToileStyle}
                className="pointer-events-none absolute inset-0 z-10"
              />
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(ellipse 84% 72% at 50% 48%, rgba(250,246,238,0.52) 0%, rgba(217,222,201,0.22) 60%, rgba(83,99,55,0.22) 100%)',
                }}
                className="pointer-events-none absolute inset-0 z-[12]"
              />

              {/* KEEPSAKES LAYER (z-20): GROOM & BRIDE POLAROID PRINTS + ARCH COTTON INVITATION CARD EMERGING ON TOILE LINING */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-5"
              >
                <div className="relative flex h-[340px] w-full max-w-[336px] items-center justify-center">
                  {/* Center Arch-Topped Ivory Keepsake Card */}
                  <div
                    style={{
                      transform: isEmerging
                        ? 'translate3d(0, -18px, 0) scale(1)'
                        : isParted
                          ? 'translate3d(0, 14px, 0) scale(0.95)'
                          : 'translate3d(0, 36px, 0) scale(0.9)',
                      opacity: isParted ? 1 : 0,
                      transition: reducedMotion
                        ? 'none'
                        : 'transform 1380ms cubic-bezier(0.16, 1, 0.3, 1), opacity 520ms ease 100ms',
                    }}
                    className="relative z-10 flex w-[184px] flex-col items-center rounded-t-[96px] rounded-b-[10px] border border-[#D8D0BE] bg-[#FAF6EE]/96 px-4 pb-6 pt-8 text-center shadow-[0_20px_38px_-14px_rgba(38,46,24,0.34)]"
                  >
                    <BlushToileIcon kind="eternalRings" className="h-5 w-8 text-[#536337]" />
                    <p
                      style={{ mixBlendMode: 'multiply' }}
                      className="mt-1.5 text-[7.5px] font-semibold uppercase tracking-[0.24em] text-[#536337]"
                    >
                      {effectiveGuestName ? `Kính mời · ${effectiveGuestName}` : 'Trân trọng kính mời'}
                    </p>
                    <p
                      style={{ fontFamily: scriptFont, mixBlendMode: 'multiply' }}
                      className="mt-1 py-0.5 text-[22px] leading-[1.28] text-[#B87F90]"
                    >
                      {groomShort}
                      <span className="block text-[15px] text-[#536337]">&amp;</span>
                      {brideShort}
                    </p>
                    <p
                      style={{ fontFamily: serifFont, mixBlendMode: 'multiply' }}
                      className="mt-1.5 text-[10px] font-semibold tracking-[0.22em] text-[#4E5444]"
                    >
                      {dateParts.dotStamp}
                    </p>
                  </div>

                  {/* Left Groom Polaroid Print */}
                  {envelopeGroomPhoto && (
                    <div
                      style={{
                        transform: isEmerging
                          ? 'translate3d(-94px, 56px, 0) rotate(-7.5deg) scale(1)'
                          : isParted
                            ? 'translate3d(-44px, 74px, 0) rotate(-3deg) scale(0.92)'
                            : 'translate3d(-12px, 90px, 0) rotate(0deg) scale(0.86)',
                        opacity: isParted ? 1 : 0,
                        transition: reducedMotion
                          ? 'none'
                          : 'transform 1440ms cubic-bezier(0.16, 1, 0.3, 1) 70ms, opacity 500ms ease 140ms',
                      }}
                      className="absolute z-20 w-[124px] rounded-[3px] border border-[#E2DAC8] bg-[#FFFDF9] p-1.5 pb-3 shadow-[0_18px_32px_-12px_rgba(34,42,22,0.38)]"
                    >
                      <div className="aspect-[3/3.6] w-full overflow-hidden bg-[#EAE5DA]">
                        <img
                          src={envelopeGroomPhoto}
                          alt={`Chú rể ${groomShort}`}
                          draggable={false}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="mt-1 truncate py-0.5 text-center text-[13.5px] leading-[1.3] text-[#2E3326]"
                      >
                        {groomShort}
                      </p>
                    </div>
                  )}

                  {/* Right Bride Polaroid Print */}
                  {envelopeBridePhoto && (
                    <div
                      style={{
                        transform: isEmerging
                          ? 'translate3d(94px, 56px, 0) rotate(7.5deg) scale(1)'
                          : isParted
                            ? 'translate3d(44px, 74px, 0) rotate(3deg) scale(0.92)'
                            : 'translate3d(12px, 90px, 0) rotate(0deg) scale(0.86)',
                        opacity: isParted ? 1 : 0,
                        transition: reducedMotion
                          ? 'none'
                          : 'transform 1480ms cubic-bezier(0.16, 1, 0.3, 1) 130ms, opacity 500ms ease 180ms',
                      }}
                      className="absolute z-20 w-[124px] rounded-[3px] border border-[#E2DAC8] bg-[#FFFDF9] p-1.5 pb-3 shadow-[0_18px_32px_-12px_rgba(34,42,22,0.38)]"
                    >
                      <div className="aspect-[3/3.6] w-full overflow-hidden bg-[#EAE5DA]">
                        <img
                          src={envelopeBridePhoto}
                          alt={`Cô dâu ${brideShort}`}
                          draggable={false}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="mt-1 truncate py-0.5 text-center text-[13.5px] leading-[1.3] text-[#B87F90]"
                      >
                        {brideShort}
                      </p>
                    </div>
                  )}
                </div>
              </div>

              {/* GATEFOLD PAPER DOORS (z-30): TWO HANDMADE CREAM COTTON STATIONERY LEAVES PARTING GENTLY IN 2D! */}
              {/* Left Handmade Cotton Leaf */}
              <div
                aria-hidden="true"
                style={{
                  ...seamlessCottonStyle,
                  transform: isParted ? 'translate3d(-98%, 0, 0)' : 'translate3d(0, 0, 0)',
                  transition: reducedMotion
                    ? 'none'
                    : 'transform 1180ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none absolute bottom-0 left-0 top-0 z-30 w-1/2 border-r border-[#D9D1C1]/70 shadow-[8px_0_24px_-10px_rgba(46,51,38,0.22)]"
              />
              {/* Right Handmade Cotton Leaf */}
              <div
                aria-hidden="true"
                style={{
                  ...seamlessCottonStyle,
                  transform: isParted ? 'translate3d(98%, 0, 0)' : 'translate3d(0, 0, 0)',
                  transition: reducedMotion
                    ? 'none'
                    : 'transform 1180ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none absolute bottom-0 right-0 top-0 z-30 w-1/2 border-l border-[#FAF6EE]/80 shadow-[-8px_0_24px_-10px_rgba(46,51,38,0.18)]"
              />

              {/* AMBIENT SUNLIGHT DUST ON CLOSED COVER */}
              {!reducedMotion && !isParted && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[32] overflow-hidden"
                >
                  {AMBIENT_DUST.map((d, idx) => (
                    <span
                      key={idx}
                      style={{
                        left: d.left,
                        top: d.top,
                        width: `${d.size}px`,
                        height: `${d.size}px`,
                        backgroundColor: idx % 2 === 0 ? '#C593A1' : '#7D8B5C',
                        animation: `btpAmbientDust ${d.dur}s ease-in-out ${d.delay}s infinite`,
                      }}
                      className="absolute rounded-full"
                    />
                  ))}
                </div>
              )}

              {/* FOREGROUND INTERACTIVE COVER CONTENT (z-40): HEADER + ENGRAVED RIBBONS + REAL MOSS WAX SEAL + CTA */}
              <div
                style={{
                  paddingTop: 'max(1.8rem, env(safe-area-inset-top))',
                  paddingBottom: 'max(1.6rem, env(safe-area-inset-bottom))',
                }}
                className="relative z-40 flex h-full w-full flex-col items-center justify-between px-6"
              >
                {/* Top Couple Title on Closed Cotton Gatefold */}
                <div
                  style={{
                    opacity: isUnsealing ? 0 : 1,
                    transform: isUnsealing ? 'translate3d(0, -10px, 0)' : 'translate3d(0, 0, 0)',
                    transition: 'opacity 420ms ease, transform 520ms ease',
                  }}
                  className="flex flex-col items-center text-center"
                >
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[11px] font-medium tracking-[0.26em] text-[#8E7B81]"
                  >
                    {dateParts.dotStamp}
                  </p>
                  <p
                    style={{ fontFamily: scriptFont, mixBlendMode: 'multiply' }}
                    className="mt-1 py-0.5 text-[clamp(30px,8vw,38px)] leading-[1.26] text-[#B87F90]"
                  >
                    <SmartCoupleNames
                      left={groomShort}
                      sep={<span className="text-[0.76em] text-[#6E7A4E]">&amp;</span>}
                      right={brideShort}
                    />
                  </p>
                  <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#6E7A4E]">
                    THIỆP MỜI LỄ CƯỚI
                  </p>
                </div>

                {/* Center Focal Point: Engraved Blush Silk Filigree + Real Macro Deep Moss-Olive Wax Seal */}
                <div
                  role="button"
                  tabIndex={0}
                  aria-label="Chạm dấu sáp xanh rêu để mở thiệp cưới"
                  onClick={handleOpenEnvelope}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleOpenEnvelope();
                    }
                  }}
                  className="group relative my-auto flex cursor-pointer flex-col items-center justify-center select-none focus:outline-none"
                >
                  {/* Upper Blush Engraved Silk Ribbon Flourish (Flat Letterpress, Zero Flowers!) */}
                  <div
                    style={{
                      opacity: isParted ? 0 : 0.78,
                      transform: isParted ? 'translate3d(0, -18px, 0)' : 'translate3d(0, 0, 0)',
                      transition: 'opacity 480ms ease, transform 640ms ease',
                    }}
                    className="pointer-events-none mb-4 text-[#C593A1]"
                  >
                    <BlushToileIcon kind="silkRibbonCrest" className="h-14 w-40" />
                  </div>

                  {/* REAL STUDIO-PHOTOGRAPHED DEEP MOSS-OLIVE GREEN WAX SEAL */}
                  <div
                    style={{
                      transform: isUnsealing
                        ? 'translate3d(12px, -22px, 0) scale(1.06) rotate(8deg)'
                        : 'translate3d(0, 0, 0) scale(1)',
                      opacity: isUnsealing ? 0 : 1,
                      transition: reducedMotion
                        ? 'none'
                        : 'transform 660ms cubic-bezier(0.22, 1, 0.36, 1), opacity 460ms ease 140ms',
                    }}
                    className="relative h-[108px] w-[108px] sm:h-[116px] sm:w-[116px]"
                  >
                    {!reducedMotion && !isUnsealing && (
                      <span
                        aria-hidden="true"
                        style={{ animation: 'btpSealHalo 3.5s ease-in-out infinite' }}
                        className="pointer-events-none absolute -inset-2.5 rounded-full border border-[#6E7A4E]/45"
                      />
                    )}
                    <div className="relative h-full w-full overflow-hidden rounded-full drop-shadow-[0_14px_22px_rgba(38,48,24,0.34)]">
                      <img
                        src={MOSS_WAX_SEAL_IMG}
                        alt="Dấu sáp xanh rêu mở thiệp"
                        draggable={false}
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.05]"
                      />
                      {!reducedMotion && !isUnsealing && (
                        <span
                          aria-hidden="true"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent 0%, rgba(255,252,240,0.45) 50%, transparent 100%)',
                            animation: 'btpSealGleam 4.6s ease-in-out infinite',
                          }}
                          className="pointer-events-none absolute inset-y-0 w-1/2"
                        />
                      )}
                    </div>
                  </div>

                  {/* Delicate Blush & Moss Motes Released on Unseal */}
                  {!reducedMotion && isUnsealing && (
                    <div aria-hidden="true" className="pointer-events-none absolute z-50 h-0 w-0">
                      {UNSEAL_MOTES.map((m, i) => (
                        <span
                          key={i}
                          style={
                            {
                              '--dx': m.dx,
                              '--dy': m.dy,
                              '--rot': m.rot,
                              width: `${m.w}px`,
                              height: `${m.h}px`,
                              backgroundColor: m.color,
                              borderRadius: '68% 26% 68% 26%',
                              animation: `btpMoteDrift 1250ms cubic-bezier(0.22, 1, 0.36, 1) ${m.delay}ms forwards`,
                            } as React.CSSProperties
                          }
                          className="absolute -left-1 -top-1"
                        />
                      ))}
                    </div>
                  )}

                  {/* Lower Inverted Engraved Silk Flourish */}
                  <div
                    style={{
                      opacity: isParted ? 0 : 0.78,
                      transform: isParted
                        ? 'rotate(180deg) translate3d(0, -18px, 0)'
                        : 'rotate(180deg)',
                      transition: 'opacity 480ms ease, transform 640ms ease',
                    }}
                    className="pointer-events-none mt-4 text-[#C593A1]"
                  >
                    <BlushToileIcon kind="silkRibbonCrest" className="h-14 w-40" />
                  </div>
                </div>

                {/* Bottom VIP Personalized Guest Greeting, Optional PIN & Open CTA */}
                <div
                  style={{
                    opacity: isUnsealing ? 0 : 1,
                    transform: isUnsealing ? 'translate3d(0, 10px, 0)' : 'translate3d(0, 0, 0)',
                    transition: 'opacity 420ms ease, transform 520ms ease',
                  }}
                  className="flex w-full max-w-[300px] flex-col items-center text-center"
                >
                  <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#536337]">
                    TRÂN TRỌNG KÍNH MỜI
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-1 text-[18px] font-semibold italic leading-[1.38] text-[#2E3326]"
                  >
                    {effectiveGuestName || 'Quý Khách & Gia Đình'}
                  </p>
                  <div className="mt-1.5 h-px w-36 bg-gradient-to-r from-transparent via-[#C593A1]/55 to-transparent" />

                  {activePasscode && !pinUnlocked && (
                    <div className="mt-3 w-full max-w-[230px]">
                      <div
                        className={`flex items-center gap-2 rounded-full border bg-[#FFFDF9] px-3.5 py-1.5 ${
                          pinError ? 'border-[#8B2635]' : 'border-[#536337]/55'
                        }`}
                      >
                        <Lock className="h-3.5 w-3.5 shrink-0 text-[#536337]" />
                        <input
                          type="password"
                          value={pinInput}
                          onChange={(e) => {
                            setPinInput(e.target.value);
                            if (pinError) setPinError(false);
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleOpenEnvelope();
                            }
                          }}
                          placeholder="Nhập mã PIN mở thiệp..."
                          className="w-full bg-transparent text-[12px] text-[#2E3326] outline-none placeholder:text-[#8E9281]"
                        />
                      </div>
                      {pinError && (
                        <p className="mt-1 text-[10.5px] font-medium text-[#8B2635]">
                          Mã PIN chưa chính xác, vui lòng kiểm tra lại.
                        </p>
                      )}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleOpenEnvelope}
                    className="mt-3.5 inline-flex min-h-[44px] cursor-pointer items-center justify-center rounded-full bg-[#536337] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FAF6EE] shadow-[0_14px_28px_-10px_rgba(52,66,30,0.5)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#43512B] active:scale-[0.98]"
                  >
                    Chạm Mở Thiệp Mời
                  </button>
                  <p className="mt-1.5 text-[10px] tracking-[0.12em] text-[#727766]">
                    Chạm dấu sáp xanh rêu để mở thiệp
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* ==================================================================
              CONTINUOUS FRAMELESS "VƯỜN SƯƠNG HỒNG & TRANH KHẮC RÊU" BODY
             ================================================================== */}
          <main
            aria-hidden={!isOpen}
            style={{
              opacity: isOpen || isParted ? 1 : 0,
              transition: reducedMotion
                ? 'opacity 220ms ease-out'
                : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`relative z-10 pb-12 ${
              !isOpen ? 'pointer-events-none select-none' : 'visible'
            }`}
          >
            {/* ----------------------------------------------------------------
                1. HERO: DUSTY-ROSE CALLIGRAPHY + ARCH-TOPPED PHOTO + ENGRAVED SILK FILIGREE
               ---------------------------------------------------------------- */}
            <InteractiveSectionBlock
              blockId="hero"
              label="Đầu trang Vườn Sương Hồng"
              transform={card.customDesign?.heroTransform}
              controls={blockControls}
            >
              <header className="relative px-6 pb-8 pt-9 text-center">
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

                <p
                  style={{ fontFamily: serifFont }}
                  className="text-[13px] font-medium tracking-[0.24em] text-[#B895A0]"
                >
                  {dateParts.dotStamp}
                </p>

                <h1
                  style={{ fontFamily: scriptFont }}
                  className="mx-auto mt-2 max-w-[360px] py-0.5 text-[clamp(38px,10.5vw,48px)] font-normal leading-[1.24] text-[#C593A1]"
                >
                  <span className="block">{groomShort}</span>
                  <span className="my-0.5 block text-[0.68em] text-[#8E9A74]">&amp;</span>
                  <span className="block">{brideShort}</span>
                </h1>

                <p className="mt-1.5 text-[11px] font-medium uppercase tracking-[0.3em] text-[#B694A0]">
                  NGÀY CHUNG ĐÔI · WEDDING DAY
                </p>

                {effectiveGuestName && (
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-2.5 text-[13.5px] italic leading-[1.4] text-[#536337]"
                  >
                    Trân trọng kính mời:{' '}
                    <strong className="font-semibold not-italic text-[#2E3326]">
                      {effectiveGuestName}
                    </strong>
                  </p>
                )}

                {/* Graceful Arch-Topped Hero Wedding Photo Framed by Engraved Blush Silk Ribbons (Zero Flowers!) */}
                <div className="relative mx-auto mt-6 w-full max-w-[292px] py-3">
                  {/* Fine Engraved Corner Silk Flourishes */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 left-1/2 z-10 -translate-x-1/2 text-[#C593A1]/70"
                  >
                    <BlushToileIcon kind="silkRibbonCrest" className="h-10 w-32" />
                  </div>

                  <div
                    data-image-asset="hero"
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      if (isEditing && onSelectImageAsset) {
                        e.stopPropagation();
                        onSelectImageAsset('hero');
                      } else if (heroPhoto) {
                        setLightboxIdx(0);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isEditing && onSelectImageAsset) onSelectImageAsset('hero');
                        else if (heroPhoto) setLightboxIdx(0);
                      }
                    }}
                    className="group relative z-20 mx-auto aspect-[3/3.85] w-[86%] cursor-pointer overflow-hidden rounded-t-[168px] rounded-b-[10px] bg-[#ECE6DA] shadow-[0_22px_40px_-18px_rgba(46,51,38,0.34)]"
                  >
                    {heroPhoto ? (
                      <img
                        src={heroPhoto}
                        alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                        style={{
                          objectPosition: resolveFocalPosition(heroPhoto, true),
                        }}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full flex-col items-center justify-center bg-[#F4EFE4] text-[#6E7A4E]">
                        <BlushToileIcon kind="eternalRings" className="h-10 w-14" />
                        <span
                          style={{ fontFamily: serifFont }}
                          className="mt-2 text-[12px] uppercase tracking-[0.2em]"
                        >
                          {groomInitial} &amp; {brideInitial}
                        </span>
                      </div>
                    )}

                    {/* Delicate inner hairline inside arch */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[6px] rounded-t-[162px] rounded-b-[6px] border border-[#FAF6EE]/55"
                    />

                    {isEditing && onSelectImageAsset && (
                      <span
                        data-studio-chrome="true"
                        className="absolute bottom-3 right-3 z-40 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[9.5px] font-semibold text-white"
                      >
                        <Camera className="h-2.5 w-2.5" /> Đổi ảnh bìa
                      </span>
                    )}
                  </div>

                  {/* Subtle Pastoral Olive Sprig Underline */}
                  <div className="mt-4 flex justify-center text-[#6E7A4E]">
                    <BlushToileIcon kind="pastoralSprig" className="h-4 w-36" />
                  </div>
                </div>
              </header>
            </InteractiveSectionBlock>

            {/* DYNAMIC ORDERED SECTIONS (100% SYNCED WITH STUDIO REORDERING & VISIBILITY) */}
            {orderedSectionKeys.map((sectionKey) => (
              <React.Fragment key={sectionKey}>{renderSectionByKey(sectionKey)}</React.Fragment>
            ))}

            {/* FOOTER — GRATITUDE, REPLAY ENVELOPE & WATERMARK HELPER */}
            <footer className="relative z-10 mt-2 px-6 pb-8 pt-4 text-center">
              <div className="flex justify-center text-[#6E7A4E]">
                <BlushToileIcon kind="pastoralSprig" className="h-4 w-36" />
              </div>

              <p
                style={{ fontFamily: scriptFont }}
                className="mt-3 py-0.5 text-[32px] leading-[1.3] text-[#C593A1]"
              >
                Trân Trọng Cảm Ơn
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-0.5 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#536337]"
              >
                {groomShort} &amp; {brideShort} · {dateParts.dotStamp}
              </p>

              {!isEditing && (
                <button
                  type="button"
                  onClick={handleReplayEnvelope}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#536337] transition hover:text-[#2E3326]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Xem lại hiệu ứng mở thiệp</span>
                </button>
              )}

              {shouldShowWatermark(card) && (
                <p className="mt-3 text-[10px] tracking-[0.16em] text-[#8A8E7D]">
                  Thiết kế bởi Thiệp 2T
                </p>
              )}
            </footer>
          </main>

          {/* FLOATING AUTO-SCROLL & SINGLE MUSIC BUTTON (Never duplicates Spotify Dock!) */}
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
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#536337]/45 bg-[#FAF6EE]/95 text-[#3F4D2A] shadow-md backdrop-blur-md transition hover:scale-105"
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
            visible={Boolean(
              isOpen && !isPreview && card.music?.enabled && musicSpec.source === 'spotify'
            )}
            spotifyTrackId={musicSpec.spotifyTrackId}
            trackTitle={card.music?.trackTitle}
            contained={isMobileFrame}
          />

          {/* FULLSCREEN PHOTO LIGHTBOX (Safe-area top aware) */}
          {lightboxIdx !== null && lightboxPhotos.length > 0 && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Xem ảnh cưới phóng to"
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
              {lightboxPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx(
                      (lightboxIdx - 1 + lightboxPhotos.length) % lightboxPhotos.length
                    );
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              <img
                src={lightboxPhotos[lightboxIdx] || heroPhoto}
                alt={`Ảnh cưới ${lightboxIdx + 1}`}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[84dvh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
              />
              {lightboxPhotos.length > 1 && (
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
              )}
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

BlushToilePastoralCardView.displayName = 'BlushToilePastoralCardView';
