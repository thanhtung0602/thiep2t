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
import { normalizeDressCode } from '../utils/vipFeatures';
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

export interface PorcelainHydrangeaOrchidViewProps {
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

/** True alpha-transparent Dusty-Blue Hydrangea & White Phalaenopsis Orchid botanical assets */
const HYDRANGEA_ORCHID_TL = '/images/vn-wedding/hydrangea-orchid-tl.webp';
const HYDRANGEA_ORCHID_BR = '/images/vn-wedding/hydrangea-orchid-br.webp';
const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-studio-ivory.webp';

/** Modern architectural porcelain micro-grid & fine silk-paper grain (static SVG, 0 CPU cost) */
const PORCELAIN_GRID_TEXTURE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='80' viewBox='0 0 80 80'%3E%3Cpath d='M80 0 L0 0 0 80' fill='none' stroke='%236B8EB5' stroke-width='0.35' opacity='0.14'/%3E%3Ccircle cx='40' cy='40' r='0.7' fill='%23B89758' opacity='0.22'/%3E%3Ccircle cx='16' cy='62' r='0.55' fill='%235B82AC' opacity='0.18'/%3E%3C/svg%3E\")";

/** Default modern Wedgewood-Porcelain Dress Code swatches */
const DEFAULT_PORCELAIN_SWATCHES = [
  { hex: '#1B324D', label: 'Xanh Navy' },
  { hex: '#6E95BE', label: 'Xanh Tú Cầu' },
  { hex: '#EAE3D5', label: 'Kem Champagne' },
  { hex: '#8FA59A', label: 'Xanh Lá Sương' },
];

/** 18 drifting white orchid petals, Wedgewood hydrangea florets & silver-gold prism sparks */
const PORCELAIN_PRISM_PARTICLES: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
  kind: 'orchid' | 'hydrangea' | 'spark';
}> = [
  { x: -134, y: -116, rotate: -48, size: 15, delay: 0.03, color: '#FFFFFF', kind: 'orchid' },
  { x: 136, y: -108, rotate: 52, size: 14, delay: 0.06, color: '#9BBCE0', kind: 'hydrangea' },
  { x: -156, y: -14, rotate: -68, size: 13, delay: 0.1, color: '#7FA5CF', kind: 'hydrangea' },
  { x: 160, y: -18, rotate: 64, size: 15, delay: 0.09, color: '#F9FBFE', kind: 'orchid' },
  { x: -96, y: -158, rotate: -24, size: 12, delay: 0.14, color: '#B7D0EC', kind: 'hydrangea' },
  { x: 102, y: -162, rotate: 28, size: 13, delay: 0.12, color: '#FFFFFF', kind: 'orchid' },
  { x: -120, y: 96, rotate: -118, size: 14, delay: 0.18, color: '#FFFFFF', kind: 'orchid' },
  { x: 124, y: 92, rotate: 122, size: 13, delay: 0.2, color: '#8EB2DA', kind: 'hydrangea' },
  { x: -56, y: 138, rotate: -142, size: 11, delay: 0.24, color: '#A9C5E5', kind: 'hydrangea' },
  { x: 60, y: 134, rotate: 146, size: 12, delay: 0.26, color: '#FFFFFF', kind: 'orchid' },
  { x: -38, y: -172, rotate: -16, size: 10, delay: 0.28, color: '#85AAD4', kind: 'hydrangea' },
  { x: 42, y: -168, rotate: 20, size: 10, delay: 0.3, color: '#F3F7FC', kind: 'orchid' },
  { x: -84, y: -62, rotate: 45, size: 5.5, delay: 0.07, color: '#D4B475', kind: 'spark' },
  { x: 88, y: -56, rotate: -45, size: 5.5, delay: 0.11, color: '#D4B475', kind: 'spark' },
  { x: -142, y: 48, rotate: 30, size: 5, delay: 0.16, color: '#9FC2E8', kind: 'spark' },
  { x: 144, y: 44, rotate: -30, size: 5, delay: 0.19, color: '#D4B475', kind: 'spark' },
  { x: -24, y: -92, rotate: 15, size: 5, delay: 0.22, color: '#E8CFA0', kind: 'spark' },
  { x: 28, y: 94, rotate: -20, size: 5, delay: 0.25, color: '#9FC2E8', kind: 'spark' },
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

/** Modern Architectural Compass & Wedgewood-Gold Hairline Divider */
const ArchitecturalCompassDivider: React.FC<{ className?: string }> = ({
  className = 'h-6 w-48',
}) => (
  <svg viewBox="0 0 192 24" fill="none" className={className} aria-hidden="true">
    <line x1="8" y1="12" x2="76" y2="12" stroke="url(#phLineL)" strokeWidth="0.9" />
    <line x1="116" y1="12" x2="184" y2="12" stroke="url(#phLineR)" strokeWidth="0.9" />
    <circle cx="84" cy="12" r="1.8" fill="#6F95BE" />
    <circle cx="108" cy="12" r="1.8" fill="#6F95BE" />
    <path
      d="M96 3 L98.8 9.2 L105 12 L98.8 14.8 L96 21 L93.2 14.8 L87 12 L93.2 9.2 Z"
      fill="#F5FAFF"
      stroke="#B89758"
      strokeWidth="1"
    />
    <circle cx="96" cy="12" r="1.6" fill="#1C334E" />
    <defs>
      <linearGradient id="phLineL" x1="8" y1="12" x2="76" y2="12" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#6F95BE" stopOpacity="0" />
        <stop offset="100%" stopColor="#B89758" stopOpacity="0.85" />
      </linearGradient>
      <linearGradient id="phLineR" x1="116" y1="12" x2="184" y2="12" gradientUnits="userSpaceOnUse">
        <stop offset="0%" stopColor="#B89758" stopOpacity="0.85" />
        <stop offset="100%" stopColor="#6F95BE" stopOpacity="0" />
      </linearGradient>
    </defs>
  </svg>
);

/** Clean Geometric Stepped Slate-Gold Corner Bracket */
const GeometricCornerBracket: React.FC<{ position: 'tl' | 'tr' | 'bl' | 'br' }> = ({
  position,
}) => {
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
      ? 'left-3 top-3'
      : position === 'tr'
        ? 'right-3 top-3'
        : position === 'bl'
          ? 'bottom-3 left-3'
          : 'bottom-3 right-3';
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none absolute ${posCls} h-5 w-5 ${rot} opacity-80`}
    >
      <path d="M1 22 V1 H22" stroke="#B89758" strokeWidth="1" />
      <path d="M5 14 V5 H14" stroke="#5E85B0" strokeWidth="0.8" strokeOpacity="0.7" />
      <rect x="3.5" y="3.5" width="2.5" height="2.5" fill="#B89758" />
    </svg>
  );
};

/** One-shot IntersectionObserver reveal (clears transform to 'none' once visible) */
const PorcelainReveal: React.FC<{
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
  const parsed = extractYmdHmFromIso(iso, fromDisplay || '2027-03-20', '11:00');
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

export const PorcelainHydrangeaOrchidView: React.FC<PorcelainHydrangeaOrchidViewProps> = ({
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

  const autoTextSyncKey = `porcelain-hydrangea|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // ============================================================================
  // UNIQUE OPENING STATE (T2T-005):
  // "SLIDING FROSTED ICE-GLASS SHOJI-PRISM PANELS & WEDGEWOOD PORCELAIN SEAL"
  // 'sealed' -> 'prism-glow' (0–440ms: octagonal Wedgewood porcelain seal shimmers & lifts)
  //          -> 'glide-panels' (440–2120ms: asymmetrical frosted acrylic panels glide diagonally apart + 18 orchid/hydrangea petals)
  //          -> 'settle' (2120–3260ms: silky cross-dissolve straight into the Modern Porcelain Editorial Hero)
  //          -> 'open'
  // ============================================================================
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;
  const [panelPhase, setPanelPhase] = useState<
    'sealed' | 'prism-glow' | 'glide-panels' | 'settle' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      setPanelPhase('open');
    } else {
      clearOpenTimers();
      setPanelPhase('sealed');
    }
  }, [isOpen, clearOpenTimers]);

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      setPanelPhase('sealed');
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearOpenTimers]);

  // Prevent background desktop wheel/touch scroll while sealed WITHOUT toggling body overflow (0px jolt!)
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
    '"Great Vibes", "Dancing Script", "Playfair Display", cursive';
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

  // Modals & Lightbox (QR remains 100% concealed inside the porcelain gift box until tapped!)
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
  const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || 'Quốc Việt';
  const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || 'Minh Anh';
  const groomInitial = groomShort.charAt(0).toUpperCase() || 'Q';
  const brideInitial = brideShort.charAt(0).toUpperCase() || 'M';
  const timeFormatted = formatViTimeLabel(
    card.weddingTimeDisplay || primaryEvent?.time || '11:00',
    'colon'
  );
  const heroPhoto = card.heroPhotoUrl || DEFAULT_HERO_PHOTO;

  const galleryPhotos = useMemo(() => {
    const base = Array.isArray(card.gallery) ? card.gallery.filter(Boolean) : [];
    return base.length > 0 ? base : [heroPhoto];
  }, [card.gallery, heroPhoto]);

  const customDressCode = useMemo(
    () => normalizeDressCode(card.customDesign?.vipDressCode),
    [card.customDesign?.vipDressCode]
  );
  const dressSwatches = useMemo(() => {
    if (customDressCode && customDressCode.colors.length > 0) {
      return customDressCode.colors.map((hex) => ({ hex, label: '' }));
    }
    return DEFAULT_PORCELAIN_SWATCHES;
  }, [customDressCode]);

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

  const handleOpenPorcelainPanels = useCallback(() => {
    if (panelPhase !== 'sealed' || isOpen) return;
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
      setPanelPhase('settle');
      const tReduced = window.setTimeout(() => {
        setPanelPhase('open');
        setOpenState(true);
      }, 260);
      openTimersRef.current = [tReduced];
      return;
    }

    // Beat 1 (0–440ms): Wedgewood porcelain octagonal seal shimmers & lifts
    setPanelPhase('prism-glow');

    // Beat 2 (440–2120ms): Twin frosted ice-glass panels glide diagonally apart
    const tGlide = window.setTimeout(() => {
      setPanelPhase('glide-panels');
    }, 440);

    // Beat 3 (2120–3260ms): Silky cross-dissolve onto pre-mounted Porcelain Editorial Hero
    const tSettle = window.setTimeout(() => {
      setPanelPhase('settle');
    }, 2120);

    const tDone = window.setTimeout(() => {
      setPanelPhase('open');
      setOpenState(true);
    }, 3260);

    openTimersRef.current = [tGlide, tSettle, tDone];
  }, [
    panelPhase,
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
      setPanelPhase('sealed');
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
      venueName: primaryEvent?.venueName || 'Trung Tâm Tiệc Cưới',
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
    gift: 'Hộp sứ mừng cưới',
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

  const isGlowing = panelPhase !== 'sealed';
  const isGliding = panelPhase === 'glide-panels' || panelPhase === 'settle';
  const isSettling = panelPhase === 'settle';

  return (
    <div
      style={{
        fontFamily: resolvedBodyFont,
        ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
        background: isMobileFrame
          ? '#F3F7FB'
          : 'linear-gradient(145deg, #D9E4EF 0%, #E7EEF5 48%, #EFEBE3 100%)',
      }}
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden'
            : 'min-h-full'
          : 'min-h-[100dvh] sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN SEAMLESS WEDGEWOOD-PORCELAIN & ICE-GLASS MONOLITH (Pre-mounted = 0px jolt!) */}
      <div
        ref={cardRootRef}
        style={{
          background:
            'linear-gradient(180deg, #F6FAFE 0%, #ECF3FA 24%, #FAF8F3 50%, #EBF2F9 78%, #F7FAFD 100%)',
          color: '#192C42',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[30px] sm:shadow-[0_36px_96px_-26px_rgba(24,44,68,0.28)] sm:ring-1 sm:ring-[#B7CBE0]/80'
        }`}
      >
        {/* Continuous Architectural Porcelain Micro-Grid & Sapphire-Gold Light Caustics */}
        <div
          aria-hidden="true"
          style={{ backgroundImage: PORCELAIN_GRID_TEXTURE_URI, backgroundRepeat: 'repeat' }}
          className="pointer-events-none absolute inset-0 z-0 opacity-90"
        />
        <div
          aria-hidden="true"
          style={{
            background:
              'radial-gradient(ellipse 88% 420px at 14% 8%, rgba(122,162,206,0.24) 0%, transparent 66%), radial-gradient(ellipse 85% 440px at 88% 36%, rgba(192,158,98,0.14) 0%, transparent 68%), radial-gradient(ellipse 88% 420px at 16% 74%, rgba(122,162,206,0.2) 0%, transparent 68%)',
          }}
          className="pointer-events-none absolute inset-0 z-0"
        />

        {/* Continuous Stepped Slate-Blue & Brushed-Gold Margin Frame */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-[2] rounded-[22px] border border-[#B89758]/38"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[15px] z-[2] rounded-[18px] border border-[#6E93BC]/22"
        />

        {/* Ambient Floating Hydrangea & White Orchid Watermarks Down the Monolith */}
        <img
          src={HYDRANGEA_ORCHID_BR}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute -right-14 top-[33%] z-[1] w-60 opacity-[0.17]"
        />
        <img
          src={HYDRANGEA_ORCHID_TL}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="pointer-events-none absolute -left-14 top-[63%] z-[1] w-60 opacity-[0.17]"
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
            PHA 0 — SLIDING FROSTED ICE-GLASS SHOJI-PRISM PANELS & PORCELAIN SEAL
            Twin asymmetric frosted acrylic panels adorned with Blue Hydrangeas & White
            Phalaenopsis Orchids glide diagonally apart to unveil the portrait!
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden sm:px-4 sm:py-6'
            }
            style={{
              pointerEvents: isGlowing ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Mở hộp kính sương cẩm tú cầu và lan hồ điệp"
              onClick={handleOpenPorcelainPanels}
              style={{
                background:
                  'linear-gradient(160deg, #F5F9FE 0%, #E8F0F9 50%, #F8F6F0 100%)',
                opacity: isSettling ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 250ms ease-out'
                  : 'opacity 1020ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full cursor-pointer flex-col items-center justify-center overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-[30px] sm:shadow-[0_36px_96px_-26px_rgba(24,44,68,0.34)] sm:ring-1 sm:ring-[#B7CBE0]/85'
              }`}
            >
              {/* Softly Glowing Couple Portrait Preview Underneath the Frosted Panels */}
              <div
                aria-hidden="true"
                style={{
                  opacity: isGliding ? 0.92 : 0.3,
                  transform: isGliding ? 'scale(1)' : 'scale(0.95)',
                  transition:
                    'opacity 1280ms ease-out, transform 1420ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none absolute z-[4] h-[270px] w-[200px] overflow-hidden rounded-[999px] border border-[#B89758]/65 p-1.5 shadow-xl"
              >
                <img
                  src={heroPhoto}
                  alt=""
                  className="h-full w-full rounded-[999px] object-cover object-top"
                />
              </div>

              {/* UPPER-LEFT SLIDING FROSTED ICE-GLASS PANEL (Carries Top-Left Hydrangea & Orchid Cascade!) */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(145deg, rgba(255,255,255,0.92) 0%, rgba(236,244,252,0.84) 65%, rgba(225,237,250,0.8) 100%)',
                  boxShadow:
                    '12px 0 32px -14px rgba(26,48,74,0.18), inset -1px 0 0 rgba(184,151,88,0.6)',
                  transform: isGliding
                    ? 'translate3d(-104%, -10%, 0)'
                    : 'translate3d(0, 0, 0)',
                  opacity: isGliding ? 0.16 : 1,
                  transition:
                    'transform 1520ms cubic-bezier(0.22, 1, 0.36, 1), opacity 1320ms ease-out',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[52%] backdrop-blur-[7px]"
              >
                {/* Architectural Gold & Slate Inner Lines */}
                <div className="absolute inset-y-4 left-4 right-0 border-y border-l border-[#B89758]/45 rounded-l-[18px]" />
                <img
                  src={HYDRANGEA_ORCHID_TL}
                  alt=""
                  className="absolute -left-3 -top-2 w-[250px] max-w-none drop-shadow-[0_10px_18px_rgba(32,58,88,0.12)]"
                />
              </div>

              {/* LOWER-RIGHT SLIDING FROSTED ICE-GLASS PANEL (Carries Bottom-Right Hydrangea & Orchid Cascade!) */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(325deg, rgba(255,255,255,0.92) 0%, rgba(236,244,252,0.84) 65%, rgba(225,237,250,0.8) 100%)',
                  boxShadow:
                    '-12px 0 32px -14px rgba(26,48,74,0.18), inset 1px 0 0 rgba(184,151,88,0.6)',
                  transform: isGliding
                    ? 'translate3d(104%, 10%, 0)'
                    : 'translate3d(0, 0, 0)',
                  opacity: isGliding ? 0.16 : 1,
                  transition:
                    'transform 1520ms cubic-bezier(0.22, 1, 0.36, 1) 40ms, opacity 1320ms ease-out 40ms',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[52%] backdrop-blur-[7px]"
              >
                <div className="absolute inset-y-4 left-0 right-4 border-y border-r border-[#B89758]/45 rounded-r-[18px]" />
                <img
                  src={HYDRANGEA_ORCHID_BR}
                  alt=""
                  className="absolute -bottom-2 -right-3 w-[250px] max-w-none drop-shadow-[0_10px_18px_rgba(32,58,88,0.12)]"
                />
              </div>

              {/* Sapphire-Champagne Light Prism Halo on Unseal */}
              <div
                aria-hidden="true"
                style={{
                  width: '330px',
                  height: '330px',
                  background:
                    'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(176,206,238,0.48) 44%, transparent 72%)',
                  opacity: isGlowing ? 0.92 : 0,
                  transform: isGliding ? 'scale(1.45)' : isGlowing ? 'scale(0.95)' : 'scale(0.5)',
                  transition:
                    'opacity 880ms ease-out, transform 1320ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-[30] rounded-full"
              />

              {/* 18 Drifting White Orchid Petals, Blue Hydrangea Florets & Gold Sparks */}
              {isGlowing && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[34] flex items-center justify-center"
                >
                  {PORCELAIN_PRISM_PARTICLES.map((p, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: `${p.size}px`,
                        height:
                          p.kind === 'spark'
                            ? `${p.size}px`
                            : p.kind === 'hydrangea'
                              ? `${p.size}px`
                              : `${Math.round(p.size * 0.72)}px`,
                        backgroundColor: p.color,
                        borderRadius:
                          p.kind === 'spark'
                            ? '2px'
                            : p.kind === 'hydrangea'
                              ? '50% 50% 50% 18%'
                              : '75% 25% 75% 25%',
                        border:
                          p.kind === 'orchid'
                            ? '1px solid rgba(184,151,88,0.28)'
                            : undefined,
                        boxShadow:
                          p.kind === 'spark'
                            ? '0 0 10px rgba(212,180,117,0.85)'
                            : '0 3px 10px rgba(28,50,78,0.14)',
                        animation: `phPrismPetalGlide 1720ms cubic-bezier(0.22, 1, 0.36, 1) ${p.delay}s forwards`,
                        ['--px' as string]: `${p.x}px`,
                        ['--py' as string]: `${p.y}px`,
                        ['--pr' as string]: `${p.rotate}deg`,
                        willChange: 'transform, opacity',
                      }}
                      className="absolute opacity-0"
                    />
                  ))}
                </div>
              )}

              {/* Center Frosted Glass Editorial Card + 3D Wedgewood Porcelain Octagonal Wax Seal */}
              <div
                style={{
                  opacity: isGliding ? 0 : 1,
                  transform: isGliding
                    ? 'translate3d(0, -14px, 0) scale(0.92)'
                    : isGlowing
                      ? 'translate3d(0, -3px, 0) scale(1.02)'
                      : 'translate3d(0, 0, 0) scale(1)',
                  transition:
                    'opacity 580ms cubic-bezier(0.22, 1, 0.36, 1), transform 640ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="relative z-40 flex max-w-[324px] flex-col items-center px-5 text-center"
              >
                <div
                  style={{
                    background:
                      'linear-gradient(160deg, rgba(255,255,255,0.94) 0%, rgba(242,247,253,0.9) 100%)',
                    boxShadow:
                      '0 24px 52px -20px rgba(25,45,70,0.25), inset 0 0 0 1px rgba(184,151,88,0.45)',
                  }}
                  className="relative w-full rounded-[24px] px-6 pb-8 pt-6 backdrop-blur-md"
                >
                  <GeometricCornerBracket position="tl" />
                  <GeometricCornerBracket position="tr" />

                  {guestName && (
                    <p className="mb-2.5 inline-block rounded-full border border-[#B9CFE6] bg-[#F2F7FC] px-3.5 py-0.5 text-[10.5px] font-medium tracking-[0.1em] text-[#28476A]">
                      Kính mời: <strong className="font-semibold text-[#15283E]">{guestName}</strong>
                    </p>
                  )}

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10px] font-bold uppercase tracking-[0.34em] text-[#8E713D]"
                  >
                    WEDDING INVITATION
                  </p>

                  <div
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-2 flex flex-col items-center text-[40px] leading-[1.04] text-[#172B42]"
                  >
                    <span>{groomShort}</span>
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="my-0.5 text-[16px] italic tracking-[0.2em] text-[#B89758]"
                    >
                      — &amp; —
                    </span>
                    <span>{brideShort}</span>
                  </div>

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-2.5 text-[12px] font-bold tracking-[0.26em] text-[#416388]"
                  >
                    {dateParts.dayPadded} . {dateParts.monthPadded} . {dateParts.year}
                  </p>
                </div>

                {/* 3D Wedgewood-Blue & Gold Octagonal Porcelain Seal Trigger */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenPorcelainPanels();
                  }}
                  aria-label="Chạm mở thiệp sứ xanh cẩm tú cầu và lan hồ điệp"
                  className="group relative -mt-6 flex cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A74A0]"
                >
                  <span
                    style={{
                      clipPath:
                        'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
                      background:
                        'conic-gradient(from 30deg, #A98646, #F1DDA8, #B89758, #FFF5D9, #9B783B, #A98646)',
                      boxShadow: '0 16px 32px -8px rgba(24,45,70,0.42)',
                    }}
                    className="flex h-[74px] w-[74px] items-center justify-center p-[3px] transition-transform duration-300 group-hover:scale-106 group-active:scale-95"
                  >
                    <span
                      style={{
                        clipPath:
                          'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
                        background:
                          'radial-gradient(circle at 32% 28%, #527CA9 0%, #27486D 62%, #18304C 100%)',
                      }}
                      className="flex h-full w-full flex-col items-center justify-center text-[#F6E6BE]"
                    >
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[16px] font-bold tracking-wider"
                      >
                        {groomInitial}&amp;{brideInitial}
                      </span>
                    </span>
                  </span>

                  <span className="mt-3 inline-flex min-h-[40px] items-center gap-2 rounded-full border border-[#B89758]/80 bg-white/95 px-5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#1A304A] shadow-sm transition group-hover:border-[#1A304A] group-hover:bg-[#1A304A] group-hover:text-[#F6E6BE]">
                    <Sparkles className="h-3.5 w-3.5 text-[#B89758]" />
                    <span>Chạm Mở Thiệp Kính Sương</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN MODERN PORCELAIN & WHITE ORCHID EDITORIAL BODY
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative z-10 pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — HERO MODERN VOGUE / KINFOLK EDITORIAL POSTER
              Top-Left & Bottom-Right True-Alpha Blue Hydrangea & White Orchid Cascades +
              Editorial Edition Header + Sculpted Oval-Arch Portrait with Offset Gold Frame +
              Floating Glass Date Badge + High-Contrast Navy & Brushed-Gold Typography
             -------------------------------------------------------------------- */}
          <section className="relative flex min-h-[750px] w-full flex-col justify-between overflow-hidden px-6 pb-10 pt-8">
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

            {/* Top-Left True-Alpha Blue Hydrangea & White Phalaenopsis Orchid Cascade */}
            <img
              src={HYDRANGEA_ORCHID_TL}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -left-4 -top-3 z-10 w-[245px] drop-shadow-[0_10px_20px_rgba(26,48,74,0.1)] sm:w-[270px]"
            />

            {/* Bottom-Right True-Alpha Blue Hydrangea & White Phalaenopsis Orchid Cascade */}
            <img
              src={HYDRANGEA_ORCHID_BR}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -right-4 z-10 w-[240px] drop-shadow-[0_10px_20px_rgba(26,48,74,0.1)] sm:w-[265px]"
            />

            {/* Top Right Asymmetric Editorial Edition Header (clears top-left floral cascade cleanly!) */}
            <div className="relative z-20 flex flex-col items-end text-right">
              <span
                style={{ fontFamily: resolvedHeadingFont }}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#B89758]/60 bg-white/85 px-3 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.26em] text-[#8A6D39] backdrop-blur-xs"
              >
                <span>SAVE THE DATE</span>
              </span>
              {guestName && (
                <p className="mt-2 rounded-full border border-[#B7CEE6] bg-white/90 px-3.5 py-0.5 text-[10.5px] font-medium text-[#244365] shadow-2xs">
                  Kính mời: <strong className="font-semibold text-[#15283E]">{guestName}</strong>
                </p>
              )}
            </div>

            {/* Center Editorial Couple Names + Offset-Gold Sculpted Oval-Arch Portrait */}
            <div className="relative z-20 mt-16 flex flex-col items-center text-center">
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[10.5px] font-bold uppercase tracking-[0.34em] text-[#53789F]"
              >
                TRÂN TRỌNG KÍNH MỜI • LỄ THÀNH HÔN
              </p>

              {/* Editorial Serif + Flowing Script Couple Typography */}
              <h1 className="mt-2.5 flex flex-col items-center">
                <span
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[44px] font-normal leading-[1.02] text-[#162A40] sm:text-[50px]"
                >
                  {groomShort}
                </span>
                <span
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="my-0.5 flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.3em] text-[#B89758]"
                >
                  <span className="h-px w-8 bg-[#B89758]/70" />
                  <span>&amp;</span>
                  <span className="h-px w-8 bg-[#B89758]/70" />
                </span>
                <span
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[44px] font-normal leading-[1.02] text-[#162A40] sm:text-[50px]"
                >
                  {brideShort}
                </span>
              </h1>

              {/* Modern Sculpted Pill-Arch Portrait with Geometric Offset Gold Shadow Frame */}
              <div className="relative mt-5">
                {/* Architectural Offset Brushed-Gold Frame Behind Portrait */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 translate-x-2.5 translate-y-2.5 rounded-[120px] border border-[#B89758]/80"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 -translate-x-2 -translate-y-2 rounded-[120px] border border-[#6E93BC]/45"
                />

                <div
                  onClick={isEditing ? () => onSelectImageAsset?.('hero') : undefined}
                  className={`group relative h-[268px] w-[204px] overflow-hidden rounded-[120px] border-2 border-white bg-white p-1.5 shadow-[0_24px_50px_-20px_rgba(22,44,70,0.32)] ${
                    isEditing ? 'cursor-pointer ring-2 ring-[#5E85B0]/50' : ''
                  }`}
                >
                  <img
                    src={heroPhoto}
                    alt={`${groomShort} & ${brideShort}`}
                    className="h-full w-full rounded-[114px] object-cover object-top transition duration-700 group-hover:scale-105"
                  />
                  {isEditing && onSelectImageAsset && (
                    <span className="absolute right-3 top-4 rounded-full bg-white/95 p-1.5 text-[#1B324D] shadow-sm">
                      <Camera className="h-3.5 w-3.5" />
                    </span>
                  )}
                </div>

                {/* Floating Frosted Ice-Glass Date Pill Overlapping Portrait Base */}
                <div
                  style={{
                    fontFamily: resolvedHeadingFont,
                    background:
                      'linear-gradient(135deg, rgba(255,255,255,0.95) 0%, rgba(238,245,252,0.92) 100%)',
                  }}
                  className="relative z-10 mx-auto -mt-4 inline-flex items-center gap-2.5 rounded-full border border-[#B89758]/80 px-5 py-1.5 text-[13px] font-bold tracking-[0.24em] text-[#172C43] shadow-md backdrop-blur-md"
                >
                  <span>{dateParts.dayPadded}</span>
                  <span className="h-1 w-1 rotate-45 bg-[#B89758]" />
                  <span>{dateParts.monthPadded}</span>
                  <span className="h-1 w-1 rotate-45 bg-[#B89758]" />
                  <span>{dateParts.year}</span>
                </div>
              </div>
            </div>

            {/* Bottom Modern Frosted Metadata Plinth (clears bottom-right floral cleanly!) */}
            <div className="relative z-20 mt-7 mr-auto w-full max-w-[290px] rounded-2xl border border-[#C7D8EA]/85 bg-white/82 px-4 py-3 text-left shadow-[0_14px_32px_-20px_rgba(24,45,70,0.22)] backdrop-blur-md">
              <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#8E713D]">
                <span>{dateParts.weekdayUpper}</span>
                <span className="text-[#6F95BE]">•</span>
                <span>LÚC {timeFormatted}</span>
              </div>
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[14.5px] font-bold leading-snug text-[#172C43]"
              >
                {primaryEvent?.venueName || 'Trung Tâm Tiệc Cưới'}
              </p>
              {card.lunarDateDisplay && (
                <p className="mt-0.5 text-[10.5px] italic text-[#5B738E]">
                  ({card.lunarDateDisplay})
                </p>
              )}
            </div>
          </section>

          {/* Architectural Compass Divider */}
          <div className="flex justify-center py-2">
            <ArchitecturalCompassDivider />
          </div>

          {/* --------------------------------------------------------------------
              KHỐI 2 — GIA ĐÌNH HAI BÊN & CHÂN DUNG HUY CHƯƠNG KÉP
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-5">
                <div
                  style={{
                    background:
                      'linear-gradient(160deg, rgba(255,255,255,0.84) 0%, rgba(241,247,253,0.78) 100%)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border border-[#C8D9EA]/90 px-5 py-7 text-center shadow-[0_20px_46px_-28px_rgba(24,45,70,0.22)] backdrop-blur-xs"
                >
                  <GeometricCornerBracket position="tl" />
                  <GeometricCornerBracket position="tr" />
                  <GeometricCornerBracket position="bl" />
                  <GeometricCornerBracket position="br" />

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#8E713D]"
                  >
                    OUR BELOVED FAMILIES
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[26px] font-bold tracking-[0.04em] text-[#172C43]"
                  >
                    Gia Đình Hai Bên
                  </h2>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#D7E3F0] py-5">
                    <div className="flex flex-col items-center px-1">
                      <span className="rounded-full border border-[#BFD2E6] bg-[#EFF5FC] px-3 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#2B4E74]">
                        Nhà Trai
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2.5 text-[14.5px] font-bold leading-snug text-[#172C43]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14.5px] font-bold leading-snug text-[#172C43]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#556C86]">
                        {card.groom.familyAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-center border-l border-[#D7E3F0] px-1">
                      <span className="rounded-full border border-[#DFCCA6] bg-[#FAF6EC] px-3 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#8A6D39]">
                        Nhà Gái
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2.5 text-[14.5px] font-bold leading-snug text-[#172C43]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14.5px] font-bold leading-snug text-[#172C43]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#556C86]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Modern Oval Medallion Couple Portraits */}
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                        className={`group relative aspect-[3/3.6] w-full overflow-hidden rounded-[999px] border border-[#6E93BC] bg-white p-1.5 shadow-[0_14px_30px_-16px_rgba(24,45,70,0.26)] ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.groom.avatarUrl || heroPhoto}
                          alt={card.groom.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-[999px] object-cover object-top transition duration-500 group-hover:scale-105"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2.5 top-3 rounded-full bg-white/95 p-1 text-[#1B324D] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#4E749E]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#172C43]"
                      >
                        {card.groom.fullName}
                      </p>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                        className={`group relative aspect-[3/3.6] w-full overflow-hidden rounded-[999px] border border-[#B89758] bg-white p-1.5 shadow-[0_14px_30px_-16px_rgba(120,96,52,0.26)] ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.bride.avatarUrl || heroPhoto}
                          alt={card.bride.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-[999px] object-cover object-top transition duration-500 group-hover:scale-105"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2.5 top-3 rounded-full bg-white/95 p-1 text-[#8A6D39] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[9.5px] font-bold uppercase tracking-[0.22em] text-[#8E713D]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#172C43]"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH KÍNH SƯƠNG TỐI GIẢN & THANH ĐẾM NGƯỢC NGUYÊN KHỐI
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div
                  style={{
                    background:
                      'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(238,245,252,0.82) 100%)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border border-[#C8D9EA]/90 px-5 py-6 shadow-[0_18px_44px_-26px_rgba(24,45,70,0.22)] backdrop-blur-xs"
                >
                  {/* Split Modern Magazine Calendar Header */}
                  <div className="flex items-end justify-between border-b border-[#D7E3F0] pb-3.5">
                    <div className="text-left">
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.26em] text-[#8E713D]">
                        NGÀY TRỌNG ĐẠI
                      </p>
                      <h2
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-0.5 text-[24px] font-bold leading-none text-[#172C43]"
                      >
                        Tháng {dateParts.monthPadded} / {dateParts.year}
                      </h2>
                    </div>
                    <span
                      style={{ fontFamily: resolvedScriptFont }}
                      className="text-[26px] leading-none text-[#4A739F]"
                    >
                      Save the Date
                    </span>
                  </div>

                  {/* Clean Modern Calendar Grid */}
                  <div className="mt-3.5 grid grid-cols-7 gap-1 text-center text-[10.5px] font-bold text-[#6280A0]">
                    {WEEKDAYS_VI.map((wd) => (
                      <div key={wd} className="py-1">
                        {wd}
                      </div>
                    ))}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-y-1.5 text-center text-[12.5px]">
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
                              ? 'bg-[#1B324D] font-bold text-[#F7E7C2] ring-2 ring-[#B89758] ring-offset-1 shadow-md'
                              : isEditing && onCalendarDateChange
                                ? 'cursor-pointer text-[#243B55] hover:bg-[#E7F0FA]'
                                : 'cursor-default text-[#243B55]'
                          }`}
                        >
                          <span>{dayNum}</span>
                          {isWeddingDay && (
                            <Heart className="absolute -right-1 -top-1 h-3 w-3 fill-[#B89758] text-white" />
                          )}
                        </button>
                      );
                    })}
                  </div>

                  {/* Unified Single-Bar Frosted Glass Countdown Strip */}
                  <div className="mt-5 grid grid-cols-4 divide-x divide-[#D7E3F0] rounded-2xl border border-[#B89758]/45 bg-white/90 py-3.5 text-center shadow-2xs">
                    {[
                      { value: countdown.days, label: 'Ngày' },
                      { value: countdown.hours, label: 'Giờ' },
                      { value: countdown.minutes, label: 'Phút' },
                      { value: countdown.seconds, label: 'Giây' },
                    ].map((item) => (
                      <div key={item.label} className="px-1">
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[25px] font-bold leading-none text-[#172C43]"
                        >
                          {String(item.value).padStart(2, '0')}
                        </p>
                        <p className="mt-1 text-[9.5px] font-bold uppercase tracking-[0.16em] text-[#8E713D]">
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
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#B9CFE6] bg-white px-4 py-2 text-[11.5px] font-semibold text-[#1B324D] transition hover:border-[#1B324D] hover:bg-[#1B324D] hover:text-white"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#537AA6]" />
                      <span>Google Calendar</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(calendarPayload)}
                      className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#B9CFE6] bg-white px-4 py-2 text-[11.5px] font-semibold text-[#1B324D] transition hover:border-[#1B324D] hover:bg-[#1B324D] hover:text-white"
                    >
                      <Download className="h-3.5 w-3.5 text-[#B89758]" />
                      <span>Lưu lịch (.ics)</span>
                    </button>
                  </div>
                </div>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH & LỊCH TRÌNH ĐÁNH SỐ TẠP CHÍ (01, 02, 03...)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-5">
                <div
                  style={{
                    background:
                      'linear-gradient(160deg, rgba(255,255,255,0.84) 0%, rgba(242,247,253,0.78) 100%)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border border-[#C8D9EA]/90 px-5 py-7 shadow-[0_18px_44px_-26px_rgba(24,45,70,0.2)] backdrop-blur-xs"
                >
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#8E713D]"
                    >
                      LOVE &amp; TIMELINE
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[36px] leading-tight text-[#172C43]"
                    >
                      {card.loveStoryTitle || 'Hành Trình Chung Đôi'}
                    </h2>
                    <p className="mt-2.5 text-[13px] leading-[1.85] text-[#455C75]">
                      “{card.loveStoryText}”
                    </p>
                  </div>

                  {timelineItems.length > 0 && (
                    <div className="mt-6 divide-y divide-[#DCE7F2] rounded-2xl border border-[#DCE7F2] bg-white/85 px-4">
                      {timelineItems.map((item, idx) => (
                        <div key={item.id || idx} className="flex items-start gap-3.5 py-3.5">
                          <span
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[24px] font-bold leading-none text-[#B89758]"
                          >
                            {String(idx + 1).padStart(2, '0')}
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="rounded-full bg-[#EDF4FC] px-2.5 py-0.5 text-[10.5px] font-bold tracking-[0.12em] text-[#2E5580]">
                                {item.time}
                              </span>
                              <h3
                                style={{ fontFamily: resolvedHeadingFont }}
                                className="text-[16px] font-bold text-[#172C43]"
                              >
                                {item.title}
                              </h3>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 5 — CHƯƠNG TRÌNH HÔN LỄ, BẢN ĐỒ & GỢI Ý DRESS CODE HIỆN ĐẠI
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#8E713D]"
                  >
                    WEDDING SCHEDULE
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[26px] font-bold text-[#172C43]"
                  >
                    Thời Gian &amp; Địa Điểm
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  {(card.events || []).map((ev, idx) => {
                    const safeMapUrl = sanitizeExternalUrl(ev.mapUrl);
                    return (
                      <div
                        key={ev.id || idx}
                        className="relative overflow-hidden rounded-[22px] border border-[#C8D9EA] bg-white/92 p-5 text-left shadow-[0_16px_38px_-24px_rgba(24,45,70,0.22)]"
                      >
                        {/* Architectural Navy-Gold Left Accent Spine */}
                        <div
                          aria-hidden="true"
                          className="absolute inset-y-0 left-0 w-1.5 bg-gradient-to-b from-[#1B324D] via-[#6E93BC] to-[#B89758]"
                        />

                        <div className="pl-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <p
                              style={{ fontFamily: resolvedHeadingFont }}
                              className="text-[19px] font-bold uppercase tracking-[0.1em] text-[#172C43]"
                            >
                              {ev.title}
                            </p>
                            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFCCA6] bg-[#FAF6EC] px-3 py-0.5 text-[11.5px] font-bold text-[#8A6D39]">
                              <Clock className="h-3 w-3 text-[#B89758]" />
                              <span>{ev.time}</span>
                            </span>
                          </div>

                          <p className="mt-1.5 text-[12.5px] font-semibold text-[#3C6087]">
                            {ev.date}
                            {ev.lunarDate ? (
                              <span className="ml-1.5 font-normal italic text-[#667D96]">
                                ({ev.lunarDate})
                              </span>
                            ) : null}
                          </p>

                          <div className="my-3 h-px w-full bg-gradient-to-r from-[#D7E3F0] via-[#B89758]/40 to-transparent" />

                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[16px] font-bold text-[#172C43]"
                          >
                            {ev.venueName}
                          </p>
                          <p className="mt-1 text-[12px] leading-relaxed text-[#556C86]">
                            {ev.address}
                          </p>

                          {safeMapUrl && (
                            <a
                              href={safeMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#1B324D] px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#F6E6BE] shadow-sm transition hover:bg-[#27466B]"
                            >
                              <MapPin className="h-3.5 w-3.5 text-[#DFC082]" />
                              <span>Xem Chỉ Đường Google Maps</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Modern Dress Code Palette Strip */}
                <div className="mt-5 rounded-[22px] border border-[#C8D9EA]/85 bg-white/82 px-5 py-4 text-center backdrop-blur-xs">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#8E713D]"
                  >
                    {customDressCode?.title || 'DRESS CODE • GỢI Ý TRANG PHỤC'}
                  </p>
                  {customDressCode?.note && (
                    <p className="mt-1 text-[11.5px] text-[#556C86]">{customDressCode.note}</p>
                  )}
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
                    {dressSwatches.map((sw, i) => (
                      <div key={`${sw.hex}-${i}`} className="flex flex-col items-center gap-1">
                        <span
                          style={{ backgroundColor: sw.hex }}
                          className="h-8 w-8 rounded-full border-2 border-white shadow-[0_4px_10px_rgba(24,45,70,0.2)] ring-1 ring-[#C8D9EA]"
                        />
                        {sw.label && (
                          <span className="text-[9.5px] font-medium text-[#556C86]">
                            {sw.label}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 6 — ALBUM KHOẢNH KHẮC (MODERN BENTO EDITORIAL COLLAGE)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#8E713D]"
                  >
                    GALLERY EDITION
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[36px] leading-tight text-[#172C43]"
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
                    <div className="mt-5 space-y-3">
                      {leadPhoto && (
                        <button
                          type="button"
                          onClick={() =>
                            isEditing ? onSelectImageAsset?.('gallery:0') : setLightboxIdx(0)
                          }
                          className="group relative block aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[24px] border border-[#B89758]/70 bg-white p-1.5 shadow-[0_20px_44px_-22px_rgba(24,45,70,0.26)]"
                        >
                          <img
                            src={leadPhoto}
                            alt="Ảnh cưới nổi bật"
                            loading="lazy"
                            style={{ objectPosition: getPhotoPosition(leadPhoto) }}
                            className="h-full w-full rounded-[18px] object-cover transition duration-700 group-hover:scale-[1.03]"
                          />
                        </button>
                      )}

                      {gridPhotos.length > 0 && (
                        <div className="grid grid-cols-2 gap-3">
                          {gridPhotos.map((url, offset) => {
                            const realIdx = hasLeadPortrait ? offset + 1 : offset;
                            return (
                              <button
                                key={`${url}-${realIdx}`}
                                type="button"
                                onClick={() =>
                                  isEditing
                                    ? onSelectImageAsset?.(`gallery:${realIdx}`)
                                    : setLightboxIdx(realIdx)
                                }
                                className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[20px] border border-[#C8D9EA] bg-white p-1.5 shadow-[0_14px_30px_-18px_rgba(24,45,70,0.2)]"
                              >
                                <img
                                  src={url}
                                  alt={`Khoảnh khắc cưới ${realIdx + 1}`}
                                  loading="lazy"
                                  style={{ objectPosition: getPhotoPosition(url) }}
                                  className="h-full w-full rounded-[14px] object-cover transition duration-500 group-hover:scale-[1.04]"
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
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 7 — XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-5">
                <div
                  style={{
                    background:
                      'linear-gradient(160deg, rgba(255,255,255,0.9) 0%, rgba(240,246,253,0.84) 100%)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border border-[#C8D9EA] px-5 py-7 shadow-[0_18px_44px_-26px_rgba(24,45,70,0.22)] backdrop-blur-xs"
                >
                  <GeometricCornerBracket position="tl" />
                  <GeometricCornerBracket position="tr" />

                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#8E713D]"
                    >
                      R.S.V.P &amp; WISHES
                    </p>
                    <h2
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1 text-[25px] font-bold text-[#172C43]"
                    >
                      Xác Nhận &amp; Sổ Lưu Bút
                    </h2>
                    <p className="mt-1.5 text-[12.5px] text-[#556C86]">
                      Hãy xác nhận tham dự để gia đình đón tiếp bạn thật chu đáo nhé!
                    </p>
                  </div>

                  <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-3.5">
                    <input
                      type="text"
                      required
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="Họ và tên của bạn *"
                      className="w-full rounded-xl border border-[#C8D9EA] bg-white px-3.5 py-2.5 text-[13px] text-[#172C43] placeholder:text-[#899DB3] focus:border-[#537AA6] focus:outline-none"
                    />

                    <input
                      type="tel"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder="Số điện thoại (không bắt buộc)"
                      className="w-full rounded-xl border border-[#C8D9EA] bg-white px-3.5 py-2.5 text-[13px] text-[#172C43] placeholder:text-[#899DB3] focus:border-[#537AA6] focus:outline-none"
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
                              ? 'border-[#1B324D] bg-[#1B324D] text-[#F6E6BE]'
                              : 'border-[#C8D9EA] bg-white text-[#344E6B] hover:bg-[#F1F6FC]'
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
                            ? 'border-[#4D77A4] bg-gradient-to-r from-[#5883B0] to-[#3B6490] text-white shadow-xs'
                            : 'border-[#C8D9EA] bg-white text-[#344E6B] hover:bg-[#F1F6FC]'
                        }`}
                      >
                        Sẽ đến chung vui
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[44px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-semibold transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#647587] bg-[#647587] text-white'
                            : 'border-[#C8D9EA] bg-white text-[#344E6B] hover:bg-[#F1F6FC]'
                        }`}
                      >
                        Tiếc quá, bận mất rồi
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between rounded-xl border border-[#C8D9EA] bg-white px-3.5 py-2">
                        <span className="text-[12.5px] font-medium text-[#344E6B]">
                          Số người tham dự
                        </span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C8D9EA] bg-[#F2F7FC] text-sm font-bold text-[#1B324D]"
                          >
                            -
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-bold text-[#172C43]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#C8D9EA] bg-[#F2F7FC] text-sm font-bold text-[#1B324D]"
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
                      placeholder="Viết lời chúc tốt đẹp gửi tới cô dâu & chú rể..."
                      className="w-full resize-none rounded-xl border border-[#C8D9EA] bg-white px-3.5 py-2.5 text-[13px] text-[#172C43] placeholder:text-[#899DB3] focus:border-[#537AA6] focus:outline-none"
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
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1B324D] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#F6E6BE] shadow-sm transition hover:bg-[#27466B] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5 text-[#DFC082]" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>

                  {wishes.length > 0 && (
                    <div className="mt-6 border-t border-[#DCE7F2] pt-5">
                      <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#8E713D]">
                        Lời Chúc Mới Nhất ({wishes.length})
                      </p>
                      <div className="mt-3 max-h-[240px] space-y-2.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 12).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-xl border border-[#DCE7F2] bg-white/95 p-3.5 shadow-2xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12.5px] font-bold text-[#172C43]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#7A90A8]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-[#455C75]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 8 — HỘP QUÀ SỨ XANH & PHONG THƯ LAN HỒ ĐIỆP (ẨN HOÀN TOÀN MÃ QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[10px] font-bold uppercase tracking-[0.32em] text-[#8E713D]"
                >
                  WEDDING GIFT
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[36px] leading-tight text-[#172C43]"
                >
                  Hộp Quà Mừng Cưới
                </h2>
                <p className="mx-auto mt-1.5 max-w-[310px] text-[12.5px] leading-relaxed text-[#556C86]">
                  Sự hiện diện của bạn là niềm vinh hạnh lớn nhất. Nếu muốn gửi quà mừng từ xa, hãy
                  chạm nhẹ vào phong thư sứ xanh lan hồ điệp bên dưới nhé.
                </p>

                {/* 3D Wedgewood-Porcelain & White-Orchid Sealed Gift Folio (Zero Exposed QR!) */}
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setGiftModalOpen(true)}
                    aria-label="Chạm mở hộp thư sứ xanh mừng cưới"
                    className="group relative w-full max-w-[324px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#4A74A0]"
                  >
                    <div
                      style={{
                        background:
                          'linear-gradient(145deg, #FFFFFF 0%, #EDF4FC 54%, #F8F5EE 100%)',
                        boxShadow:
                          '0 24px 48px -18px rgba(24,45,70,0.28), 0 4px 12px rgba(24,45,70,0.08)',
                      }}
                      className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[22px] border border-[#B8CFE6] transition-transform duration-500 ease-out group-hover:-translate-y-1"
                    >
                      {/* True-Alpha Hydrangea & White Orchid Florals Adorning Corners */}
                      <img
                        src={HYDRANGEA_ORCHID_TL}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute -left-3 -top-3 z-10 w-32 opacity-90"
                      />
                      <img
                        src={HYDRANGEA_ORCHID_BR}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-3 -right-3 z-10 w-28 opacity-85"
                      />

                      <div className="pointer-events-none absolute inset-2.5 z-10 rounded-[16px] border border-[#B89758]/45" />

                      {/* Geometric Envelope Flap */}
                      <svg
                        viewBox="0 0 320 210"
                        fill="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-[12] h-full w-full"
                      >
                        <path
                          d="M0 210 L122 118 M320 210 L198 118"
                          stroke="#C4D7EB"
                          strokeWidth="1"
                        />
                        <path
                          d="M0 0 L160 122 L320 0 Z"
                          fill="url(#phGiftFlap)"
                          stroke="#B89758"
                          strokeWidth="1.15"
                        />
                        <defs>
                          <linearGradient
                            id="phGiftFlap"
                            x1="160"
                            y1="0"
                            x2="160"
                            y2="122"
                            gradientUnits="userSpaceOnUse"
                          >
                            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
                            <stop offset="100%" stopColor="#E6F0FA" stopOpacity="0.93" />
                          </linearGradient>
                        </defs>
                      </svg>

                      {/* Octagonal Wedgewood-Blue & Gold Porcelain Seal */}
                      <div
                        style={{
                          clipPath:
                            'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
                          background:
                            'conic-gradient(from 30deg, #A98646, #F1DDA8, #B89758, #FFF5D9, #9B783B, #A98646)',
                          boxShadow: '0 12px 24px -6px rgba(24,45,70,0.4)',
                        }}
                        className="absolute left-1/2 top-[54%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center p-[2.5px] transition-transform duration-500 group-hover:scale-108"
                      >
                        <span
                          style={{
                            clipPath:
                              'polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%)',
                            background:
                              'radial-gradient(circle at 30% 28%, #4F79A6 0%, #1B324D 100%)',
                          }}
                          className="flex h-full w-full items-center justify-center"
                        >
                          <Gift className="h-4.5 w-4.5 text-[#F6E6BE]" />
                        </span>
                      </div>

                      <div className="absolute inset-x-0 bottom-3.5 z-20 flex justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#B89758]/80 bg-white/96 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#1B324D] shadow-xs transition group-hover:border-[#1B324D] group-hover:bg-[#1B324D] group-hover:text-[#F6E6BE]">
                          <Sparkles className="h-3 w-3 text-[#B89758]" />
                          <span>Chạm mở hộp quà mừng</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              </section>
            </PorcelainReveal>
          )}

          {/* PORCELAIN EDITORIAL CLOSING THANK-YOU FOOTER */}
          <footer className="px-5 pb-6 pt-3 text-center">
            <div
              style={{
                background:
                  'linear-gradient(160deg, rgba(255,255,255,0.88) 0%, rgba(238,245,252,0.82) 100%)',
              }}
              className="relative overflow-hidden rounded-[26px] border border-[#C8D9EA] px-6 py-8 shadow-xs"
            >
              <ArchitecturalCompassDivider className="mx-auto h-6 w-40" />
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-2.5 text-[42px] leading-none text-[#172C43]"
              >
                Thank You
              </p>
              <p className="mx-auto mt-2 max-w-[290px] text-[12.5px] leading-relaxed text-[#556C86]">
                Cảm ơn bạn đã dành tình cảm trân quý đến chung vui và chúc phúc cho hành trình mới
                của hai đứa!
              </p>
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-3 text-[13px] font-bold uppercase tracking-[0.26em] text-[#8E713D]"
              >
                {groomShort} &amp; {brideShort}
              </p>

              <button
                type="button"
                onClick={handleReplayOpening}
                className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#B9CFE6] bg-white px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#1B324D] transition hover:border-[#B89758] hover:bg-[#F2F7FC]"
              >
                <RotateCcw className="h-3 w-3 text-[#B89758]" />
                <span>Xem lại mở thiệp kính sương</span>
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
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#B9CFE6] bg-white/94 text-[#1B324D] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
            >
              {isMusicPlaying ? (
                <Music className="h-4 w-4 animate-spin text-[#4A739F]" style={{ animationDuration: '5s' }} />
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
                variant="delft-blue"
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
        @keyframes phPrismPetalGlide {
          0% {
            opacity: 0;
            transform: translate3d(0, 0, 0) scale(0.35) rotate(0deg);
          }
          22% {
            opacity: 0.96;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--px), var(--py), 0) scale(0.82) rotate(var(--pr));
          }
        }
      `}</style>
    </div>
  );
};
