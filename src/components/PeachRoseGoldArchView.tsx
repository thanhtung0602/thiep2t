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

export interface PeachRoseGoldArchViewProps {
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

/** Brand-new exclusive French Blue Hydrangea & White Phalaenopsis Orchid watercolor artwork */
const HYDRANGEA_TL_ART = '/images/vn-wedding/hydrangea-orchid-tl.jpg';
const HYDRANGEA_BR_ART = '/images/vn-wedding/hydrangea-orchid-br.jpg';
const DEFAULT_HERO_PORTRAIT = '/images/vn-wedding/couple-studio-ivory.webp';

/** Ultra-fine porcelain stardust & silver-champagne micro texture (static SVG, 0 CPU cost) */
const PORCELAIN_STARDUST_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Ccircle cx='28' cy='34' r='1.1' fill='%2388A6C4' opacity='0.28'/%3E%3Ccircle cx='146' cy='46' r='1.2' fill='%23C7AD80' opacity='0.34'/%3E%3Ccircle cx='88' cy='116' r='0.9' fill='%2388A6C4' opacity='0.24'/%3E%3Ccircle cx='158' cy='148' r='1.1' fill='%23C7AD80' opacity='0.32'/%3E%3Cpath d='M116 26 L117.5 30 L121.5 31.5 L117.5 33 L116 37 L114.5 33 L110.5 31.5 L114.5 30 Z' fill='%23C7AD80' opacity='0.32'/%3E%3C/svg%3E\")";

/** 12 French blue hydrangea petals, white orchid flecks & champagne stardust spiraling on unlock */
const HYDRANGEA_LOCKET_PARTICLES: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
  isStar?: boolean;
}> = [
  { x: -128, y: -116, rotate: -52, size: 13, delay: 0.03, color: '#9CB9D6' },
  { x: 126, y: -108, rotate: 48, size: 12, delay: 0.06, color: '#FFFFFF' },
  { x: -146, y: -18, rotate: -74, size: 11, delay: 0.1, color: '#B8CDE2' },
  { x: 148, y: -22, rotate: 72, size: 12, delay: 0.08, color: '#8AA8C7' },
  { x: -98, y: 102, rotate: -124, size: 11, delay: 0.14, color: '#DCE8F3' },
  { x: 104, y: 98, rotate: 128, size: 11, delay: 0.16, color: '#9FB8B5' },
  { x: -64, y: -148, rotate: -26, size: 8, delay: 0.05, color: '#D6BC8B', isStar: true },
  { x: 68, y: -144, rotate: 32, size: 9, delay: 0.09, color: '#E8D3A8', isStar: true },
  { x: -122, y: 46, rotate: -92, size: 8, delay: 0.12, color: '#CBB07E', isStar: true },
  { x: 124, y: 42, rotate: 96, size: 8, delay: 0.15, color: '#E3CDA2', isStar: true },
  { x: -34, y: 138, rotate: -148, size: 10, delay: 0.18, color: '#A6C0DA' },
  { x: 38, y: 134, rotate: 152, size: 10, delay: 0.2, color: '#FFFFFF' },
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

/** French Porcelain Cathedral Arch & Stepped Champagne-Gold Frame */
const PorcelainCathedralArchFrame: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 400 700"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
  >
    <defs>
      <linearGradient id="porcelain-arch-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#D6C098" />
        <stop offset="50%" stopColor="#B89B6B" />
        <stop offset="100%" stopColor="#D5BE94" />
      </linearGradient>
    </defs>
    {/* Outer Fine Powder-Blue Architectural Perimeter */}
    <rect
      x="14"
      y="14"
      width="372"
      height="672"
      rx="18"
      stroke="#C4D4E4"
      strokeWidth="0.9"
      strokeOpacity="0.85"
    />
    {/* Inner Tall Cathedral Champagne-Gold Arch with Stepped Corner Notches */}
    <path
      d="M 26 208 A 174 174 0 0 1 374 208 L 374 662 L 42 662 L 42 650 L 26 650 Z"
      stroke="url(#porcelain-arch-gold)"
      strokeWidth="1.2"
    />
    {/* Right & Left Minimalist Diamond Accent Notches */}
    <polygon points="374,204 380,210 374,216 368,210" stroke="#BFA273" strokeWidth="1" fill="#FBFBF9" />
    <polygon points="26,440 32,446 26,452 20,446" stroke="#BFA273" strokeWidth="1" fill="#FBFBF9" />
  </svg>
);

/** Cohesive French Porcelain Stationery Plaque with Alternating Blue Hydrangea Corner Sprays */
const PorcelainBotanicalCard: React.FC<{
  children: React.ReactNode;
  floralCorner?: 'tl' | 'br' | 'both' | 'none';
  className?: string;
}> = ({ children, floralCorner = 'tl', className = '' }) => (
  <div
    style={{
      background:
        'linear-gradient(168deg, rgba(255,255,255,0.98) 0%, rgba(249,251,253,0.96) 58%, rgba(242,247,251,0.95) 100%)',
      boxShadow: '0 18px 44px -26px rgba(30,51,73,0.22)',
    }}
    className={`relative overflow-hidden rounded-[22px] border border-[#D4E0EC] px-5 py-7 ${className}`}
  >
    {/* Inner Champagne-Gold Hairline Border */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-2 rounded-[16px] border border-[#D4BF99]/55"
    />
    {/* Subtle Porcelain Blue Ambient Wash */}
    <div
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 86% 12%, rgba(168,195,220,0.2) 0%, transparent 52%), radial-gradient(circle at 12% 88%, rgba(206,184,142,0.14) 0%, transparent 50%)',
      }}
      className="pointer-events-none absolute inset-0"
    />
    {(floralCorner === 'tl' || floralCorner === 'both') && (
      <img
        src={HYDRANGEA_TL_ART}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute -left-3 -top-3 z-0 w-28 opacity-90 mix-blend-multiply sm:w-32"
      />
    )}
    {(floralCorner === 'br' || floralCorner === 'both') && (
      <img
        src={HYDRANGEA_BR_ART}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute -bottom-3 -right-3 z-0 w-28 opacity-90 mix-blend-multiply sm:w-32"
      />
    )}
    <div className="relative z-10">{children}</div>
  </div>
);

/** Subtle Porcelain & Champagne-Gold Diamond Divider */
const PorcelainDivider: React.FC<{ className?: string }> = ({ className = 'my-2' }) => (
  <div className={`flex items-center justify-center gap-2.5 px-8 text-[#BFA273] ${className}`}>
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#C6D5E4] to-transparent" />
    <span className="h-1.5 w-1.5 rotate-45 border border-[#BFA273] bg-[#FBFBF9]" />
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#C6D5E4] to-transparent" />
  </div>
);

/** One-shot IntersectionObserver reveal (pure GPU transform & opacity) */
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
        rootMargin: '0px 0px -30px 0px',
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
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 18px, 0)',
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
  const parsed = extractYmdHmFromIso(iso, fromDisplay || '2026-09-15', '17:00');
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

function getInitialsMonogram(groomShort: string, brideShort: string): string {
  const gWord = groomShort.trim().split(/\s+/).pop() || 'M';
  const bWord = brideShort.trim().split(/\s+/).pop() || 'A';
  return `${gWord.charAt(0).toUpperCase()} & ${bWord.charAt(0).toUpperCase()}`;
}

export const PeachRoseGoldArchView: React.FC<PeachRoseGoldArchViewProps> = ({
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
  // UNIQUE OPENING: "WEDGWOOD SAPPHIRE CAMEO LOCKET & DIAGONAL HYDRANGEA SPLIT"
  // ============================================================================
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;
  const [locketPhase, setLocketPhase] = useState<
    'sealed' | 'unlock' | 'diagonal-part' | 'dissolve' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      setLocketPhase('open');
    } else {
      clearOpenTimers();
      setLocketPhase('sealed');
    }
  }, [isOpen, clearOpenTimers]);

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      setLocketPhase('sealed');
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearOpenTimers]);

  // Lock background desktop wheel/touch scroll while sealed WITHOUT toggling scrollbar/overflow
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

  // Modals & Lightbox (QR stays concealed inside the Wedgwood Porcelain Sealed Letter!)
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
  const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || 'Hoàng Minh';
  const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || 'Bảo Anh';
  const monogram = useMemo(() => getInitialsMonogram(groomShort, brideShort), [groomShort, brideShort]);
  const timeFormatted = formatViTimeLabel(
    card.weddingTimeDisplay || primaryEvent?.time || '17:00',
    'colon'
  );

  const heroPhoto = card.heroPhotoUrl?.trim() || DEFAULT_HERO_PORTRAIT;
  const galleryPhotos = useMemo(() => {
    const base = Array.isArray(card.gallery) ? card.gallery.filter(Boolean) : [];
    return base.length > 0 ? base : [heroPhoto];
  }, [card.gallery, heroPhoto]);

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

  const handleUnlockLocket = useCallback(() => {
    if (locketPhase !== 'sealed' || isOpen) return;
    clearOpenTimers();

    // Synchronous user-gesture music start (iOS Safari / Android Chrome autoplay compliance)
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
      setLocketPhase('dissolve');
      const tReduced = window.setTimeout(() => {
        setLocketPhase('open');
        setOpenState(true);
      }, 200);
      openTimersRef.current = [tReduced];
      return;
    }

    // Beat 1: Sapphire-Gold Cameo Locket turns 90deg + hydrangea petals spiral outward
    setLocketPhase('unlock');

    // Beat 2: Diagonal opposing porcelain-silk panels glide smoothly UP-LEFT & DOWN-RIGHT
    const tPart = window.setTimeout(() => {
      setLocketPhase('diagonal-part');
    }, 420);

    // Beat 3: Silky pure-GPU cross-dissolve onto pre-mounted Hero underneath (0px desktop jolt!)
    const tDissolve = window.setTimeout(() => {
      setLocketPhase('dissolve');
    }, 1620);

    const tDone = window.setTimeout(() => {
      setLocketPhase('open');
      setOpenState(true);
    }, 2440);

    openTimersRef.current = [tPart, tDissolve, tDone];
  }, [
    locketPhase,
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
      setLocketPhase('sealed');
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
      venueName: primaryEvent?.venueName || 'Sảnh Cẩm Tú Cầu — White Palace',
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
    gift: 'Phong thư mừng cưới',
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

  const isUnlocking = locketPhase !== 'sealed';
  const isParting = locketPhase === 'diagonal-part' || locketPhase === 'dissolve';
  const isDissolving = locketPhase === 'dissolve';

  return (
    <div
      style={{
        fontFamily: resolvedBodyFont,
        ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
      }}
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-[#FBFBF9]'
            : 'min-h-full bg-[#FBFBF9]'
          : 'min-h-[100dvh] bg-[#E3EAF0] sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN FRENCH PORCELAIN & HYDRANGEA EDITORIAL SHEET (ALWAYS stable full height = 0px jolt!) */}
      <div
        ref={cardRootRef}
        style={{
          backgroundColor: '#FBFBF9',
          backgroundImage: `${PORCELAIN_STARDUST_URI}, radial-gradient(circle at 12% 20%, rgba(168,195,220,0.22) 0%, transparent 45%), radial-gradient(circle at 88% 60%, rgba(196,214,232,0.24) 0%, transparent 46%)`,
          color: '#1E3349',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[28px] sm:shadow-[0_32px_88px_-24px_rgba(30,51,73,0.24)] sm:ring-1 sm:ring-[#D0DDE9]'
        }`}
      >
        {/* Studio Direct Text Edit Layer (invisible for guests) */}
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
            PHA 0 — UNIQUE OPENING: WEDGWOOD SAPPHIRE CAMEO LOCKET & DIAGONAL SPLIT
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: isUnlocking ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Màn mở khóa sứ xanh Cẩm Tú Cầu"
              style={{
                opacity: isDissolving ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 200ms ease-out'
                  : 'opacity 800ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full items-center justify-center overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-t-[28px] sm:shadow-[0_32px_88px_-24px_rgba(30,51,73,0.24)] sm:ring-1 sm:ring-[#D0DDE9]'
              }`}
            >
              {/* UPPER-LEFT DIAGONAL PORCELAIN SILK PANEL (Blue Hydrangea & White Orchid Bouquet!) */}
              <div
                aria-hidden="true"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                  background:
                    'linear-gradient(135deg, #FFFFFF 0%, #F7FAFC 56%, #EAF1F7 100%)',
                  transform: isParting
                    ? 'translate3d(-104%, -104%, 0)'
                    : 'translate3d(0, 0, 0)',
                  transition: 'transform 1340ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-0 z-20"
              >
                <PorcelainCathedralArchFrame />
                <img
                  src={HYDRANGEA_TL_ART}
                  alt=""
                  className="absolute -left-2 -top-2 w-52 mix-blend-multiply sm:w-56"
                />
              </div>

              {/* LOWER-RIGHT DIAGONAL PORCELAIN SILK PANEL (Blue Hydrangea & White Orchid Bouquet!) */}
              <div
                aria-hidden="true"
                style={{
                  clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
                  background:
                    'linear-gradient(315deg, #FFFFFF 0%, #F7FAFC 56%, #E8EFF6 100%)',
                  transform: isParting
                    ? 'translate3d(104%, 104%, 0)'
                    : 'translate3d(0, 0, 0)',
                  transition: 'transform 1340ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-0 z-20"
              >
                <PorcelainCathedralArchFrame />
                <img
                  src={HYDRANGEA_BR_ART}
                  alt=""
                  className="absolute -bottom-2 -right-2 w-52 mix-blend-multiply sm:w-56"
                />
              </div>

              {/* DIAGONAL CHAMPAGNE-GOLD HAIRLINE SEAM & GLEAM */}
              <div
                aria-hidden="true"
                style={{
                  width: '165%',
                  height: '2px',
                  background:
                    'linear-gradient(90deg, transparent 5%, #C9B182 30%, #FFFBF2 50%, #C9B182 70%, transparent 95%)',
                  transform: isParting
                    ? 'rotate(-58deg) scaleX(0)'
                    : isUnlocking
                      ? 'rotate(-58deg) scaleX(1.06)'
                      : 'rotate(-58deg) scaleX(0.95)',
                  opacity: isParting ? 0 : isUnlocking ? 1 : 0.7,
                  transition:
                    'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms ease-out',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-30"
              />

              {/* SOFT PORCELAIN-BLUE & GOLD AMBIENT HALO ON UNLOCK */}
              <div
                aria-hidden="true"
                style={{
                  width: '340px',
                  height: '340px',
                  background:
                    'radial-gradient(circle, rgba(255,253,248,0.92) 0%, rgba(168,195,222,0.34) 46%, transparent 72%)',
                  opacity: isParting ? 0 : isUnlocking ? 0.92 : 0,
                  transform: isParting
                    ? 'scale(1.5)'
                    : isUnlocking
                      ? 'scale(1.05)'
                      : 'scale(0.55)',
                  transition:
                    'opacity 840ms ease-out, transform 1100ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-[32] rounded-full"
              />

              {/* 12 SPIRALING HYDRANGEA PETALS & CHAMPAGNE STARDUST */}
              {isUnlocking && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[35] flex items-center justify-center"
                >
                  <span
                    style={{
                      animation: 'porcelainRingBloom 920ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                      willChange: 'transform, opacity',
                    }}
                    className="absolute h-24 w-24 rounded-full border border-[#8BA9C7]"
                  />
                  {HYDRANGEA_LOCKET_PARTICLES.map((pt, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: `${pt.size}px`,
                        height: pt.isStar ? `${pt.size}px` : `${Math.round(pt.size * 0.65)}px`,
                        backgroundColor: pt.color,
                        borderRadius: pt.isStar ? '999px' : '72% 14% 72% 14%',
                        boxShadow: pt.isStar
                          ? '0 0 8px rgba(198,172,122,0.75)'
                          : '0 2px 6px rgba(30,51,73,0.16)',
                        animation: `porcelainLocketSpiral 1480ms cubic-bezier(0.22, 1, 0.36, 1) ${pt.delay}s forwards`,
                        ['--px' as string]: `${pt.x}px`,
                        ['--py' as string]: `${pt.y}px`,
                        ['--pr' as string]: `${pt.rotate}deg`,
                        willChange: 'transform, opacity',
                      }}
                      className="absolute opacity-0"
                    />
                  ))}
                </div>
              )}

              {/* CENTER COUPLE INVITATION & WEDGWOOD SAPPHIRE CAMEO LOCKET */}
              <div
                style={{
                  opacity: isParting ? 0 : 1,
                  transform: isParting ? 'scale(0.92)' : 'scale(1)',
                  transition: 'opacity 480ms ease-out, transform 540ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="relative z-40 flex max-w-[330px] flex-col items-center px-6 text-center"
              >
                {guestName && (
                  <p className="mb-3 rounded-full border border-[#C6D5E4] bg-white/95 px-4 py-1 text-[10.5px] font-medium tracking-[0.14em] text-[#49637C] shadow-xs">
                    Kính mời: <strong className="font-semibold text-[#1E3349]">{guestName}</strong>
                  </p>
                )}

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#66829E]"
                >
                  LỄ THÀNH HÔN • SAVE THE DATE
                </p>

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1.5 text-[42px] leading-[1.1] text-[#1E3349]"
                >
                  {groomShort} <span className="text-[28px] text-[#B89B6B]">&amp;</span> {brideShort}
                </p>

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1.5 text-[11.5px] font-semibold tracking-[0.26em] text-[#5B7590]"
                >
                  {dateParts.dayPadded} • {dateParts.monthPadded} • {dateParts.year}
                </p>

                {/* Rotating Wedgwood Sapphire & Champagne-Gold Cameo Locket Button */}
                <button
                  type="button"
                  onClick={handleUnlockLocket}
                  aria-label="Chạm khóa sứ xanh để mở thiệp cưới"
                  className="group relative mt-7 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5C7C9C]"
                >
                  <div
                    style={{
                      transform: isUnlocking ? 'rotate(90deg) scale(1.12)' : 'rotate(0deg) scale(1)',
                      opacity: isParting ? 0 : 1,
                      transition:
                        'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                    className="relative flex h-[110px] w-[110px] items-center justify-center"
                  >
                    <span
                      style={{
                        background:
                          'radial-gradient(circle, rgba(132,165,198,0.42) 0%, rgba(132,165,198,0) 70%)',
                      }}
                      className="pointer-events-none absolute -inset-4 animate-pulse rounded-full"
                    />
                    <svg
                      viewBox="0 0 120 120"
                      aria-hidden="true"
                      className={`pointer-events-none absolute inset-0 h-full w-full ${
                        reducedMotion ? '' : 'animate-[spin_30s_linear_infinite]'
                      }`}
                    >
                      <circle
                        cx="60"
                        cy="60"
                        r="53"
                        fill="none"
                        stroke="#C2A676"
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />
                      <polygon points="60,3 63,8 60,13 57,8" fill="#6F8FAD" />
                      <polygon points="60,107 63,112 60,117 57,112" fill="#6F8FAD" />
                    </svg>

                    {/* Deep Wedgwood Sapphire Cameo Center Framed in Champagne Gold */}
                    <span
                      style={{
                        background:
                          'radial-gradient(circle at 30% 24%, #EFE1C3 0%, #C7AA77 56%, #9E804E 100%)',
                        boxShadow:
                          '0 14px 28px -8px rgba(30,51,73,0.42), inset 0 2px 5px rgba(255,255,255,0.9)',
                      }}
                      className="flex h-[84px] w-[84px] items-center justify-center rounded-full p-[5px] transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                    >
                      <span
                        style={{
                          background:
                            'radial-gradient(circle at 34% 28%, #314F6E 0%, #1E3349 68%, #152536 100%)',
                        }}
                        className="flex h-full w-full items-center justify-center rounded-full border border-[#F1E2C4]/70"
                      >
                        <span
                          style={{ fontFamily: resolvedScriptFont }}
                          className="text-[22px] font-bold leading-none text-[#F7ECD6]"
                        >
                          {monogram}
                        </span>
                      </span>
                    </span>
                  </div>

                  <span className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#B8CBE0] bg-white/95 px-5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1E3349] shadow-xs transition group-hover:border-[#1E3349] group-hover:bg-[#1E3349] group-hover:text-white">
                    <Sparkles className="h-3.5 w-3.5 text-[#B89B6B]" />
                    <span>Chạm Mở Khóa Sứ Xanh</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN PORCELAIN BLUE HYDRANGEA & WHITE ORCHID EDITORIAL SUITE
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — HERO COUTURE CATHEDRAL ARCH (PORCELAIN HYDRANGEA & ORCHID)
             -------------------------------------------------------------------- */}
          <section className="relative flex min-h-[770px] w-full flex-col items-center justify-between overflow-hidden px-5 pb-11 pt-11 text-center sm:min-h-[800px]">
            {/* Subtle Powder-Blue & Champagne Sunlight Glow */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse at 18% 18%, rgba(168,195,222,0.28) 0%, transparent 48%), radial-gradient(ellipse at 86% 84%, rgba(168,195,222,0.28) 0%, transparent 48%)',
              }}
              className="pointer-events-none absolute inset-0 z-0"
            />

            {/* Architectural Cathedral Champagne-Gold Arch Frame */}
            <PorcelainCathedralArchFrame className="z-10" />

            {/* Lush Blue Hydrangea & White Orchid Spray — TOP-LEFT */}
            <img
              src={HYDRANGEA_TL_ART}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 -top-2 z-20 w-48 mix-blend-multiply sm:w-52"
            />

            {/* Lush Blue Hydrangea & White Orchid Spray — BOTTOM-RIGHT */}
            <img
              src={HYDRANGEA_BR_ART}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 z-20 w-48 mix-blend-multiply sm:w-52"
            />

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

            {/* TOP EDITORIAL HEADER */}
            <div className="relative z-30 mt-6 flex flex-col items-center px-6">
              {guestName && (
                <p className="mb-2.5 rounded-full border border-[#C6D5E4] bg-white/95 px-3.5 py-0.5 text-[10px] font-medium tracking-[0.14em] text-[#4C6782] shadow-xs">
                  Kính mời: <strong className="font-semibold text-[#1E3349]">{guestName}</strong>
                </p>
              )}

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#607D9A]"
              >
                LỄ THÀNH HÔN • SAVE THE DATE
              </p>

              <h1
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-1.5 px-2 text-[44px] font-normal leading-[1.1] text-[#1E3349] sm:text-[50px]"
              >
                {groomShort} <span className="text-[30px] text-[#B89B6B]">&amp;</span> {brideShort}
              </h1>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[12.5px] font-medium italic tracking-[0.06em] text-[#5B7590]"
              >
                Cùng gia đình hai bên trân trọng kính mời
              </p>
            </div>

            {/* CENTER CRISP CATHEDRAL-ARCH MUSEUM MAT PORTRAIT */}
            <div
              onClick={isEditing ? () => onSelectImageAsset?.('hero') : undefined}
              className={`relative z-20 my-3 w-full max-w-[274px] ${isEditing ? 'cursor-pointer' : ''}`}
            >
              <div className="relative rounded-t-[160px] rounded-b-[18px] border border-[#C5AB7E] bg-white p-2 shadow-[0_22px_50px_-20px_rgba(30,51,73,0.3)]">
                <div className="relative aspect-[3/3.85] w-full overflow-hidden rounded-t-[152px] rounded-b-[12px] border border-[#DCE6F0] bg-[#EEF3F7]">
                  <img
                    src={heroPhoto}
                    alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </div>

              {isEditing && onSelectImageAsset && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectImageAsset('hero');
                  }}
                  className="absolute right-3 top-3 z-30 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C6D5E4] bg-white/95 px-3 py-1 text-[10.5px] font-semibold text-[#1E3349] shadow-xs hover:bg-white"
                >
                  <Camera className="h-3 w-3" />
                  <span>Đổi ảnh</span>
                </button>
              )}
            </div>

            {/* BOTTOM ARCHITECTURAL DATE STRIP + VENUE */}
            <div className="relative z-30 flex max-w-[310px] flex-col items-center px-4 pb-3">
              <div
                style={{ fontFamily: resolvedHeadingFont }}
                className="flex items-center justify-center gap-3 text-[#1E3349]"
              >
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5D7A96]">
                  {dateParts.weekdayUpper}
                </span>
                <span className="h-5 w-[1px] bg-[#C5AB7E]" />
                <span className="text-[28px] font-semibold leading-none tracking-tight">
                  {dateParts.dayPadded}
                </span>
                <span className="h-5 w-[1px] bg-[#C5AB7E]" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#5D7A96]">
                  THÁNG {dateParts.monthPadded}, {dateParts.year}
                </span>
              </div>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1.5 text-[12.5px] font-semibold uppercase tracking-[0.2em] text-[#9E8151]"
              >
                VÀO LÚC {timeFormatted}
              </p>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[13.5px] font-semibold leading-snug text-[#273E56]"
              >
                {primaryEvent?.venueName || 'Sảnh Cẩm Tú Cầu — White Palace'}
              </p>
              {primaryEvent?.address && (
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#5C748C]">
                  {primaryEvent.address}
                </p>
              )}
            </div>
          </section>

          <PorcelainDivider />

          {/* --------------------------------------------------------------------
              KHỐI 2 — GIA ĐÌNH HAI BÊN & ẢNH CHÂN DUNG VÒM SỨ XANH
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PorcelainBotanicalCard floralCorner="tl" className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#66829E]"
                  >
                    Trân Trọng Báo Tin
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[23px] font-semibold text-[#1E3349]"
                  >
                    Gia Đình Hai Bên
                  </h2>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#DCE6F0] py-5">
                    <div className="flex flex-col items-center px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9D8051]">
                        Nhà Trai
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[14px] font-semibold leading-snug text-[#1E3349]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14px] font-semibold leading-snug text-[#1E3349]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#587088]">
                        {card.groom.familyAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-center border-l border-[#DCE6F0] px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9D8051]">
                        Nhà Gái
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[14px] font-semibold leading-snug text-[#1E3349]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14px] font-semibold leading-snug text-[#1E3349]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#587088]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Cathedral-Arch Framed Couple Avatars */}
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#C6D5E4] bg-white p-1.5 shadow-xs ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.groom.avatarUrl || heroPhoto}
                          alt={card.groom.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-t-[999px] rounded-b-[10px] object-cover object-top"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#1E3349] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#66829E]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#1E3349]"
                      >
                        {card.groom.fullName}
                      </p>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#D4BF99] bg-white p-1.5 shadow-xs ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.bride.avatarUrl || heroPhoto}
                          alt={card.bride.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-t-[999px] rounded-b-[10px] object-cover object-top"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#9E8050] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9E8050]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#1E3349]"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </PorcelainBotanicalCard>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH THÁNG SỨ XANH & DẢI ĐẾM NGƯỢC SAPPHIRE CONTRAST BAND
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <PorcelainBotanicalCard floralCorner="br">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#66829E]"
                  >
                    Save The Date
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#1E3349]"
                  >
                    Ngày Chung Đôi
                  </h2>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[14px] font-medium text-[#3B556F]"
                  >
                    {card.weddingDateDisplay}
                  </p>
                  {card.lunarDateDisplay && (
                    <p className="mt-0.5 text-[11.5px] italic text-[#68819A]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}

                  {/* Porcelain Calendar Grid */}
                  <div className="mt-5 rounded-[16px] border border-[#DCE6F0] bg-white/95 px-3.5 py-4">
                    <div className="flex items-center justify-between border-b border-[#E7EEF5] pb-2.5">
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-sm font-semibold uppercase tracking-[0.22em] text-[#1E3349]"
                      >
                        THÁNG {dateParts.monthPadded}
                      </span>
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-sm font-medium tracking-[0.22em] text-[#708BA6]"
                      >
                        {dateParts.year}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-7 gap-1 text-[10.5px] font-semibold text-[#6F8BA7]">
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
                                ? 'bg-[#1E3349] font-semibold text-[#F7ECD6] shadow-[0_6px_14px_-4px_rgba(30,51,73,0.55)]'
                                : isEditing && onCalendarDateChange
                                  ? 'cursor-pointer text-[#354E68] hover:bg-[#EAF1F7]'
                                  : 'cursor-default text-[#354E68]'
                            }`}
                          >
                            <span>{dayNum}</span>
                            {isWeddingDay && (
                              <Heart className="absolute -right-1 -top-1 h-3 w-3 fill-[#C8AC7B] text-white" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Architectural Wedgwood Sapphire Countdown Band (Editorial Contrast Break!) */}
                  <div
                    style={{
                      background: 'linear-gradient(135deg, #253E59 0%, #1B2F44 100%)',
                    }}
                    className="mt-5 grid grid-cols-4 gap-2 rounded-[16px] border border-[#C6AB7B]/55 p-3 shadow-md"
                  >
                    {[
                      { value: countdown.days, label: 'Ngày' },
                      { value: countdown.hours, label: 'Giờ' },
                      { value: countdown.minutes, label: 'Phút' },
                      { value: countdown.seconds, label: 'Giây' },
                    ].map((item, i) => (
                      <div
                        key={item.label}
                        className={`py-1.5 ${i > 0 ? 'border-l border-white/15' : ''}`}
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[25px] font-semibold leading-none text-[#F4E4C4]"
                        >
                          {String(item.value).padStart(2, '0')}
                        </p>
                        <p className="mt-1.5 text-[9.5px] font-medium uppercase tracking-[0.16em] text-[#B9CDE0]">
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
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#C6D5E4] bg-white px-4 py-2 text-[11.5px] font-medium text-[#1E3349] transition hover:border-[#6685A4] hover:bg-[#F3F7FB]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#5D7E9E]" />
                      <span>Google Calendar</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(calendarPayload)}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C6D5E4] bg-white px-4 py-2 text-[11.5px] font-medium text-[#1E3349] transition hover:border-[#6685A4] hover:bg-[#F3F7FB]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#5D7E9E]" />
                      <span>Tải lịch (.ics)</span>
                    </button>
                  </div>
                </PorcelainBotanicalCard>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH & LỊCH TRÌNH HÔN LỄ
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PorcelainBotanicalCard floralCorner="tl">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#66829E]"
                    >
                      Our Love Story
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#1E3349]"
                    >
                      {card.loveStoryTitle || 'Duyên Hoa Sương Mai'}
                    </h2>
                    <p className="mt-3 text-[13px] leading-[1.82] text-[#455E77]">
                      {card.loveStoryText}
                    </p>
                  </div>

                  {timelineItems.length > 0 && (
                    <div className="relative mt-6 space-y-5 border-l border-[#C5D5E4] pl-5">
                      {timelineItems.map((item, idx) => (
                        <div key={item.id || idx} className="relative">
                          <span className="absolute -left-[25px] top-1.5 flex h-2.5 w-2.5 rotate-45 border border-[#C0A271] bg-white" />
                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E8050]"
                          >
                            {item.time}
                          </p>
                          <h3
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="mt-0.5 text-[16px] font-semibold text-[#1E3349]"
                          >
                            {item.title}
                          </h3>
                        </div>
                      ))}
                    </div>
                  )}
                </PorcelainBotanicalCard>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 5 — CHƯƠNG TRÌNH HÔN LỄ & CHỈ ĐƯỜNG GOOGLE MAPS
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#66829E]"
                  >
                    Wedding Ceremony
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#1E3349]"
                  >
                    Chương Trình Hôn Lễ
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  {(card.events || []).map((ev, idx) => {
                    const safeMapUrl = sanitizeExternalUrl(ev.mapUrl);
                    return (
                      <PorcelainBotanicalCard
                        key={ev.id || idx}
                        floralCorner={idx % 2 === 0 ? 'br' : 'tl'}
                        className="py-6 text-center"
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[18px] font-semibold uppercase tracking-[0.16em] text-[#1E3349]"
                        >
                          {ev.title}
                        </p>

                        <div className="mt-2.5 flex items-center justify-center gap-2 text-[12.5px] font-medium text-[#5A7896]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{ev.time}</span>
                          <span>•</span>
                          <span>{ev.date}</span>
                        </div>

                        {ev.lunarDate && (
                          <p className="mt-0.5 text-[11px] italic text-[#7088A0]">
                            ({ev.lunarDate})
                          </p>
                        )}

                        <PorcelainDivider className="my-3" />

                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[15.5px] font-semibold text-[#1E3349]"
                        >
                          {ev.venueName}
                        </p>
                        <p className="mt-1 text-[12px] leading-relaxed text-[#526A82]">
                          {ev.address}
                        </p>

                        {safeMapUrl && (
                          <a
                            href={safeMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#B8CBE0] bg-white px-5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#1E3349] transition hover:border-[#1E3349] hover:bg-[#1E3349] hover:text-white"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Xem Chỉ Đường</span>
                          </a>
                        )}
                      </PorcelainBotanicalCard>
                    );
                  })}
                </div>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 6 — ALBUM KHOẢNH KHẮC SỨ XANH + LIGHTBOX
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PorcelainBotanicalCard floralCorner="both">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#66829E]"
                    >
                      Our Moments
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#1E3349]"
                    >
                      Album Khoảnh Khắc
                    </h2>
                  </div>

                  <div className="mt-5 space-y-3">
                    {galleryPhotos[0] && (
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? onSelectImageAsset?.('gallery:0') : setLightboxIdx(0)
                        }
                        className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-t-[170px] rounded-b-[16px] border border-[#C5AB7E] bg-white p-1.5 shadow-xs"
                      >
                        <img
                          src={galleryPhotos[0]}
                          alt="Ảnh cưới nổi bật"
                          loading="lazy"
                          className="h-full w-full rounded-t-[162px] rounded-b-[11px] object-cover object-top transition duration-500 group-hover:scale-[1.02]"
                        />
                      </button>
                    )}

                    {galleryPhotos.length > 1 && (
                      <div className="grid grid-cols-2 gap-3">
                        {galleryPhotos.slice(1).map((url, offset) => {
                          const realIdx = offset + 1;
                          return (
                            <button
                              key={`${url}-${realIdx}`}
                              type="button"
                              onClick={() =>
                                isEditing
                                  ? onSelectImageAsset?.(`gallery:${realIdx}`)
                                  : setLightboxIdx(realIdx)
                              }
                              className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[14px] border border-[#D4E0EC] bg-white p-1 shadow-xs"
                            >
                              <img
                                src={url}
                                alt={`Khoảnh khắc cưới ${realIdx + 1}`}
                                loading="lazy"
                                className="h-full w-full rounded-[10px] object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </PorcelainBotanicalCard>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 7 — XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PorcelainBotanicalCard floralCorner="tl">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#66829E]"
                    >
                      Kindly Reply
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#1E3349]"
                    >
                      Xác Nhận &amp; Lời Chúc
                    </h2>
                    <p className="mt-1.5 text-[12.5px] text-[#526A82]">
                      Rất mong nhận được xác nhận tham dự và lời chúc phúc từ bạn!
                    </p>
                  </div>

                  <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-3.5">
                    <input
                      type="text"
                      required
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="Họ và tên của bạn *"
                      className="w-full rounded-xl border border-[#CFDCE8] bg-white px-3.5 py-2.5 text-[13px] text-[#1E3349] placeholder:text-[#869CB2] focus:border-[#5D7E9E] focus:outline-none"
                    />

                    <input
                      type="tel"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder="Số điện thoại (không bắt buộc)"
                      className="w-full rounded-xl border border-[#CFDCE8] bg-white px-3.5 py-2.5 text-[13px] text-[#1E3349] placeholder:text-[#869CB2] focus:border-[#5D7E9E] focus:outline-none"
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
                          className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                            rsvpSide === opt.id
                              ? 'border-[#1E3349] bg-[#1E3349] text-white'
                              : 'border-[#CFDCE8] bg-white text-[#3F5872] hover:bg-[#F1F6FA]'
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
                        className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                          rsvpStatus === 'attending'
                            ? 'border-[#5D7F9F] bg-[#5D7F9F] text-white'
                            : 'border-[#CFDCE8] bg-white text-[#3F5872] hover:bg-[#F1F6FA]'
                        }`}
                      >
                        Sẽ đến chung vui
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#7E8C9A] bg-[#7E8C9A] text-white'
                            : 'border-[#CFDCE8] bg-white text-[#3F5872] hover:bg-[#F1F6FA]'
                        }`}
                      >
                        Tiếc quá, bận mất rồi
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between rounded-xl border border-[#CFDCE8] bg-white px-3.5 py-2">
                        <span className="text-[12.5px] text-[#3F5872]">Số người tham dự</span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C6D5E4] bg-[#F5F9FC] text-sm font-semibold text-[#1E3349]"
                          >
                            -
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-semibold text-[#1E3349]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C6D5E4] bg-[#F5F9FC] text-sm font-semibold text-[#1E3349]"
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
                      placeholder="Gửi lời chúc ngọt ngào đến cô dâu & chú rể..."
                      className="w-full resize-none rounded-xl border border-[#CFDCE8] bg-white px-3.5 py-2.5 text-[13px] text-[#1E3349] placeholder:text-[#869CB2] focus:border-[#5D7E9E] focus:outline-none"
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
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#1E3349] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#F7ECD6] shadow-sm transition hover:bg-[#152638] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>

                  {wishes.length > 0 && (
                    <div className="mt-6 border-t border-[#DCE6F0] pt-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#66829E]">
                        Lời Chúc Mới Nhất ({wishes.length})
                      </p>
                      <div className="mt-3 max-h-[240px] space-y-2.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 12).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-xl border border-[#DCE6F0] bg-white p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12.5px] font-semibold text-[#1E3349]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#7D94AB]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-[#465F78]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </PorcelainBotanicalCard>
              </section>
            </PorcelainReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 8 — PHONG THƯ SỨ XANH DẤU SÁP ÁNH KIM MỪNG CƯỚI (ẨN HOÀN TOÀN QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <PorcelainReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <PorcelainBotanicalCard floralCorner="br">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#66829E]"
                  >
                    Wedding Gift
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#1E3349]"
                  >
                    Hộp Mừng Cưới
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-[300px] text-[12.5px] leading-relaxed text-[#526A82]">
                    Tình cảm và lời chúc phúc của bạn là món quà quý giá nhất. Nếu muốn gửi chút
                    tâm ý từ xa, chạm nhẹ vào phong thư sứ xanh bên dưới nhé.
                  </p>

                  {/* Wedgwood Sapphire & Porcelain Sealed Blessing Envelope (Zero Exposed QR!) */}
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setGiftModalOpen(true)}
                      aria-label="Chạm mở phong thư sứ xanh mừng cưới"
                      className="group relative w-full max-w-[306px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5D7E9E]"
                    >
                      <div
                        style={{
                          background:
                            'linear-gradient(155deg, #27425E 0%, #1D334A 60%, #152536 100%)',
                          boxShadow:
                            '0 22px 44px -18px rgba(24,42,60,0.48), 0 4px 12px rgba(24,42,60,0.16)',
                        }}
                        className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[18px] border border-[#C6AB7B]/75 transition-transform duration-500 ease-out group-hover:-translate-y-1"
                      >
                        <div className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#D8C299]/40" />

                        <svg
                          viewBox="0 0 320 210"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                          <path
                            d="M0 210 L118 118 M320 210 L202 118"
                            stroke="#C8AE80"
                            strokeWidth="1"
                            strokeOpacity="0.45"
                          />
                          <path
                            d="M0 0 L160 124 L320 0 Z"
                            fill="#2E4C6B"
                            fillOpacity="0.88"
                            stroke="#D4BC91"
                            strokeWidth="1.2"
                            strokeOpacity="0.65"
                          />
                        </svg>

                        {/* Champagne-Gold Monogram Wax Seal */}
                        <div
                          style={{
                            background:
                              'radial-gradient(circle at 30% 24%, #FFF8EC 0%, #DFC699 54%, #AE8E57 100%)',
                            boxShadow:
                              '0 10px 20px -6px rgba(10,18,28,0.55), inset 0 1.5px 4px rgba(255,255,255,0.9)',
                          }}
                          className="absolute left-1/2 top-[56%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#F5E7CE] transition-transform duration-500 group-hover:scale-108"
                        >
                          <span
                            style={{ fontFamily: resolvedScriptFont }}
                            className="text-[17px] font-bold leading-none text-[#1E3349]"
                          >
                            {monogram}
                          </span>
                        </div>

                        <div className="absolute inset-x-0 bottom-3.5 z-20 flex justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4BC91]/70 bg-black/35 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#F7ECD6] backdrop-blur-xs transition group-hover:bg-[#D4BC91] group-hover:text-[#1A2D41]">
                            <Gift className="h-3 w-3" />
                            <span>Chạm mở thư mừng cưới</span>
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </PorcelainBotanicalCard>
              </section>
            </PorcelainReveal>
          )}

          {/* COHESIVE PORCELAIN HYDRANGEA CLOSING FOOTER */}
          <footer className="px-5 pb-6 pt-3 text-center">
            <PorcelainBotanicalCard floralCorner="both" className="py-9">
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[40px] leading-none text-[#1E3349]"
              >
                Thank You
              </p>
              <p className="mx-auto mt-2.5 max-w-[285px] text-[12.5px] leading-relaxed text-[#526A82]">
                Cảm ơn bạn đã dành thời gian quý báu đến chung vui và chúc phúc cho ngày trọng đại
                của chúng mình!
              </p>
              <PorcelainDivider className="my-4" />
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[13.5px] font-semibold uppercase tracking-[0.24em] text-[#9D8051]"
              >
                {groomShort} &amp; {brideShort}
              </p>

              <button
                type="button"
                onClick={handleReplayOpening}
                className="mt-5 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C6D5E4] bg-white px-4 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#1E3349] transition hover:bg-[#F2F7FB]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại mở khóa sứ xanh</span>
              </button>
            </PorcelainBotanicalCard>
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
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C6D5E4] bg-white/94 text-[#1E3349] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
            >
              {isMusicPlaying ? (
                <Music className="h-4 w-4 animate-spin" style={{ animationDuration: '5s' }} />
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

      {/* VIETQR GIFT MODAL (Opens ONLY when guest taps the sealed porcelain letter) */}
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
        @keyframes porcelainRingBloom {
          0% {
            opacity: 0.85;
            transform: scale(0.5);
          }
          100% {
            opacity: 0;
            transform: scale(2.8);
          }
        }
        @keyframes porcelainLocketSpiral {
          0% {
            opacity: 0;
            transform: translate3d(0, 0, 0) scale(0.35) rotate(0deg);
          }
          26% {
            opacity: 0.94;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--px), var(--py), 0) scale(0.76) rotate(var(--pr));
          }
        }
      `}</style>
    </div>
  );
};
