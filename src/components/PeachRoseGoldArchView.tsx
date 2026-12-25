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

const ROSE_TL_ART = '/images/covers/floral-blush-peony.webp';
const ROSE_BR_ART = '/images/covers/floral-champagne-rose.webp';
const DEFAULT_HERO_PORTRAIT = '/images/vn-wedding/couple-studio-ivory.webp';

/** Fine stardust sparkle texture overlaid gently across the entire blush-pearl paper */
const PEACH_STARDUST_SVG_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Ccircle cx='24' cy='30' r='1.1' fill='%23D6B47C' opacity='0.32'/%3E%3Ccircle cx='146' cy='48' r='1.3' fill='%23E8C895' opacity='0.36'/%3E%3Ccircle cx='88' cy='112' r='0.9' fill='%23D6B47C' opacity='0.28'/%3E%3Ccircle cx='158' cy='144' r='1.1' fill='%23F0D2A2' opacity='0.35'/%3E%3Ccircle cx='42' cy='156' r='1.2' fill='%23E3BE86' opacity='0.26'/%3E%3Cpath d='M116 26 L117.5 30 L121.5 31.5 L117.5 33 L116 37 L114.5 33 L110.5 31.5 L114.5 30 Z' fill='%23DFBE83' opacity='0.34'/%3E%3Cpath d='M30 96 L31 99 L34 100 L31 101 L30 104 L29 101 L26 100 L29 99 Z' fill='%23E5C78E' opacity='0.3'/%3E%3C/svg%3E\")";

/** 12 peach-blush rose petals & golden stardust flecks spiraling gently when the locket unlocks */
const PEACH_LOCKET_PARTICLES: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
  isStar?: boolean;
}> = [
  { x: -128, y: -116, rotate: -52, size: 13, delay: 0.03, color: '#F6CBC0' },
  { x: 126, y: -108, rotate: 48, size: 12, delay: 0.06, color: '#FBE0D7' },
  { x: -146, y: -18, rotate: -74, size: 11, delay: 0.1, color: '#B3C3AA' },
  { x: 148, y: -22, rotate: 72, size: 12, delay: 0.08, color: '#F4C1B3' },
  { x: -98, y: 102, rotate: -124, size: 11, delay: 0.14, color: '#F8D6CB' },
  { x: 104, y: 98, rotate: 128, size: 11, delay: 0.16, color: '#EBD1A5' },
  { x: -64, y: -148, rotate: -26, size: 8, delay: 0.05, color: '#E5C384', isStar: true },
  { x: 68, y: -144, rotate: 32, size: 9, delay: 0.09, color: '#F2D59B', isStar: true },
  { x: -122, y: 46, rotate: -92, size: 8, delay: 0.12, color: '#DFBA77', isStar: true },
  { x: 124, y: 42, rotate: 96, size: 8, delay: 0.15, color: '#F5DCB0', isStar: true },
  { x: -34, y: 138, rotate: -148, size: 10, delay: 0.18, color: '#B9C8B0' },
  { x: 38, y: 134, rotate: 152, size: 10, delay: 0.2, color: '#F6CBC0' },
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

/** Iconic Champagne-Gold Stepped Geometric Arch Frame matching the reference image */
const SteppedGoldArchFrame: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 400 680"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
  >
    <defs>
      <linearGradient id="peach-arch-gold-stroke" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#DFC293" />
        <stop offset="48%" stopColor="#B9945C" />
        <stop offset="100%" stopColor="#DEC08F" />
      </linearGradient>
    </defs>
    {/* Main Tall Arch Outline with Subtle Art-Deco Bottom-Left Step */}
    <path
      d="M 28 212 A 172 172 0 0 1 372 212 L 372 648 L 46 648 L 46 636 L 28 636 Z"
      stroke="url(#peach-arch-gold-stroke)"
      strokeWidth="1.25"
    />
    {/* Secondary Hairline Bottom-Left Stepped Corner Accent */}
    <path
      d="M 28 584 L 28 648 L 92 648"
      stroke="#D5B582"
      strokeWidth="0.95"
      strokeOpacity="0.82"
    />
    {/* Right Shoulder Delicate Gold Diamond Notch */}
    <path
      d="M 372 204 L 380 212 L 372 220"
      stroke="#C6A26D"
      strokeWidth="1.15"
      fill="#FDF8F5"
    />
    {/* Left Mid Delicate Gold Diamond Ornament */}
    <polygon
      points="28,412 34,420 28,428 22,420"
      stroke="#C6A26D"
      strokeWidth="1"
      fill="#FDF8F5"
    />
  </svg>
);

/** Reusable Cohesive Section Card with Stepped Champagne-Gold Border & Peach-Rose Corner Spray */
const PeachGoldStationeryCard: React.FC<{
  children: React.ReactNode;
  floralCorner?: 'tl' | 'br' | 'both' | 'none';
  className?: string;
}> = ({ children, floralCorner = 'tl', className = '' }) => (
  <div
    style={{
      background:
        'linear-gradient(165deg, rgba(255,252,249,0.96) 0%, rgba(253,246,241,0.94) 55%, rgba(250,240,234,0.94) 100%)',
      boxShadow: '0 18px 44px -26px rgba(154,116,74,0.28)',
    }}
    className={`relative overflow-hidden rounded-[22px] border border-[#DFC6A4]/75 px-5 py-7 ${className}`}
  >
    {/* Inner Stepped Champagne-Gold Hairline Border */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-2 rounded-[16px] border border-[#CFAF80]/45"
    />
    {/* Subtle Corner Golden Bokeh Glow */}
    <div
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 86% 14%, rgba(246,216,184,0.34) 0%, transparent 52%), radial-gradient(circle at 12% 88%, rgba(244,205,193,0.28) 0%, transparent 50%)',
      }}
      className="pointer-events-none absolute inset-0"
    />
    {/* Alternating Watercolor Peach Rose Corner Sprays */}
    {(floralCorner === 'tl' || floralCorner === 'both') && (
      <img
        src={ROSE_TL_ART}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute -left-3 -top-3 z-0 w-28 opacity-85 mix-blend-multiply sm:w-32"
      />
    )}
    {(floralCorner === 'br' || floralCorner === 'both') && (
      <img
        src={ROSE_BR_ART}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute -bottom-3 -right-3 z-0 w-28 rotate-180 opacity-85 mix-blend-multiply sm:w-32"
      />
    )}
    <div className="relative z-10">{children}</div>
  </div>
);

/** Subtle Champagne-Gold Diamond Hairline Divider */
const GoldDiamondDivider: React.FC<{ className?: string }> = ({ className = 'my-2' }) => (
  <div className={`flex items-center justify-center gap-2.5 px-8 text-[#C5A26E] ${className}`}>
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#D8BC92] to-transparent" />
    <span className="h-1.5 w-1.5 rotate-45 border border-[#C5A26E] bg-[#FDF8F5]" />
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#D8BC92] to-transparent" />
  </div>
);

/** One-shot IntersectionObserver reveal (pure GPU transform & opacity) */
const PeachReveal: React.FC<{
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
  const gWord = groomShort.trim().split(/\s+/).pop() || 'T';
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

  const autoTextSyncKey = `peach-gold-arch|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // ============================================================================
  // UNIQUE OPENING STATE: "ROTATING GOLD LOCKET & DIAGONAL ROSE-SILK SPLIT"
  // 'sealed' -> 'unlock' (locket rotates 90deg + diagonal gold seam gleam + peach stardust)
  //          -> 'diagonal-part' (top-left & bottom-right floral silk halves glide diagonally apart)
  //          -> 'dissolve' (silky pure-GPU cross-dissolve onto pre-mounted Hero underneath)
  //          -> 'open'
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

  // Modals & Lightbox (QR stays concealed inside the peach-rose blessing letter!)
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

    // Beat 1: Gold locket turns 90deg + diagonal champagne seam sparkles + peach petals spiral out
    setLocketPhase('unlock');

    // Beat 2: Diagonal opposing silk-floral panels glide smoothly UP-LEFT & DOWN-RIGHT
    const tPart = window.setTimeout(() => {
      setLocketPhase('diagonal-part');
    }, 420);

    // Beat 3: Pure-GPU cross-dissolve directly onto Hero underneath (0px desktop jolt!)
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
      venueName: primaryEvent?.venueName || 'Lâu Đài Hoa Hồng Đào',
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
    gift: 'Bức thư mừng cưới',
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
            ? 'h-full overflow-hidden bg-[#FDF8F5]'
            : 'min-h-full bg-[#FDF8F5]'
          : 'min-h-[100dvh] bg-[#F2E9E2] sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN BLUSH-PEARL & GOLDEN STARDUST EDITORIAL SHEET (ALWAYS stable full height = 0px jolt!) */}
      <div
        ref={cardRootRef}
        style={{
          backgroundColor: '#FDF8F5',
          backgroundImage: `${PEACH_STARDUST_SVG_URI}, radial-gradient(circle at 14% 24%, rgba(248,220,204,0.34) 0%, transparent 45%), radial-gradient(circle at 86% 62%, rgba(246,216,184,0.32) 0%, transparent 46%)`,
          color: '#5C4630',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[28px] sm:shadow-[0_32px_88px_-24px_rgba(148,110,74,0.28)] sm:ring-1 sm:ring-[#E8D5BE]'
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
            PHA 0 — UNIQUE OPENING: ROTATING GOLD LOCKET & DIAGONAL ROSE-SILK SPLIT
            Divided cleanly along a diagonal champagne-gold seam from bottom-left to
            top-right; tapping turns the central gold locket 90° and glides the two
            peach-rose floral silk triangles diagonally opposite UP-LEFT / DOWN-RIGHT!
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
              aria-label="Màn mở khóa ánh kim Vòm Hoa Hồng Đào"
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
                  : 'max-w-[440px] sm:rounded-t-[28px] sm:shadow-[0_32px_88px_-24px_rgba(148,110,74,0.28)] sm:ring-1 sm:ring-[#E8D5BE]'
              }`}
            >
              {/* UPPER-LEFT DIAGONAL BLUSH-SILK PANEL (Carries Top-Left Peach Rose Bouquet!) */}
              <div
                aria-hidden="true"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                  background:
                    'linear-gradient(135deg, #FFFDFB 0%, #FDF6F1 55%, #F6E9DF 100%)',
                  transform: isParting
                    ? 'translate3d(-104%, -104%, 0)'
                    : 'translate3d(0, 0, 0)',
                  transition: 'transform 1340ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-0 z-20"
              >
                <SteppedGoldArchFrame />
                <img
                  src={ROSE_TL_ART}
                  alt=""
                  className="absolute -left-2 -top-2 w-52 mix-blend-multiply sm:w-56"
                />
              </div>

              {/* LOWER-RIGHT DIAGONAL BLUSH-SILK PANEL (Carries Bottom-Right Peach Rose Bouquet!) */}
              <div
                aria-hidden="true"
                style={{
                  clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
                  background:
                    'linear-gradient(315deg, #FFFDFB 0%, #FDF6F1 55%, #F4E6DA 100%)',
                  transform: isParting
                    ? 'translate3d(104%, 104%, 0)'
                    : 'translate3d(0, 0, 0)',
                  transition: 'transform 1340ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-0 z-20"
              >
                <SteppedGoldArchFrame />
                <img
                  src={ROSE_BR_ART}
                  alt=""
                  className="absolute -bottom-2 -right-2 w-52 rotate-180 mix-blend-multiply sm:w-56"
                />
              </div>

              {/* DIAGONAL CHAMPAGNE-GOLD HAIRLINE SEAM & STARDUST GLEAM */}
              <div
                aria-hidden="true"
                style={{
                  width: '165%',
                  height: '2px',
                  background:
                    'linear-gradient(90deg, transparent 5%, #DFBE88 30%, #FFF8E6 50%, #DFBE88 70%, transparent 95%)',
                  transform: isParting
                    ? 'rotate(-58deg) scaleX(0)'
                    : isUnlocking
                      ? 'rotate(-58deg) scaleX(1.06)'
                      : 'rotate(-58deg) scaleX(0.95)',
                  opacity: isParting ? 0 : isUnlocking ? 1 : 0.65,
                  transition:
                    'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms ease-out',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-30"
              />

              {/* WARM PEACH-CHAMPAGNE BOKEH BLOOM BURST ON UNLOCK */}
              <div
                aria-hidden="true"
                style={{
                  width: '340px',
                  height: '340px',
                  background:
                    'radial-gradient(circle, rgba(255,248,232,0.88) 0%, rgba(246,214,186,0.34) 46%, transparent 72%)',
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

              {/* 12 SPIRALING PEACH PETALS & GOLDEN STARDUST FLECKS */}
              {isUnlocking && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[35] flex items-center justify-center"
                >
                  <span
                    style={{
                      animation: 'peachGoldRingBloom 920ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                      willChange: 'transform, opacity',
                    }}
                    className="absolute h-24 w-24 rounded-full border border-[#D4AF72]"
                  />
                  {PEACH_LOCKET_PARTICLES.map((pt, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: `${pt.size}px`,
                        height: pt.isStar ? `${pt.size}px` : `${Math.round(pt.size * 0.62)}px`,
                        backgroundColor: pt.color,
                        borderRadius: pt.isStar ? '999px' : '72% 14% 72% 14%',
                        boxShadow: pt.isStar
                          ? '0 0 8px rgba(226,184,110,0.7)'
                          : '0 2px 6px rgba(154,110,74,0.16)',
                        animation: `peachLocketSpiral 1480ms cubic-bezier(0.22, 1, 0.36, 1) ${pt.delay}s forwards`,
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

              {/* CENTER COUPLE INVITATION & ROTATING CHAMPAGNE-GOLD LOCKET MEDALLION */}
              <div
                style={{
                  opacity: isParting ? 0 : 1,
                  transform: isParting
                    ? 'scale(0.92)'
                    : 'scale(1)',
                  transition: 'opacity 480ms ease-out, transform 540ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="relative z-40 flex max-w-[330px] flex-col items-center px-6 text-center"
              >
                {guestName && (
                  <p className="mb-3 rounded-full border border-[#E3CCA9] bg-[#FFFDFB]/95 px-4 py-1 text-[10.5px] font-medium tracking-[0.14em] text-[#8A6B43] shadow-xs">
                    Kính mời: <strong className="font-semibold text-[#5B4328]">{guestName}</strong>
                  </p>
                )}

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[20px] text-[#9E7E50]"
                >
                  Cùng gia đình hai bên
                </p>

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[40px] leading-[1.1] text-[#A27F4C]"
                >
                  {groomShort} <span className="text-[28px] opacity-85">&amp;</span> {brideShort}
                </p>

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1.5 text-[11px] font-semibold uppercase tracking-[0.34em] text-[#9B7C50]"
                >
                  LỄ THÀNH HÔN • {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                </p>

                {/* Rotating Champagne-Gold Locket Seal Button */}
                <button
                  type="button"
                  onClick={handleUnlockLocket}
                  aria-label="Chạm khóa ánh kim để mở thiệp cưới Vòm Hoa Hồng Đào"
                  className="group relative mt-7 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A26D]"
                >
                  <div
                    style={{
                      transform: isUnlocking ? 'rotate(90deg) scale(1.12)' : 'rotate(0deg) scale(1)',
                      opacity: isParting ? 0 : 1,
                      transition:
                        'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                    className="relative flex h-[108px] w-[108px] items-center justify-center"
                  >
                    {/* Soft Breathing Peach-Gold Halo */}
                    <span
                      style={{
                        background:
                          'radial-gradient(circle, rgba(232,196,138,0.48) 0%, rgba(232,196,138,0) 70%)',
                      }}
                      className="pointer-events-none absolute -inset-4 animate-pulse rounded-full"
                    />
                    {/* Fine Dotted Champagne-Gold Compass Ring */}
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
                        stroke="#C6A26D"
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />
                      <polygon points="60,3 63,8 60,13 57,8" fill="#C6A26D" />
                      <polygon points="60,107 63,112 60,117 57,112" fill="#C6A26D" />
                    </svg>

                    {/* Sculpted Pearl-Gold Locket Center */}
                    <span
                      style={{
                        background:
                          'radial-gradient(circle at 30% 24%, #FFFDFB 0%, #F7E8D2 54%, #D9B783 100%)',
                        boxShadow:
                          '0 14px 28px -8px rgba(138,100,52,0.38), inset 0 2px 5px rgba(255,255,255,0.95)',
                      }}
                      className="flex h-[82px] w-[82px] items-center justify-center rounded-full border-2 border-[#F3DFC1] transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                    >
                      <span className="flex h-[68px] w-[68px] items-center justify-center rounded-full border border-[#C6A26D]/65 bg-gradient-to-br from-[#FFFDFB] via-[#FAF0E2] to-[#EFDEC5]">
                        <span
                          style={{ fontFamily: resolvedScriptFont }}
                          className="text-[22px] font-bold leading-none text-[#8F6D3C]"
                        >
                          {monogram}
                        </span>
                      </span>
                    </span>
                  </div>

                  <span className="mt-4 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#D8BC92] bg-[#FFFDFB]/95 px-5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#7D5E36] shadow-xs transition group-hover:border-[#A88450] group-hover:bg-[#9B7948] group-hover:text-white">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Chạm Mở Vòm Hoa</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN COHESIVE PEACH-ROSE & CHAMPAGNE-GOLD ARCH INVITATION BODY
            Every single section preserves the exact blush-pearl paper, golden bokeh
            aura, stepped gold borders, and watercolor peach-rose bouquets!
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — HERO POSTER (EXACT PEACH-ROSE & STEPPED GOLD ARCH COMPOSITION)
             -------------------------------------------------------------------- */}
          <section className="relative flex min-h-[770px] w-full flex-col items-center justify-between overflow-hidden px-5 pb-12 pt-11 text-center sm:min-h-[800px]">
            {/* Warm Golden-Peach Bokeh Mist Clouds Framing the Portrait */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse at 20% 54%, rgba(247,214,180,0.44) 0%, transparent 46%), radial-gradient(ellipse at 82% 50%, rgba(246,216,178,0.46) 0%, transparent 46%), radial-gradient(ellipse at 50% 60%, rgba(255,248,242,0.5) 0%, transparent 62%)',
              }}
              className="pointer-events-none absolute inset-0 z-0"
            />

            {/* Signature Stepped Champagne-Gold Geometric Arch Frame */}
            <SteppedGoldArchFrame className="z-10" />

            {/* Lush Watercolor Peach-Blush Rose Bouquet — TOP-LEFT */}
            <img
              src={ROSE_TL_ART}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 -top-2 z-20 w-48 mix-blend-multiply sm:w-52"
            />

            {/* Lush Watercolor Peach-Blush Rose Bouquet — BOTTOM-RIGHT */}
            <img
              src={ROSE_BR_ART}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 z-20 w-48 rotate-180 mix-blend-multiply sm:w-52"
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

            {/* TOP INVITATION TYPOGRAPHY (INSIDE THE GOLDEN ARCH) */}
            <div className="relative z-30 mt-5 flex flex-col items-center px-6">
              {guestName && (
                <p className="mb-2.5 rounded-full border border-[#E3CCA9] bg-[#FFFDFB]/92 px-3.5 py-0.5 text-[10px] font-medium tracking-[0.14em] text-[#8B6C43]">
                  Kính mời: <strong className="font-semibold text-[#5A4226]">{guestName}</strong>
                </p>
              )}

              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[20px] text-[#9E7E52] sm:text-[22px]"
              >
                Cùng gia đình hai bên
              </p>

              <h1
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-1 px-2 text-[44px] font-normal leading-[1.12] text-[#A27F4C] sm:text-[50px]"
              >
                {groomShort} <span className="text-[32px] opacity-85">&amp;</span> {brideShort}
              </h1>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[13px] font-medium tracking-[0.06em] text-[#8F734C]"
              >
                trân trọng kính mời bạn đến chung vui
              </p>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-2 text-[22px] font-medium uppercase tracking-[0.28em] text-[#AE8C5A] sm:text-[24px]"
              >
                LỄ THÀNH HÔN
              </p>
            </div>

            {/* CENTER DREAMY MISTY-FEATHERED COUPLE PORTRAIT */}
            <div
              onClick={isEditing ? () => onSelectImageAsset?.('hero') : undefined}
              className={`relative z-20 my-2 w-full max-w-[318px] ${isEditing ? 'cursor-pointer' : ''}`}
            >
              <div
                style={{
                  maskImage:
                    'radial-gradient(ellipse 76% 74% at 50% 48%, #000 54%, rgba(0,0,0,0.72) 74%, transparent 100%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 76% 74% at 50% 48%, #000 54%, rgba(0,0,0,0.72) 74%, transparent 100%)',
                }}
                className="relative aspect-[3/3.65] w-full overflow-hidden"
              >
                <img
                  src={heroPhoto}
                  alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover object-top"
                />
              </div>

              {isEditing && onSelectImageAsset && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectImageAsset('hero');
                  }}
                  className="absolute right-4 top-3 z-30 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#DFC49C] bg-[#FFFDFB]/94 px-3 py-1 text-[10.5px] font-semibold text-[#7A5C35] shadow-xs hover:bg-white"
                >
                  <Camera className="h-3 w-3" />
                  <span>Đổi ảnh</span>
                </button>
              )}
            </div>

            {/* BOTTOM DATE, TIME & VENUE (MATCHING REFERENCE SCRIPT + SERIF STACK) */}
            <div className="relative z-30 -mt-3 flex max-w-[300px] flex-col items-center px-4 pb-3">
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[26px] leading-snug text-[#9C7B4B]"
              >
                {dateParts.weekdayTitle}, {dateParts.dayPadded} Tháng {dateParts.monthPadded},{' '}
                {dateParts.year}
              </p>
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-0.5 text-[14px] font-medium tracking-[0.14em] text-[#8E714A]"
              >
                vào lúc {timeFormatted}
              </p>
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1.5 text-[13px] font-semibold leading-snug text-[#7C603C]"
              >
                {primaryEvent?.venueName || 'Lâu Đài Hoa Hồng Đào'}
              </p>
              {primaryEvent?.address && (
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-0.5 text-[11.5px] leading-relaxed text-[#8E7452]"
                >
                  {primaryEvent.address}
                </p>
              )}
            </div>
          </section>

          <GoldDiamondDivider />

          {/* --------------------------------------------------------------------
              KHỐI 2 — GIA ĐÌNH HAI BÊN & ẢNH CHÂN DUNG VÒM ÁNH KIM
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PeachGoldStationeryCard floralCorner="tl" className="text-center">
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-[20px] text-[#A48454]"
                  >
                    Trân trọng báo tin
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-0.5 text-[22px] font-semibold uppercase tracking-[0.2em] text-[#8D6C3F]"
                  >
                    Gia Đình Hai Bên
                  </h2>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#E6D3B8] py-5">
                    <div className="flex flex-col items-center px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A9885A]">
                        Nhà Trai
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[14px] font-semibold leading-snug text-[#5C452C]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14px] font-semibold leading-snug text-[#5C452C]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#856C4F]">
                        {card.groom.familyAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-center border-l border-[#E6D3B8] px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A9885A]">
                        Nhà Gái
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[14px] font-semibold leading-snug text-[#5C452C]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14px] font-semibold leading-snug text-[#5C452C]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#856C4F]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Stepped Champagne-Gold Arched Portraits */}
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#D4B485] bg-[#FAF1EA] p-1.5 shadow-xs ${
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
                          <span className="absolute right-2 top-2 rounded-full bg-white/92 p-1 text-[#8F6D3D] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A9885A]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#8F6D3D]"
                      >
                        {card.groom.fullName}
                      </p>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#E7BEB2] bg-[#FDF4F0] p-1.5 shadow-xs ${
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
                          <span className="absolute right-2 top-2 rounded-full bg-white/92 p-1 text-[#B07A6A] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B78271]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#8F6D3D]"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </PeachGoldStationeryCard>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH THÁNG VÒM ÁNH KIM & ĐẾM NGƯỢC
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <PeachGoldStationeryCard floralCorner="br">
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-[20px] text-[#A48454]"
                  >
                    Save The Date
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-0.5 text-[22px] font-semibold uppercase tracking-[0.22em] text-[#8D6C3F]"
                  >
                    Ngày Chung Đôi
                  </h2>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1.5 text-[14px] font-medium text-[#6C543A]"
                  >
                    {card.weddingDateDisplay}
                  </p>
                  {card.lunarDateDisplay && (
                    <p className="mt-0.5 text-[11.5px] italic text-[#997F60]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}

                  {/* Calendar Grid */}
                  <div className="mt-5 rounded-[16px] border border-[#E5D1B6] bg-[#FFFDFB]/90 px-3.5 py-4">
                    <div className="flex items-center justify-between border-b border-[#EFE0CC] pb-2.5">
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-sm font-semibold uppercase tracking-[0.22em] text-[#8C6B3F]"
                      >
                        THÁNG {dateParts.monthPadded}
                      </span>
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-sm font-medium tracking-[0.22em] text-[#AA8C61]"
                      >
                        {dateParts.year}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-7 gap-1 text-[10.5px] font-semibold text-[#A5885E]">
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
                                ? 'bg-gradient-to-br from-[#DFB89E] via-[#C69E6B] to-[#AD844D] font-semibold text-white shadow-[0_6px_14px_-4px_rgba(173,132,77,0.55)]'
                                : isEditing && onCalendarDateChange
                                  ? 'cursor-pointer text-[#654E35] hover:bg-[#F8EDE4]'
                                  : 'cursor-default text-[#654E35]'
                            }`}
                          >
                            <span>{dayNum}</span>
                            {isWeddingDay && (
                              <Heart className="absolute -right-1 -top-1 h-3 w-3 fill-[#EBB4A6] text-white" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4-Unit Champagne Gold Countdown */}
                  <div className="mt-5 grid grid-cols-4 gap-2">
                    {[
                      { value: countdown.days, label: 'Ngày' },
                      { value: countdown.hours, label: 'Giờ' },
                      { value: countdown.minutes, label: 'Phút' },
                      { value: countdown.seconds, label: 'Giây' },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-[14px] border border-[#E5D1B6] bg-[#FFFDFB]/92 py-3 shadow-xs"
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[25px] font-semibold leading-none text-[#8E6D3F]"
                        >
                          {String(item.value).padStart(2, '0')}
                        </p>
                        <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.14em] text-[#A28661]">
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
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#D8BC92] bg-[#FFFDFB] px-4 py-2 text-[11.5px] font-medium text-[#725634] transition hover:border-[#B58F58] hover:bg-white"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#AE8953]" />
                      <span>Google Calendar</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(calendarPayload)}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#D8BC92] bg-[#FFFDFB] px-4 py-2 text-[11.5px] font-medium text-[#725634] transition hover:border-[#B58F58] hover:bg-white"
                    >
                      <Download className="h-3.5 w-3.5 text-[#AE8953]" />
                      <span>Tải lịch (.ics)</span>
                    </button>
                  </div>
                </PeachGoldStationeryCard>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH HOA HỒNG ĐÀO & LỊCH TRÌNH
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PeachGoldStationeryCard floralCorner="tl">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="text-[20px] text-[#A48454]"
                    >
                      Our Love Story
                    </p>
                    <h2
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-[22px] font-semibold uppercase tracking-[0.18em] text-[#8D6C3F]"
                    >
                      {card.loveStoryTitle || 'Duyên Hoa Nở Rộ'}
                    </h2>
                    <p className="mt-3 text-[13px] leading-[1.82] text-[#6B533A]">
                      {card.loveStoryText}
                    </p>
                  </div>

                  {timelineItems.length > 0 && (
                    <div className="relative mt-6 space-y-5 border-l border-[#DFC49C] pl-5">
                      {timelineItems.map((item, idx) => (
                        <div key={item.id || idx} className="relative">
                          <span className="absolute -left-[25px] top-1.5 flex h-2.5 w-2.5 rotate-45 border border-[#C6A26D] bg-[#FFFDFB]" />
                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B48D56]"
                          >
                            {item.time}
                          </p>
                          <h3
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="mt-0.5 text-[16px] font-semibold text-[#5C452C]"
                          >
                            {item.title}
                          </h3>
                        </div>
                      ))}
                    </div>
                  )}
                </PeachGoldStationeryCard>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 5 — CHƯƠNG TRÌNH HÔN LỄ & BẢN ĐỒ GOOGLE MAPS
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-[20px] text-[#A48454]"
                  >
                    Wedding Ceremony
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-0.5 text-[22px] font-semibold uppercase tracking-[0.2em] text-[#8D6C3F]"
                  >
                    Chương Trình Hôn Lễ
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  {(card.events || []).map((ev, idx) => {
                    const safeMapUrl = sanitizeExternalUrl(ev.mapUrl);
                    return (
                      <PeachGoldStationeryCard
                        key={ev.id || idx}
                        floralCorner={idx % 2 === 0 ? 'br' : 'tl'}
                        className="py-6 text-center"
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[18px] font-semibold uppercase tracking-[0.16em] text-[#8B6A3D]"
                        >
                          {ev.title}
                        </p>

                        <div className="mt-2.5 flex items-center justify-center gap-2 text-[12.5px] font-medium text-[#9A7A4E]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{ev.time}</span>
                          <span>•</span>
                          <span>{ev.date}</span>
                        </div>

                        {ev.lunarDate && (
                          <p className="mt-0.5 text-[11px] italic text-[#A28969]">
                            ({ev.lunarDate})
                          </p>
                        )}

                        <GoldDiamondDivider className="my-3" />

                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[15.5px] font-semibold text-[#5C452C]"
                        >
                          {ev.venueName}
                        </p>
                        <p className="mt-1 text-[12px] leading-relaxed text-[#7F6649]">
                          {ev.address}
                        </p>

                        {safeMapUrl && (
                          <a
                            href={safeMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#CFAF80] bg-[#FFFDFB] px-5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#7D5E36] transition hover:bg-[#9C7A49] hover:text-white"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Xem Chỉ Đường</span>
                          </a>
                        )}
                      </PeachGoldStationeryCard>
                    );
                  })}
                </div>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 6 — ALBUM ẢNH CƯỚI KHUNG VÒM ÁNH KIM + LIGHTBOX
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PeachGoldStationeryCard floralCorner="both">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="text-[20px] text-[#A48454]"
                    >
                      Our Moments
                    </p>
                    <h2
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-[22px] font-semibold uppercase tracking-[0.2em] text-[#8D6C3F]"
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
                        className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-t-[170px] rounded-b-[16px] border border-[#D8BC92] bg-[#FAF1EA] p-1.5 shadow-xs"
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
                              className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[14px] border border-[#E0C7A3] bg-[#FAF1EA] p-1 shadow-xs"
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
                </PeachGoldStationeryCard>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 7 — XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PeachGoldStationeryCard floralCorner="tl">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="text-[20px] text-[#A48454]"
                    >
                      Kindly Reply
                    </p>
                    <h2
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-[22px] font-semibold uppercase tracking-[0.2em] text-[#8D6C3F]"
                    >
                      Xác Nhận &amp; Lời Chúc
                    </h2>
                    <p className="mt-1.5 text-[12.5px] text-[#7F664A]">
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
                      className="w-full rounded-xl border border-[#E2CCB0] bg-[#FFFDFB] px-3.5 py-2.5 text-[13px] text-[#5C452C] placeholder:text-[#A99276] focus:border-[#B9945C] focus:outline-none"
                    />

                    <input
                      type="tel"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder="Số điện thoại (không bắt buộc)"
                      className="w-full rounded-xl border border-[#E2CCB0] bg-[#FFFDFB] px-3.5 py-2.5 text-[13px] text-[#5C452C] placeholder:text-[#A99276] focus:border-[#B9945C] focus:outline-none"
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
                              ? 'border-[#A6824E] bg-[#A6824E] text-white'
                              : 'border-[#E2CCB0] bg-[#FFFDFB] text-[#6E563B] hover:bg-[#FAF1E8]'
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
                            ? 'border-[#C88E80] bg-[#C88E80] text-white'
                            : 'border-[#E2CCB0] bg-[#FFFDFB] text-[#6E563B] hover:bg-[#FDF3EE]'
                        }`}
                      >
                        Sẽ đến chung vui
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#8D9D86] bg-[#8D9D86] text-white'
                            : 'border-[#E2CCB0] bg-[#FFFDFB] text-[#6E563B] hover:bg-[#F5F8F3]'
                        }`}
                      >
                        Tiếc quá, bận mất rồi
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between rounded-xl border border-[#E2CCB0] bg-[#FFFDFB] px-3.5 py-2">
                        <span className="text-[12.5px] text-[#6E563B]">Số người tham dự</span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFC49C] bg-[#FDF8F4] text-sm font-semibold text-[#7A5C35]"
                          >
                            -
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-semibold text-[#5C452C]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#DFC49C] bg-[#FDF8F4] text-sm font-semibold text-[#7A5C35]"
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
                      className="w-full resize-none rounded-xl border border-[#E2CCB0] bg-[#FFFDFB] px-3.5 py-2.5 text-[13px] text-[#5C452C] placeholder:text-[#A99276] focus:border-[#B9945C] focus:outline-none"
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
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#B7915A] via-[#C8A46F] to-[#A6804A] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-white shadow-sm transition hover:brightness-105 disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>

                  {wishes.length > 0 && (
                    <div className="mt-6 border-t border-[#E8D5BC] pt-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A28153]">
                        Lời Chúc Mới Nhất ({wishes.length})
                      </p>
                      <div className="mt-3 max-h-[240px] space-y-2.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 12).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-xl border border-[#EBDAC4] bg-[#FFFDFB]/95 p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12.5px] font-semibold text-[#644B2F]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#A38B6E]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-[#755C41]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </PeachGoldStationeryCard>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 8 — BỨC THƯ HOA HỒNG ĐÀO VIỀN ÁNH KIM MỪNG CƯỚI (ẨN HOÀN TOÀN QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <PeachGoldStationeryCard floralCorner="br">
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-[20px] text-[#A48454]"
                  >
                    Wedding Gift
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-0.5 text-[22px] font-semibold uppercase tracking-[0.2em] text-[#8D6C3F]"
                  >
                    Hộp Mừng Cưới
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-[300px] text-[12.5px] leading-relaxed text-[#7F664A]">
                    Tình cảm và lời chúc phúc của bạn là món quà quý giá nhất. Nếu muốn gửi chút
                    tâm ý từ xa, chạm nhẹ vào phong thư hoa hồng đào bên dưới nhé.
                  </p>

                  {/* Peach-Rose Champagne-Gold Wax-Sealed Blessing Envelope (Zero Exposed QR!) */}
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setGiftModalOpen(true)}
                      aria-label="Chạm mở bức thư hoa hồng đào mừng cưới"
                      className="group relative w-full max-w-[306px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#C6A26D]"
                    >
                      <div
                        style={{
                          background:
                            'linear-gradient(155deg, #FFFDFB 0%, #FBF1E9 56%, #F5E4D8 100%)',
                          boxShadow:
                            '0 22px 42px -18px rgba(154,114,72,0.3), 0 4px 12px rgba(154,114,72,0.08)',
                        }}
                        className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[18px] border border-[#DFC49D] transition-transform duration-500 ease-out group-hover:-translate-y-1"
                      >
                        <div className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#D5B584]/60" />

                        <svg
                          viewBox="0 0 320 210"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                          <path
                            d="M0 210 L118 118 M320 210 L202 118"
                            stroke="#DFC49D"
                            strokeWidth="1"
                          />
                          <path
                            d="M0 0 L160 124 L320 0 Z"
                            fill="#FFFDFB"
                            fillOpacity="0.88"
                            stroke="#D9BC91"
                            strokeWidth="1.2"
                          />
                        </svg>

                        {/* Peach-Gold Monogram Wax Seal */}
                        <div
                          style={{
                            background:
                              'radial-gradient(circle at 30% 24%, #FFFBF6 0%, #F4D8C6 54%, #D2A779 100%)',
                            boxShadow:
                              '0 10px 20px -6px rgba(144,102,58,0.38), inset 0 1.5px 4px rgba(255,255,255,0.92)',
                          }}
                          className="absolute left-1/2 top-[56%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FFF8F2] transition-transform duration-500 group-hover:scale-108"
                        >
                          <span
                            style={{ fontFamily: resolvedScriptFont }}
                            className="text-[17px] font-bold leading-none text-[#7E5B32]"
                          >
                            {monogram}
                          </span>
                        </div>

                        <div className="absolute inset-x-0 bottom-3.5 z-20 flex justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D8BC92] bg-[#FFFDFB]/95 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7D5E36] shadow-xs transition group-hover:bg-[#A6824E] group-hover:text-white">
                            <Gift className="h-3 w-3" />
                            <span>Chạm mở thư mừng cưới</span>
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </PeachGoldStationeryCard>
              </section>
            </PeachReveal>
          )}

          {/* COHESIVE PEACH-ROSE & GOLDEN ARCH CLOSING FOOTER */}
          <footer className="px-5 pb-6 pt-3 text-center">
            <PeachGoldStationeryCard floralCorner="both" className="py-9">
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[40px] leading-none text-[#A27F4C]"
              >
                Thank You
              </p>
              <p className="mx-auto mt-2.5 max-w-[285px] text-[12.5px] leading-relaxed text-[#7A6146]">
                Cảm ơn bạn đã dành thời gian quý báu để đến chung vui và chúc phúc dưới vòm hoa
                hồng đào của chúng mình!
              </p>
              <GoldDiamondDivider className="my-4" />
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[13.5px] font-semibold uppercase tracking-[0.24em] text-[#8E6D3F]"
              >
                {groomShort} &amp; {brideShort}
              </p>

              <button
                type="button"
                onClick={handleReplayOpening}
                className="mt-5 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#D8BC92] bg-[#FFFDFB] px-4 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#7D5E36] transition hover:bg-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại mở khóa ánh kim</span>
              </button>
            </PeachGoldStationeryCard>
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
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DFC49D] bg-[#FFFDFB]/94 text-[#8C6A3D] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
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

      {/* VIETQR GIFT MODAL (Opens ONLY when guest taps the sealed blessing letter) */}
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
        @keyframes peachGoldRingBloom {
          0% {
            opacity: 0.85;
            transform: scale(0.5);
          }
          100% {
            opacity: 0;
            transform: scale(2.8);
          }
        }
        @keyframes peachLocketSpiral {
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
