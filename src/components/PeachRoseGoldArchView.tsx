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

/** Brand-new exclusive Peach-Blush Austin Rose & Dreamy Bridal Bokeh assets for T2T-001 */
const PEACH_ROSE_CORNER_ART = '/images/vn-wedding/peach-arch-floral-br.jpg';
const PEACH_SAGE_SPRIG_ART = '/images/vn-wedding/peach-arch-floral-bl.jpg';
const DEFAULT_HERO_PORTRAIT = '/images/vn-wedding/peach-arch-couple-portrait.jpg';

/** Ultra-fine blush-pearl & warm champagne stardust texture (static SVG, 0 CPU cost) */
const PEARL_STARDUST_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Ccircle cx='28' cy='34' r='1.1' fill='%23E5C794' opacity='0.36'/%3E%3Ccircle cx='144' cy='48' r='1.3' fill='%23FFFBF4' opacity='0.82'/%3E%3Ccircle cx='90' cy='116' r='0.95' fill='%23E7C5B3' opacity='0.34'/%3E%3Ccircle cx='158' cy='148' r='1.15' fill='%23DFC18D' opacity='0.36'/%3E%3Ccircle cx='54' cy='144' r='1.0' fill='%23FFFDF9' opacity='0.72'/%3E%3Cpath d='M116 26 L117.5 30 L121.5 31.5 L117.5 33 L116 37 L114.5 33 L110.5 31.5 L114.5 30 Z' fill='%23DEC08B' opacity='0.44'/%3E%3C/svg%3E\")";

/** 12 blush-peach rose petals & champagne stardust sparkles spiraling on locket unlock */
const PEACH_LOCKET_PARTICLES: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
  isStar?: boolean;
}> = [
  { x: -126, y: -116, rotate: -52, size: 13, delay: 0.03, color: '#F5C9BB' },
  { x: 128, y: -108, rotate: 48, size: 12, delay: 0.06, color: '#FCE2D8' },
  { x: -146, y: -18, rotate: -74, size: 11, delay: 0.1, color: '#F0B8A8' },
  { x: 148, y: -22, rotate: 72, size: 12, delay: 0.08, color: '#FFF4E8' },
  { x: -98, y: 102, rotate: -124, size: 11, delay: 0.14, color: '#E8C5B8' },
  { x: 104, y: 98, rotate: 128, size: 11, delay: 0.16, color: '#C6D2B8' },
  { x: -64, y: -148, rotate: -26, size: 8, delay: 0.05, color: '#DFC18A', isStar: true },
  { x: 68, y: -144, rotate: 32, size: 9, delay: 0.09, color: '#F2DCAD', isStar: true },
  { x: -122, y: 46, rotate: -92, size: 8, delay: 0.12, color: '#D4B074', isStar: true },
  { x: 124, y: 42, rotate: 96, size: 8, delay: 0.15, color: '#EAD19F', isStar: true },
  { x: -34, y: 138, rotate: -148, size: 10, delay: 0.18, color: '#F7D2C5' },
  { x: 38, y: 134, rotate: 152, size: 10, delay: 0.2, color: '#FFF7EE' },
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

/**
 * Iconic Stepped Champagne-Gold Hairline Arch Frame faithful to reference poster:
 * - Semicircle tall champagne-gold arch
 * - Right shoulder subtle outward triangular notch
 * - Lower-left tiny diamond ornament on left rail
 * - Bottom-left double-stepped geometric corner notch
 */
const SteppedGoldArchFrame: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 400 720"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
  >
    <defs>
      <linearGradient id="peach-arch-gold-grad" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#E4CAA0" />
        <stop offset="32%" stopColor="#C19D66" />
        <stop offset="68%" stopColor="#E5CD9F" />
        <stop offset="100%" stopColor="#B8935B" />
      </linearGradient>
    </defs>

    {/* Primary Tall Arch with Right-Shoulder Triangular Notch & Bottom-Left Stepped Corner */}
    <path
      d="M 30 202 A 170 170 0 0 1 370 202 L 370 218 L 378 224 L 370 230 L 370 676 L 54 676 L 44 666 L 30 666 Z"
      stroke="url(#peach-arch-gold-grad)"
      strokeWidth="1.35"
    />

    {/* Bottom-Left Double-Stepped Geometric Echo Line */}
    <path
      d="M 36 656 L 36 671 L 49 671 L 59 682 L 222 682"
      stroke="url(#peach-arch-gold-grad)"
      strokeWidth="1.05"
      strokeOpacity="0.88"
    />

    {/* Subtle Outer Right Shoulder Echo Hairline */}
    <path
      d="M 364 198 L 364 670"
      stroke="#DFC597"
      strokeWidth="0.6"
      strokeOpacity="0.45"
    />

    {/* Lower-Left Outline Diamond Accent on Left Rail */}
    <polygon
      points="30,434 36,442 30,450 24,442"
      stroke="#C9A56F"
      strokeWidth="1.05"
      fill="#FDF8F5"
      fillOpacity="0.72"
    />
  </svg>
);

/** Cohesive Blush-Pearl & Peach-Rose Stationery Plaque for All Inner Sections */
const PeachBotanicalCard: React.FC<{
  children: React.ReactNode;
  floralCorner?: 'tl' | 'br' | 'both' | 'none';
  className?: string;
}> = ({ children, floralCorner = 'tl', className = '' }) => (
  <div
    style={{
      background:
        'linear-gradient(168deg, rgba(255,253,251,0.97) 0%, rgba(253,247,243,0.96) 56%, rgba(251,241,235,0.95) 100%)',
      boxShadow: '0 20px 48px -28px rgba(154,116,74,0.28)',
    }}
    className={`relative overflow-hidden rounded-[22px] border border-[#E7D4B6] px-5 py-7 ${className}`}
  >
    {/* Inner Champagne-Gold Hairline Border */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-2 rounded-[16px] border border-[#DFC69C]/55"
    />
    {/* Warm Golden-Peach Bokeh Ambient Mist */}
    <div
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 86% 14%, rgba(244,210,164,0.26) 0%, transparent 52%), radial-gradient(circle at 12% 86%, rgba(245,204,188,0.24) 0%, transparent 52%)',
      }}
      className="pointer-events-none absolute inset-0"
    />
    {(floralCorner === 'tl' || floralCorner === 'both') && (
      <img
        src={PEACH_ROSE_CORNER_ART}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute -left-3 -top-3 z-0 w-32 rotate-180 opacity-92 mix-blend-multiply sm:w-36"
      />
    )}
    {(floralCorner === 'br' || floralCorner === 'both') && (
      <img
        src={PEACH_ROSE_CORNER_ART}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute -bottom-3 -right-3 z-0 w-32 opacity-92 mix-blend-multiply sm:w-36"
      />
    )}
    <div className="relative z-10">{children}</div>
  </div>
);

/** Refined Champagne-Gold Diamond Hairline Divider */
const GoldDiamondDivider: React.FC<{ className?: string }> = ({ className = 'my-2' }) => (
  <div className={`flex items-center justify-center gap-2.5 px-8 text-[#C5A26B] ${className}`}>
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#DFC498] to-transparent" />
    <span className="h-1.5 w-1.5 rotate-45 border border-[#C5A26B] bg-[#FDF8F5]" />
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#DFC498] to-transparent" />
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

  const autoTextSyncKey = `peach-rose-gold-arch|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // ============================================================================
  // UNIQUE OPENING: "CHAMPAGNE-GOLD CAMEO LOCKET & DIAGONAL PEACH-ROSE SILK SPLIT"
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

  // Modals & Lightbox (QR stays concealed inside the Peach-Rose Champagne Wax-Sealed Letter!)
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

    // Beat 1: Champagne-Gold Cameo Locket turns 90deg + peach-rose petals & stardust bloom
    setLocketPhase('unlock');

    // Beat 2: Opposing diagonal blush-pearl silk panels glide gracefully UP-LEFT & DOWN-RIGHT
    const tPart = window.setTimeout(() => {
      setLocketPhase('diagonal-part');
    }, 420);

    // Beat 3: Pure-GPU cross-dissolve onto pre-mounted Hero underneath (0px desktop jolt!)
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
      venueName: primaryEvent?.venueName || 'Sảnh Hồng Đào — White Palace',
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
            ? 'h-full overflow-hidden bg-[#FDF8F5]'
            : 'min-h-full bg-[#FDF8F5]'
          : 'min-h-[100dvh] bg-[#EFE5DE] sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN BLUSH-PEARL & PEACH-ROSE WATERCOLOR SHEET (ALWAYS stable full height = 0px jolt!) */}
      <div
        ref={cardRootRef}
        style={{
          backgroundColor: '#FDF8F5',
          backgroundImage: `${PEARL_STARDUST_URI}, radial-gradient(circle at 12% 20%, rgba(246,214,174,0.24) 0%, transparent 46%), radial-gradient(circle at 88% 58%, rgba(246,204,190,0.24) 0%, transparent 46%)`,
          color: '#5C4630',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[28px] sm:shadow-[0_32px_88px_-24px_rgba(128,92,58,0.26)] sm:ring-1 sm:ring-[#E7D4B8]'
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
            PHA 0 — UNIQUE OPENING: CHAMPAGNE-GOLD LOCKET & DIAGONAL PEACH-ROSE SPLIT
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
              aria-label="Màn mở khóa ánh kim hoa hồng đào"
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
                  : 'max-w-[440px] sm:rounded-t-[28px] sm:shadow-[0_32px_88px_-24px_rgba(128,92,58,0.26)] sm:ring-1 sm:ring-[#E7D4B8]'
              }`}
            >
              {/* UPPER-LEFT DIAGONAL BLUSH-PEARL SILK PANEL (Lush Peach-Blush Rose Bouquet!) */}
              <div
                aria-hidden="true"
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 0 100%)',
                  background:
                    'linear-gradient(135deg, #FFFCFA 0%, #FDF6F1 56%, #F8EAE2 100%)',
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
                  src={PEACH_ROSE_CORNER_ART}
                  alt=""
                  className="absolute -left-4 -top-4 w-56 rotate-180 mix-blend-multiply sm:w-60"
                />
              </div>

              {/* LOWER-RIGHT DIAGONAL BLUSH-PEARL SILK PANEL (Lush Peach-Blush Rose Bouquet!) */}
              <div
                aria-hidden="true"
                style={{
                  clipPath: 'polygon(100% 0, 100% 100%, 0 100%)',
                  background:
                    'linear-gradient(315deg, #FFFCFA 0%, #FDF6F1 56%, #F7E7DF 100%)',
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
                  src={PEACH_ROSE_CORNER_ART}
                  alt=""
                  className="absolute -bottom-4 -right-4 w-56 mix-blend-multiply sm:w-60"
                />
              </div>

              {/* DIAGONAL CHAMPAGNE-GOLD HAIRLINE SEAM & GLEAM */}
              <div
                aria-hidden="true"
                style={{
                  width: '165%',
                  height: '2px',
                  background:
                    'linear-gradient(90deg, transparent 5%, #D3B47E 30%, #FFFDF8 50%, #D3B47E 70%, transparent 95%)',
                  transform: isParting
                    ? 'rotate(-58deg) scaleX(0)'
                    : isUnlocking
                      ? 'rotate(-58deg) scaleX(1.06)'
                      : 'rotate(-58deg) scaleX(0.95)',
                  opacity: isParting ? 0 : isUnlocking ? 1 : 0.72,
                  transition:
                    'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms ease-out',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-30"
              />

              {/* SOFT GOLDEN-PEACH BOKEH HALO ON UNLOCK */}
              <div
                aria-hidden="true"
                style={{
                  width: '340px',
                  height: '340px',
                  background:
                    'radial-gradient(circle, rgba(255,252,245,0.94) 0%, rgba(242,208,158,0.42) 46%, transparent 72%)',
                  opacity: isParting ? 0 : isUnlocking ? 0.94 : 0,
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

              {/* 12 SPIRALING PEACH-ROSE PETALS & GOLDEN STARDUST */}
              {isUnlocking && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[35] flex items-center justify-center"
                >
                  <span
                    style={{
                      animation: 'peachRingBloom 920ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                      willChange: 'transform, opacity',
                    }}
                    className="absolute h-24 w-24 rounded-full border border-[#D4B37A]"
                  />
                  {PEACH_LOCKET_PARTICLES.map((pt, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: `${pt.size}px`,
                        height: pt.isStar ? `${pt.size}px` : `${Math.round(pt.size * 0.65)}px`,
                        backgroundColor: pt.color,
                        borderRadius: pt.isStar ? '999px' : '72% 14% 72% 14%',
                        boxShadow: pt.isStar
                          ? '0 0 8px rgba(212,175,112,0.8)'
                          : '0 2px 6px rgba(154,116,74,0.18)',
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

              {/* CENTER COUPLE INVITATION & CHAMPAGNE-GOLD CAMEO LOCKET */}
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
                  <p className="mb-3 rounded-full border border-[#E5CFAD] bg-white/95 px-4 py-1 text-[10.5px] font-medium tracking-[0.14em] text-[#8E7047] shadow-xs">
                    Kính mời: <strong className="font-semibold text-[#5C4328]">{guestName}</strong>
                  </p>
                )}

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[17px] text-[#9E7E51]"
                >
                  Cùng gia đình hai bên
                </p>

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[42px] leading-[1.12] text-[#A88450]"
                >
                  {groomShort} <span className="text-[28px] text-[#C4A16D]">&amp;</span> {brideShort}
                </p>

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1.5 text-[11.5px] font-semibold uppercase tracking-[0.26em] text-[#A88959]"
                >
                  LỄ THÀNH HÔN • {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                </p>

                {/* Rotating Champagne-Gold Cameo Locket Button */}
                <button
                  type="button"
                  onClick={handleUnlockLocket}
                  aria-label="Chạm khóa ánh kim để mở thiệp cưới"
                  className="group relative mt-7 flex cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8935A]"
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
                          'radial-gradient(circle, rgba(226,192,136,0.48) 0%, rgba(226,192,136,0) 70%)',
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
                        stroke="#CCA974"
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />
                      <polygon points="60,3 63,8 60,13 57,8" fill="#C29B63" />
                      <polygon points="60,107 63,112 60,117 57,112" fill="#C29B63" />
                    </svg>

                    {/* Champagne-Gold Monogram Cameo Seal */}
                    <span
                      style={{
                        background:
                          'radial-gradient(circle at 30% 24%, #FFF9EE 0%, #DFC18F 54%, #B58F56 100%)',
                        boxShadow:
                          '0 14px 28px -8px rgba(154,114,66,0.42), inset 0 2px 5px rgba(255,255,255,0.92)',
                      }}
                      className="flex h-[84px] w-[84px] items-center justify-center rounded-full p-[5px] transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                    >
                      <span
                        style={{
                          background:
                            'radial-gradient(circle at 36% 28%, #FFFDF9 0%, #FBF0E4 72%, #F1DFCD 100%)',
                        }}
                        className="flex h-full w-full items-center justify-center rounded-full border border-[#D4B47F]"
                      >
                        <span
                          style={{ fontFamily: resolvedScriptFont }}
                          className="text-[22px] font-bold leading-none text-[#9B7847]"
                        >
                          {monogram}
                        </span>
                      </span>
                    </span>
                  </div>

                  <span className="mt-4 inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#DFC69E] bg-white/95 px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8E6D41] shadow-xs transition group-hover:border-[#B69057] group-hover:bg-[#A88450] group-hover:text-white">
                    <Sparkles className="h-3.5 w-3.5 text-[#C5A067] group-hover:text-white" />
                    <span>Chạm Mở Thiệp</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN PEACH-BLUSH ROSE & STEPPED CHAMPAGNE-GOLD EDITORIAL SUITE
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — HERO POSTER (FAITHFUL TO REFERENCE: STEPPED GOLD ARCH +
              LUSH PEACH ROSES + DREAMY MISTY BOKEH COUPLE + GOLD CALLIGRAPHY)
             -------------------------------------------------------------------- */}
          <section className="relative flex min-h-[760px] w-full flex-col items-center justify-between overflow-hidden px-5 pb-12 pt-12 text-center sm:min-h-[810px]">
            {/* Warm Golden-Peach Floral Bokeh & Stardust Cloud Inside the Arch */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 52% 42% at 18% 49%, rgba(242,208,154,0.38) 0%, rgba(246,204,186,0.22) 48%, transparent 74%), radial-gradient(ellipse 52% 42% at 84% 46%, rgba(242,208,154,0.38) 0%, rgba(246,204,186,0.2) 48%, transparent 74%), radial-gradient(ellipse 46% 36% at 14% 68%, rgba(196,206,184,0.24) 0%, transparent 70%)',
              }}
              className="pointer-events-none absolute inset-0 z-0"
            />

            {/* Iconic Stepped Champagne-Gold Geometric Arch Frame */}
            <SteppedGoldArchFrame className="z-10" />

            {/* Lush Peach-Blush Austin Rose & Cream Peony Bouquet — TOP-LEFT */}
            <img
              src={PEACH_ROSE_CORNER_ART}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -left-5 -top-5 z-20 w-52 rotate-180 mix-blend-multiply sm:w-56"
            />

            {/* Ethereal Pale Sage & Whisper-Blush Botanical Sprig — LOWER-LEFT RAIL */}
            <img
              src={PEACH_SAGE_SPRIG_ART}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 left-0 z-20 w-28 opacity-85 mix-blend-multiply sm:w-32"
            />

            {/* Lush 3-Rose Peach-Blush & Sage Arching Bouquet — BOTTOM-RIGHT */}
            <img
              src={PEACH_ROSE_CORNER_ART}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 -right-4 z-20 w-56 mix-blend-multiply sm:w-60"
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

            {/* TOP CALLIGRAPHY TYPOGRAPHY STACK (MATCHING REFERENCE PROPORTIONS) */}
            <div className="relative z-30 mt-7 flex flex-col items-center px-6">
              {guestName && (
                <p className="mb-2 rounded-full border border-[#E5CFAD] bg-white/90 px-3.5 py-0.5 text-[10px] font-medium tracking-[0.14em] text-[#8E7047] shadow-xs">
                  Kính mời: <strong className="font-semibold text-[#5C4328]">{guestName}</strong>
                </p>
              )}

              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[18px] leading-snug text-[#9C7D50] sm:text-[19px]"
              >
                Cùng gia đình hai bên
              </p>

              <h1
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-0.5 px-1 text-[44px] font-normal leading-[1.12] text-[#AB8854] sm:text-[50px]"
              >
                {groomShort}{' '}
                <span className="text-[31px] text-[#C29F6A]">&amp;</span> {brideShort}
              </h1>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[13.5px] font-medium tracking-[0.04em] text-[#9A7C50]"
              >
                trân trọng kính mời bạn chung vui
              </p>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1.5 text-[27px] font-medium uppercase tracking-[0.2em] text-[#B8955E] sm:text-[31px]"
              >
                LỄ THÀNH HÔN
              </p>
            </div>

            {/* CENTER DREAMY FEATHERED COUPLE PORTRAIT (MELTS SEAMLESSLY INTO GOLDEN BOKEH!) */}
            <div
              onClick={isEditing ? () => onSelectImageAsset?.('hero') : undefined}
              className={`relative z-20 -my-2 flex w-full max-w-[332px] items-center justify-center ${
                isEditing ? 'cursor-pointer' : ''
              }`}
            >
              <div
                style={{
                  WebkitMaskImage:
                    'radial-gradient(ellipse 84% 84% at 50% 48%, #000 54%, rgba(0,0,0,0.82) 69%, transparent 96%)',
                  maskImage:
                    'radial-gradient(ellipse 84% 84% at 50% 48%, #000 54%, rgba(0,0,0,0.82) 69%, transparent 96%)',
                }}
                className="relative aspect-[3/3.45] w-full overflow-hidden"
              >
                <img
                  src={heroPhoto}
                  alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover object-center"
                />
              </div>

              {isEditing && onSelectImageAsset && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectImageAsset('hero');
                  }}
                  className="absolute right-4 top-4 z-30 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#E5CFAD] bg-white/95 px-3 py-1 text-[10.5px] font-semibold text-[#8C6A3D] shadow-xs hover:bg-white"
                >
                  <Camera className="h-3 w-3" />
                  <span>Đổi ảnh</span>
                </button>
              )}
            </div>

            {/* BOTTOM SCRIPT DATE + CLEAN SERIF TIME & VENUE (FAITHFUL TO REFERENCE FOOTER) */}
            <div className="relative z-30 flex max-w-[268px] flex-col items-center px-3 pb-3">
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[22px] leading-snug text-[#9D7E50] sm:text-[24px]"
              >
                {card.weddingDateDisplay}
              </p>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[14.5px] font-medium tracking-[0.06em] text-[#9A7C50]"
              >
                vào lúc {timeFormatted}
              </p>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[14px] font-medium leading-snug text-[#94764B]"
              >
                Địa điểm: {primaryEvent?.venueName || 'Sảnh Hồng Đào — White Palace'}
              </p>
              {primaryEvent?.address && (
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#8E7454]">
                  {primaryEvent.address}
                </p>
              )}
            </div>
          </section>

          <GoldDiamondDivider />

          {/* --------------------------------------------------------------------
              KHỐI 2 — GIA ĐÌNH HAI BÊN & CHÂN DUNG CÔ DÂU CHÚ RỂ
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PeachBotanicalCard floralCorner="tl" className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A88653]"
                  >
                    Trân Trọng Báo Tin
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#8F6D3F]"
                  >
                    Gia Đình Hai Bên
                  </h2>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#ECDCC2] py-5">
                    <div className="flex flex-col items-center px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#AD8A56]">
                        Nhà Trai
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[14.5px] font-semibold leading-snug text-[#5A432C]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14.5px] font-semibold leading-snug text-[#5A432C]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#7F674E]">
                        {card.groom.familyAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-center border-l border-[#ECDCC2] px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#AD8A56]">
                        Nhà Gái
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[14.5px] font-semibold leading-snug text-[#5A432C]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14.5px] font-semibold leading-snug text-[#5A432C]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#7F674E]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Stepped Champagne-Gold Arch Framed Couple Avatars */}
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#DEC49A] bg-white p-1.5 shadow-xs ${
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
                          <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#8F6D3F] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A88653]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#7C5D34]"
                      >
                        {card.groom.fullName}
                      </p>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#DEC49A] bg-white p-1.5 shadow-xs ${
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
                          <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#8F6D3F] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#A88653]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#7C5D34]"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </PeachBotanicalCard>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH THÁNG & ĐỒNG HỒ ĐẾM NGƯỢC ÁNH KIM
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <PeachBotanicalCard floralCorner="br">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A88653]"
                  >
                    Save The Date
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#8F6D3F]"
                  >
                    Ngày Chung Đôi
                  </h2>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[14.5px] font-semibold text-[#664D34]"
                  >
                    {card.weddingDateDisplay}
                  </p>
                  {card.lunarDateDisplay && (
                    <p className="mt-0.5 text-[11.5px] italic text-[#8D7458]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}

                  {/* Blush-Ivory Monthly Calendar Grid */}
                  <div className="mt-5 rounded-[16px] border border-[#EAD9BE] bg-white/92 px-3.5 py-4">
                    <div className="flex items-center justify-between border-b border-[#F2E5D2] pb-2.5">
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-sm font-semibold uppercase tracking-[0.22em] text-[#8F6D3F]"
                      >
                        THÁNG {dateParts.monthPadded}
                      </span>
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-sm font-medium tracking-[0.22em] text-[#A98B5E]"
                      >
                        {dateParts.year}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-7 gap-1 text-[10.5px] font-semibold text-[#A5875A]">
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
                                ? 'bg-gradient-to-br from-[#C49D63] to-[#9E7843] font-semibold text-white shadow-[0_6px_14px_-4px_rgba(158,120,67,0.58)]'
                                : isEditing && onCalendarDateChange
                                  ? 'cursor-pointer text-[#654E37] hover:bg-[#FAF1E6]'
                                  : 'cursor-default text-[#654E37]'
                            }`}
                          >
                            <span>{dayNum}</span>
                            {isWeddingDay && (
                              <Heart className="absolute -right-1 -top-1 h-3 w-3 fill-[#E89B8B] text-white" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Warm Antique-Bronze & Champagne-Gold Countdown Strip */}
                  <div
                    style={{
                      background:
                        'linear-gradient(135deg, #8E6C3E 0%, #6F522C 56%, #5B4223 100%)',
                    }}
                    className="mt-5 grid grid-cols-4 gap-2 rounded-[16px] border border-[#E2C694]/70 p-3 shadow-md"
                  >
                    {[
                      { value: countdown.days, label: 'Ngày' },
                      { value: countdown.hours, label: 'Giờ' },
                      { value: countdown.minutes, label: 'Phút' },
                      { value: countdown.seconds, label: 'Giây' },
                    ].map((item, i) => (
                      <div
                        key={item.label}
                        className={`py-1.5 ${i > 0 ? 'border-l border-[#F4E3C5]/20' : ''}`}
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[25px] font-semibold leading-none text-[#FFF6E5]"
                        >
                          {String(item.value).padStart(2, '0')}
                        </p>
                        <p className="mt-1.5 text-[9.5px] font-medium uppercase tracking-[0.16em] text-[#EAD6B2]">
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
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#E2CCA8] bg-white px-4 py-2 text-[11.5px] font-medium text-[#755733] transition hover:border-[#B8935B] hover:bg-[#FCF6EE]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#B48E57]" />
                      <span>Google Calendar</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(calendarPayload)}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#E2CCA8] bg-white px-4 py-2 text-[11.5px] font-medium text-[#755733] transition hover:border-[#B8935B] hover:bg-[#FCF6EE]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#B48E57]" />
                      <span>Tải lịch (.ics)</span>
                    </button>
                  </div>
                </PeachBotanicalCard>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH & CỘT MỐC THỜI GIAN
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PeachBotanicalCard floralCorner="tl">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A88653]"
                    >
                      Our Love Story
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#8F6D3F]"
                    >
                      {card.loveStoryTitle || 'Chuyện Tình Hồng Đào'}
                    </h2>
                    <p className="mt-3 text-[13px] leading-[1.82] text-[#66503C]">
                      {card.loveStoryText}
                    </p>
                  </div>

                  {timelineItems.length > 0 && (
                    <div className="relative mt-6 space-y-5 border-l border-[#E2C9A2] pl-5">
                      {timelineItems.map((item, idx) => (
                        <div key={item.id || idx} className="relative">
                          <span className="absolute -left-[25px] top-1.5 flex h-2.5 w-2.5 rotate-45 border border-[#C19B62] bg-[#FDF8F5]" />
                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A88551]"
                          >
                            {item.time}
                          </p>
                          <h3
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="mt-0.5 text-[16px] font-semibold text-[#5E452C]"
                          >
                            {item.title}
                          </h3>
                        </div>
                      ))}
                    </div>
                  )}
                </PeachBotanicalCard>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 5 — CHƯƠNG TRÌNH HÔN LỄ & CHỈ ĐƯỜNG GOOGLE MAPS
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A88653]"
                  >
                    Wedding Ceremony
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#8F6D3F]"
                  >
                    Chương Trình Hôn Lễ
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  {(card.events || []).map((ev, idx) => {
                    const safeMapUrl = sanitizeExternalUrl(ev.mapUrl);
                    return (
                      <PeachBotanicalCard
                        key={ev.id || idx}
                        floralCorner={idx % 2 === 0 ? 'br' : 'tl'}
                        className="py-6 text-center"
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[18px] font-semibold uppercase tracking-[0.16em] text-[#7D5E36]"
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
                          <p className="mt-0.5 text-[11px] italic text-[#93795C]">
                            ({ev.lunarDate})
                          </p>
                        )}

                        <GoldDiamondDivider className="my-3" />

                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[15.5px] font-semibold text-[#5C432B]"
                        >
                          {ev.venueName}
                        </p>
                        <p className="mt-1 text-[12px] leading-relaxed text-[#7A634C]">
                          {ev.address}
                        </p>

                        {safeMapUrl && (
                          <a
                            href={safeMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#DFC69E] bg-white px-5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#836238] transition hover:border-[#A47E49] hover:bg-[#9D7844] hover:text-white"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Xem Chỉ Đường</span>
                          </a>
                        )}
                      </PeachBotanicalCard>
                    );
                  })}
                </div>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 6 — ALBUM KHOẢNH KHẮC HỒNG ĐÀO + LIGHTBOX
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <PeachBotanicalCard floralCorner="both">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A88653]"
                    >
                      Our Moments
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#8F6D3F]"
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
                        className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-t-[170px] rounded-b-[16px] border border-[#DFC498] bg-white p-1.5 shadow-xs"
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
                              className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[14px] border border-[#EAD8BB] bg-white p-1 shadow-xs"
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
                </PeachBotanicalCard>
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
                <PeachBotanicalCard floralCorner="tl">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A88653]"
                    >
                      Kindly Reply
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#8F6D3F]"
                    >
                      Xác Nhận &amp; Lời Chúc
                    </h2>
                    <p className="mt-1.5 text-[12.5px] text-[#7D654E]">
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
                      className="w-full rounded-xl border border-[#E5D2B5] bg-white px-3.5 py-2.5 text-[13px] text-[#5A432C] placeholder:text-[#AE9880] focus:border-[#B8935A] focus:outline-none"
                    />

                    <input
                      type="tel"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder="Số điện thoại (không bắt buộc)"
                      className="w-full rounded-xl border border-[#E5D2B5] bg-white px-3.5 py-2.5 text-[13px] text-[#5A432C] placeholder:text-[#AE9880] focus:border-[#B8935A] focus:outline-none"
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
                              ? 'border-[#8D6B3E] bg-[#8D6B3E] text-white'
                              : 'border-[#E5D2B5] bg-white text-[#72593E] hover:bg-[#FCF5EC]'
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
                            ? 'border-[#B68F56] bg-[#B68F56] text-white'
                            : 'border-[#E5D2B5] bg-white text-[#72593E] hover:bg-[#FCF5EC]'
                        }`}
                      >
                        Sẽ đến chung vui
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#9B8570] bg-[#9B8570] text-white'
                            : 'border-[#E5D2B5] bg-white text-[#72593E] hover:bg-[#FCF5EC]'
                        }`}
                      >
                        Tiếc quá, bận mất rồi
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between rounded-xl border border-[#E5D2B5] bg-white px-3.5 py-2">
                        <span className="text-[12.5px] text-[#72593E]">Số người tham dự</span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E2CCA8] bg-[#FDF8F2] text-sm font-semibold text-[#7A5B34]"
                          >
                            -
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-semibold text-[#5C432B]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E2CCA8] bg-[#FDF8F2] text-sm font-semibold text-[#7A5B34]"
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
                      className="w-full resize-none rounded-xl border border-[#E5D2B5] bg-white px-3.5 py-2.5 text-[13px] text-[#5A432C] placeholder:text-[#AE9880] focus:border-[#B8935A] focus:outline-none"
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
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#A9844E] via-[#987440] to-[#866434] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#FFFBF4] shadow-sm transition hover:brightness-105 disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>

                  {wishes.length > 0 && (
                    <div className="mt-6 border-t border-[#ECDCC2] pt-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#A88653]">
                        Lời Chúc Mới Nhất ({wishes.length})
                      </p>
                      <div className="mt-3 max-h-[240px] space-y-2.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 12).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-xl border border-[#ECDCC2] bg-white p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12.5px] font-semibold text-[#5C432B]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#A38A6E]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-[#6E563F]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </PeachBotanicalCard>
              </section>
            </PeachReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 8 — PHONG THƯ LỤA HỒNG ĐÀO DẤU SÁP ÁNH KIM MỪNG CƯỚI (ẨN QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <PeachBotanicalCard floralCorner="br">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#A88653]"
                  >
                    Wedding Gift
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#8F6D3F]"
                  >
                    Hộp Mừng Cưới
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-[300px] text-[12.5px] leading-relaxed text-[#7D654E]">
                    Tình cảm và lời chúc phúc của bạn là món quà quý giá nhất. Nếu muốn gửi chút
                    tâm ý từ xa, chạm nhẹ vào phong thư hồng đào bên dưới nhé.
                  </p>

                  {/* Concealed QR: Blush-Peach & Champagne-Gold Wax-Sealed Blessing Envelope */}
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setGiftModalOpen(true)}
                      aria-label="Chạm mở phong thư hồng đào mừng cưới"
                      className="group relative w-full max-w-[306px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B8935A]"
                    >
                      <div
                        style={{
                          background:
                            'linear-gradient(155deg, #FFFDFB 0%, #FBEEE6 58%, #F4DFD3 100%)',
                          boxShadow:
                            '0 22px 44px -18px rgba(154,114,66,0.34), 0 4px 12px rgba(154,114,66,0.12)',
                        }}
                        className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[18px] border border-[#DFC498] transition-transform duration-500 ease-out group-hover:-translate-y-1"
                      >
                        <div className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#D4B582]/55" />

                        <svg
                          viewBox="0 0 320 210"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                          <path
                            d="M0 210 L118 118 M320 210 L202 118"
                            stroke="#CFAF7A"
                            strokeWidth="1"
                            strokeOpacity="0.55"
                          />
                          <path
                            d="M0 0 L160 124 L320 0 Z"
                            fill="#F9EAE1"
                            fillOpacity="0.92"
                            stroke="#D4B582"
                            strokeWidth="1.2"
                            strokeOpacity="0.8"
                          />
                        </svg>

                        {/* Champagne-Gold Monogram Wax Seal */}
                        <div
                          style={{
                            background:
                              'radial-gradient(circle at 30% 24%, #FFF9EC 0%, #E1C391 54%, #B28B52 100%)',
                            boxShadow:
                              '0 10px 20px -6px rgba(130,94,48,0.45), inset 0 1.5px 4px rgba(255,255,255,0.9)',
                          }}
                          className="absolute left-1/2 top-[56%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FFF4E0] transition-transform duration-500 group-hover:scale-108"
                        >
                          <span
                            style={{ fontFamily: resolvedScriptFont }}
                            className="text-[17px] font-bold leading-none text-[#6C4D27]"
                          >
                            {monogram}
                          </span>
                        </div>

                        <div className="absolute inset-x-0 bottom-3.5 z-20 flex justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC69E] bg-white/92 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#836238] backdrop-blur-xs transition group-hover:bg-[#9D7844] group-hover:text-white">
                            <Gift className="h-3 w-3" />
                            <span>Chạm mở thư mừng cưới</span>
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </PeachBotanicalCard>
              </section>
            </PeachReveal>
          )}

          {/* COHESIVE PEACH-ROSE & CHAMPAGNE-GOLD CLOSING FOOTER */}
          <footer className="px-5 pb-6 pt-3 text-center">
            <PeachBotanicalCard floralCorner="both" className="py-9">
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[40px] leading-none text-[#9B7949]"
              >
                Thank You
              </p>
              <p className="mx-auto mt-2.5 max-w-[285px] text-[12.5px] leading-relaxed text-[#7D654E]">
                Cảm ơn bạn đã dành thời gian quý báu đến chung vui và chúc phúc cho ngày trọng đại
                của chúng mình!
              </p>
              <GoldDiamondDivider className="my-4" />
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[13.5px] font-semibold uppercase tracking-[0.24em] text-[#A3814E]"
              >
                {groomShort} &amp; {brideShort}
              </p>

              <button
                type="button"
                onClick={handleReplayOpening}
                className="mt-5 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#E2CCA8] bg-white px-4 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#84643A] transition hover:bg-[#FCF5EC]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại mở thiệp</span>
              </button>
            </PeachBotanicalCard>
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
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E2CCA8] bg-white/94 text-[#8C6A3D] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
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

      {/* VIETQR GIFT MODAL (Opens ONLY when guest taps the sealed blush-peach letter) */}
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
        @keyframes peachRingBloom {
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
