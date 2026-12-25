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

export interface MagnoliaLetterpressCardViewProps {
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

/** Exclusive hand-painted watercolor Cream-Gold Magnolia & Olive-Moss Leaf artwork */
const MAGNOLIA_TL_ART = '/images/vn-wedding/magnolia-corner-tl.jpg';
const MAGNOLIA_BR_ART = '/images/vn-wedding/magnolia-corner-br.jpg';
const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-studio-ivory.webp';

/** Fine botanical linen studio desk micro-weave texture (static SVG, 0 CPU cost) */
const SAGE_LINEN_TEXTURE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cpath d='M0 16 H64 M0 48 H64' stroke='%235B664C' stroke-width='0.5' opacity='0.06'/%3E%3Cpath d='M16 0 V64 M48 0 V64' stroke='%235B664C' stroke-width='0.5' opacity='0.05'/%3E%3C/svg%3E\")";

/** 10 creamy magnolia petals & olive leaf flecks drifting gently during cover sheet lift */
const MAGNOLIA_DRIFT_PETALS: ReadonlyArray<{
  leftPct: number;
  delay: number;
  duration: number;
  size: number;
  driftX: number;
  rotate: number;
  color: string;
}> = [
  { leftPct: 12, delay: 0.05, duration: 2.1, size: 13, driftX: 28, rotate: 46, color: '#F6E9BE' },
  { leftPct: 24, delay: 0.14, duration: 2.3, size: 11, driftX: -22, rotate: -62, color: '#7D955C' },
  { leftPct: 37, delay: 0.08, duration: 2.2, size: 14, driftX: 18, rotate: 34, color: '#FFF8E4' },
  { leftPct: 49, delay: 0.2, duration: 2.35, size: 10, driftX: -30, rotate: -48, color: '#E5CE89' },
  { leftPct: 62, delay: 0.12, duration: 2.15, size: 13, driftX: 24, rotate: 54, color: '#F7EBC4' },
  { leftPct: 74, delay: 0.24, duration: 2.4, size: 11, driftX: -18, rotate: -70, color: '#6E854E' },
  { leftPct: 86, delay: 0.16, duration: 2.25, size: 13, driftX: -26, rotate: 40, color: '#F3E3B0' },
  { leftPct: 19, delay: 0.3, duration: 2.3, size: 9, driftX: 32, rotate: 82, color: '#E9D69A' },
  { leftPct: 55, delay: 0.28, duration: 2.45, size: 12, driftX: -16, rotate: -38, color: '#FFFBF0' },
  { leftPct: 81, delay: 0.34, duration: 2.35, size: 10, driftX: -24, rotate: 64, color: '#8DA36D' },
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
 * Iconic Dual-Tilted Olive-Bronze Geometric Frame from the Reference Card:
 * One crisp straight rectangle intersected by a subtly tilted (-2.2deg) outer rectangle.
 */
const DualTiltedOliveFrame: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 420 296"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
  >
    {/* Straight Inner Olive-Charcoal Hairline Frame */}
    <rect
      x="22"
      y="22"
      width="376"
      height="252"
      stroke="#5C5C44"
      strokeWidth="1.05"
      strokeOpacity="0.88"
    />
    {/* Intersecting Subtly Rotated Second Geometric Frame */}
    <rect
      x="22"
      y="22"
      width="376"
      height="252"
      transform="rotate(-2.1 210 148)"
      stroke="#6C6A4E"
      strokeWidth="1.05"
      strokeOpacity="0.84"
    />
  </svg>
);

/** Interlocked Calligraphic Monogram Emblem (Exact T/N Artistic Overlap Style from Reference) */
const InterlockedMonogram: React.FC<{
  firstChar: string;
  secondChar: string;
  scriptFont: string;
  size?: 'sm' | 'md';
}> = ({ firstChar, secondChar, scriptFont, size = 'md' }) => (
  <div
    aria-hidden="true"
    style={{ fontFamily: scriptFont }}
    className={`relative mx-auto inline-flex items-center justify-center select-none text-[#3C4230] ${
      size === 'sm' ? 'h-12 w-14' : 'h-16 w-20'
    }`}
  >
    <span
      className={`leading-none font-normal ${
        size === 'sm' ? 'text-[34px] -translate-x-1.5 -translate-y-1.5' : 'text-[46px] -translate-x-2 -translate-y-2'
      }`}
    >
      {firstChar}
    </span>
    <span
      className={`leading-none font-normal text-[#565E42] ${
        size === 'sm' ? 'text-[34px] -ml-3 translate-y-2' : 'text-[46px] -ml-4 translate-y-2.5'
      }`}
    >
      {secondChar}
    </span>
  </div>
);

/** Crisp White Cotton Letterpress Stationery Sheet Wrapper (Zero shared chrome with old templates!) */
const LetterpressSheet: React.FC<{
  children: React.ReactNode;
  className?: string;
  padded?: boolean;
}> = ({ children, className = '', padded = true }) => (
  <div
    style={{
      backgroundColor: '#FFFFFF',
      boxShadow:
        '0 18px 42px -22px rgba(46, 56, 36, 0.24), 0 2px 8px -2px rgba(46, 56, 36, 0.08)',
    }}
    className={`relative overflow-hidden rounded-[4px] border border-[#D4DBC9] ${
      padded ? 'px-5 py-7' : ''
    } ${className}`}
  >
    {children}
  </div>
);

/** One-shot calm IntersectionObserver reveal (GPU transform & opacity only) */
const MagnoliaReveal: React.FC<{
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
        rootMargin: '0px 0px -24px 0px',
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
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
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
  const parsed = extractYmdHmFromIso(iso, fromDisplay || '2026-10-15', '11:00');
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

function extractInitialChar(shortName: string, fallback: string): string {
  const lastWord = shortName.trim().split(/\s+/).pop();
  return (lastWord?.charAt(0) || fallback).toUpperCase();
}

export const MagnoliaLetterpressCardView: React.FC<MagnoliaLetterpressCardViewProps> = ({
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

  const autoTextSyncKey = `magnolia-letterpress|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // ============================================================================
  // UNIQUE OPENING: "LẬT TỜ BÌA THIỆP IN NGANG — HORIZONTAL STATIONERY COVER LIFT"
  // Slow, poised 2.5s real-stationery sheet slide reveal (0px desktop jolt!)
  // ============================================================================
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;
  const [sheetPhase, setSheetPhase] = useState<
    'sealed' | 'align' | 'lift' | 'clear' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      setSheetPhase('open');
    } else {
      clearOpenTimers();
      setSheetPhase('sealed');
    }
  }, [isOpen, clearOpenTimers]);

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      setSheetPhase('sealed');
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearOpenTimers]);

  // Prevent desktop wheel/touch scroll while cover sheet is closed (zero scrollbar shift)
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

  // Music (Autoplay compliant on tap + YouTube/Spotify synced)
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

  // Modals & Lightbox (QR stays concealed inside the Magnolia Wax-Sealed Letter!)
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Auto-scroll preserved cleanly
  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 1100,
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

  // Synchronized Banquet & Ceremony events for the iconic 2-column printed invitation spread
  const primaryEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
  const banquetEvent = useMemo(
    () =>
      card.events.find((ev) => /tiệc|cơm|đãi/i.test(ev.title)) ||
      card.events[0] ||
      primaryEvent,
    [card.events, primaryEvent]
  );
  const ceremonyEvent = useMemo(
    () =>
      card.events.find((ev) => /thành hôn|vu quy|lễ cưới/i.test(ev.title) && ev.id !== banquetEvent?.id) ||
      card.events[1] ||
      primaryEvent,
    [card.events, banquetEvent, primaryEvent]
  );

  const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || 'Hoàng Tuấn';
  const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || 'Quỳnh Nga';
  const groomInitial = useMemo(() => extractInitialChar(groomShort, 'T'), [groomShort]);
  const brideInitial = useMemo(() => extractInitialChar(brideShort, 'N'), [brideShort]);

  const banquetTimeLabel = formatViTimeLabel(
    banquetEvent?.time || card.weddingTimeDisplay || '11:00',
    'h-upper'
  ).toLowerCase();
  const ceremonyTimeLabel = formatViTimeLabel(
    ceremonyEvent?.time || card.weddingTimeDisplay || '15:00',
    'vn-words'
  );

  const heroPhoto = card.heroPhotoUrl?.trim() || DEFAULT_HERO_PHOTO;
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

  const handleLiftCoverSheet = useCallback(() => {
    if (sheetPhase !== 'sealed' || isOpen) return;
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
      setSheetPhase('clear');
      const tReduced = window.setTimeout(() => {
        setSheetPhase('open');
        setOpenState(true);
      }, 280);
      openTimersRef.current = [tReduced];
      return;
    }

    // Beat 1 (0 -> 540ms): Subtle stationery lift anticipation & magnolia petals drift
    setSheetPhase('align');

    // Beat 2 (540 -> 1820ms): Horizontal "Save the Date" cover glides gracefully up & away
    const tLift = window.setTimeout(() => {
      setSheetPhase('lift');
    }, 540);

    // Beat 3 (1820 -> 2520ms): Calm sage-linen veil dissolves seamlessly onto printed suite
    const tClear = window.setTimeout(() => {
      setSheetPhase('clear');
    }, 1820);

    const tDone = window.setTimeout(() => {
      setSheetPhase('open');
      setOpenState(true);
    }, 2520);

    openTimersRef.current = [tLift, tClear, tDone];
  }, [
    sheetPhase,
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
      setSheetPhase('sealed');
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
      venueName: primaryEvent?.venueName || 'Trung tâm Tổ chức Tiệc cưới',
      address: primaryEvent?.address || '',
    }),
    [groomShort, brideShort, card.targetIsoDate, card.weddingTimeDisplay, primaryEvent]
  );

  const SECTION_LABELS: Record<CardSectionKey, string> = {
    couple: 'Thiệp mời hai cột & Gia đình',
    countdown: 'Lịch cưới & Đếm ngược',
    story: 'Chuyện tình Mộc Lan',
    events: 'Chương trình & Chỉ đường',
    gallery: 'Album ảnh cưới',
    rsvp: 'Thiệp hồi đáp & Lời chúc',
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

  const isAligning = sheetPhase !== 'sealed';
  const isLifting = sheetPhase === 'lift' || sheetPhase === 'clear';
  const isClearing = sheetPhase === 'clear';

  return (
    <div
      style={{
        fontFamily: resolvedBodyFont,
        backgroundColor: '#D8DFD1',
        backgroundImage: SAGE_LINEN_TEXTURE_URI,
        ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
      }}
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden'
            : 'min-h-full'
          : 'min-h-[100dvh] sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN STUDIO DESK COLUMN HOLDING PRINTED COTTON STATIONERY SHEETS */}
      <div
        ref={cardRootRef}
        style={{
          backgroundColor: '#E5EADF',
          backgroundImage: SAGE_LINEN_TEXTURE_URI,
          color: '#2F3624',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[448px] sm:rounded-[18px] sm:shadow-[0_30px_80px_-24px_rgba(38,48,28,0.34)] sm:ring-1 sm:ring-[#BFC8B4]'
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
            PHA 0 — UNIQUE OPENING: HORIZONTAL "SAVE THE DATE" COVER SHEET LIFT
            Exact two-sheet desk stationery presentation — 100% distinct from old cards
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: isAligning ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Bìa thiệp cưới Hoa Mộc Lan Save the Date"
              style={{
                backgroundColor: '#DCE3D5',
                backgroundImage: SAGE_LINEN_TEXTURE_URI,
                opacity: isClearing ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 280ms ease-out'
                  : 'opacity 720ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-4 select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[448px] sm:rounded-t-[18px] sm:shadow-[0_30px_80px_-24px_rgba(38,48,28,0.34)] sm:ring-1 sm:ring-[#BFC8B4]'
              }`}
            >
              {/* Gently Drifting Magnolia Petals & Olive Leaves on Open */}
              {isAligning && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 overflow-hidden"
                >
                  {MAGNOLIA_DRIFT_PETALS.map((pt, i) => (
                    <span
                      key={i}
                      style={{
                        left: `${pt.leftPct}%`,
                        top: '28%',
                        width: `${pt.size}px`,
                        height: `${Math.round(pt.size * 0.65)}px`,
                        backgroundColor: pt.color,
                        borderRadius: '72% 18% 72% 18%',
                        boxShadow: '0 2px 6px rgba(56,66,40,0.14)',
                        animation: `magnoliaSheetPetal ${pt.duration}s cubic-bezier(0.16, 1, 0.3, 1) ${pt.delay}s forwards`,
                        ['--mx' as string]: `${pt.driftX}px`,
                        ['--mr' as string]: `${pt.rotate}deg`,
                        willChange: 'transform, opacity',
                      }}
                      className="absolute opacity-0"
                    />
                  ))}
                </div>
              )}

              {/* Subtle Top Studio Caption */}
              <p
                style={{
                  fontFamily: resolvedHeadingFont,
                  opacity: isLifting ? 0 : 1,
                  transition: 'opacity 480ms ease-out',
                }}
                className="mb-4 text-[11px] font-semibold uppercase tracking-[0.28em] text-[#556143]"
              >
                THIỆP MỜI LỄ THÀNH HÔN
              </p>

              {/* STACKED TWO-SHEET STATIONERY STAGE */}
              <div className="relative w-full max-w-[388px]">
                {/* Under-sheet Peek Card (Reveals subtly as top landscape cover lifts!) */}
                <div
                  aria-hidden="true"
                  style={{
                    transform: isLifting
                      ? 'translate3d(0, 0, 0) scale(1)'
                      : 'translate3d(0, 12px, 0) scale(0.96)',
                    opacity: isLifting ? 0.96 : 0.72,
                    transition: 'transform 1100ms cubic-bezier(0.19, 1, 0.22, 1), opacity 800ms ease-out',
                  }}
                  className="pointer-events-none absolute inset-x-3 -bottom-3 top-3 rounded-[4px] border border-[#C9D2BE] bg-[#FAFAF6] shadow-md"
                />

                {/* TOP LANDSCAPE "SAVE THE DATE" MAGNOLIA COVER CARD (Tappable!) */}
                <div
                  role="button"
                  tabIndex={0}
                  onClick={handleLiftCoverSheet}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleLiftCoverSheet();
                    }
                  }}
                  aria-label="Chạm vào bìa thiệp Save the Date để mở thiệp cưới"
                  style={{
                    backgroundColor: '#FFFFFF',
                    boxShadow: isAligning
                      ? '0 28px 60px -18px rgba(42,52,32,0.32)'
                      : '0 20px 48px -18px rgba(42,52,32,0.28)',
                    transform: isLifting
                      ? 'translate3d(0, -130%, 0) rotate(-4deg) scale(0.97)'
                      : isAligning
                        ? 'translate3d(0, -10px, 0) scale(1.015)'
                        : 'translate3d(0, 0, 0) scale(1)',
                    opacity: isLifting ? 0 : 1,
                    transition: isLifting
                      ? 'transform 1320ms cubic-bezier(0.19, 1, 0.22, 1), opacity 960ms ease-out 260ms'
                      : 'transform 520ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 520ms ease-out',
                    willChange: 'transform, opacity',
                  }}
                  className="group relative aspect-[1.42/1] w-full cursor-pointer overflow-hidden rounded-[4px] border border-[#D4DBC9] px-7 py-6 text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5B6847]"
                >
                  {/* Exact Dual-Tilted Olive-Bronze Geometric Frame */}
                  <DualTiltedOliveFrame className="z-10" />

                  {/* Watercolor Yellow-Cream Magnolia Corner Branches */}
                  <img
                    src={MAGNOLIA_TL_ART}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-2 -top-2 z-20 w-[44%] mix-blend-multiply"
                  />
                  <img
                    src={MAGNOLIA_BR_ART}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-2 -right-2 z-20 w-[42%] mix-blend-multiply"
                  />

                  {/* Centered Calligraphy & Dotted Guest Line */}
                  <div className="relative z-30 flex h-full flex-col items-center justify-center px-3">
                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="text-[36px] leading-none text-[#464F33] sm:text-[42px]"
                    >
                      Save the Date
                    </p>

                    <div className="mt-2.5 flex items-center justify-center gap-2 text-[#333A27]">
                      <span className="text-[11px] font-medium uppercase tracking-[0.16em] sm:text-[12px]">
                        {groomShort}
                      </span>
                      <span
                        style={{ fontFamily: resolvedScriptFont }}
                        className="text-[22px] leading-none text-[#9B8545]"
                      >
                        &amp;
                      </span>
                      <span className="text-[11px] font-medium uppercase tracking-[0.16em] sm:text-[12px]">
                        {brideShort}
                      </span>
                    </div>

                    <p className="mt-1 text-[10.5px] font-medium tracking-[0.22em] text-[#5B634A]">
                      {dateParts.dayPadded} / {dateParts.monthPadded} / {dateParts.year}
                    </p>

                    <div className="mt-5 flex w-full max-w-[238px] items-baseline gap-1.5 text-left text-[9.5px] uppercase tracking-[0.14em] text-[#5A6248]">
                      <span className="shrink-0">Kính mời:</span>
                      <span className="flex-1 truncate border-b border-dotted border-[#7E876A] pb-0.5 text-center font-medium normal-case tracking-normal text-[#2E3523]">
                        {guestName || ''}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clean Minimal Olive-Ink Open Action Button */}
              <button
                type="button"
                onClick={handleLiftCoverSheet}
                style={{
                  opacity: isLifting ? 0 : 1,
                  transform: isLifting ? 'translate3d(0, 12px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 520ms ease-out, transform 620ms ease-out',
                }}
                className="mt-8 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#5B6847] bg-[#FFFFFF] px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#3B442C] shadow-sm transition hover:bg-[#495537] hover:text-white active:scale-97"
              >
                <span>Mở Thiệp Mời</span>
              </button>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN PRINTED MAGNOLIA LETTERPRESS STATIONERY SUITE
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative space-y-5 px-3.5 pb-24 pt-4 ${
            !isOpen ? 'pointer-events-none select-none' : ''
          }`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — TỜ BÌA "SAVE THE DATE" KHUNG KẺ CHÉO & ẢNH CƯỚI NGANG
             -------------------------------------------------------------------- */}
          <section className="relative space-y-4">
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

            {/* SHEET 1: EXACT RECREATION OF TOP CARD IN REFERENCE IMAGE */}
            <LetterpressSheet padded={false} className="aspect-[1.38/1] w-full px-6 py-5 text-center">
              <DualTiltedOliveFrame className="z-10" />

              <img
                src={MAGNOLIA_TL_ART}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-2 -top-2 z-20 w-[44%] mix-blend-multiply"
              />
              <img
                src={MAGNOLIA_BR_ART}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-2 z-20 w-[42%] mix-blend-multiply"
              />

              <div className="relative z-30 flex h-full flex-col items-center justify-center px-3">
                <h1
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[38px] font-normal leading-none text-[#444D31] sm:text-[44px]"
                >
                  Save the Date
                </h1>

                <div className="mt-2.5 flex items-center justify-center gap-2 text-[#2F3624]">
                  <span className="text-[11.5px] font-medium uppercase tracking-[0.16em] sm:text-[12.5px]">
                    {groomShort}
                  </span>
                  <span
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-[24px] leading-none text-[#A38B49]"
                  >
                    &amp;
                  </span>
                  <span className="text-[11.5px] font-medium uppercase tracking-[0.16em] sm:text-[12.5px]">
                    {brideShort}
                  </span>
                </div>

                <p className="mt-1 text-[11px] font-medium tracking-[0.22em] text-[#5B634A]">
                  {dateParts.dayPadded} / {dateParts.monthPadded} / {dateParts.year}
                </p>

                <div className="mt-5 flex w-full max-w-[248px] items-baseline gap-1.5 text-left text-[9.5px] uppercase tracking-[0.14em] text-[#5B634A]">
                  <span className="shrink-0">Kính mời:</span>
                  <span className="flex-1 truncate border-b border-dotted border-[#7E876A] pb-0.5 text-center font-medium normal-case tracking-normal text-[#2E3523]">
                    {guestName || 'Quý khách & Gia đình'}
                  </span>
                </div>
              </div>
            </LetterpressSheet>

            {/* EDITORIAL WIDE MATTED COUPLE PHOTO PLATE (Horizontal — Zero Arch Duplication!) */}
            <LetterpressSheet padded={false} className="p-2.5">
              <div
                onClick={isEditing ? () => onSelectImageAsset?.('hero') : undefined}
                className={`relative aspect-[16/11] w-full overflow-hidden border border-[#CDD5C2] bg-[#F2F4EE] ${
                  isEditing ? 'cursor-pointer' : ''
                }`}
              >
                <img
                  src={heroPhoto}
                  alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover object-top"
                />
                {isEditing && onSelectImageAsset && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectImageAsset('hero');
                    }}
                    className="absolute right-3 top-3 z-20 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C6CFBA] bg-white/95 px-3 py-1 text-[10.5px] font-semibold text-[#3C442E] shadow-xs hover:bg-white"
                  >
                    <Camera className="h-3 w-3" />
                    <span>Đổi ảnh bìa</span>
                  </button>
                )}
              </div>
              <div className="mt-2 flex items-center justify-between px-1 text-[10px] tracking-[0.18em] text-[#697257]">
                <span className="uppercase">MAGNOLIA EDITION</span>
                <span>
                  {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                </span>
              </div>
            </LetterpressSheet>
          </section>

          {/* --------------------------------------------------------------------
              KHỐI 2 — TỜ THIỆP MỜI HAI CỘT SONG SONG (EXACT BOTTOM CARD LAYOUT!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="space-y-4">
                <LetterpressSheet padded={false} className="relative px-3.5 py-6 sm:px-5 sm:py-7">
                  {/* Top-Right Cascading Magnolia Branch (Exact Position from Reference Bottom Card!) */}
                  <img
                    src={MAGNOLIA_BR_ART}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="pointer-events-none absolute -right-4 -top-4 z-0 w-32 -scale-y-100 opacity-92 mix-blend-multiply sm:w-36"
                  />
                  {/* Bottom-Left Blooming Magnolia Branch (Exact Position from Reference Bottom Card!) */}
                  <img
                    src={MAGNOLIA_TL_ART}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="pointer-events-none absolute -bottom-4 -left-4 z-0 w-32 -scale-y-100 opacity-92 mix-blend-multiply sm:w-36"
                  />

                  {/* ICONIC TWO-COLUMN LETTERPRESS SPREAD DIVIDED BY VERTICAL OLIVE RULE */}
                  <div className="relative z-10 grid grid-cols-2 divide-x divide-[#747E5E]/55">
                    {/* LEFT COLUMN: BỮA CƠM THÂN MẬT & KÍNH GỬI */}
                    <div className="flex flex-col items-center justify-between pr-2.5 text-center sm:pr-3.5">
                      <InterlockedMonogram
                        firstChar={groomInitial}
                        secondChar={brideInitial}
                        scriptFont={resolvedScriptFont}
                        size="sm"
                      />

                      <div className="mt-2 w-full">
                        <p className="text-[9.5px] text-[#454D36] sm:text-[10px]">
                          Trân trọng kính mời:
                        </p>
                        <p className="mt-0.5 truncate border-b border-dotted border-[#8A9279] pb-0.5 text-[10px] font-medium text-[#2C3321]">
                          {guestName || 'Quý khách cùng gia đình'}
                        </p>
                      </div>

                      <p className="mt-2.5 text-[9.5px] leading-[1.55] text-[#464E37] sm:text-[10.5px]">
                        Tới dự bữa cơm thân mật chung vui cùng gia đình chúng tôi
                      </p>

                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2.5 text-[16px] font-semibold tracking-wide text-[#A68B46] sm:text-[18px]"
                      >
                        Vào hồi {banquetTimeLabel}
                      </p>

                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-1.5 text-[11px] font-semibold leading-snug text-[#2E3524] sm:text-[12px]"
                      >
                        {dateParts.weekdayUpper}, ngày {dateParts.dayPadded} - {dateParts.monthPadded} -{' '}
                        {dateParts.year}
                      </p>
                      {card.lunarDateDisplay && (
                        <p className="mt-0.5 text-[9px] italic leading-snug text-[#5D664D] sm:text-[9.5px]">
                          ({card.lunarDateDisplay})
                        </p>
                      )}

                      <p className="mt-2.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#A68B46] sm:text-[9.5px]">
                        TẠI {banquetEvent?.venueName || 'TRUNG TÂM TỔ CHỨC TIỆC CƯỚI'}
                      </p>
                      {banquetEvent?.address && (
                        <p className="mt-0.5 text-[9px] leading-relaxed text-[#454D36] sm:text-[9.5px]">
                          {banquetEvent.address}
                        </p>
                      )}

                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-3 text-[23px] leading-none text-[#454E33] sm:text-[26px]"
                      >
                        Kính gửi
                      </p>
                    </div>

                    {/* RIGHT COLUMN: LỄ THÀNH HÔN & HAI GIA ĐÌNH */}
                    <div className="flex flex-col items-center justify-between pl-2.5 text-center sm:pl-3.5">
                      <div className="w-full">
                        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#353D29] sm:text-[11px]">
                          TRÂN TRỌNG KÍNH MỜI
                        </p>
                        <div className="mx-auto mt-1.5 w-4/5 border-b border-dotted border-[#8A9279]" />
                      </div>

                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[10.5px] italic leading-snug text-[#464E37] sm:text-[11.5px]"
                      >
                        Tới dự Lễ Thành Hôn của hai con chúng tôi:
                      </p>

                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-1.5 flex flex-wrap items-center justify-center gap-1 text-[20px] leading-tight text-[#434C32] sm:text-[22px]"
                      >
                        <span>{groomShort}</span>
                        <Heart className="inline h-3.5 w-3.5 fill-[#B5984F] text-[#B5984F]" />
                        <span>{brideShort}</span>
                      </p>

                      <p className="mt-2 text-[10px] font-medium text-[#373F2B] sm:text-[10.5px]">
                        Tổ chức vào hồi {ceremonyTimeLabel}
                      </p>

                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-1 text-[11px] font-semibold leading-snug text-[#A68B46] sm:text-[12px]"
                      >
                        {dateParts.weekdayUpper}, ngày {dateParts.dayPadded} - {dateParts.monthPadded} -{' '}
                        {dateParts.year}
                      </p>
                      {card.lunarDateDisplay && (
                        <p className="mt-0.5 text-[9px] italic leading-snug text-[#5D664D] sm:text-[9.5px]">
                          ({card.lunarDateDisplay})
                        </p>
                      )}

                      <p className="mt-2 text-[9.5px] font-semibold text-[#353D29] sm:text-[10px]">
                        Tại {ceremonyEvent?.venueName || 'gia đình nhà trai'}:
                      </p>
                      {(ceremonyEvent?.address || card.groom.familyAddress) && (
                        <p className="mt-0.5 text-[9px] italic leading-relaxed text-[#4E563E] sm:text-[9.5px]">
                          {ceremonyEvent?.address || card.groom.familyAddress}
                        </p>
                      )}

                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[9.5px] italic leading-snug text-[#4F5840] sm:text-[10px]"
                      >
                        Sự hiện diện của Quý khách là niềm vinh hạnh cho gia đình chúng tôi.
                      </p>

                      {/* Parents Side-by-Side Footer Inside Right Column */}
                      <div className="mt-2.5 grid w-full grid-cols-2 gap-1.5 border-t border-dotted border-[#8E967B] pt-2 text-left text-[8.5px] leading-[1.45] text-[#353D29] sm:text-[9px]">
                        <div>
                          <p className="font-medium">{card.groom.fatherName}</p>
                          <p>{card.groom.motherName}</p>
                        </div>
                        <div className="border-l border-dotted border-[#B6BEA8] pl-1.5">
                          <p className="font-medium">{card.bride.fatherName}</p>
                          <p>{card.bride.motherName}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </LetterpressSheet>

                {/* COMPACT EDITORIAL GROOM & BRIDE PORTRAIT LEDGER */}
                <LetterpressSheet className="py-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center text-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                        className={`relative aspect-[4/4.6] w-full overflow-hidden border border-[#CFD7C5] bg-[#F3F5EF] p-1 ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.groom.avatarUrl || heroPhoto}
                          alt={card.groom.fullName}
                          loading="lazy"
                          className="h-full w-full object-cover object-top"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#3D462F] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#9E8544]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[23px] leading-tight text-[#333B27]"
                      >
                        {card.groom.fullName}
                      </p>
                    </div>

                    <div className="flex flex-col items-center text-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                        className={`relative aspect-[4/4.6] w-full overflow-hidden border border-[#CFD7C5] bg-[#F3F5EF] p-1 ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.bride.avatarUrl || heroPhoto}
                          alt={card.bride.fullName}
                          loading="lazy"
                          className="h-full w-full object-cover object-top"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#3D462F] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#9E8544]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[23px] leading-tight text-[#333B27]"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </LetterpressSheet>
              </section>
            </MagnoliaReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH CƯỚI NGANG TỐI GIẢN & ĐẾM NGƯỢC ĐƯỜNG KẺ MẢNH
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section>
                <LetterpressSheet className="relative">
                  <img
                    src={MAGNOLIA_TL_ART}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="pointer-events-none absolute -left-4 -top-4 z-0 w-28 opacity-75 mix-blend-multiply"
                  />

                  <div className="relative z-10">
                    {/* Horizontal Editorial Date Stamp + Compact 7-Col Calendar Split */}
                    <div className="grid grid-cols-[118px_1fr] items-center gap-3.5 border-b border-dotted border-[#8E967B] pb-5">
                      <div className="flex flex-col items-center border-r border-[#6D7759]/45 pr-3 text-center">
                        <span className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#9E8544]">
                          {dateParts.weekdayUpper}
                        </span>
                        <span
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="mt-1 text-[48px] font-semibold leading-none text-[#333B27]"
                        >
                          {dateParts.dayPadded}
                        </span>
                        <span className="mt-1 text-[10.5px] font-medium tracking-[0.18em] text-[#5B644A]">
                          THÁNG {dateParts.monthPadded}
                        </span>
                        <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9E8544]">
                          {dateParts.year}
                        </span>
                      </div>

                      <div>
                        <div className="grid grid-cols-7 gap-0.5 text-center text-[9.5px] font-semibold text-[#6F795B]">
                          {WEEKDAYS_VI.map((wd) => (
                            <div key={wd} className="py-0.5">
                              {wd}
                            </div>
                          ))}
                        </div>
                        <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-[11px]">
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
                                className={`relative mx-auto flex h-6 w-6 items-center justify-center rounded-full transition ${
                                  isWeddingDay
                                    ? 'bg-[#4B5639] font-semibold text-[#FFFBF0] ring-2 ring-[#C5AC64]/65'
                                    : isEditing && onCalendarDateChange
                                      ? 'cursor-pointer text-[#3C442E] hover:bg-[#EDF1E8]'
                                      : 'cursor-default text-[#3C442E]'
                                }`}
                              >
                                {dayNum}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    {/* Hairline-Bordered Minimalist Horizontal Countdown Bar */}
                    <div className="mt-5 grid grid-cols-4 divide-x divide-[#B9C2AC] border-y border-[#7D8669]/45 py-3 text-center">
                      {[
                        { value: countdown.days, label: 'Ngày' },
                        { value: countdown.hours, label: 'Giờ' },
                        { value: countdown.minutes, label: 'Phút' },
                        { value: countdown.seconds, label: 'Giây' },
                      ].map((item) => (
                        <div key={item.label} className="px-1">
                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[26px] font-semibold leading-none text-[#333B27]"
                          >
                            {String(item.value).padStart(2, '0')}
                          </p>
                          <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.16em] text-[#9E8544]">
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
                        className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[3px] border border-[#6C7759] bg-white px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#353E28] transition hover:bg-[#495537] hover:text-white"
                      >
                        <CalendarPlus className="h-3.5 w-3.5" />
                        <span>Google Calendar</span>
                      </a>
                      <button
                        type="button"
                        onClick={() => downloadIcsFile(calendarPayload)}
                        className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#B8C2AB] bg-[#F7F9F4] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#353E28] transition hover:border-[#6C7759] hover:bg-white"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>Tải lịch (.ics)</span>
                      </button>
                    </div>
                  </div>
                </LetterpressSheet>
              </section>
            </MagnoliaReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH & CÁC MỐC HÔN LỄ (EDITORIAL FOLIO)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section>
                <LetterpressSheet className="relative">
                  <img
                    src={MAGNOLIA_BR_ART}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="pointer-events-none absolute -bottom-4 -right-4 z-0 w-32 opacity-75 mix-blend-multiply"
                  />

                  <div className="relative z-10">
                    <div className="border-l-2 border-[#A68B46] pl-3.5 text-left">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                        OUR STORY
                      </p>
                      <h2
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[32px] leading-tight text-[#353E28]"
                      >
                        {card.loveStoryTitle || 'Chuyện Tình Hoa Mộc Lan'}
                      </h2>
                    </div>

                    <p className="mt-3.5 text-[13px] leading-[1.82] text-[#454E37]">
                      {card.loveStoryText}
                    </p>

                    {timelineItems.length > 0 && (
                      <div className="mt-5 divide-y divide-dotted divide-[#9CA58C] border-t border-dotted border-[#9CA58C]">
                        {timelineItems.map((item, idx) => (
                          <div
                            key={item.id || idx}
                            className="grid grid-cols-[76px_1fr] items-baseline gap-3 py-3"
                          >
                            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A28743]">
                              {item.time}
                            </span>
                            <h3
                              style={{ fontFamily: resolvedHeadingFont }}
                              className="text-[15.5px] font-semibold text-[#2E3524]"
                            >
                              {item.title}
                            </h3>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </LetterpressSheet>
              </section>
            </MagnoliaReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 5 — CHƯƠNG TRÌNH & BẢN ĐỒ CHỈ ĐƯỜNG (LEDGER CARDS)
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section>
                <LetterpressSheet>
                  <div className="text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                      WEDDING SCHEDULE
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#353E28]"
                    >
                      Địa Điểm &amp; Chỉ Đường
                    </h2>
                  </div>

                  <div className="mt-5 divide-y divide-dotted divide-[#9CA58C]">
                    {(card.events || []).map((ev, idx) => {
                      const safeMapUrl = sanitizeExternalUrl(ev.mapUrl);
                      return (
                        <div key={ev.id || idx} className="py-4 first:pt-2 last:pb-1">
                          <div className="border-l-2 border-[#6D7858] pl-3.5">
                            <p
                              style={{ fontFamily: resolvedHeadingFont }}
                              className="text-[16.5px] font-semibold uppercase tracking-[0.1em] text-[#2F3624]"
                            >
                              {ev.title}
                            </p>
                            <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#9F8542]">
                              <Clock className="h-3.5 w-3.5" />
                              <span>{ev.time}</span>
                              <span>•</span>
                              <span>{ev.date}</span>
                            </div>
                            {ev.lunarDate && (
                              <p className="mt-0.5 text-[11px] italic text-[#636D53]">
                                ({ev.lunarDate})
                              </p>
                            )}
                            <p className="mt-2 text-[13px] font-semibold text-[#353E28]">
                              {ev.venueName}
                            </p>
                            <p className="mt-0.5 text-[12px] leading-relaxed text-[#525B43]">
                              {ev.address}
                            </p>

                            {safeMapUrl && (
                              <a
                                href={safeMapUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-[3px] border border-[#5D6949] bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#353E28] transition hover:bg-[#495537] hover:text-white"
                              >
                                <MapPin className="h-3.5 w-3.5" />
                                <span>Xem Bản Đồ</span>
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </LetterpressSheet>
              </section>
            </MagnoliaReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 6 — ALBUM ẢNH CƯỚI (MATTED PRINT SHEET — ZERO ORPHAN SLOTS!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section>
                <LetterpressSheet className="relative">
                  <div className="text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                      OUR MOMENTS
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#353E28]"
                    >
                      Album Khoảnh Khắc
                    </h2>
                  </div>

                  <div className="mt-5 space-y-2.5">
                    {galleryPhotos[0] && (
                      <button
                        type="button"
                        onClick={() =>
                          isEditing ? onSelectImageAsset?.('gallery:0') : setLightboxIdx(0)
                        }
                        className="group relative block aspect-[16/11] w-full cursor-pointer overflow-hidden border border-[#CDD5C2] bg-[#F4F6F0] p-1"
                      >
                        <img
                          src={galleryPhotos[0]}
                          alt="Ảnh cưới nổi bật"
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.02]"
                        />
                      </button>
                    )}

                    {galleryPhotos.length > 1 && (
                      <div className="grid grid-cols-2 gap-2.5">
                        {galleryPhotos.slice(1).map((url, offset, restArr) => {
                          const realIdx = offset + 1;
                          const isOddFinisher =
                            restArr.length % 2 === 1 && offset === restArr.length - 1;
                          return (
                            <button
                              key={`${url}-${realIdx}`}
                              type="button"
                              onClick={() =>
                                isEditing
                                  ? onSelectImageAsset?.(`gallery:${realIdx}`)
                                  : setLightboxIdx(realIdx)
                              }
                              className={`group relative w-full cursor-pointer overflow-hidden border border-[#CDD5C2] bg-[#F4F6F0] p-1 ${
                                isOddFinisher
                                  ? 'col-span-2 aspect-[16/10]'
                                  : 'aspect-[3/4]'
                              }`}
                            >
                              <img
                                src={url}
                                alt={`Khoảnh khắc cưới ${realIdx + 1}`}
                                loading="lazy"
                                className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                              />
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </LetterpressSheet>
              </section>
            </MagnoliaReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 7 — THIỆP HỒI ĐÁP (RSVP DOTTED-LINE FORM) & SỔ LƯU BÚT
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section>
                <LetterpressSheet className="relative">
                  <img
                    src={MAGNOLIA_TL_ART}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="pointer-events-none absolute -left-5 -top-5 z-0 w-28 opacity-65 mix-blend-multiply"
                  />

                  <div className="relative z-10">
                    <div className="text-center">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                        KINDLY REPLY
                      </p>
                      <h2
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-1 text-[34px] leading-tight text-[#353E28]"
                      >
                        Thiệp Hồi Đáp &amp; Lời Chúc
                      </h2>
                      <p className="mt-1 text-[12px] text-[#555E45]">
                        Xác nhận tham dự để hai gia đình đón tiếp bạn chu đáo nhất
                      </p>
                    </div>

                    <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-4">
                      <div className="flex items-baseline gap-2 border-b border-dotted border-[#7C8567] pb-1.5">
                        <label
                          htmlFor="mag-rsvp-name"
                          className="shrink-0 text-[11px] font-medium uppercase tracking-[0.12em] text-[#586248]"
                        >
                          Tên khách *:
                        </label>
                        <input
                          id="mag-rsvp-name"
                          type="text"
                          required
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Nhập họ và tên của bạn"
                          className="w-full bg-transparent text-[13px] text-[#2C3321] placeholder:text-[#98A188] focus:outline-none"
                        />
                      </div>

                      <div className="flex items-baseline gap-2 border-b border-dotted border-[#7C8567] pb-1.5">
                        <label
                          htmlFor="mag-rsvp-phone"
                          className="shrink-0 text-[11px] font-medium uppercase tracking-[0.12em] text-[#586248]"
                        >
                          Điện thoại:
                        </label>
                        <input
                          id="mag-rsvp-phone"
                          type="tel"
                          value={rsvpPhone}
                          onChange={(e) => setRsvpPhone(e.target.value)}
                          placeholder="Không bắt buộc"
                          className="w-full bg-transparent text-[13px] text-[#2C3321] placeholder:text-[#98A188] focus:outline-none"
                        />
                      </div>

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
                            className={`min-h-[42px] cursor-pointer rounded-[3px] border px-3 py-2 text-[12px] font-medium transition ${
                              rsvpSide === opt.id
                                ? 'border-[#485436] bg-[#485436] text-[#FFFDF7]'
                                : 'border-[#C4CDB8] bg-[#FAFBF8] text-[#454E37] hover:border-[#6D7759]'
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
                          className={`min-h-[42px] cursor-pointer rounded-[3px] border px-3 py-2 text-[12px] font-medium transition ${
                            rsvpStatus === 'attending'
                              ? 'border-[#A38844] bg-[#A38844] text-white'
                              : 'border-[#C4CDB8] bg-[#FAFBF8] text-[#454E37] hover:border-[#A38844]'
                          }`}
                        >
                          Sẽ đến chung vui
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('declined')}
                          className={`min-h-[42px] cursor-pointer rounded-[3px] border px-3 py-2 text-[12px] font-medium transition ${
                            rsvpStatus === 'declined'
                              ? 'border-[#737B67] bg-[#737B67] text-white'
                              : 'border-[#C4CDB8] bg-[#FAFBF8] text-[#454E37] hover:border-[#737B67]'
                          }`}
                        >
                          Tiếc quá, bận mất rồi
                        </button>
                      </div>

                      {rsvpStatus === 'attending' && (
                        <div className="flex items-center justify-between border-y border-dotted border-[#9CA58C] py-2">
                          <span className="text-[12px] text-[#454E37]">Số lượng khách tham dự</span>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#B8C2AB] bg-[#F7F9F4] text-sm font-semibold text-[#353E28]"
                            >
                              -
                            </button>
                            <span className="min-w-[24px] text-center text-sm font-semibold text-[#2E3524]">
                              {rsvpCount}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#B8C2AB] bg-[#F7F9F4] text-sm font-semibold text-[#353E28]"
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
                        placeholder="Viết lời chúc phúc gửi tới cô dâu & chú rể..."
                        className="w-full resize-none rounded-[3px] border border-[#C7D0BC] bg-[#FAFBF8] px-3 py-2.5 text-[13px] text-[#2C3321] placeholder:text-[#8E977E] focus:border-[#5D6949] focus:bg-white focus:outline-none"
                      />

                      {rsvpError && (
                        <p className="rounded bg-rose-50 px-3 py-2 text-xs text-rose-700">
                          {rsvpError}
                        </p>
                      )}

                      {rsvpDone && (
                        <div className="flex items-center gap-2 rounded border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>Cảm ơn bạn đã gửi thiệp hồi đáp &amp; lời chúc phúc!</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[3px] bg-[#465235] px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#FFFDF7] shadow-xs transition hover:bg-[#384329] disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Hồi Đáp & Lời Chúc'}</span>
                      </button>
                    </form>

                    {wishes.length > 0 && (
                      <div className="mt-6 border-t border-dotted border-[#9CA58C] pt-4">
                        <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#9E8544]">
                          Lời Chúc Mới Nhất ({wishes.length})
                        </p>
                        <div className="mt-3 max-h-[230px] space-y-2.5 overflow-y-auto pr-1">
                          {wishes.slice(0, 12).map((w) => (
                            <div
                              key={w.id}
                              className="border-l-2 border-[#B39850] bg-[#FAFBF8] px-3 py-2.5"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[12px] font-semibold text-[#2E3524]">
                                  {w.authorName}
                                </span>
                                <span className="text-[10px] text-[#7D866D]">
                                  {formatRelativeDateVi(w.createdAt)}
                                </span>
                              </div>
                              <p className="mt-1 text-[12.5px] leading-relaxed text-[#48513A]">
                                {w.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </LetterpressSheet>
              </section>
            </MagnoliaReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 8 — PHONG THƯ MỘC LAN DẤU SÁP Ô-LIU MỪNG CƯỚI (ẨN HOÀN TOÀN QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section>
                <LetterpressSheet className="text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                    WEDDING GIFT
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#353E28]"
                  >
                    Hộp Mừng Cưới
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-[300px] text-[12px] leading-relaxed text-[#525B43]">
                    Sự hiện diện của bạn là món quà quý giá nhất. Nếu muốn gửi chút tâm ý từ xa,
                    chạm nhẹ vào phong thư hoa mộc lan bên dưới nhé.
                  </p>

                  {/* Concealed QR: Crisp Cotton-Olive Letterpress Envelope with Honey-Gold Wax Seal */}
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setGiftModalOpen(true)}
                      aria-label="Chạm mở phong thư hoa mộc lan mừng cưới"
                      className="group relative w-full max-w-[304px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5B6847]"
                    >
                      <div
                        style={{
                          background:
                            'linear-gradient(155deg, #FFFFFF 0%, #F7F8F2 60%, #ECEFE4 100%)',
                          boxShadow:
                            '0 18px 36px -18px rgba(46,56,36,0.34), 0 2px 8px rgba(46,56,36,0.1)',
                        }}
                        className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[4px] border border-[#8E987A] transition-transform duration-500 ease-out group-hover:-translate-y-1"
                      >
                        <div className="pointer-events-none absolute inset-2 border border-[#B8C1A8]" />

                        <img
                          src={MAGNOLIA_TL_ART}
                          alt=""
                          aria-hidden="true"
                          loading="lazy"
                          className="pointer-events-none absolute -left-3 -top-3 w-20 opacity-85 mix-blend-multiply"
                        />

                        <svg
                          viewBox="0 0 320 210"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                          <path
                            d="M0 210 L118 118 M320 210 L202 118"
                            stroke="#8E987A"
                            strokeWidth="0.9"
                            strokeOpacity="0.6"
                          />
                          <path
                            d="M0 0 L160 122 L320 0 Z"
                            fill="#F4F6EE"
                            fillOpacity="0.88"
                            stroke="#7B8568"
                            strokeWidth="1"
                            strokeOpacity="0.8"
                          />
                        </svg>

                        {/* Olive-Bronze & Honey-Gold Wax Seal */}
                        <div
                          style={{
                            background:
                              'radial-gradient(circle at 30% 24%, #F9ECC2 0%, #CBB068 54%, #957A39 100%)',
                            boxShadow:
                              '0 8px 18px -6px rgba(46,56,36,0.48), inset 0 1.5px 4px rgba(255,255,255,0.85)',
                          }}
                          className="absolute left-1/2 top-[56%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FFF8E4] transition-transform duration-500 group-hover:scale-108"
                        >
                          <span
                            style={{ fontFamily: resolvedScriptFont }}
                            className="text-[17px] font-bold leading-none text-[#2F3722]"
                          >
                            {groomInitial}&amp;{brideInitial}
                          </span>
                        </div>

                        <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#6C7759] bg-white/95 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#353E28] transition group-hover:bg-[#465235] group-hover:text-white">
                            <Gift className="h-3 w-3" />
                            <span>Chạm mở phong thư mừng cưới</span>
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </LetterpressSheet>
              </section>
            </MagnoliaReveal>
          )}

          {/* COHESIVE PRINTED CLOSING SIGN-OFF SHEET */}
          <footer className="pb-4">
            <LetterpressSheet className="relative py-8 text-center">
              <img
                src={MAGNOLIA_BR_ART}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="pointer-events-none absolute -bottom-4 -right-4 z-0 w-32 opacity-80 mix-blend-multiply"
              />

              <div className="relative z-10">
                <InterlockedMonogram
                  firstChar={groomInitial}
                  secondChar={brideInitial}
                  scriptFont={resolvedScriptFont}
                  size="sm"
                />
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-2 text-[36px] leading-none text-[#3C452D]"
                >
                  Kính gửi &amp; Cảm ơn
                </p>
                <p className="mx-auto mt-2 max-w-[285px] text-[12px] leading-relaxed text-[#525B43]">
                  Cảm ơn bạn đã dành thời gian quý báu đến chung vui và chúc phúc cho ngày trọng đại
                  của hai gia đình!
                </p>
                <div className="mx-auto my-4 w-24 border-b border-dotted border-[#8E967B]" />
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#9E8544]">
                  {groomShort} &amp; {brideShort}
                </p>

                <button
                  type="button"
                  onClick={handleReplayOpening}
                  className="mt-5 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#B8C2AB] bg-[#FAFBF8] px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#3C452D] transition hover:border-[#5D6949] hover:bg-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Xem lại bìa thiệp</span>
                </button>
              </div>
            </LetterpressSheet>
          </footer>
        </main>

        {/* FLOATING AUDIO + COMPACT AUTO-SCROLL CONTROLS (PRESERVED!) */}
        <div
          style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          className={`${
            isMobileFrame
              ? 'sticky z-[55] px-4 pb-3'
              : 'fixed left-1/2 z-[55] w-full max-w-[448px] -translate-x-1/2 px-4'
          } pointer-events-none flex items-center justify-between`}
        >
          {card.music?.enabled && musicSpec.source !== 'spotify' ? (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              title={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#6E785A] bg-[#465235]/95 text-[#FFFBF0] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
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
                variant="olive"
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

      {/* VIETQR GIFT MODAL (Opens ONLY when guest taps the sealed magnolia envelope) */}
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
        @keyframes magnoliaSheetPetal {
          0% {
            opacity: 0;
            transform: translate3d(0, -18px, 0) scale(0.55) rotate(0deg);
          }
          24% {
            opacity: 0.9;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--mx), 230px, 0) scale(0.82) rotate(var(--mr));
          }
        }
      `}</style>
    </div>
  );
};
