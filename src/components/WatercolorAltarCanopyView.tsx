import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Gift,
  Heart,
  MapPin,
  Music,
  RotateCcw,
  Send,
  Sparkles,
  VolumeX,
  X,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { DEFAULT_WEDDING_TIMELINE } from '../data/sampleData';
import { CardSectionKey, WeddingCardData } from '../types/wedding';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendarExport';
import { ensureCardFontLoaded, resolveCardFontCss } from '../utils/fontCatalog';
import { musicPlayer } from '../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../utils/officialMusicEmbed';
import { formatRelativeDateVi, sanitizeExternalUrl } from '../utils/slugify';
import {
  extractYmdHmFromIso,
  formatViTimeLabel,
  parseVietnameseDateToYmd,
  resolveFeaturedWeddingEvent,
} from '../utils/weddingDateSync';
import { useCardAutoScroll } from '../hooks/useCardAutoScroll';
import { CanvasElementsLayer } from './CanvasElementsLayer';
import { CompactAutoScrollButton } from './CompactAutoScrollButton';
import { HeroCanvasOverlayProps } from './CardHeroSection';
import { SubElementControls } from './EditableSlot';
import { CalendarDateSelection } from './EventCalendarCard';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { OfficialSpotifyDock } from './OfficialSpotifyDock';
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface WatercolorAltarCanopyViewProps {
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

const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

/** True alpha-transparent WebP botanical & ceremony illustrations (zero white-box blending issues) */
const CANOPY_TOP_ART = '/images/vn-wedding/watercolor-blush-canopy-top.webp';
const CEREMONY_AISLE_ART = '/images/vn-wedding/watercolor-ceremony-aisle-bottom.webp';
const CHAMPAGNE_ROSE_CORNER_ART = '/images/covers/floral-champagne-rose.webp';
const DEFAULT_COUPLE_PORTRAIT = '/images/vn-wedding/couple-garden-sunlight.webp';

/** Ultra-fine woven raw-silk micro-grain (static data-URI SVG, 0 runtime CPU cost) */
const RAW_SILK_TEXTURE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='96' height='96' viewBox='0 0 96 96'%3E%3Cpath d='M0 16 H96 M0 48 H96 M0 80 H96' stroke='%23C9A98D' stroke-width='0.45' opacity='0.18'/%3E%3Cpath d='M20 0 V96 M56 0 V96 M84 0 V96' stroke='%23FFFFFF' stroke-width='0.5' opacity='0.34'/%3E%3Ccircle cx='34' cy='28' r='0.65' fill='%23C8A26A' opacity='0.22'/%3E%3Ccircle cx='74' cy='66' r='0.75' fill='%23D99BAE' opacity='0.2'/%3E%3C/svg%3E\")";

/** Ambient champagne foil motes drifting softly behind the frosted conservatory arch while sealed */
const CONSERVATORY_SUN_MOTES: ReadonlyArray<{
  left: string;
  top: string;
  size: number;
  dur: number;
  delay: number;
}> = [
  { left: '16%', top: '24%', size: 4, dur: 6.4, delay: 0.2 },
  { left: '82%', top: '22%', size: 3.5, dur: 7.2, delay: 1.1 },
  { left: '26%', top: '46%', size: 5, dur: 8.1, delay: 0.6 },
  { left: '74%', top: '42%', size: 4, dur: 6.9, delay: 1.8 },
  { left: '18%', top: '68%', size: 3.5, dur: 7.6, delay: 0.9 },
  { left: '80%', top: '70%', size: 4.5, dur: 8.4, delay: 1.5 },
  { left: '48%', top: '30%', size: 3.5, dur: 6.8, delay: 2.1 },
  { left: '54%', top: '76%', size: 4, dur: 7.5, delay: 0.4 },
];

/** 18 blush-rose petals, eucalyptus leaves & champagne sparks floating outward when the glass arch swings open */
const CONSERVATORY_BLOOM_PARTICLES: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
  kind: 'petal' | 'leaf' | 'spark';
}> = [
  { x: -136, y: -118, rotate: -52, size: 15, delay: 0.04, color: '#F2C1CF', kind: 'petal' },
  { x: 138, y: -112, rotate: 58, size: 14, delay: 0.08, color: '#E8A8BA', kind: 'petal' },
  { x: -158, y: -18, rotate: -76, size: 13, delay: 0.12, color: '#8CA889', kind: 'leaf' },
  { x: 162, y: -22, rotate: 72, size: 14, delay: 0.1, color: '#FBE4EC', kind: 'petal' },
  { x: -102, y: -162, rotate: -28, size: 12, delay: 0.16, color: '#F7D3DE', kind: 'petal' },
  { x: 106, y: -164, rotate: 32, size: 12, delay: 0.14, color: '#A5BE9F', kind: 'leaf' },
  { x: -124, y: 94, rotate: -124, size: 13, delay: 0.2, color: '#EEB7C7', kind: 'petal' },
  { x: 128, y: 92, rotate: 128, size: 13, delay: 0.22, color: '#E4A3B6', kind: 'petal' },
  { x: -58, y: 142, rotate: -146, size: 11, delay: 0.26, color: '#7E9B7B', kind: 'leaf' },
  { x: 62, y: 138, rotate: 150, size: 11, delay: 0.28, color: '#FCE7EE', kind: 'petal' },
  { x: -42, y: -176, rotate: -18, size: 10, delay: 0.3, color: '#DF9EB1', kind: 'petal' },
  { x: 46, y: -172, rotate: 22, size: 10, delay: 0.32, color: '#9AB495', kind: 'leaf' },
  { x: -86, y: -64, rotate: 45, size: 6, delay: 0.08, color: '#E2BE7E', kind: 'spark' },
  { x: 92, y: -58, rotate: -45, size: 6, delay: 0.12, color: '#E2BE7E', kind: 'spark' },
  { x: -144, y: 46, rotate: 30, size: 5.5, delay: 0.18, color: '#F3D8A3', kind: 'spark' },
  { x: 146, y: 42, rotate: -30, size: 5.5, delay: 0.2, color: '#F3D8A3', kind: 'spark' },
  { x: -26, y: -96, rotate: 15, size: 5, delay: 0.24, color: '#D4AC6A', kind: 'spark' },
  { x: 30, y: 98, rotate: -20, size: 5, delay: 0.26, color: '#D4AC6A', kind: 'spark' },
];

function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/** Architectural Champagne-Gold Filigree & Blush-Diamond Divider */
const GildedBotanicalDivider: React.FC<{ className?: string }> = ({ className = 'h-6 w-44' }) => (
  <svg viewBox="0 0 180 26" fill="none" className={className} aria-hidden="true">
    <line x1="8" y1="13" x2="68" y2="13" stroke="url(#wcGoldLineL)" strokeWidth="0.9" />
    <line x1="112" y1="13" x2="172" y2="13" stroke="url(#wcGoldLineR)" strokeWidth="0.9" />
    <path
      d="M78 13 C73 8, 66 8, 63 13 C66 18, 73 18, 78 13 Z"
      fill="#ECC1CD"
      fillOpacity="0.65"
      stroke="#C59F64"
      strokeWidth="0.8"
    />
    <path
      d="M102 13 C107 8, 114 8, 117 13 C114 18, 107 18, 102 13 Z"
      fill="#ECC1CD"
      fillOpacity="0.65"
      stroke="#C59F64"
      strokeWidth="0.8"
    />
    <polygon
      points="90,5 96,13 90,21 84,13"
      fill="#FAF2EA"
      stroke="#C59F64"
      strokeWidth="1"
    />
    <circle cx="90" cy="13" r="2" fill="#C59F64" />
    <defs>
      <linearGradient id="wcGoldLineL" x1="8" y1="13" x2="68" y2="13" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#C59F64" stopOpacity="0" />
        <stop offset="100%" stopColor="#C59F64" stopOpacity="0.8" />
      </linearGradient>
      <linearGradient id="wcGoldLineR" x1="112" y1="13" x2="172" y2="13" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#C59F64" stopOpacity="0.8" />
        <stop offset="100%" stopColor="#C59F64" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);

/** Art-Deco Champagne-Gold Corner Flourish for Couture Glass Pavilions */
const GoldCornerFiligree: React.FC<{ position: 'tl' | 'tr' | 'bl' | 'br' }> = ({ position }) => {
  const rot =
    position === 'tl'
      ? ''
      : position === 'tr'
        ? 'scale-x-[-1]'
        : position === 'bl'
          ? 'scale-y-[-1]'
          : 'scale-[-1]';
  const posCls =
    position === 'tl'
      ? 'left-2.5 top-2.5'
      : position === 'tr'
        ? 'right-2.5 top-2.5'
        : position === 'bl'
          ? 'bottom-2.5 left-2.5'
          : 'bottom-2.5 right-2.5';
  return (
    <svg
      viewBox="0 0 36 36"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute ${posCls} h-6 w-6 ${rot} opacity-75`}
    >
      <path d="M2 24 V5 A3 3 0 0 1 5 2 H24" stroke="#C59F64" strokeWidth="1" />
      <path d="M6 16 V7 H16" stroke="#C59F64" strokeWidth="0.7" strokeOpacity="0.65" />
      <polygon points="5,5 8,6.5 5,8 3.5,6.5" fill="#C59F64" />
    </svg>
  );
};

/** One-shot IntersectionObserver reveal (clears transform to 'none' after settling to prevent stacking artifacts) */
const WatercolorReveal: React.FC<{
  children: React.ReactNode;
  disabled?: boolean;
  scrollRootRef?: React.RefObject<HTMLDivElement | null>;
  delayMs?: number;
  className?: string;
}> = ({ children, disabled = false, scrollRootRef, delayMs = 0, className = '' }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(disabled);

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
      {
        root: scrollRootRef?.current || null,
        threshold: 0.08,
        rootMargin: '0px 0px -28px 0px',
      }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [disabled, scrollRootRef]);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : 'translate3d(0, 18px, 0)',
        transition: disabled
          ? 'none'
          : `opacity 680ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 720ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
        willChange: visible ? 'auto' : 'opacity, transform',
      }}
      className={className}
    >
      {children}
    </div>
  );
};

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

function computeCountdown(iso: string): CountdownParts {
  const target = new Date(iso).getTime();
  const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());
  return {
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
  };
}

function parseCalendarParts(iso: string, fallbackDisplayDate?: string) {
  const fromDisplay = parseVietnameseDateToYmd(fallbackDisplayDate);
  const parsed = extractYmdHmFromIso(iso, fromDisplay || '2026-10-30', '18:00');
  const { year, month, day, weekdayUpper, weekdayTitle } = parsed;

  const firstDay = new Date(year, month - 1, 1);
  const leadingBlanks = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);

  return {
    year,
    month,
    day,
    dayPadded: String(day).padStart(2, '0'),
    monthPadded: String(month).padStart(2, '0'),
    weekdayUpper,
    weekdayTitle,
    cells,
  };
}

export const WatercolorAltarCanopyView: React.FC<WatercolorAltarCanopyViewProps> = ({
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
  const reducedMotion = usePrefersReducedMotion();

  const isEditing = Boolean(
    isPreview && (blockControls?.enabled || canvasOverlay?.interactive || subElementControls?.enabled)
  );
  const cardRootRef = useRef<HTMLDivElement | null>(null);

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

  const autoTextSyncKey = `watercolor-altar-v2|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // ============================================================================
  // PHA 0 OPENING STATE:
  // "FROSTED ROSE-QUARTZ CONSERVATORY ARCH DOORS & PEARL MONOGRAM CLASP"
  // 'sealed' -> 'unclasp' (0–460ms: pearl brooch glows, silk tassel unties)
  //          -> 'swing-doors' (460–2180ms: twin 3D frosted cathedral glass doors swing open + 18 petals/sparks)
  //          -> 'dissolve' (2180–3380ms: silky sunbeam dissolve onto pre-mounted Couture Hero)
  //          -> 'open'
  // ============================================================================
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;
  const [gatePhase, setGatePhase] = useState<
    'sealed' | 'unclasp' | 'swing-doors' | 'dissolve' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      setGatePhase('open');
    } else {
      clearOpenTimers();
      setGatePhase('sealed');
    }
  }, [isOpen, clearOpenTimers]);

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      setGatePhase('sealed');
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearOpenTimers]);

  // Lock wheel/touch scroll while sealed WITHOUT changing body overflow (0px desktop jolt!)
  useEffect(() => {
    if (isOpen || isMobileFrame || typeof window === 'undefined') return;
    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventKeyScroll = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
        }
      }
    };
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventKeyScroll, { passive: false });
    return () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventKeyScroll);
    };
  }, [isOpen, isMobileFrame]);

  // Fonts
  const customScriptFontId = card.customDesign?.scriptFontFamily || card.customDesign?.fontFamily;
  const customBodyFontId = card.customDesign?.bodyFontFamily;
  useEffect(() => {
    ensureCardFontLoaded(customScriptFontId);
    ensureCardFontLoaded(customBodyFontId);
  }, [customScriptFontId, customBodyFontId]);

  const resolvedScriptFont =
    resolveCardFontCss(customScriptFontId) ||
    '"Dancing Script", "Great Vibes", "Playfair Display", cursive';
  const resolvedHeadingFont =
    resolveCardFontCss(customBodyFontId) ||
    '"Cormorant Garamond", "Playfair Display", Georgia, serif';
  const resolvedBodyFont = '"Be Vietnam Pro", system-ui, -apple-system, sans-serif';
  const fontSizeScale = card.customDesign?.fontSizeScale ?? 1;

  // Countdown
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdown(card.targetIsoDate)
  );
  useEffect(() => {
    setCountdown(computeCountdown(card.targetIsoDate));
    const id = window.setInterval(() => {
      setCountdown(computeCountdown(card.targetIsoDate));
    }, 1000);
    return () => window.clearInterval(id);
  }, [card.targetIsoDate]);

  // Music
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
      if (!isPreview) {
        musicPlayer.stop();
      }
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

  useEffect(() => {
    if (!isPreview) {
      void syncCardFeedback(card.slug);
    }
  }, [card.slug, isPreview, syncCardFeedback]);

  // Modals & Lightbox (QR remains 100% concealed inside the blush-silk clutch until tapped!)
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Auto-scroll
  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 900,
  });

  // RSVP & Guestbook
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpWish, setRsvpWish] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpDone, setRsvpDone] = useState(false);
  const hasSubmittedRsvpRef = useRef(false);
  const lastSubmitAtRef = useRef(0);

  const wishes = getWishesBySlug(card.slug);
  const dateParts = useMemo(
    () => parseCalendarParts(card.targetIsoDate, card.weddingDateDisplay),
    [card.targetIsoDate, card.weddingDateDisplay]
  );
  const timelineItems = useMemo(
    () => (card.timeline && card.timeline.length > 0 ? card.timeline : DEFAULT_WEDDING_TIMELINE),
    [card.timeline]
  );

  const primaryEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
  const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || 'Minh Quân';
  const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || 'Khánh Linh';
  const groomInitial = groomShort.charAt(0).toUpperCase() || 'M';
  const brideInitial = brideShort.charAt(0).toUpperCase() || 'K';
  const timeFormatted = formatViTimeLabel(
    card.weddingTimeDisplay || primaryEvent?.time || '18:00',
    'colon'
  );

  // Resolve a real couple photo for the Hero cameo arch (avoid repeating the watercolor aisle drawing inside the cameo)
  const heroPortraitPhoto = useMemo(() => {
    const rawHero = card.heroPhotoUrl || '';
    if (rawHero && !rawHero.includes('watercolor-ceremony-aisle')) {
      return rawHero;
    }
    const firstGal = card.gallery?.find((g) => g && !g.includes('watercolor-ceremony-aisle'));
    return firstGal || DEFAULT_COUPLE_PORTRAIT;
  }, [card.heroPhotoUrl, card.gallery]);

  const galleryPhotos = useMemo(() => {
    const base = Array.isArray(card.gallery) ? card.gallery.filter(Boolean) : [];
    return base.length > 0 ? base : [heroPortraitPhoto];
  }, [card.gallery, heroPortraitPhoto]);

  const hiddenSections = useMemo(
    () => new Set<CardSectionKey>(card.customDesign?.hiddenSections || []),
    [card.customDesign?.hiddenSections]
  );

  const setOpenState = useCallback(
    (next: boolean) => {
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(next);
      }
      onEnvelopeOpenChange?.(next);
    },
    [envelopeOpenExternal, onEnvelopeOpenChange]
  );

  const handleOpenConservatoryGate = useCallback(() => {
    if (gatePhase !== 'sealed' || isOpen) return;
    clearOpenTimers();

    // Synchronous user-gesture audio start (iOS Safari / Android Chrome autoplay compliant)
    if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
      musicPlayer.start(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }

    if (!isMobileFrame && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    } else if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    }

    if (reducedMotion) {
      setGatePhase('dissolve');
      const tReduced = window.setTimeout(() => {
        setGatePhase('open');
        setOpenState(true);
      }, 280);
      openTimersRef.current = [tReduced];
      return;
    }

    // Beat 1 (0–460ms): Pearl monogram clasp glows & blush silk tassel unties
    setGatePhase('unclasp');

    // Beat 2 (460–2180ms): Twin 3D frosted cathedral glass doors swing open outward
    const tSwing = window.setTimeout(() => {
      setGatePhase('swing-doors');
    }, 460);

    // Beat 3 (2180–3380ms): Silky morning sunbeam dissolve into the Couture Hero
    const tDissolve = window.setTimeout(() => {
      setGatePhase('dissolve');
    }, 2180);

    const tDone = window.setTimeout(() => {
      setGatePhase('open');
      setOpenState(true);
    }, 3380);

    openTimersRef.current = [tSwing, tDissolve, tDone];
  }, [
    gatePhase,
    isOpen,
    clearOpenTimers,
    isPreview,
    card.music?.enabled,
    musicSpec,
    isMobileFrame,
    scrollContainerRef,
    reducedMotion,
    setOpenState,
  ]);

  const handleReplayOpening = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      clearOpenTimers();
      setGatePhase('sealed');
      setOpenState(false);
    }, 260);
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      musicPlayer.stop();
    } else if (musicSpec.source !== 'spotify') {
      musicPlayer.start(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('Vui lòng nhập họ và tên của bạn nhé.');
      return;
    }
    if (Date.now() - lastSubmitAtRef.current < 5000) {
      setRsvpError('Bạn vừa gửi xong, vui lòng đợi vài giây nếu muốn gửi tiếp.');
      return;
    }
    const cleanWish = rsvpWish.trim();
    if (hasSubmittedRsvpRef.current && !cleanWish) {
      setRsvpError('Vui lòng viết thêm lời chúc bạn muốn gửi!');
      return;
    }

    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      if (!hasSubmittedRsvpRef.current) {
        await submitRsvp({
          slug: card.slug,
          guestName: cleanName,
          phone: rsvpPhone.trim(),
          status: rsvpStatus,
          guestCount: rsvpStatus === 'attending' ? Math.max(1, Math.min(20, rsvpCount)) : 0,
          side: rsvpSide,
          note: cleanWish,
        });
        hasSubmittedRsvpRef.current = true;
      }
      if (cleanWish) {
        await submitWish({
          slug: card.slug,
          authorName: cleanName,
          relationship: rsvpSide === 'groom' ? 'Khách Nhà Trai' : 'Khách Nhà Gái',
          message: cleanWish,
        });
      }
      lastSubmitAtRef.current = Date.now();
      setRsvpDone(true);
      setRsvpWish('');
    } catch (err) {
      setRsvpError(
        err instanceof Error
          ? err.message
          : 'Không thể gửi lúc này, bạn vui lòng thử lại sau nhé.'
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const calendarPayload = useMemo(
    () => ({
      title: `Lễ Thành Hôn ${groomShort} & ${brideShort}`,
      targetIsoDate: card.targetIsoDate,
      eventTime: primaryEvent?.time || card.weddingTimeDisplay,
      venueName: primaryEvent?.venueName || 'Sảnh Vườn Hồng Lễ Đường',
      address: primaryEvent?.address || '',
    }),
    [groomShort, brideShort, card.targetIsoDate, card.weddingTimeDisplay, primaryEvent]
  );

  const SECTION_LABELS: Record<CardSectionKey, string> = {
    couple: 'Gia đình hai bên',
    countdown: 'Lịch & Đếm ngược',
    story: 'Chuyện tình yêu',
    events: 'Chương trình hôn lễ',
    gallery: 'Album ảnh cưới',
    rsvp: 'Xác nhận & Lời chúc',
    gift: 'Tráp thư mừng cưới',
  };

  const renderSection = (key: CardSectionKey, content: React.ReactNode) => {
    if (hiddenSections.has(key)) return null;
    if (blockControls?.enabled) {
      return (
        <InteractiveSectionBlock
          key={key}
          blockId={key}
          label={SECTION_LABELS[key]}
          transform={card.customDesign?.sectionTransforms?.[key]}
          controls={blockControls}
          allowReorder={false}
        >
          {content}
        </InteractiveSectionBlock>
      );
    }
    return <React.Fragment key={key}>{content}</React.Fragment>;
  };

  const isUnclasping = gatePhase !== 'sealed';
  const isSwingingDoors = gatePhase === 'swing-doors' || gatePhase === 'dissolve';
  const isDissolving = gatePhase === 'dissolve';

  return (
    <div
      style={{
        fontFamily: resolvedBodyFont,
        ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
        background: isMobileFrame
          ? '#FBF6F3'
          : 'linear-gradient(145deg, #EDE3DD 0%, #E5ECE5 50%, #F0E4DF 100%)',
      }}
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden'
            : 'min-h-full'
          : 'min-h-[100dvh] sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN SEAMLESS CHAMPAGNE-BLUSH RAW-SILK COUTURE SHEET (Pre-mounted = 0px desktop jolt!) */}
      <div
        ref={cardRootRef}
        style={{
          background:
            'linear-gradient(180deg, #FDF9F6 0%, #F9EFEA 22%, #F4F7F2 48%, #FAF0EB 76%, #FDF9F6 100%)',
          color: '#253627',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[30px] sm:shadow-[0_36px_96px_-26px_rgba(52,38,34,0.28)] sm:ring-1 sm:ring-[#D7BE9C]/65'
        }`}
      >
        {/* Continuous Woven Raw-Silk Micro-Grain + Diagonal Golden-Hour Conservatory Glow */}
        <div
          aria-hidden="true"
          style={{ backgroundImage: RAW_SILK_TEXTURE_URI, backgroundRepeat: 'repeat' }}
          className="pointer-events-none absolute inset-0 z-0 opacity-85"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 90% 420px at 85% 8%, rgba(235,193,205,0.26) 0%, transparent 68%), radial-gradient(ellipse 85% 460px at 12% 38%, rgba(197,159,100,0.14) 0%, transparent 66%), radial-gradient(ellipse 88% 420px at 88% 72%, rgba(235,193,205,0.22) 0%, transparent 68%)',
          }}
          className="pointer-events-none absolute inset-0 z-0"
        />

        {/* Continuous Outer Architectural Champagne-Gold Filigree Rail */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-[2] rounded-[22px] border border-[#C8A46B]/38"
        />

        {/* Ambient Floating Champagne-Rose Botanical Watermarks along the Seamless Monolith */}
        <img
          src={CHAMPAGNE_ROSE_CORNER_ART}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute -right-14 top-[31%] z-[1] w-56 rotate-90 opacity-[0.16]"
        />
        <img
          src={CHAMPAGNE_ROSE_CORNER_ART}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute -left-14 top-[62%] z-[1] w-56 -rotate-90 opacity-[0.16]"
        />
        <img
          src={CHAMPAGNE_ROSE_CORNER_ART}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute -right-12 bottom-[11%] z-[1] w-52 rotate-180 opacity-[0.15]"
        />

        {/* Studio Direct Text Edit Layer */}
        <UniversalTextEditLayer
          rootRef={cardRootRef}
          controls={
            isOpen && isEditing
              ? resolvedSubControls
              : { ...resolvedSubControls, enabled: false }
          }
          syncKey={autoTextSyncKey}
        />

        {/* ========================================================================
            PHA 0 — FROSTED ROSE-QUARTZ CONSERVATORY ARCH DOORS & PEARL CLASP
            3D Cathedral Glass French Doors with Champagne-Gold Mullions swinging open!
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden sm:px-4 sm:py-6'
            }
            style={{
              pointerEvents: isUnclasping ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Mở cổng vòm kính sương lễ đường hoa hồng"
              onClick={handleOpenConservatoryGate}
              style={{
                background:
                  'linear-gradient(180deg, #FDF9F6 0%, #F9EFEA 46%, #F4F7F2 100%)',
                opacity: isDissolving ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 260ms ease-out'
                  : 'opacity 1050ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-[30px] sm:shadow-[0_36px_96px_-26px_rgba(52,38,34,0.32)] sm:ring-1 sm:ring-[#D7BE9C]/75'
              }`}
            >
              {/* Raw Silk Grain & Morning Sunbeam Diagonal Wash */}
              <div
                aria-hidden="true"
                style={{ backgroundImage: RAW_SILK_TEXTURE_URI }}
                className="pointer-events-none absolute inset-0 opacity-80"
              />
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(125deg, rgba(255,255,255,0.72) 0%, rgba(246,216,225,0.22) 38%, transparent 66%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Ambient Floating Champagne Sun Motes */}
              {!reducedMotion && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[6]">
                  {CONSERVATORY_SUN_MOTES.map((m, i) => (
                    <span
                      key={i}
                      style={{
                        left: m.left,
                        top: m.top,
                        width: `${m.size}px`,
                        height: `${m.size}px`,
                        background:
                          'radial-gradient(circle, #FFFDF9 0%, #E5C27F 58%, rgba(229,194,127,0) 100%)',
                        animation: `wcSunMoteFloat ${m.dur}s ease-in-out ${m.delay}s infinite`,
                      }}
                      className="absolute rounded-full opacity-70"
                    />
                  ))}
                </div>
              )}

              {/* Dreamy Ceremony Aisle Glow Behind the Frosted Conservatory Doors */}
              <img
                src={CEREMONY_AISLE_ART}
                alt=""
                aria-hidden="true"
                style={{
                  opacity: isSwingingDoors ? 0.96 : 0.38,
                  transform: isSwingingDoors
                    ? 'translate3d(0, 0, 0) scale(1)'
                    : 'translate3d(0, 18px, 0) scale(0.95)',
                  transition:
                    'opacity 1350ms ease-out, transform 1480ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-x-0 bottom-2 z-[5] w-full object-contain"
              />

              {/* Fixed Gilded Cathedral Arch Outer Conservatory Frame */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-4 bottom-4 top-12 z-[12] rounded-t-[220px] rounded-b-[22px] border border-[#C59F64]/65 shadow-[inset_0_0_0_4px_rgba(255,255,255,0.45)]"
              />

              {/* 3D PERSPECTIVE STAGE FOR TWIN FROSTED ROSE-GLASS FRENCH DOORS */}
              <div
                aria-hidden="true"
                style={{ perspective: '1350px' }}
                className="pointer-events-none absolute inset-x-5 bottom-5 top-14 z-20 flex overflow-hidden rounded-t-[212px] rounded-b-[18px]"
              >
                {/* LEFT FROSTED GLASS CATHEDRAL DOOR */}
                <div
                  style={{
                    transformOrigin: '0% 50%',
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    background:
                      'linear-gradient(135deg, rgba(255,252,250,0.88) 0%, rgba(250,238,236,0.78) 54%, rgba(243,247,241,0.82) 100%)',
                    boxShadow:
                      'inset -12px 0 28px -14px rgba(168,128,92,0.22), 8px 0 24px -12px rgba(45,35,30,0.16)',
                    transform: isSwingingDoors
                      ? 'rotateY(-68deg) translate3d(-6%, 0, 0)'
                      : 'rotateY(0deg) translate3d(0, 0, 0)',
                    opacity: isSwingingDoors ? 0.14 : 1,
                    transition:
                      'transform 1560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 1320ms ease-out',
                    willChange: 'transform, opacity',
                  }}
                  className="relative h-full w-1/2 border-r border-[#C59F64]/70 backdrop-blur-[5px]"
                >
                  {/* Gold Gothic Lattice Mullions */}
                  <div className="absolute inset-2.5 border border-[#C59F64]/40 rounded-tl-[195px]" />
                  <div className="absolute inset-x-2.5 top-[34%] h-px bg-[#C59F64]/35" />
                  <div className="absolute inset-x-2.5 top-[66%] h-px bg-[#C59F64]/35" />
                  <div className="absolute inset-y-6 left-1/2 w-px bg-[#C59F64]/25" />
                  {/* Frosted Glass Diagonal Shimmer */}
                  <div
                    style={{
                      background:
                        'linear-gradient(115deg, transparent 20%, rgba(255,255,255,0.65) 46%, transparent 72%)',
                    }}
                    className="absolute inset-0"
                  />
                </div>

                {/* RIGHT FROSTED GLASS CATHEDRAL DOOR */}
                <div
                  style={{
                    transformOrigin: '100% 50%',
                    transformStyle: 'preserve-3d',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    background:
                      'linear-gradient(225deg, rgba(255,252,250,0.88) 0%, rgba(250,238,236,0.78) 54%, rgba(243,247,241,0.82) 100%)',
                    boxShadow:
                      'inset 12px 0 28px -14px rgba(168,128,92,0.22), -8px 0 24px -12px rgba(45,35,30,0.16)',
                    transform: isSwingingDoors
                      ? 'rotateY(68deg) translate3d(6%, 0, 0)'
                      : 'rotateY(0deg) translate3d(0, 0, 0)',
                    opacity: isSwingingDoors ? 0.14 : 1,
                    transition:
                      'transform 1560ms cubic-bezier(0.22, 1, 0.36, 1) 45ms, opacity 1320ms ease-out 45ms',
                    willChange: 'transform, opacity',
                  }}
                  className="relative h-full w-1/2 border-l border-[#C59F64]/70 backdrop-blur-[5px]"
                >
                  <div className="absolute inset-2.5 border border-[#C59F64]/40 rounded-tr-[195px]" />
                  <div className="absolute inset-x-2.5 top-[34%] h-px bg-[#C59F64]/35" />
                  <div className="absolute inset-x-2.5 top-[66%] h-px bg-[#C59F64]/35" />
                  <div className="absolute inset-y-6 left-1/2 w-px bg-[#C59F64]/25" />
                  <div
                    style={{
                      background:
                        'linear-gradient(245deg, transparent 20%, rgba(255,255,255,0.6) 48%, transparent 74%)',
                    }}
                    className="absolute inset-0"
                  />
                </div>
              </div>

              {/* Overhead True-Alpha Blush-Rose & Eucalyptus Canopy Crowning the Arch */}
              <img
                src={CANOPY_TOP_ART}
                alt=""
                aria-hidden="true"
                style={{
                  transform: isSwingingDoors
                    ? 'scale(1.06) translate3d(0, -6px, 0)'
                    : 'scale(1)',
                  transition: 'transform 1480ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-x-0 top-0 z-30 w-full object-contain drop-shadow-[0_10px_18px_rgba(68,48,42,0.1)]"
              />

              {/* Warm Golden-Blush Sunburst Blooming as Doors Swing Open */}
              <div
                aria-hidden="true"
                style={{
                  width: '340px',
                  height: '340px',
                  background:
                    'radial-gradient(circle, rgba(255,248,236,0.9) 0%, rgba(244,205,216,0.48) 44%, transparent 72%)',
                  opacity: isUnclasping ? 0.92 : 0,
                  transform: isSwingingDoors
                    ? 'scale(1.45)'
                    : isUnclasping
                      ? 'scale(0.96)'
                      : 'scale(0.5)',
                  transition:
                    'opacity 920ms ease-out, transform 1360ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-[32] rounded-full"
              />

              {/* 18 Blush Petals, Sage Leaves & Champagne Foil Sparks */}
              {isUnclasping && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[36] flex items-center justify-center"
                >
                  {CONSERVATORY_BLOOM_PARTICLES.map((p, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: `${p.size}px`,
                        height:
                          p.kind === 'spark'
                            ? `${p.size}px`
                            : `${Math.round(p.size * 0.64)}px`,
                        backgroundColor: p.color,
                        borderRadius:
                          p.kind === 'spark'
                            ? '2px'
                            : p.kind === 'leaf'
                              ? '80% 10% 80% 10%'
                              : '72% 18% 72% 18%',
                        boxShadow:
                          p.kind === 'spark'
                            ? '0 0 10px rgba(226,190,126,0.85)'
                            : '0 3px 8px rgba(64,46,42,0.12)',
                        animation: `wcConservatoryBloom 1780ms cubic-bezier(0.22, 1, 0.36, 1) ${p.delay}s forwards`,
                        ['--wx' as string]: `${p.x}px`,
                        ['--wy' as string]: `${p.y}px`,
                        ['--wr' as string]: `${p.rotate}deg`,
                        willChange: 'transform, opacity',
                      }}
                      className="absolute opacity-0"
                    />
                  ))}
                </div>
              )}

              {/* Horizontal Blush-Champagne Satin Ribbon Band Across the Glass Doors */}
              <div
                aria-hidden="true"
                style={{
                  transform: isUnclasping ? 'scaleX(0.12)' : 'scaleX(1)',
                  opacity: isUnclasping ? 0 : 0.94,
                  transition:
                    'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease-out',
                  background:
                    'linear-gradient(90deg, rgba(228,184,196,0.22) 0%, rgba(235,196,207,0.78) 32%, rgba(201,162,103,0.68) 50%, rgba(235,196,207,0.78) 68%, rgba(228,184,196,0.22) 100%)',
                }}
                className="pointer-events-none absolute inset-x-6 top-[54%] z-[33] h-[16px] -translate-y-1/2 border-y border-[#C59F64]/50 shadow-xs"
              />

              {/* Center Frosted Cameo Plaque + 3D Pearl-Gold Monogram Brooch & Silk Tassel */}
              <div
                style={{
                  opacity: isSwingingDoors ? 0 : 1,
                  transform: isSwingingDoors
                    ? 'translate3d(0, -16px, 0) scale(0.92)'
                    : isUnclasping
                      ? 'translate3d(0, -4px, 0) scale(1.02)'
                      : 'translate3d(0, 0, 0) scale(1)',
                  transition:
                    'opacity 620ms cubic-bezier(0.22, 1, 0.36, 1), transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="relative z-40 flex max-w-[332px] flex-col items-center px-5 pt-14 text-center"
              >
                {/* Frosted Pearl Nameplate */}
                <div
                  style={{
                    background:
                      'linear-gradient(165deg, rgba(255,254,252,0.92) 0%, rgba(251,242,238,0.88) 100%)',
                    boxShadow:
                      '0 22px 48px -20px rgba(68,48,42,0.24), inset 0 0 0 1px rgba(197,159,100,0.42)',
                  }}
                  className="w-full rounded-[26px] px-6 py-5 backdrop-blur-md"
                >
                  {guestName && (
                    <p className="mb-2.5 inline-block rounded-full border border-[#DFC6A2]/80 bg-[#FDF8F4] px-3.5 py-0.5 text-[10.5px] font-medium tracking-[0.12em] text-[#5B4636]">
                      Kính mời: <strong className="font-semibold text-[#243626]">{guestName}</strong>
                    </p>
                  )}

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10.5px] font-semibold uppercase tracking-[0.34em] text-[#8E6F43]"
                  >
                    THE WEDDING OF
                  </p>

                  <div
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1.5 flex flex-col items-center text-[40px] leading-[0.98] text-[#243626]"
                  >
                    <span className="-translate-x-2">
                      {groomShort}{' '}
                      <span className="text-[26px] text-[#B88852]">&amp;</span>
                    </span>
                    <span className="translate-x-3">{brideShort}</span>
                  </div>

                  <div className="mx-auto my-2.5 h-px w-20 bg-gradient-to-r from-transparent via-[#C59F64] to-transparent" />

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11.5px] font-semibold uppercase tracking-[0.26em] text-[#5E6E5B]"
                  >
                    {dateParts.dayPadded} • {dateParts.monthPadded} • {dateParts.year}
                  </p>
                </div>

                {/* 3D Mother-of-Pearl & Champagne-Gold Monogram Brooch Trigger + Silk Tassel */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenConservatoryGate();
                  }}
                  aria-label="Chạm mở khóa ngọc trai và cửa kính lễ đường"
                  className="group relative -mt-4 flex cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C59F64]"
                >
                  {/* Gold Brooch Outer Bezel + 4 Compass Pearls */}
                  <span
                    style={{
                      background:
                        'conic-gradient(from 40deg, #B58C4F, #F3DFB4, #C59F64, #FFF5DC, #A77E43, #E8CB92, #B58C4F)',
                      boxShadow:
                        '0 16px 32px -10px rgba(96,68,42,0.42), 0 0 0 3px rgba(255,255,255,0.85)',
                    }}
                    className="relative flex h-[78px] w-[78px] items-center justify-center rounded-full p-[3px] transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                  >
                    {/* Inner Blush Mother-of-Pearl Cabochon */}
                    <span
                      style={{
                        background:
                          'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #FBF0F3 46%, #EAD0D8 82%, #D7B3BF 100%)',
                        boxShadow: 'inset 0 2px 6px rgba(255,255,255,0.95)',
                      }}
                      className="flex h-full w-full flex-col items-center justify-center rounded-full border border-[#C59F64]/60"
                    >
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[17px] font-semibold tracking-[0.06em] text-[#7D5E34]"
                      >
                        {groomInitial}
                        <span className="mx-0.5 text-[12px] text-[#C27D92]">&amp;</span>
                        {brideInitial}
                      </span>
                    </span>

                    {/* 4 Tiny 3D Seed Pearls on Bezel */}
                    <span className="absolute -top-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-gradient-to-br from-white via-[#FBF4EA] to-[#CBB99E] shadow-xs" />
                    <span className="absolute -bottom-1 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rounded-full bg-gradient-to-br from-white via-[#FBF4EA] to-[#CBB99E] shadow-xs" />
                    <span className="absolute -left-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-gradient-to-br from-white via-[#FBF4EA] to-[#CBB99E] shadow-xs" />
                    <span className="absolute -right-1 top-1/2 h-2.5 w-2.5 -translate-y-1/2 rounded-full bg-gradient-to-br from-white via-[#FBF4EA] to-[#CBB99E] shadow-xs" />
                  </span>

                  {/* Delicate Hanging Golden-Blush Silk Tassel */}
                  <svg
                    viewBox="0 0 36 34"
                    fill="none"
                    aria-hidden="true"
                    style={{
                      transform: isUnclasping ? 'translateY(10px) scaleY(0.7)' : 'none',
                      opacity: isUnclasping ? 0 : 1,
                      transition: 'transform 420ms ease-out, opacity 380ms ease-out',
                    }}
                    className="-mt-0.5 h-7 w-7"
                  >
                    <circle cx="18" cy="5" r="3" fill="#C59F64" />
                    <path
                      d="M15 8 C13 18, 11 25, 10 32 M18 8 V33 M21 8 C23 18, 25 25, 26 32 M16.5 8 C15.5 19, 14.5 26, 14 32.5 M19.5 8 C20.5 19, 21.5 26, 22 32.5"
                      stroke="#C59F64"
                      strokeWidth="1"
                      strokeLinecap="round"
                    />
                  </svg>

                  <span className="mt-1.5 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#C59F64]/75 bg-white/95 px-5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#3A4D39] shadow-sm transition group-hover:border-[#3A4D39] group-hover:bg-[#3A4D39] group-hover:text-[#FAF3EB]">
                    <Sparkles className="h-3.5 w-3.5 text-[#C59F64]" />
                    <span>Chạm Mở Lễ Đường Hoa</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN COUTURE WEDDING INVITATION BODY
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative z-10 pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — HERO COUTURE CATHEDRAL ARCH POSTER
              Stepped Double Champagne-Gold Cathedral Arch + Overhead Blush-Rose Canopy +
              Gilded Monogram + Calligraphy Names + Arched Couple Portrait Cameo +
              3-Column Editorial Schedule Plinth + Watercolor Ceremony Aisle Panorama
             -------------------------------------------------------------------- */}
          <section className="relative flex w-full flex-col justify-between overflow-hidden pt-0">
            {/* Studio Freeform Canvas Elements Layer */}
            {canvasOverlay && (
              <CanvasElementsLayer
                elements={card.customDesign?.canvasElements || []}
                interactive={canvasOverlay.interactive}
                selectedId={canvasOverlay.selectedId}
                onSelect={canvasOverlay.onSelect}
                onLongPressActivate={canvasOverlay.onLongPressActivate}
                onMoveElement={canvasOverlay.onMoveElement}
                onResizeElement={canvasOverlay.onResizeElement}
                onUpdateElement={canvasOverlay.onUpdateElement}
                onDuplicateElement={canvasOverlay.onDuplicateElement}
                onDropNewElement={canvasOverlay.onDropNewElement}
                onDeleteElement={canvasOverlay.onDeleteElement}
              />
            )}

            {/* Stepped Double Champagne-Gold Cathedral Arch Framing the Entire Hero */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-4 bottom-8 top-14 z-[4] rounded-t-[220px] rounded-b-[24px] border border-[#C59F64]/65"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[22px] bottom-10 top-[62px] z-[4] rounded-t-[214px] rounded-b-[20px] border border-[#C59F64]/32"
            />

            {/* Overhead True-Alpha Blush-Rose & Eucalyptus Canopy */}
            <div className="pointer-events-none relative z-10 w-full">
              <img
                src={CANOPY_TOP_ART}
                alt=""
                aria-hidden="true"
                className="w-full object-contain drop-shadow-[0_10px_20px_rgba(74,50,45,0.08)]"
              />
            </div>

            {/* Center Haute-Couture Calligraphy, Cameo Portrait & Schedule Block */}
            <div className="relative z-20 -mt-20 flex flex-col items-center px-6 text-center sm:-mt-24">
              {guestName && (
                <p className="mb-2.5 rounded-full border border-[#D8BE98]/85 bg-white/90 px-4 py-1 text-[10.5px] font-medium tracking-[0.14em] text-[#5B4737] shadow-2xs backdrop-blur-xs">
                  Trân trọng kính mời:{' '}
                  <strong className="font-semibold text-[#243626]">{guestName}</strong>
                </p>
              )}

              {/* Champagne-Gold Monogram Crest */}
              <div className="flex h-11 w-11 items-center justify-center rounded-full border border-[#C59F64]/75 bg-white/85 shadow-[0_6px_18px_-6px_rgba(168,128,76,0.35)]">
                <span
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[13px] font-semibold tracking-wider text-[#8C6C3E]"
                >
                  {groomInitial}&amp;{brideInitial}
                </span>
              </div>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-2.5 text-[10.5px] font-semibold uppercase tracking-[0.34em] text-[#7D633B]"
              >
                THE WEDDING OF • LỄ THÀNH HÔN
              </p>

              {/* Diagonal Stacked Signature Calligraphy Couple Names */}
              <h1
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-2.5 flex flex-col items-center text-[46px] font-normal leading-[0.96] text-[#223523] drop-shadow-[0_2px_10px_rgba(255,255,255,0.8)] sm:text-[52px]"
              >
                <span className="-translate-x-3">
                  {groomShort}{' '}
                  <span className="ml-1 text-[30px] text-[#B8894F]">&amp;</span>
                </span>
                <span className="mt-1 translate-x-4">{brideShort}</span>
              </h1>

              {/* Arched Couple Portrait Cameo Window with Double Gold Rim */}
              <div className="relative mt-5 flex flex-col items-center">
                <div
                  onClick={isEditing ? () => onSelectImageAsset?.('hero') : undefined}
                  className={`group relative h-[204px] w-[158px] rounded-t-[999px] rounded-b-[20px] border border-[#C59F64] bg-white/90 p-1.5 shadow-[0_20px_44px_-18px_rgba(58,44,38,0.32)] ${
                    isEditing ? 'cursor-pointer ring-2 ring-[#C59F64]/45' : ''
                  }`}
                >
                  <div className="h-full w-full overflow-hidden rounded-t-[999px] rounded-b-[14px]">
                    <img
                      src={heroPortraitPhoto}
                      alt={`${groomShort} & ${brideShort}`}
                      className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-105"
                    />
                  </div>
                  {isEditing && onSelectImageAsset && (
                    <span className="absolute right-2.5 top-3 rounded-full bg-white/95 p-1.5 text-[#7D5E34] shadow-sm">
                      <Camera className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>

                {/* Overlapping Champagne Date Ribbon Pill */}
                <span
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="-mt-3.5 relative z-10 inline-flex items-center gap-2 rounded-full border border-[#C59F64]/80 bg-[#FFFDFB] px-4 py-1 text-[11.5px] font-semibold tracking-[0.22em] text-[#354935] shadow-sm"
                >
                  <span>{dateParts.dayPadded}</span>
                  <span className="text-[#C59F64]">•</span>
                  <span>{dateParts.monthPadded}</span>
                  <span className="text-[#C59F64]">•</span>
                  <span>{dateParts.year}</span>
                </span>
              </div>

              {/* Architectural 3-Column Editorial Date / Time / Venue Strip */}
              <div
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-5 grid w-full max-w-[356px] grid-cols-3 items-center rounded-2xl border border-[#DFC9A8]/75 bg-white/76 px-2.5 py-3 shadow-[0_12px_28px_-18px_rgba(74,56,42,0.22)] backdrop-blur-xs"
              >
                <div className="px-1">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#8E6F43]">
                    {dateParts.weekdayUpper}
                  </p>
                  <p className="mt-0.5 text-[22px] font-bold leading-none text-[#243626]">
                    {dateParts.dayPadded}
                  </p>
                  <p className="mt-0.5 text-[9.5px] font-medium uppercase tracking-[0.14em] text-[#5B6D59]">
                    THÁNG {dateParts.monthPadded}
                  </p>
                </div>

                <div className="border-x border-[#DFC9A8]/80 px-1.5">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#8E6F43]">
                    KHAI TIỆC
                  </p>
                  <p className="mt-1 text-[16px] font-bold leading-none text-[#243626]">
                    {timeFormatted}
                  </p>
                  <p className="mt-1 text-[9.5px] font-medium tracking-[0.12em] text-[#5B6D59]">
                    NĂM {dateParts.year}
                  </p>
                </div>

                <div className="px-1">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#B57388]">
                    ĐỊA ĐIỂM
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[10.5px] font-bold uppercase leading-snug text-[#243626]">
                    {primaryEvent?.venueName || 'Sảnh Vườn Hồng'}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom True-Alpha Watercolor Ceremony Aisle Panorama */}
            <div className="relative z-10 mt-2 w-full">
              <img
                src={CEREMONY_AISLE_ART}
                alt={`Lễ đường hoa hồng ${groomShort} & ${brideShort}`}
                className="w-full object-contain drop-shadow-[0_12px_22px_rgba(62,48,42,0.08)]"
              />
            </div>
          </section>

          {/* Gilded Botanical Filigree Divider */}
          <div className="flex justify-center py-2">
            <GildedBotanicalDivider />
          </div>

          {/* --------------------------------------------------------------------
              KHỐI 2 — GIA ĐÌNH HAI BÊN & CHÂN DUNG VÒM KÉP SO LE HIỆN ĐẠI
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-5">
                <div
                  style={{
                    background:
                      'linear-gradient(165deg, rgba(255,253,251,0.84) 0%, rgba(251,243,239,0.78) 100%)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border border-[#DFC9A8]/80 px-5 py-7 text-center shadow-[0_20px_48px_-28px_rgba(58,44,38,0.22)] backdrop-blur-xs"
                >
                  <GoldCornerFiligree position="tl" />
                  <GoldCornerFiligree position="tr" />
                  <GoldCornerFiligree position="bl" />
                  <GoldCornerFiligree position="br" />

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6F43]"
                  >
                    Together With Our Families
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#243626]"
                  >
                    Gia Đình Hai Bên
                  </h2>

                  <div className="relative mt-5 grid grid-cols-2 gap-3 border-y border-[#E6D6BE]/80 py-5">
                    <div className="flex flex-col items-center px-1">
                      <span className="rounded-full border border-[#D8C29D]/70 bg-[#FAF5EE] px-3 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#7D6138]">
                        Nhà Trai
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2.5 text-[14.5px] font-bold leading-snug text-[#243626]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14.5px] font-bold leading-snug text-[#243626]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#5E6D5C]">
                        {card.groom.familyAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-center border-l border-[#E6D6BE]/80 px-1">
                      <span className="rounded-full border border-[#E8C5D0]/80 bg-[#FDF6F8] px-3 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#A85F75]">
                        Nhà Gái
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2.5 text-[14.5px] font-bold leading-snug text-[#243626]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14.5px] font-bold leading-snug text-[#243626]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#5E6D5C]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Staggered Asymmetric Double-Arch Couture Couple Portraits */}
                  <div className="mt-6 grid grid-cols-2 items-start gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                        className={`group relative aspect-[3/3.9] w-full overflow-hidden rounded-t-[999px] rounded-b-[16px] border border-[#C59F64]/85 bg-white p-1.5 shadow-[0_14px_30px_-16px_rgba(42,58,42,0.28)] ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.groom.avatarUrl || heroPortraitPhoto}
                          alt={card.groom.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-t-[999px] rounded-b-[11px] object-cover object-top transition duration-500 group-hover:scale-104"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2 top-2.5 rounded-full bg-white/95 p-1 text-[#3A5138] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#7D6138]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[24px] leading-tight text-[#243626]"
                      >
                        {card.groom.fullName}
                      </p>
                    </div>

                    <div className="mt-4 flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                        className={`group relative aspect-[3/3.9] w-full overflow-hidden rounded-t-[999px] rounded-b-[16px] border border-[#DDA5B6] bg-white p-1.5 shadow-[0_14px_30px_-16px_rgba(148,88,106,0.28)] ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.bride.avatarUrl || heroPortraitPhoto}
                          alt={card.bride.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-t-[999px] rounded-b-[11px] object-cover object-top transition duration-500 group-hover:scale-104"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2 top-2.5 rounded-full bg-white/95 p-1 text-[#A45C72] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[9.5px] font-semibold uppercase tracking-[0.24em] text-[#A85F75]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[24px] leading-tight text-[#243626]"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH PHA LÊ ÁNH KIM & ĐỒNG HỒ ĐẾM NGƯỢC VÒM
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 py-6 text-center">
                {/* Editorial Giant Outlined Champagne-Gold Date Watermark */}
                <div
                  aria-hidden="true"
                  style={{
                    fontFamily: resolvedHeadingFont,
                    WebkitTextStroke: '1px rgba(197,159,100,0.24)',
                    color: 'transparent',
                  }}
                  className="pointer-events-none select-none text-[64px] font-bold leading-none tracking-[0.12em]"
                >
                  {dateParts.dayPadded}.{dateParts.monthPadded}
                </div>

                <div className="-mt-6 relative z-10">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6F43]"
                  >
                    Save The Date
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-0.5 text-[35px] leading-tight text-[#243626]"
                  >
                    Ngày Chung Đôi
                  </h2>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[14.5px] font-semibold text-[#3F533E]"
                  >
                    {card.weddingDateDisplay}
                  </p>
                  {card.lunarDateDisplay && (
                    <p className="mt-0.5 text-[11.5px] italic text-[#7B6B58]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}
                </div>

                {/* Frosted Pearl-Silk Calendar Pavilion */}
                <div
                  style={{
                    background:
                      'linear-gradient(165deg, rgba(255,253,251,0.88) 0%, rgba(251,243,239,0.82) 100%)',
                  }}
                  className="relative mt-5 overflow-hidden rounded-[24px] border border-[#DFC9A8]/85 px-4 py-5 shadow-[0_18px_42px_-26px_rgba(58,44,38,0.22)] backdrop-blur-xs"
                >
                  <div className="flex items-center justify-between border-b border-[#E7D8C3] pb-3 px-2">
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-sm font-bold uppercase tracking-[0.24em] text-[#243626]"
                    >
                      THÁNG {dateParts.monthPadded}
                    </span>
                    <Heart className="h-3.5 w-3.5 fill-[#E5A7B9] text-[#C59F64]" />
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-sm font-semibold tracking-[0.22em] text-[#8E6F43]"
                    >
                      {dateParts.year}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-7 gap-1 text-[10.5px] font-semibold text-[#8A7559]">
                    {WEEKDAYS_VI.map((wd) => (
                      <div key={wd} className="py-1">
                        {wd}
                      </div>
                    ))}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-y-1.5 text-[12.5px]">
                    {dateParts.cells.map((dayNum, idx) => {
                      const isWeddingDay = dayNum === dateParts.day;
                      if (!dayNum) return <div key={`blank-${idx}`} />;
                      return (
                        <button
                          key={dayNum}
                          type="button"
                          disabled={!isEditing || !onCalendarDateChange}
                          onClick={() => {
                            if (isEditing && onCalendarDateChange) {
                              onCalendarDateChange({
                                year: dateParts.year,
                                month: dateParts.month,
                                day: dayNum,
                              });
                            }
                          }}
                          className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full transition ${
                            isWeddingDay
                              ? 'bg-gradient-to-br from-[#D6899F] to-[#B76880] font-bold text-white ring-2 ring-[#C59F64]/65 ring-offset-1 shadow-[0_6px_16px_-4px_rgba(183,104,128,0.6)]'
                              : isEditing && onCalendarDateChange
                                ? 'cursor-pointer text-[#344634] hover:bg-[#F3EAE2]'
                                : 'cursor-default text-[#344634]'
                          }`}
                        >
                          <span>{dayNum}</span>
                          {isWeddingDay && (
                            <Heart className="absolute -right-1 -top-1 h-3 w-3 fill-[#C59F64] text-white" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4 Sculpted Arch-Pill Couture Countdown Dials */}
                <div className="mt-5 grid grid-cols-4 gap-2.5">
                  {[
                    { value: countdown.days, label: 'Ngày' },
                    { value: countdown.hours, label: 'Giờ' },
                    { value: countdown.minutes, label: 'Phút' },
                    { value: countdown.seconds, label: 'Giây' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(255,254,252,0.92) 0%, rgba(250,240,235,0.85) 100%)',
                      }}
                      className="relative overflow-hidden rounded-t-[28px] rounded-b-[16px] border border-[#DFC9A8]/85 pb-3 pt-4 shadow-[0_10px_24px_-16px_rgba(68,48,40,0.25)]"
                    >
                      <span className="mx-auto mb-1.5 block h-1 w-1 rotate-45 bg-[#C59F64]" />
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[26px] font-bold leading-none text-[#243626]"
                      >
                        {String(item.value).padStart(2, '0')}
                      </p>
                      <p className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#8E6F43]">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={buildGoogleCalendarUrl(calendarPayload)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#D8C29D] bg-white/90 px-4 py-2 text-[11.5px] font-semibold text-[#354935] shadow-2xs transition hover:border-[#C59F64] hover:bg-[#354935] hover:text-white"
                  >
                    <CalendarPlus className="h-3.5 w-3.5 text-[#C59F64]" />
                    <span>Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(calendarPayload)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#D8C29D] bg-white/90 px-4 py-2 text-[11.5px] font-semibold text-[#354935] shadow-2xs transition hover:border-[#C59F64] hover:bg-[#354935] hover:text-white"
                  >
                    <Download className="h-3.5 w-3.5 text-[#C59F64]" />
                    <span>Lưu lịch (.ics)</span>
                  </button>
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH & LỊCH TRÌNH NGÀY CƯỚI (GILDED VINE TIMELINE)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-5">
                <div
                  style={{
                    background:
                      'linear-gradient(165deg, rgba(255,253,251,0.84) 0%, rgba(250,242,238,0.78) 100%)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border border-[#DFC9A8]/80 px-5 py-7 shadow-[0_18px_44px_-26px_rgba(58,44,38,0.2)] backdrop-blur-xs"
                >
                  <GoldCornerFiligree position="tl" />
                  <GoldCornerFiligree position="tr" />

                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6F43]"
                    >
                      Our Love Story
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[35px] leading-tight text-[#243626]"
                    >
                      {card.loveStoryTitle || 'Bước Chung Một Lối'}
                    </h2>
                    <p className="mt-3 text-[13px] leading-[1.85] text-[#4A5B49]">
                      “{card.loveStoryText}”
                    </p>
                  </div>

                  {timelineItems.length > 0 && (
                    <div className="relative mt-7 space-y-4 pl-6">
                      {/* Champagne Gold Vertical Spine */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-3 left-[9px] top-2 w-px bg-gradient-to-b from-[#C59F64] via-[#DFB2C0] to-[#C59F64]"
                      />

                      {timelineItems.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="relative rounded-2xl border border-[#E7D8C3]/85 bg-white/80 px-4 py-3 shadow-2xs"
                        >
                          {/* Diamond Gold & Blush Node */}
                          <span className="absolute -left-[21px] top-4 flex h-3 w-3 rotate-45 items-center justify-center border border-[#C59F64] bg-[#FDF5F7]">
                            <span className="h-1 w-1 bg-[#C2788E]" />
                          </span>

                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <span className="rounded-full bg-[#FAF2EC] px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.14em] text-[#9E6275]">
                              {item.time}
                            </span>
                          </div>
                          <h3
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="mt-1 text-[16px] font-bold text-[#243626]"
                          >
                            {item.title}
                          </h3>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 5 — CHƯƠNG TRÌNH HÔN LỄ & CHỈ ĐƯỜNG (COUTURE ARCH CEREMONY PASSES)
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6F43]"
                  >
                    Wedding Celebration
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[35px] leading-tight text-[#243626]"
                  >
                    Chương Trình Hôn Lễ
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  {(card.events || []).map((ev, idx) => {
                    const safeMapUrl = sanitizeExternalUrl(ev.mapUrl);
                    return (
                      <div
                        key={ev.id || idx}
                        style={{
                          background:
                            'linear-gradient(165deg, rgba(255,254,252,0.92) 0%, rgba(251,242,238,0.86) 100%)',
                        }}
                        className="relative overflow-hidden rounded-[24px] border border-[#DFC9A8]/90 p-5 text-center shadow-[0_18px_40px_-26px_rgba(58,44,38,0.24)]"
                      >
                        {/* Inner Hairline Frame */}
                        <div className="pointer-events-none absolute inset-2 rounded-[18px] border border-[#C59F64]/28" />

                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E7C9D3] bg-[#FDF6F8] px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#A45D73]">
                          <Sparkles className="h-2.5 w-2.5 text-[#C59F64]" />
                          <span>Sự kiện {String(idx + 1).padStart(2, '0')}</span>
                        </span>

                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="mt-2 text-[20px] font-bold uppercase tracking-[0.14em] text-[#243626]"
                        >
                          {ev.title}
                        </p>

                        <div className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-[#FAF4EC] px-4 py-1 text-[12px] font-semibold text-[#6E5634]">
                          <Clock className="h-3.5 w-3.5 text-[#C59F64]" />
                          <span>{ev.time}</span>
                          <span className="text-[#C59F64]">•</span>
                          <span>{ev.date}</span>
                        </div>

                        {ev.lunarDate && (
                          <p className="mt-1 text-[11px] italic text-[#7B6B58]">
                            ({ev.lunarDate})
                          </p>
                        )}

                        <div className="mx-auto my-3.5 flex items-center justify-center gap-2">
                          <span className="h-px w-12 bg-gradient-to-r from-transparent to-[#C59F64]/70" />
                          <span className="h-1.5 w-1.5 rotate-45 bg-[#C59F64]" />
                          <span className="h-px w-12 bg-gradient-to-l from-transparent to-[#C59F64]/70" />
                        </div>

                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[16px] font-bold text-[#243626]"
                        >
                          {ev.venueName}
                        </p>
                        <p className="mx-auto mt-1 max-w-[300px] text-[12px] leading-relaxed text-[#596857]">
                          {ev.address}
                        </p>

                        {safeMapUrl && (
                          <a
                            href={safeMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="relative z-10 mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#C59F64] bg-[#2D412E] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#FAF3EB] shadow-sm transition hover:bg-[#1F2F20]"
                          >
                            <MapPin className="h-3.5 w-3.5 text-[#E5C27F]" />
                            <span>Xem Bản Đồ Chỉ Đường</span>
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 6 — ALBUM KHOẢNH KHẮC (CATHEDRAL ARCH + STAGGERED FILM GRID)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6F43]"
                  >
                    Editorial Moments
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[35px] leading-tight text-[#243626]"
                  >
                    Album Khoảnh Khắc
                  </h2>
                </div>

                {(() => {
                  const hasLeadPortrait = galleryPhotos.length % 2 === 1;
                  const leadPhoto = hasLeadPortrait ? galleryPhotos[0] : null;
                  const gridPhotos = hasLeadPortrait ? galleryPhotos.slice(1) : galleryPhotos;
                  const getPhotoPosition = (photoUrl: string) => {
                    const f = card.customDesign?.galleryImageFocalPoints?.[photoUrl];
                    return f ? `${f.x}% ${f.y}%` : '50% 22%';
                  };
                  return (
                    <div className="mt-5 space-y-3.5">
                      {leadPhoto && (
                        <button
                          type="button"
                          onClick={() =>
                            isEditing ? onSelectImageAsset?.('gallery:0') : setLightboxIdx(0)
                          }
                          className="group relative block aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-t-[180px] rounded-b-[22px] border border-[#C59F64]/85 bg-white p-2 shadow-[0_20px_46px_-22px_rgba(58,44,38,0.28)]"
                        >
                          <div className="h-full w-full overflow-hidden rounded-t-[172px] rounded-b-[16px]">
                            <img
                              src={leadPhoto}
                              alt="Ảnh cưới nổi bật"
                              loading="lazy"
                              style={{ objectPosition: getPhotoPosition(leadPhoto) }}
                              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                            />
                          </div>
                        </button>
                      )}

                      {gridPhotos.length > 0 && (
                        <div className="grid grid-cols-2 gap-3">
                          {gridPhotos.map((url, offset) => {
                            const realIdx = hasLeadPortrait ? offset + 1 : offset;
                            const isArchAccent = !hasLeadPortrait && (offset === 0 || offset === 3);
                            return (
                              <button
                                key={`${url}-${realIdx}`}
                                type="button"
                                onClick={() =>
                                  isEditing
                                    ? onSelectImageAsset?.(`gallery:${realIdx}`)
                                    : setLightboxIdx(realIdx)
                                }
                                className={`group relative aspect-[3/4] w-full cursor-pointer overflow-hidden border border-[#DFC9A8]/90 bg-white p-1.5 shadow-[0_14px_30px_-18px_rgba(58,44,38,0.22)] ${
                                  isArchAccent
                                    ? 'rounded-t-[90px] rounded-b-[18px]'
                                    : 'rounded-[20px]'
                                }`}
                              >
                                <img
                                  src={url}
                                  alt={`Khoảnh khắc cưới ${realIdx + 1}`}
                                  loading="lazy"
                                  style={{ objectPosition: getPhotoPosition(url) }}
                                  className={`h-full w-full object-cover transition duration-500 group-hover:scale-[1.04] ${
                                    isArchAccent
                                      ? 'rounded-t-[84px] rounded-b-[12px]'
                                      : 'rounded-[14px]'
                                  }`}
                                />
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })()}
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 7 — XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-5">
                <div
                  style={{
                    background:
                      'linear-gradient(165deg, rgba(255,254,252,0.88) 0%, rgba(251,242,238,0.82) 100%)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border border-[#DFC9A8]/85 px-5 py-7 shadow-[0_18px_44px_-26px_rgba(58,44,38,0.22)] backdrop-blur-xs"
                >
                  <GoldCornerFiligree position="tl" />
                  <GoldCornerFiligree position="tr" />

                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6F43]"
                    >
                      Kindly Reply
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[35px] leading-tight text-[#243626]"
                    >
                      Xác Nhận &amp; Lời Chúc
                    </h2>
                    <p className="mt-1.5 text-[12.5px] text-[#5B6A59]">
                      Sự hiện diện của bạn là niềm hạnh phúc trọn vẹn nhất của gia đình!
                    </p>
                  </div>

                  <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-3.5">
                    <input
                      type="text"
                      required
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="Họ và tên của bạn *"
                      className="w-full rounded-xl border border-[#DFC9A8] bg-white/95 px-3.5 py-2.5 text-[13px] text-[#243626] placeholder:text-[#978877] focus:border-[#C59F64] focus:outline-none"
                    />

                    <input
                      type="tel"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder="Số điện thoại (không bắt buộc)"
                      className="w-full rounded-xl border border-[#DFC9A8] bg-white/95 px-3.5 py-2.5 text-[13px] text-[#243626] placeholder:text-[#978877] focus:border-[#C59F64] focus:outline-none"
                    />

                    <div className="grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'groom', label: 'Khách Nhà Trai' },
                          { id: 'bride', label: 'Khách Nhà Gái' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setRsvpSide(opt.id)}
                          className={`min-h-[44px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-semibold transition ${
                            rsvpSide === opt.id
                              ? 'border-[#2D412E] bg-[#2D412E] text-[#FAF3EB]'
                              : 'border-[#DFC9A8] bg-white/90 text-[#465745] hover:bg-[#FAF4EE]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('attending')}
                        className={`min-h-[44px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-semibold transition ${
                          rsvpStatus === 'attending'
                            ? 'border-[#C8778E] bg-gradient-to-r from-[#D4879D] to-[#BC6D84] text-white shadow-xs'
                            : 'border-[#DFC9A8] bg-white/90 text-[#465745] hover:bg-[#FDF6F8]'
                        }`}
                      >
                        Sẽ đến chung vui
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[44px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-semibold transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#7C6D5E] bg-[#7C6D5E] text-white'
                            : 'border-[#DFC9A8] bg-white/90 text-[#465745] hover:bg-[#FAF4EE]'
                        }`}
                      >
                        Tiếc quá, bận mất rồi
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between rounded-xl border border-[#DFC9A8] bg-white/95 px-3.5 py-2">
                        <span className="text-[12.5px] font-medium text-[#465745]">
                          Số người tham dự
                        </span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DFC9A8] bg-[#FAF4EE] text-sm font-bold text-[#2D412E]"
                          >
                            -
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-bold text-[#243626]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#DFC9A8] bg-[#FAF4EE] text-sm font-bold text-[#2D412E]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}

                    <textarea
                      rows={3}
                      value={rsvpWish}
                      onChange={(e) => setRsvpWish(e.target.value)}
                      placeholder="Gửi lời chúc tốt đẹp đến cô dâu & chú rể..."
                      className="w-full resize-none rounded-xl border border-[#DFC9A8] bg-white/95 px-3.5 py-2.5 text-[13px] text-[#243626] placeholder:text-[#978877] focus:border-[#C59F64] focus:outline-none"
                    />

                    {rsvpError && (
                      <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                        {rsvpError}
                      </p>
                    )}

                    {rsvpDone && (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C59F64] bg-[#2D412E] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#FAF3EB] shadow-sm transition hover:bg-[#1F2F20] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5 text-[#E5C27F]" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>

                  {wishes.length > 0 && (
                    <div className="mt-6 border-t border-[#E7D8C3] pt-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#8E6F43]">
                        Sổ Lưu Bút ({wishes.length})
                      </p>
                      <div className="mt-3 max-h-[240px] space-y-2.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 12).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-xl border border-[#E7D8C3] bg-white/90 p-3.5 shadow-2xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12.5px] font-bold text-[#243626]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#8E7B64]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-[#4C5C4B]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 8 — TRÁP THƯ LỤA HỒNG ÁNH KIM MỪNG CƯỚI (ẨN HOÀN TOÀN MÃ QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6F43]"
                >
                  Blessing Keepsake
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[35px] leading-tight text-[#243626]"
                >
                  Hộp Mừng Cưới
                </h2>
                <p className="mx-auto mt-1.5 max-w-[310px] text-[12.5px] leading-relaxed text-[#596857]">
                  Sự hiện diện của bạn là món quà trân quý nhất. Nếu muốn gửi tâm ý mừng cưới từ xa,
                  hãy chạm nhẹ vào phong thư lụa ánh kim bên dưới nhé.
                </p>

                {/* 3D Blush-Champagne Silk Clutch with Gold Filigree & Pearl Brooch (Zero Exposed QR!) */}
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setGiftModalOpen(true)}
                    aria-label="Chạm mở phong thư lụa hồng mừng cưới"
                    className="group relative w-full max-w-[324px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C59F64]"
                  >
                    <div
                      style={{
                        background:
                          'linear-gradient(150deg, #FFFDFB 0%, #FBEFF2 52%, #F6EFE7 100%)',
                        boxShadow:
                          '0 24px 48px -18px rgba(74,48,42,0.26), 0 4px 12px rgba(74,48,42,0.08)',
                      }}
                      className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[22px] border border-[#D8BE96] transition-transform duration-500 ease-out group-hover:-translate-y-1"
                    >
                      {/* Peeking Champagne-Rose Watercolor Florals at Envelope Corners */}
                      <img
                        src={CHAMPAGNE_ROSE_CORNER_ART}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-3 -top-3 z-10 w-28 opacity-85"
                      />
                      <img
                        src={CHAMPAGNE_ROSE_CORNER_ART}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-3 -right-3 z-10 w-24 rotate-180 opacity-75"
                      />

                      <div className="pointer-events-none absolute inset-2.5 z-10 rounded-[16px] border border-[#C59F64]/45" />

                      {/* Sculpted Silk Envelope Flap with Gold Foil Edge */}
                      <svg
                        viewBox="0 0 320 210"
                        fill="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[12] h-full w-full"
                      >
                        <path
                          d="M0 210 L122 118 M320 210 L198 118"
                          stroke="#D8BE96"
                          strokeWidth="1"
                        />
                        <path
                          d="M0 0 L160 124 L320 0 Z"
                          fill="url(#wcClutchFlap)"
                          stroke="#C59F64"
                          strokeWidth="1.2"
                        />
                        <defs>
                          <linearGradient
                            id="wcClutchFlap"
                            x1="160"
                            y1="0"
                            x2="160"
                            y2="124"
                            gradientUnits="userSpaceOnUse"
                          >
                            <stop offset="0%" stopColor="#FFFDFB" stopOpacity="0.96" />
                            <stop offset="100%" stopColor="#F8E7EC" stopOpacity="0.94" />
                          </linearGradient>
                        </defs>
                      </svg>

                      {/* 3D Gold-Rimmed Mother-of-Pearl Heart Clasp */}
                      <div
                        style={{
                          background:
                            'conic-gradient(from 40deg, #B58C4F, #F3DFB4, #C59F64, #FFF5DC, #A77E43, #B58C4F)',
                          boxShadow: '0 12px 24px -6px rgba(96,64,48,0.4)',
                        }}
                        className="absolute left-1/2 top-[55%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full p-[2.5px] transition-transform duration-500 group-hover:scale-108"
                      >
                        <span
                          style={{
                            background:
                              'radial-gradient(circle at 30% 28%, #FFFFFF 0%, #F9E5EC 58%, #DFA7B8 100%)',
                          }}
                          className="flex h-full w-full items-center justify-center rounded-full"
                        >
                          <Heart className="h-5 w-5 fill-white/90 text-[#9B5168]" />
                        </span>
                      </div>

                      <div className="absolute inset-x-0 bottom-3.5 z-20 flex justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#C59F64]/80 bg-white/96 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#2D412E] shadow-xs transition group-hover:border-[#2D412E] group-hover:bg-[#2D412E] group-hover:text-[#FAF3EB]">
                          <Gift className="h-3 w-3 text-[#C59F64]" />
                          <span>Chạm mở thư mừng cưới</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* COUTURE CLOSING THANK-YOU FOOTER */}
          <footer className="px-5 pb-6 pt-3 text-center">
            <div
              style={{
                background:
                  'linear-gradient(165deg, rgba(255,253,251,0.86) 0%, rgba(250,240,236,0.82) 100%)',
              }}
              className="relative overflow-hidden rounded-[26px] border border-[#DFC9A8]/85 px-6 py-8 shadow-xs"
            >
              <GildedBotanicalDivider className="mx-auto h-6 w-40" />
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-2.5 text-[40px] leading-none text-[#243626]"
              >
                Thank You
              </p>
              <p className="mx-auto mt-2 max-w-[290px] text-[12.5px] leading-relaxed text-[#586857]">
                Cảm ơn bạn đã dành tình cảm và thời gian quý báu để đến chung vui, chúc phúc cho
                ngày trọng đại của chúng mình!
              </p>
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-3 text-[13px] font-bold uppercase tracking-[0.26em] text-[#8E6F43]"
              >
                {groomShort} &amp; {brideShort}
              </p>

              <button
                type="button"
                onClick={handleReplayOpening}
                className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#D8C29D] bg-white/95 px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#354935] transition hover:border-[#C59F64] hover:bg-[#FAF4EC]"
              >
                <RotateCcw className="h-3 w-3 text-[#C59F64]" />
                <span>Xem lại mở cửa lễ đường</span>
              </button>
            </div>
          </footer>
        </main>

        {/* FLOATING AUDIO + COMPACT AUTO-SCROLL CONTROLS */}
        <div
          style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          className={`${
            isMobileFrame
              ? 'sticky z-[55] px-4 pb-3'
              : 'fixed left-1/2 z-[55] w-full max-w-[440px] -translate-x-1/2 px-4'
          } pointer-events-none flex items-center justify-between`}
        >
          {card.music?.enabled && musicSpec.source !== 'spotify' ? (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              title={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D8C29D] bg-white/94 text-[#2D412E] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
            >
              {isMusicPlaying ? (
                <Music className="h-4 w-4 animate-spin text-[#9A743B]" style={{ animationDuration: '5s' }} />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          ) : (
            <span />
          )}

          {isOpen && !isPreview && (card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && (
            <div className="pointer-events-auto">
              <CompactAutoScrollButton
                isAutoScrolling={isAutoScrolling}
                onToggle={toggleAutoScroll}
                variant="ivory-gold"
              />
            </div>
          )}
        </div>
      </div>

      {/* OFFICIAL SPOTIFY EMBED MINI-PLAYER DOCK */}
      {musicSpec.source === 'spotify' && musicSpec.spotifyTrackId && (
        <OfficialSpotifyDock
          spotifyTrackId={musicSpec.spotifyTrackId}
          trackTitle={card.music.trackTitle}
          visible={card.music.enabled && isOpen}
          contained={isMobileFrame}
        />
      )}

      {/* VIETQR GIFT MODAL */}
      <Suspense fallback={null}>
        {giftModalOpen && (
          <DigitalGiftModal
            isOpen={giftModalOpen}
            onClose={() => setGiftModalOpen(false)}
            groomShortName={groomShort}
            brideShortName={brideShort}
            bankGroom={card.bankGroom}
            bankBride={card.bankBride}
            themeId={card.themeId}
          />
        )}
      </Suspense>

      {/* EDITORIAL PHOTO LIGHTBOX */}
      {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh phóng to"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/88 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Đóng xem ảnh"
            className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/25"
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
                    i === null ? 0 : (i - 1 + galleryPhotos.length) % galleryPhotos.length
                  );
                }}
                aria-label="Ảnh trước"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((i) => (i === null ? 0 : (i + 1) % galleryPhotos.length));
                }}
                aria-label="Ảnh tiếp theo"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <img
            src={galleryPhotos[lightboxIdx]}
            alt={`Ảnh cưới ${lightboxIdx + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86dvh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}

      <style>{`
        @keyframes wcConservatoryBloom {
          0% {
            opacity: 0;
            transform: translate3d(0, 0, 0) scale(0.35) rotate(0deg);
          }
          22% {
            opacity: 0.96;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--wx), var(--wy), 0) scale(0.82) rotate(var(--wr));
          }
        }
        @keyframes wcSunMoteFloat {
          0%, 100% {
            opacity: 0.25;
            transform: translate3d(0, 0, 0) scale(0.85);
          }
          50% {
            opacity: 0.85;
            transform: translate3d(6px, -14px, 0) scale(1.2);
          }
        }
      `}</style>
    </div>
  );
};
