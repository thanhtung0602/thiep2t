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
import { formatRelativeDateVi, sanitizeExternalUrlOrEmpty } from '../utils/slugify';
import { isCatalogDemoCard, shouldShowWatermark } from '../utils/vipRules';
import { SmartCoupleNames } from './SmartCoupleNames';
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
import { resolveCardVisualTokens } from './ThemeTokens';
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';
import { WeddingGalleryCarousel } from './WeddingGalleryCarousel';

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

/** Exclusive Peach-Blush Austin Rose & Dreamy Bridal Bokeh assets for T2T-001 */
const PEACH_ROSE_CORNER_ART = '/images/vn-wedding/peach-arch-floral-br.jpg';
const PEACH_SAGE_SPRIG_ART = '/images/vn-wedding/peach-arch-floral-bl.jpg';
const DEFAULT_HERO_PORTRAIT = '/images/vn-wedding/peach-arch-couple-portrait.webp';

/** Ultra-fine celadon-jade & champagne-gold stardust micro texture (static SVG, 0 CPU cost) */
const JADE_STARDUST_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180' viewBox='0 0 180 180'%3E%3Ccircle cx='28' cy='34' r='1.1' fill='%23C8A666' opacity='0.34'/%3E%3Ccircle cx='144' cy='48' r='1.2' fill='%23FFFFFF' opacity='0.65'/%3E%3Ccircle cx='90' cy='116' r='0.95' fill='%238BB0A1' opacity='0.3'/%3E%3Ccircle cx='158' cy='148' r='1.15' fill='%23C8A666' opacity='0.34'/%3E%3Cpath d='M116 26 L117.5 30 L121.5 31.5 L117.5 33 L116 37 L114.5 33 L110.5 31.5 L114.5 30 Z' fill='%23C9A86A' opacity='0.42'/%3E%3C/svg%3E\")";

/** 14 ultra-slow floating peach-blush petals & golden bokeh stardust drifting gently during bloom */
const BLOOMING_PETAL_MOTES: ReadonlyArray<{
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  rotate: number;
  size: number;
  delay: number;
  duration: number;
  color: string;
  isBokeh?: boolean;
}> = [
  { startX: -18, startY: 10, endX: -138, endY: -165, rotate: -64, size: 14, delay: 0.08, duration: 2.6, color: '#F6C9BC' },
  { startX: 22, startY: 6, endX: 142, endY: -158, rotate: 58, size: 13, delay: 0.14, duration: 2.75, color: '#FDE4DA' },
  { startX: -28, startY: -12, endX: -156, endY: -36, rotate: -92, size: 12, delay: 0.22, duration: 2.55, color: '#F1BCAE' },
  { startX: 26, startY: -8, endX: 158, endY: -42, rotate: 86, size: 13, delay: 0.18, duration: 2.7, color: '#FFF4E8' },
  { startX: -14, startY: 26, endX: -116, endY: 138, rotate: -118, size: 12, delay: 0.28, duration: 2.8, color: '#A5C7B8' },
  { startX: 16, startY: 24, endX: 122, endY: 132, rotate: 114, size: 11, delay: 0.32, duration: 2.85, color: '#C5DDD2' },
  { startX: -8, startY: -22, endX: -72, endY: -195, rotate: -34, size: 10, delay: 0.12, duration: 2.5, color: '#F8D4C7' },
  { startX: 10, startY: -20, endX: 78, endY: -188, rotate: 42, size: 11, delay: 0.2, duration: 2.65, color: '#FFF6EC' },
  { startX: -24, startY: 18, endX: -132, endY: 58, rotate: -78, size: 9, delay: 0.26, duration: 2.45, color: '#E8CA8E', isBokeh: true },
  { startX: 24, startY: 16, endX: 136, endY: 54, rotate: 76, size: 10, delay: 0.3, duration: 2.55, color: '#F5E1B4', isBokeh: true },
  { startX: -6, startY: 0, endX: -84, endY: -120, rotate: -22, size: 7, delay: 0.06, duration: 2.4, color: '#E2C289', isBokeh: true },
  { startX: 8, startY: 2, endX: 90, endY: -114, rotate: 28, size: 8, delay: 0.16, duration: 2.5, color: '#F6E4BE', isBokeh: true },
  { startX: -12, startY: 30, endX: -48, endY: 172, rotate: -140, size: 11, delay: 0.36, duration: 2.9, color: '#F7D2C5' },
  { startX: 14, startY: 28, endX: 54, endY: 166, rotate: 144, size: 11, delay: 0.4, duration: 2.95, color: '#FFF7EE' },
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
 * Iconic Stepped Champagne-Gold Hairline Arch Frame on Botanical Jade-Celadon Canvas:
 * - Outer architectural emerald-jade perimeter framing line
 * - Tall champagne-gold stepped arch with right-shoulder triangular notch & lower-left diamond
 */
const SteppedGoldArchFrame: React.FC<{
  darkMode?: boolean;
  className?: string;
}> = ({ darkMode = false, className = '' }) => (
  <svg
    viewBox="0 0 400 720"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
  >
    <defs>
      <linearGradient id={darkMode ? 'jade-dark-arch-gold' : 'jade-arch-gold-grad'} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor={darkMode ? '#F4E0B6' : '#DEC088'} />
        <stop offset="35%" stopColor={darkMode ? '#CFA968' : '#B78F4F'} />
        <stop offset="70%" stopColor={darkMode ? '#F1DAAB' : '#D9B97E'} />
        <stop offset="100%" stopColor={darkMode ? '#C29A58' : '#A67E41'} />
      </linearGradient>
    </defs>

    {/* Outer Fine Jade-Gold Architectural Perimeter */}
    <rect
      x="14"
      y="14"
      width="372"
      height="692"
      rx="18"
      stroke={darkMode ? '#DFC28C' : '#244A40'}
      strokeWidth={darkMode ? '0.75' : '1.1'}
      strokeOpacity={darkMode ? '0.45' : '0.32'}
    />

    {/* Primary Tall Arch with Right-Shoulder Triangular Notch & Bottom-Left Stepped Corner */}
    <path
      d="M 30 202 A 170 170 0 0 1 370 202 L 370 218 L 378 224 L 370 230 L 370 676 L 54 676 L 44 666 L 30 666 Z"
      stroke={`url(#${darkMode ? 'jade-dark-arch-gold' : 'jade-arch-gold-grad'})`}
      strokeWidth="1.4"
    />

    {/* Bottom-Left Double-Stepped Geometric Echo Line */}
    <path
      d="M 36 656 L 36 671 L 49 671 L 59 682 L 222 682"
      stroke={`url(#${darkMode ? 'jade-dark-arch-gold' : 'jade-arch-gold-grad'})`}
      strokeWidth="1.1"
      strokeOpacity="0.9"
    />

    {/* Lower-Left Outline Diamond Accent on Left Rail */}
    <polygon
      points="30,434 36,442 30,450 24,442"
      stroke={darkMode ? '#E8CA92' : '#B89151'}
      strokeWidth="1.1"
      fill={darkMode ? '#1A3B32' : '#E6EFEA'}
    />
  </svg>
);

/** Cohesive Misty Celadon-Jade Stationery Plaque Framed in Deep Emerald & Champagne Gold */
const JadeBotanicalCard: React.FC<{
  children: React.ReactNode;
  floralCorner?: 'tl' | 'br' | 'both' | 'none';
  className?: string;
}> = ({ children, floralCorner = 'tl', className = '' }) => (
  <div
    style={{
      background:
        'linear-gradient(168deg, rgba(246,250,248,0.98) 0%, rgba(235,244,239,0.97) 56%, rgba(225,237,231,0.96) 100%)',
      boxShadow: '0 22px 48px -28px rgba(17,46,38,0.28)',
    }}
    className={`relative overflow-hidden rounded-[22px] border border-[#B5CEC3] px-5 py-7 ${className}`}
  >
    {/* Inner Champagne-Gold Hairline Border */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-2 rounded-[16px] border border-[#CCA86A]/55"
    />
    {/* Subtle Sunlit Peach-Gold & Jade Ambient Wash */}
    <div
      aria-hidden="true"
      style={{
        background:
          'radial-gradient(circle at 86% 14%, rgba(232,202,148,0.2) 0%, transparent 50%), radial-gradient(circle at 12% 86%, rgba(164,199,184,0.24) 0%, transparent 52%)',
      }}
      className="pointer-events-none absolute inset-0"
    />
    {(floralCorner === 'tl' || floralCorner === 'both') && (
      <img
        src={PEACH_ROSE_CORNER_ART}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute -left-3 -top-3 z-0 w-32 rotate-180 opacity-90 mix-blend-multiply sm:w-36"
      />
    )}
    {(floralCorner === 'br' || floralCorner === 'both') && (
      <img
        src={PEACH_ROSE_CORNER_ART}
        alt=""
        aria-hidden="true"
        loading="lazy"
        className="pointer-events-none absolute -bottom-3 -right-3 z-0 w-32 opacity-90 mix-blend-multiply sm:w-36"
      />
    )}
    <div className="relative z-10">{children}</div>
  </div>
);

/** Refined Champagne-Gold & Botanical Jade Diamond Hairline Divider */
const JadeGoldDivider: React.FC<{ className?: string }> = ({ className = 'my-2' }) => (
  <div className={`flex items-center justify-center gap-2.5 px-8 text-[#B89253] ${className}`}>
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#B4CEC2] to-transparent" />
    <span className="h-1.5 w-1.5 rotate-45 border border-[#B89253] bg-[#E8F1EC]" />
    <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#B4CEC2] to-transparent" />
  </div>
);

/** One-shot IntersectionObserver reveal (pure GPU transform & opacity) */
const JadeReveal: React.FC<{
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

  const autoTextSyncKey = `jade-celadon-peach-arch|${card.slug}|${card.groom.fullName}|${card.groom.shortName}|${card.bride.fullName}|${card.bride.shortName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // ============================================================================
  // UNIQUE OPENING: "4-FOLD DEEP JADE-SILK ROSE-PETAL BLOOM & SHEER RIBBON UNTIE"
  // Completely original ritual — slow, gentle, poetic 3.5s petal unfold (0px jolt)
  // ============================================================================
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;
  const [bloomPhase, setBloomPhase] = useState<
    'sealed' | 'untie' | 'bloom' | 'veil-fade' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      setBloomPhase('open');
    } else {
      clearOpenTimers();
      setBloomPhase('sealed');
    }
  }, [isOpen, clearOpenTimers]);

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      setBloomPhase('sealed');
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
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            ((e.key === ' ' || e.key === 'Space') &&
              target.closest('button, a, [role="button"], select')))
        ) {
          return;
        }
        e.preventDefault();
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
    if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
      musicPlayer.prepare(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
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

  // Modals & Lightbox (QR stays concealed inside the Deep Emerald-Jade Wax-Sealed Letter!)
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Auto-scroll
  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 1200,
  });

  const effectiveGuestName =
    (guestName || '').trim() ||
    (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');

  // RSVP & Guestbook
  const [rsvpName, setRsvpName] = useState(effectiveGuestName);
  const seededGuestRef = useRef(effectiveGuestName);
  useEffect(() => {
    if (effectiveGuestName && effectiveGuestName !== seededGuestRef.current) {
      seededGuestRef.current = effectiveGuestName;
      setRsvpName((prev) => (prev.trim() ? prev : effectiveGuestName));
    }
  }, [effectiveGuestName]);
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
  const isDemo = isCatalogDemoCard(card, undefined, isPreview);
  const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || (isDemo ? 'Hoàng Minh' : 'Chú Rể');
  const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || (isDemo ? 'Bảo Anh' : 'Cô Dâu');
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

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      else if (e.key === 'ArrowRight')
        setLightboxIdx((p) => (p === null ? 0 : (p + 1) % galleryPhotos.length));
      else if (e.key === 'ArrowLeft')
        setLightboxIdx((p) =>
          p === null ? 0 : (p - 1 + galleryPhotos.length) % galleryPhotos.length
        );
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, galleryPhotos.length]);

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

  const handleBloomUnfold = useCallback(() => {
    if (bloomPhase !== 'sealed' || isOpen) return;
    clearOpenTimers();

    // Synchronous user-gesture music start (iOS Safari / Android Chrome autoplay compliance)
    if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
      musicPlayer.unlockAudioContext();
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
      setBloomPhase('veil-fade');
      const tReduced = window.setTimeout(() => {
        setBloomPhase('open');
        setOpenState(true);
      }, 320);
      openTimersRef.current = [tReduced];
      return;
    }

    // Beat 1 (0ms -> 680ms): Sheer champagne ribbon bow gently unties & golden halo ripples
    setBloomPhase('untie');

    // Beat 2 (680ms -> 2380ms): 4 scalloped emerald-jade silk petals slowly unfold in 3D waves
    const tBloom = window.setTimeout(() => {
      setBloomPhase('bloom');
    }, 680);

    // Beat 3 (2380ms -> 3520ms): Translucent jade-gold mist exhales cleanly onto Hero underneath
    const tFade = window.setTimeout(() => {
      setBloomPhase('veil-fade');
    }, 2380);

    const tDone = window.setTimeout(() => {
      setBloomPhase('open');
      setOpenState(true);
    }, 3520);

    openTimersRef.current = [tBloom, tFade, tDone];
  }, [
    bloomPhase,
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
      setBloomPhase('sealed');
      setOpenState(false);
    }, 260);
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      musicPlayer.stop();
    } else if (musicSpec.source !== 'spotify') {
      musicPlayer.unlockAudioContext();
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
      venueName: primaryEvent?.venueName || 'Sảnh Ngọc Bích — White Palace',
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

  const hasCustomGalleryDesign = Boolean(
    (card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto') ||
      (card.customDesign?.galleryPhotoShape && card.customDesign.galleryPhotoShape !== 'auto') ||
      (card.customDesign?.galleryTransition && card.customDesign.galleryTransition !== 'auto')
  );

  const renderSection = (key: CardSectionKey, content: React.ReactNode) => {
    if (hiddenSections.has(key)) return null;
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
  };

  const isUntying = bloomPhase !== 'sealed';
  const isBlooming = bloomPhase === 'bloom' || bloomPhase === 'veil-fade';
  const isVeilFading = bloomPhase === 'veil-fade';

  return (
    <div
      style={{
        fontFamily: resolvedBodyFont,
        ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
      }}
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-[#E6EFEA]'
            : 'min-h-full bg-[#E6EFEA]'
          : 'min-h-[100dvh] bg-[#102620] sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN BOTANICAL CELADON-JADE & PEACH-ROSE EDITORIAL SHEET (Distinct from ivory website!) */}
      <div
        ref={cardRootRef}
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
          backgroundColor: '#E6EFEA',
          backgroundImage: `${JADE_STARDUST_URI}, radial-gradient(circle at 14% 20%, rgba(236,204,152,0.22) 0%, transparent 46%), radial-gradient(circle at 86% 60%, rgba(164,200,185,0.28) 0%, transparent 46%)`,
          color: '#15332B',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[28px] sm:shadow-[0_34px_92px_-20px_rgba(4,16,12,0.68)] sm:ring-1 sm:ring-[#CCA86A]/45'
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
            PHA 0 — UNIQUE OPENING: 4-FOLD DEEP JADE-SILK ROSE-PETAL BLOOM & RIBBON
            Slow, dreamy 3.5s floral unfold contrasting richly with ivory website!
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex h-[100dvh] items-stretch justify-center overflow-hidden pb-[env(safe-area-inset-bottom)] sm:h-auto sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: isUntying ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Màn nở 4 cánh lụa Ngọc Bích mở thiệp cưới"
              style={{
                opacity: isVeilFading ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 320ms ease-out'
                  : 'opacity 1140ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
                perspective: '1350px',
              }}
              className={`relative flex h-full w-full items-center justify-center overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-t-[28px] sm:shadow-[0_34px_92px_-20px_rgba(4,16,12,0.68)] sm:ring-1 sm:ring-[#CCA86A]/45'
              }`}
            >
              {/* DEEP EMERALD-JADE SILK MIST BACKDROP (Softly clears as 4 petals unfold!) */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(ellipse 72% 58% at 50% 48%, rgba(28,62,53,0.92) 0%, rgba(20,47,40,0.96) 56%, rgba(14,34,29,0.98) 100%)',
                  opacity: isBlooming ? 0.14 : 0.98,
                  transition: 'opacity 1950ms cubic-bezier(0.16, 1, 0.3, 1)',
                  willChange: 'opacity',
                }}
                className="pointer-events-none absolute inset-0 z-10"
              />

              {/* AMBIENT SLOW GOLDEN-PEACH BOKEH DRIFT ON DEEP JADE SILK */}
              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  style={{
                    opacity: isBlooming ? 0 : 0.78,
                    transition: 'opacity 1100ms ease-out',
                  }}
                  className="pointer-events-none absolute inset-0 z-[12] overflow-hidden"
                >
                  <span
                    style={{
                      background:
                        'radial-gradient(circle, rgba(226,192,126,0.28) 0%, transparent 68%)',
                      animation: 'vellumBokehDriftA 9.5s ease-in-out infinite alternate',
                    }}
                    className="absolute -left-14 top-[14%] h-56 w-56 rounded-full"
                  />
                  <span
                    style={{
                      background:
                        'radial-gradient(circle, rgba(244,196,178,0.22) 0%, transparent 68%)',
                      animation: 'vellumBokehDriftB 11s ease-in-out infinite alternate',
                    }}
                    className="absolute -right-14 bottom-[16%] h-64 w-64 rounded-full"
                  />
                </div>
              )}

              {/* =================================================================
                  4-FOLD SCALLOPED DEEP JADE-EMERALD SILK PETALS (STAGGERED 3D UNFOLD)
                 ================================================================= */}

              {/* CÁNH TÂY (LEFT JADE SILK WING — Unfolds slowly leftward) */}
              <div
                aria-hidden="true"
                style={{
                  transformOrigin: 'left center',
                  background:
                    'linear-gradient(108deg, rgba(22,52,44,0.99) 0%, rgba(30,68,58,0.97) 62%, rgba(38,82,70,0.96) 100%)',
                  boxShadow:
                    'inset -1px 0 0 rgba(228,196,138,0.48), 18px 0 38px -16px rgba(6,18,14,0.45)',
                  transform: isBlooming
                    ? 'rotateY(-108deg) translate3d(-16%, 0, 0)'
                    : isUntying
                      ? 'rotateY(-6deg) translate3d(-1%, 0, 0)'
                      : 'rotateY(0deg) translate3d(0, 0, 0)',
                  opacity: isBlooming ? 0.08 : 1,
                  transition:
                    'transform 2050ms cubic-bezier(0.16, 1, 0.3, 1) 200ms, opacity 1750ms ease-out 420ms',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[56%] overflow-hidden rounded-r-[48%] border-r border-[#DFC086]/65"
              />

              {/* CÁNH ĐÔNG (RIGHT JADE SILK WING — Unfolds slowly rightward) */}
              <div
                aria-hidden="true"
                style={{
                  transformOrigin: 'right center',
                  background:
                    'linear-gradient(252deg, rgba(22,52,44,0.99) 0%, rgba(30,68,58,0.97) 62%, rgba(38,82,70,0.96) 100%)',
                  boxShadow:
                    'inset 1px 0 0 rgba(228,196,138,0.48), -18px 0 38px -16px rgba(6,18,14,0.45)',
                  transform: isBlooming
                    ? 'rotateY(108deg) translate3d(16%, 0, 0)'
                    : isUntying
                      ? 'rotateY(6deg) translate3d(1%, 0, 0)'
                      : 'rotateY(0deg) translate3d(0, 0, 0)',
                  opacity: isBlooming ? 0.08 : 1,
                  transition:
                    'transform 2050ms cubic-bezier(0.16, 1, 0.3, 1) 280ms, opacity 1750ms ease-out 480ms',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[56%] overflow-hidden rounded-l-[48%] border-l border-[#DFC086]/65"
              />

              {/* CÁNH BẮC (TOP SCALLOPED JADE-SILK PETAL — Unfolds gently upward first) */}
              <div
                aria-hidden="true"
                style={{
                  transformOrigin: 'top center',
                  background:
                    'linear-gradient(180deg, rgba(21,49,42,0.99) 0%, rgba(28,64,54,0.97) 64%, rgba(36,78,67,0.96) 100%)',
                  boxShadow:
                    'inset 0 -1px 0 rgba(232,200,142,0.58), 0 22px 44px -18px rgba(4,16,12,0.52)',
                  transform: isBlooming
                    ? 'rotateX(112deg) translate3d(0, -18%, 0)'
                    : isUntying
                      ? 'rotateX(8deg) translate3d(0, -1.5%, 0)'
                      : 'rotateX(0deg) translate3d(0, 0, 0)',
                  opacity: isBlooming ? 0.05 : 1,
                  transition:
                    'transform 1920ms cubic-bezier(0.16, 1, 0.3, 1) 0ms, opacity 1620ms ease-out 320ms',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-x-0 top-0 z-[24] h-[54%] overflow-hidden rounded-b-[52%] border-b border-[#E2C48A]/75"
              >
                <div className="pointer-events-none absolute inset-x-4 bottom-3 top-3 rounded-b-[48%] border-b border-[#E4C78F]/40" />
              </div>

              {/* CÁNH NAM (BOTTOM SCALLOPED JADE-SILK PETAL — Unfolds gently downward) */}
              <div
                aria-hidden="true"
                style={{
                  transformOrigin: 'bottom center',
                  background:
                    'linear-gradient(0deg, rgba(21,49,42,0.99) 0%, rgba(28,64,54,0.97) 64%, rgba(36,78,67,0.96) 100%)',
                  boxShadow:
                    'inset 0 1px 0 rgba(232,200,142,0.58), 0 -20px 42px -18px rgba(4,16,12,0.48)',
                  transform: isBlooming
                    ? 'rotateX(-112deg) translate3d(0, 18%, 0)'
                    : isUntying
                      ? 'rotateX(-8deg) translate3d(0, 1.5%, 0)'
                      : 'rotateX(0deg) translate3d(0, 0, 0)',
                  opacity: isBlooming ? 0.05 : 1,
                  transition:
                    'transform 1920ms cubic-bezier(0.16, 1, 0.3, 1) 90ms, opacity 1620ms ease-out 380ms',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[24] h-[54%] overflow-hidden rounded-t-[52%] border-t border-[#E2C48A]/75"
              >
                <div className="pointer-events-none absolute inset-x-4 bottom-3 top-3 rounded-t-[48%] border-t border-[#E4C78F]/40" />
              </div>

              {/* STEPPED 18K CHAMPAGNE-GOLD ARCH BORDER OVER THE DEEP JADE SILK */}
              <div
                aria-hidden="true"
                style={{
                  opacity: isBlooming ? 0 : 0.94,
                  transition: 'opacity 1200ms ease-out',
                }}
                className="pointer-events-none absolute inset-0 z-[26]"
              >
                <SteppedGoldArchFrame darkMode />
              </div>

              {/* =================================================================
                  SHEER CHAMPAGNE-GOLD & PEACH SILK RIBBON BANDS (UNTIE ON TAP)
                 ================================================================= */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-[29] flex items-center justify-center"
              >
                <div
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(232,202,148,0.12) 0%, rgba(235,204,154,0.48) 55%, rgba(244,218,176,0.72) 100%)',
                    transform: isUntying
                      ? 'translate3d(-44%, 14px, 0) scaleX(0.76) rotate(-5deg)'
                      : 'translate3d(0, 0, 0) scaleX(1) rotate(0deg)',
                    opacity: isUntying ? 0 : 0.9,
                    transition:
                      'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1), opacity 880ms ease-out',
                    willChange: 'transform, opacity',
                  }}
                  className="h-[18px] w-1/2 border-y border-[#E8CC94]/65"
                />
                <div
                  style={{
                    background:
                      'linear-gradient(270deg, rgba(232,202,148,0.12) 0%, rgba(235,204,154,0.48) 55%, rgba(244,218,176,0.72) 100%)',
                    transform: isUntying
                      ? 'translate3d(44%, 14px, 0) scaleX(0.76) rotate(5deg)'
                      : 'translate3d(0, 0, 0) scaleX(1) rotate(0deg)',
                    opacity: isUntying ? 0 : 0.9,
                    transition:
                      'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1), opacity 880ms ease-out',
                    willChange: 'transform, opacity',
                  }}
                  className="h-[18px] w-1/2 border-y border-[#E8CC94]/65"
                />
              </div>

              {/* CONCENTRIC GOLDEN-PEACH LIGHT RIPPLE & SLOW DRIFTING PETALS ON BLOOM */}
              {isUntying && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[34] flex items-center justify-center overflow-hidden"
                >
                  <span
                    style={{
                      width: '320px',
                      height: '320px',
                      background:
                        'radial-gradient(circle, rgba(255,248,232,0.88) 0%, rgba(236,198,136,0.42) 44%, transparent 72%)',
                      animation: 'vellumLightExhale 2400ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
                      willChange: 'transform, opacity',
                    }}
                    className="absolute rounded-full"
                  />
                  <span
                    style={{
                      animation: 'vellumRippleBloom 1950ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
                      willChange: 'transform, opacity',
                    }}
                    className="absolute h-24 w-24 rounded-full border border-[#E5C58A]"
                  />
                  <span
                    style={{
                      animation:
                        'vellumRippleBloom 2350ms cubic-bezier(0.16, 1, 0.3, 1) 240ms forwards',
                      willChange: 'transform, opacity',
                    }}
                    className="absolute h-20 w-20 rounded-full border border-[#F2CFC2]"
                  />

                  {BLOOMING_PETAL_MOTES.map((mote, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: `${mote.size}px`,
                        height: mote.isBokeh ? `${mote.size}px` : `${Math.round(mote.size * 0.68)}px`,
                        backgroundColor: mote.color,
                        borderRadius: mote.isBokeh ? '999px' : '74% 16% 74% 16%',
                        boxShadow: mote.isBokeh
                          ? '0 0 10px rgba(242,212,154,0.85)'
                          : '0 3px 8px rgba(8,24,19,0.28)',
                        animation: `vellumPetalFloat ${mote.duration}s cubic-bezier(0.16, 1, 0.3, 1) ${mote.delay}s forwards`,
                        ['--sx' as string]: `${mote.startX}px`,
                        ['--sy' as string]: `${mote.startY}px`,
                        ['--ex' as string]: `${mote.endX}px`,
                        ['--ey' as string]: `${mote.endY}px`,
                        ['--pr' as string]: `${mote.rotate}deg`,
                        willChange: 'transform, opacity',
                      }}
                      className="absolute opacity-0"
                    />
                  ))}
                </div>
              )}

              {/* =================================================================
                  CENTER EDITORIAL TEXT + SCULPTED ROSE-BLOSSOM SEAL (TAP TARGET)
                 ================================================================= */}
              <div
                style={{
                  opacity: isBlooming ? 0 : 1,
                  transform: isBlooming
                    ? 'translate3d(0, -10px, 0) scale(0.95)'
                    : 'translate3d(0, 0, 0) scale(1)',
                  transition:
                    'opacity 780ms cubic-bezier(0.22, 1, 0.36, 1), transform 880ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="relative z-40 flex max-w-[332px] flex-col items-center px-6 text-center"
              >
                {effectiveGuestName && (
                  <p className="mb-3 rounded-full border border-[#DFC086]/65 bg-[#122D25]/85 px-4 py-1 text-[10.5px] font-medium tracking-[0.14em] text-[#E9D3A9] shadow-xs">
                    Kính mời: <strong className="font-semibold text-[#FFF6E5]">{effectiveGuestName}</strong>
                  </p>
                )}

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[18px] text-[#E9D1A3]"
                >
                  Cùng gia đình hai bên
                </p>

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[clamp(28px,8vw,42px)] leading-[1.12] text-[#FFF6E5]"
                >
                  <SmartCoupleNames
                    left={groomShort}
                    sep={<span className="text-[0.68em] text-[#E2C082]">&amp;</span>}
                    right={brideShort}
                  />
                </p>

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1 text-[11.5px] font-semibold uppercase tracking-[0.26em] text-[#D7BA83]"
                >
                  LỄ THÀNH HÔN • {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                </p>

                {/* Sculpted Rose-Blossom Champagne-Gold Medallion & Sheer Bow Knot */}
                <button
                  type="button"
                  onClick={handleBloomUnfold}
                  aria-label="Chạm nhẹ vào đóa hoa ánh kim để nở thiệp cưới"
                  className="group relative mt-6 flex cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5C68C]"
                >
                  <div
                    style={{
                      transform: isUntying ? 'scale(1.14)' : 'scale(1)',
                      opacity: isBlooming ? 0 : 1,
                      transition:
                        'transform 760ms cubic-bezier(0.16, 1, 0.3, 1), opacity 520ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                    className="relative flex h-[120px] w-[120px] items-center justify-center"
                  >
                    <span
                      style={{
                        background:
                          'radial-gradient(circle, rgba(235,198,136,0.44) 0%, rgba(244,204,186,0.18) 48%, transparent 72%)',
                        animation: reducedMotion
                          ? 'none'
                          : 'vellumGentleBreathe 4.6s ease-in-out infinite',
                      }}
                      className="pointer-events-none absolute -inset-4 rounded-full"
                    />

                    {/* Delicate Translucent Champagne-Peach Silk Bow Loops */}
                    <svg
                      viewBox="0 0 180 120"
                      fill="none"
                      aria-hidden="true"
                      style={{
                        transform: isUntying ? 'scaleX(1.24) translateY(6px)' : 'scaleX(1)',
                        opacity: isUntying ? 0 : 0.92,
                        transition:
                          'transform 720ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms ease-out',
                      }}
                      className="pointer-events-none absolute -inset-x-7 top-1/2 h-[96px] w-[176px] -translate-y-1/2"
                    >
                      <path
                        d="M84 58 C58 24, 18 28, 22 58 C26 84, 62 76, 84 62 Z"
                        fill="#F4DEC3"
                        fillOpacity="0.34"
                        stroke="#E8CA92"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M96 58 C122 24, 162 28, 158 58 C154 84, 118 76, 96 62 Z"
                        fill="#F4DEC3"
                        fillOpacity="0.34"
                        stroke="#E8CA92"
                        strokeWidth="1.2"
                      />
                      <path
                        d="M84 64 C70 86, 56 102, 42 114"
                        stroke="#E5C68B"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeOpacity="0.62"
                      />
                      <path
                        d="M96 64 C110 86, 124 102, 138 114"
                        stroke="#E5C68B"
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeOpacity="0.62"
                      />
                    </svg>

                    {/* Scalloped 8-Petal Champagne-Gold Floral Frame SVG */}
                    <svg
                      viewBox="0 0 120 120"
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full transition-transform duration-700 ease-out group-hover:scale-105"
                    >
                      <defs>
                        <linearGradient id="rose-petal-seal-rim" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#FFF7E6" />
                          <stop offset="48%" stopColor="#E1C084" />
                          <stop offset="100%" stopColor="#B88E4D" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M60 10 C70 10, 77 18, 86 18 C95 18, 102 25, 102 34 C102 43, 110 50, 110 60 C110 70, 102 77, 102 86 C102 95, 95 102, 86 102 C77 102, 70 110, 60 110 C50 110, 43 102, 34 102 C25 102, 18 95, 18 86 C18 77, 10 70, 10 60 C10 50, 18 43, 18 34 C18 25, 25 18, 34 18 C43 18, 50 10, 60 10 Z"
                        fill="url(#rose-petal-seal-rim)"
                        stroke="#FFF8EB"
                        strokeWidth="1.2"
                      />
                    </svg>

                    {/* Inner Deep Emerald-Jade Porcelain Medallion with Gold Monogram */}
                    <span
                      style={{
                        background:
                          'radial-gradient(circle at 36% 28%, #285549 0%, #183830 70%, #102620 100%)',
                        boxShadow:
                          'inset 0 2px 6px rgba(255,244,218,0.28), 0 12px 26px -10px rgba(4,16,12,0.58)',
                      }}
                      className="relative z-10 flex h-[78px] w-[78px] items-center justify-center rounded-full border border-[#F0D9AA] transition-transform duration-500 ease-out group-hover:scale-105 group-active:scale-96"
                    >
                      <span
                        style={{ fontFamily: resolvedScriptFont }}
                        className="text-[22px] font-bold leading-none text-[#F7E5BF]"
                      >
                        {monogram}
                      </span>
                    </span>
                  </div>

                  <span className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E2C389]/80 bg-[#122D25]/92 px-6 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#F9EBD0] shadow-md transition duration-300 group-hover:bg-[#DFBE82] group-hover:text-[#122B24]">
                    <Sparkles className="h-3.5 w-3.5 text-[#E5C588] transition group-hover:text-[#122B24]" />
                    <span>Chạm Nhẹ Để Nở Thiệp</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN BOTANICAL CELADON-JADE & PEACH-ROSE EDITORIAL SUITE
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — HERO POSTER (MISTY CELADON-JADE PAPER + DEEP EMERALD ACCENTS
              + STEPPED GOLD ARCH + PEACH AUSTIN ROSES + SUNLIT BOKEH COUPLE)
             -------------------------------------------------------------------- */}
          <section className="relative flex min-h-[760px] w-full flex-col items-center justify-between overflow-hidden px-5 pb-12 pt-12 text-center sm:min-h-[810px]">
            {/* Top Subtle Deep Emerald Couture Band Accent (Makes T2T-001 pop immediately!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 z-0 h-1.5 bg-gradient-to-r from-[#193B32] via-[#C9A462] to-[#193B32]"
            />

            {/* Luminous Sunlit Golden-Ivory Halo Inside the Misty Celadon-Jade Arch */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 68% 52% at 50% 48%, rgba(255,252,246,0.92) 0%, rgba(242,216,174,0.34) 44%, rgba(230,239,234,0) 76%), radial-gradient(ellipse 52% 40% at 16% 52%, rgba(242,208,154,0.26) 0%, transparent 72%), radial-gradient(ellipse 52% 40% at 84% 48%, rgba(242,208,154,0.26) 0%, transparent 72%)',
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
              className="pointer-events-none absolute bottom-10 left-0 z-20 w-28 opacity-88 mix-blend-multiply sm:w-32"
            />

            {/* Lush 3-Rose Peach-Blush & Sage Arching Bouquet — BOTTOM-RIGHT */}
            <img
              src={PEACH_ROSE_CORNER_ART}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 -right-4 z-20 w-56 mix-blend-multiply sm:w-60"
            />

            {/* Studio Freeform Canvas Elements Layer (renders in Studio AND live published cards) */}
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

            {/* TOP CALLIGRAPHY TYPOGRAPHY STACK (DEEP FOREST JADE + ANTIQUE GOLD) */}
            <div className="relative z-30 mt-7 flex flex-col items-center px-6">
              {effectiveGuestName && (
                <p className="mb-2 rounded-full border border-[#B5CEC3] bg-[#F5FAF7]/92 px-3.5 py-0.5 text-[10px] font-medium tracking-[0.14em] text-[#355950] shadow-xs">
                  Kính mời: <strong className="font-semibold text-[#15332B]">{effectiveGuestName}</strong>
                </p>
              )}

              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[18px] leading-snug text-[#34594F] sm:text-[19px]"
              >
                Cùng gia đình hai bên
              </p>

              <h1
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-0.5 px-1 text-[clamp(28px,8vw,46px)] font-normal leading-[1.12] text-[#17382F]"
              >
                <SmartCoupleNames
                  left={groomShort}
                  sep={<span className="text-[0.68em] text-[#B38B4D]">&amp;</span>}
                  right={brideShort}
                />
              </h1>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[13.5px] font-medium tracking-[0.04em] text-[#3C6156]"
              >
                trân trọng kính mời bạn chung vui
              </p>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1.5 text-[27px] font-semibold uppercase tracking-[0.2em] text-[#A27B3F] sm:text-[31px]"
              >
                LỄ THÀNH HÔN
              </p>
            </div>

            {/* CENTER DREAMY FEATHERED COUPLE PORTRAIT FLOATING IN SUNLIT HALO */}
            <div
              data-image-asset="hero"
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
                  style={{
                    objectPosition: card.customDesign?.heroImageFocalPoint
                      ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                      : '50% 25%',
                  }}
                  className="h-full w-full object-cover"
                />
              </div>

              {isEditing && onSelectImageAsset && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectImageAsset('hero');
                  }}
                  className="absolute right-4 top-4 z-30 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#B5CEC3] bg-white/95 px-3 py-1 text-[10.5px] font-semibold text-[#17382F] shadow-xs hover:bg-white"
                >
                  <Camera className="h-3 w-3" />
                  <span>Đổi ảnh</span>
                </button>
              )}
            </div>

            {/* BOTTOM SCRIPT DATE + CLEAN SERIF TIME & VENUE */}
            <div className="relative z-30 flex max-w-[268px] flex-col items-center px-3 pb-3">
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[22px] leading-snug text-[#17382F] sm:text-[24px]"
              >
                {card.weddingDateDisplay}
              </p>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[14.5px] font-semibold tracking-[0.06em] text-[#9E783D]"
              >
                vào lúc {timeFormatted}
              </p>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1 text-[14px] font-semibold leading-snug text-[#1E4238]"
              >
                Địa điểm: {primaryEvent?.venueName || 'Sảnh Ngọc Bích — White Palace'}
              </p>
              {primaryEvent?.address && (
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#3D6056]">
                  {primaryEvent.address}
                </p>
              )}
            </div>
          </section>

          <JadeGoldDivider />

          {/* --------------------------------------------------------------------
              KHỐI 2 — GIA ĐÌNH HAI BÊN & CHÂN DUNG CÔ DÂU CHÚ RỂ
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <JadeReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <JadeBotanicalCard floralCorner="tl" className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E783D]"
                  >
                    Trân Trọng Báo Tin
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#17382F]"
                  >
                    Gia Đình Hai Bên
                  </h2>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#C7DBD2] py-5">
                    <div className="flex flex-col items-center px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9E783D]">
                        Nhà Trai
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-balance text-[clamp(12px,3.3vw,14.5px)] font-semibold leading-snug text-[#15332B]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-balance text-[clamp(12px,3.3vw,14.5px)] font-semibold leading-snug text-[#15332B]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#3D6056]">
                        {card.groom.familyAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-center border-l border-[#C7DBD2] px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9E783D]">
                        Nhà Gái
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-balance text-[clamp(12px,3.3vw,14.5px)] font-semibold leading-snug text-[#15332B]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-balance text-[clamp(12px,3.3vw,14.5px)] font-semibold leading-snug text-[#15332B]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#3D6056]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Stepped Arch Framed Couple Avatars */}
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#CCA86A] bg-white p-1.5 shadow-xs ${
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
                          <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#17382F] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9E783D]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#17382F]"
                      >
                        {card.groom.fullName}
                      </p>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#CCA86A] bg-white p-1.5 shadow-xs ${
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
                          <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#17382F] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9E783D]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[25px] leading-tight text-[#17382F]"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </JadeBotanicalCard>
              </section>
            </JadeReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH THÁNG & ĐỒNG HỒ ĐẾM NGƯỢC NGỌC BÍCH ÁNH KIM
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <JadeReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <JadeBotanicalCard floralCorner="br">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E783D]"
                  >
                    Save The Date
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#17382F]"
                  >
                    Ngày Chung Đôi
                  </h2>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[14.5px] font-semibold text-[#1E4238]"
                  >
                    {card.weddingDateDisplay}
                  </p>
                  {card.lunarDateDisplay && (
                    <p className="mt-0.5 text-[11.5px] italic text-[#406359]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}

                  {/* Celadon-Pearl Monthly Calendar Grid */}
                  <div className="mt-5 rounded-[16px] border border-[#C3D8CE] bg-white/94 px-3.5 py-4">
                    <div className="flex items-center justify-between border-b border-[#DCEAE3] pb-2.5">
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-sm font-semibold uppercase tracking-[0.22em] text-[#17382F]"
                      >
                        THÁNG {dateParts.monthPadded}
                      </span>
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-sm font-medium tracking-[0.22em] text-[#9E783D]"
                      >
                        {dateParts.year}
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-7 gap-1 text-[10.5px] font-semibold text-[#4B7065]">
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
                            data-studio-ignore="true"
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
                                ? 'bg-gradient-to-br from-[#1F4A3E] to-[#122D25] font-semibold text-[#F7E5BF] shadow-[0_6px_14px_-4px_rgba(18,45,37,0.58)]'
                                : isEditing && onCalendarDateChange
                                  ? 'cursor-pointer text-[#1F4238] hover:bg-[#E6F0EB]'
                                  : 'cursor-default text-[#1F4238]'
                            }`}
                          >
                            <span>{dayNum}</span>
                            {isWeddingDay && (
                              <Heart className="absolute -right-1 -top-1 h-3 w-3 fill-[#E8A08E] text-white" />
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Deep Emerald-Jade & 18K Champagne Gold Countdown Strip */}
                  <div
                    style={{
                      background:
                        'linear-gradient(135deg, #1E443A 0%, #16352D 56%, #0F2620 100%)',
                    }}
                    className="mt-5 grid grid-cols-4 gap-2 rounded-[16px] border border-[#D8B87D]/70 p-3 shadow-md"
                  >
                    {[
                      { value: countdown.days, label: 'Ngày' },
                      { value: countdown.hours, label: 'Giờ' },
                      { value: countdown.minutes, label: 'Phút' },
                      { value: countdown.seconds, label: 'Giây' },
                    ].map((item, i) => (
                      <div
                        key={item.label}
                        className={`py-1.5 ${i > 0 ? 'border-l border-[#E8CF9C]/22' : ''}`}
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[25px] font-semibold leading-none text-[#FFF5E2]"
                        >
                          {String(item.value).padStart(2, '0')}
                        </p>
                        <p className="mt-1.5 text-[9.5px] font-medium uppercase tracking-[0.16em] text-[#B8D4C8]">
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
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#B5CEC3] bg-white px-4 py-2 text-[11.5px] font-medium text-[#17382F] transition hover:border-[#193B32] hover:bg-[#EDF5F1]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5 text-[#9E783D]" />
                      <span>Google Calendar</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(calendarPayload)}
                      className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#B5CEC3] bg-white px-4 py-2 text-[11.5px] font-medium text-[#17382F] transition hover:border-[#193B32] hover:bg-[#EDF5F1]"
                    >
                      <Download className="h-3.5 w-3.5 text-[#9E783D]" />
                      <span>Tải lịch (.ics)</span>
                    </button>
                  </div>
                </JadeBotanicalCard>
              </section>
            </JadeReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH & CỘT MỐC THỜI GIAN
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <JadeReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <JadeBotanicalCard floralCorner="tl">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E783D]"
                    >
                      Our Love Story
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#17382F]"
                    >
                      {card.loveStoryTitle || 'Duyên Ngọc Hồng Đào'}
                    </h2>
                    <p className="mt-3 text-[13px] leading-[1.82] text-[#2F5248]">
                      {card.loveStoryText}
                    </p>
                  </div>

                  {timelineItems.length > 0 && (
                    <div className="relative mt-6 space-y-5 border-l border-[#B7D0C5] pl-5">
                      {timelineItems.map((item, idx) => (
                        <div key={item.id || idx} className="relative">
                          <span className="absolute -left-[25px] top-1.5 flex h-2.5 w-2.5 rotate-45 border border-[#B89253] bg-[#E8F1EC]" />
                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E783D]"
                          >
                            {item.time}
                          </p>
                          <h3
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="mt-0.5 text-[16px] font-semibold text-[#15332B]"
                          >
                            {item.title}
                          </h3>
                        </div>
                      ))}
                    </div>
                  )}
                </JadeBotanicalCard>
              </section>
            </JadeReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 5 — CHƯƠNG TRÌNH HÔN LỄ & CHỈ ĐƯỜNG GOOGLE MAPS
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <JadeReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E783D]"
                  >
                    Wedding Ceremony
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#17382F]"
                  >
                    Chương Trình Hôn Lễ
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  {(card.events || []).map((ev, idx) => {
                    const safeMapUrl = sanitizeExternalUrlOrEmpty(ev.mapUrl);
                    return (
                      <JadeBotanicalCard
                        key={ev.id || idx}
                        floralCorner={idx % 2 === 0 ? 'br' : 'tl'}
                        className="py-6 text-center"
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[18px] font-semibold uppercase tracking-[0.16em] text-[#17382F]"
                        >
                          {ev.title}
                        </p>

                        <div className="mt-2.5 flex items-center justify-center gap-2 text-[12.5px] font-medium text-[#9B753B]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{ev.time}</span>
                          <span>•</span>
                          <span>{ev.date}</span>
                        </div>

                        {ev.lunarDate && (
                          <p className="mt-0.5 text-[11px] italic text-[#45685E]">
                            ({ev.lunarDate})
                          </p>
                        )}

                        <JadeGoldDivider className="my-3" />

                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[15.5px] font-semibold text-[#15332B]"
                        >
                          {ev.venueName}
                        </p>
                        <p className="mt-1 text-[12px] leading-relaxed text-[#3B5E54]">
                          {ev.address}
                        </p>

                        {safeMapUrl && (
                          <a
                            href={safeMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#B5CEC3] bg-white px-5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#17382F] transition hover:border-[#193B32] hover:bg-[#193B32] hover:text-[#F8E9CC]"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Xem Chỉ Đường</span>
                          </a>
                        )}
                      </JadeBotanicalCard>
                    );
                  })}
                </div>
              </section>
            </JadeReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 6 — ALBUM KHOẢNH KHẮC NGỌC BÍCH + LIGHTBOX
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <JadeReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <JadeBotanicalCard floralCorner="both">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E783D]"
                    >
                      Our Moments
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#17382F]"
                    >
                      Album Khoảnh Khắc
                    </h2>
                  </div>

                  {hasCustomGalleryDesign ? (
                    <div className="mt-5">
                      <WeddingGalleryCarousel
                        gallery={galleryPhotos}
                        focalPoints={card.customDesign?.galleryImageFocalPoints}
                        coverLayout="vn-vom-hoa-hong-dao-anh-kim"
                        galleryStyleOverride={card.customDesign?.galleryStyle}
                        galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                        galleryTransitionOverride={card.customDesign?.galleryTransition}
                        tokens={resolveCardVisualTokens(card.themeId, 'vn-vom-hoa-hong-dao-anh-kim')}
                        isPreview={isPreview}
                        isMobileFrame
                        pauseAutoPlay={lightboxIdx !== null || !isOpen}
                        onSelectPhoto={(idx) =>
                          isPreview && onSelectImageAsset
                            ? onSelectImageAsset(`gallery:${idx}`)
                            : setLightboxIdx(idx)
                        }
                      />
                    </div>
                  ) : (
                    (() => {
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
                              data-image-asset="gallery:0"
                              data-studio-ignore="true"
                              onClick={() =>
                                isPreview && onSelectImageAsset
                                  ? onSelectImageAsset('gallery:0')
                                  : setLightboxIdx(0)
                              }
                              className="group relative block aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-t-[170px] rounded-b-[16px] border border-[#CCA86A] bg-white p-1.5 shadow-xs"
                            >
                              <img
                                src={leadPhoto}
                                alt="Ảnh cưới nổi bật"
                                loading="lazy"
                                style={{ objectPosition: getPhotoPosition(leadPhoto) }}
                                className="h-full w-full rounded-t-[162px] rounded-b-[11px] object-cover transition duration-500 group-hover:scale-[1.02]"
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
                                    data-image-asset={`gallery:${realIdx}`}
                                    data-studio-ignore="true"
                                    onClick={() =>
                                      isPreview && onSelectImageAsset
                                        ? onSelectImageAsset(`gallery:${realIdx}`)
                                        : setLightboxIdx(realIdx)
                                    }
                                    className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[14px] border border-[#BDD3C9] bg-white p-1 shadow-xs"
                                  >
                                    <img
                                      src={url}
                                      alt={`Khoảnh khắc cưới ${realIdx + 1}`}
                                      loading="lazy"
                                      style={{ objectPosition: getPhotoPosition(url) }}
                                      className="h-full w-full rounded-[10px] object-cover transition duration-500 group-hover:scale-[1.03]"
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })()
                  )}
                </JadeBotanicalCard>
              </section>
            </JadeReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 7 — XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <JadeReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <JadeBotanicalCard floralCorner="tl">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E783D]"
                    >
                      Kindly Reply
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#17382F]"
                    >
                      Xác Nhận &amp; Lời Chúc
                    </h2>
                    <p className="mt-1.5 text-[12.5px] text-[#3B5E54]">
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
                      className="w-full rounded-xl border border-[#BDD3C9] bg-white px-3.5 py-2.5 text-[13px] text-[#15332B] placeholder:text-[#6E8F85] focus:border-[#245245] focus:outline-none"
                    />

                    <input
                      type="tel"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder="Số điện thoại (không bắt buộc)"
                      className="w-full rounded-xl border border-[#BDD3C9] bg-white px-3.5 py-2.5 text-[13px] text-[#15332B] placeholder:text-[#6E8F85] focus:border-[#245245] focus:outline-none"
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
                              ? 'border-[#193B32] bg-[#193B32] text-[#F8E9CC]'
                              : 'border-[#BDD3C9] bg-white text-[#2F5248] hover:bg-[#ECF4F0]'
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
                            ? 'border-[#2B6153] bg-[#2B6153] text-white'
                            : 'border-[#BDD3C9] bg-white text-[#2F5248] hover:bg-[#ECF4F0]'
                        }`}
                      >
                        Sẽ đến chung vui
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#647B74] bg-[#647B74] text-white'
                            : 'border-[#BDD3C9] bg-white text-[#2F5248] hover:bg-[#ECF4F0]'
                        }`}
                      >
                        Tiếc quá, bận mất rồi
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between rounded-xl border border-[#BDD3C9] bg-white px-3.5 py-2">
                        <span className="text-[12.5px] text-[#2F5248]">Số người tham dự</span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#BDD3C9] bg-[#EFF6F3] text-sm font-semibold text-[#17382F]"
                          >
                            -
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-semibold text-[#15332B]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#BDD3C9] bg-[#EFF6F3] text-sm font-semibold text-[#17382F]"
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
                      className="w-full resize-none rounded-xl border border-[#BDD3C9] bg-white px-3.5 py-2.5 text-[13px] text-[#15332B] placeholder:text-[#6E8F85] focus:border-[#245245] focus:outline-none"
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
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#1E453B] via-[#17382F] to-[#112B24] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#F9EBD0] shadow-sm transition hover:brightness-110 disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>

                  {wishes.length > 0 && (
                    <div className="mt-6 border-t border-[#C7DBD2] pt-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9E783D]">
                        Lời Chúc Mới Nhất ({wishes.length})
                      </p>
                      <div className="mt-3 max-h-[240px] space-y-2.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 12).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-xl border border-[#C7DBD2] bg-white p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12.5px] font-semibold text-[#15332B]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#66857B]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-[#35574D]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </JadeBotanicalCard>
              </section>
            </JadeReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 8 — PHONG THƯ NGỌC BÍCH DẤU SÁP ÁNH KIM MỪNG CƯỚI (ẨN QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <JadeReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <JadeBotanicalCard floralCorner="br">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E783D]"
                  >
                    Wedding Gift
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#17382F]"
                  >
                    Hộp Mừng Cưới
                  </h2>
                  <p className="mx-auto mt-1.5 max-w-[300px] text-[12.5px] leading-relaxed text-[#3B5E54]">
                    Tình cảm và lời chúc phúc của bạn là món quà quý giá nhất. Nếu muốn gửi chút
                    tâm ý từ xa, chạm nhẹ vào phong thư ngọc bích bên dưới nhé.
                  </p>

                  {/* Concealed QR: Deep Emerald-Jade & 18K Gold Wax-Sealed Blessing Envelope */}
                  <div className="mt-6 flex justify-center">
                    <button
                      type="button"
                      onClick={() => setGiftModalOpen(true)}
                      aria-label="Chạm mở phong thư ngọc bích mừng cưới"
                      className="group relative w-full max-w-[306px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#193B32]"
                    >
                      <div
                        style={{
                          background:
                            'linear-gradient(155deg, #214A40 0%, #17372F 58%, #102620 100%)',
                          boxShadow:
                            '0 22px 44px -18px rgba(12,34,28,0.52), 0 4px 12px rgba(12,34,28,0.18)',
                        }}
                        className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[18px] border border-[#D4B37A]/80 transition-transform duration-500 ease-out group-hover:-translate-y-1"
                      >
                        <div className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#E2C58E]/40" />

                        <svg
                          viewBox="0 0 320 210"
                          fill="none"
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 h-full w-full"
                        >
                          <path
                            d="M0 210 L118 118 M320 210 L202 118"
                            stroke="#D6B67D"
                            strokeWidth="1"
                            strokeOpacity="0.48"
                          />
                          <path
                            d="M0 0 L160 124 L320 0 Z"
                            fill="#255448"
                            fillOpacity="0.9"
                            stroke="#DFC18A"
                            strokeWidth="1.2"
                            strokeOpacity="0.72"
                          />
                        </svg>

                        {/* Champagne-Gold Monogram Wax Seal */}
                        <div
                          style={{
                            background:
                              'radial-gradient(circle at 30% 24%, #FFF9EC 0%, #E1C391 54%, #B28B52 100%)',
                            boxShadow:
                              '0 10px 20px -6px rgba(6,18,14,0.58), inset 0 1.5px 4px rgba(255,255,255,0.9)',
                          }}
                          className="absolute left-1/2 top-[56%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FFF4E0] transition-transform duration-500 group-hover:scale-108"
                        >
                          <span
                            style={{ fontFamily: resolvedScriptFont }}
                            className="text-[17px] font-bold leading-none text-[#143028]"
                          >
                            {monogram}
                          </span>
                        </div>

                        <div className="absolute inset-x-0 bottom-3.5 z-20 flex justify-center">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#DFC18A]/75 bg-black/30 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#F9EBD0] backdrop-blur-xs transition group-hover:bg-[#DFC18A] group-hover:text-[#122B24]">
                            <Gift className="h-3 w-3" />
                            <span>Chạm mở thư mừng cưới</span>
                          </span>
                        </div>
                      </div>
                    </button>
                  </div>
                </JadeBotanicalCard>
              </section>
            </JadeReveal>
          )}

          {/* COHESIVE JADE-CELADON & PEACH-ROSE CLOSING FOOTER */}
          <footer className="px-5 pb-6 pt-3 text-center">
            <JadeBotanicalCard floralCorner="both" className="py-9">
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="text-[40px] leading-none text-[#17382F]"
              >
                Thank You
              </p>
              <p className="mx-auto mt-2.5 max-w-[285px] text-[12.5px] leading-relaxed text-[#3B5E54]">
                Cảm ơn bạn đã dành thời gian quý báu đến chung vui và chúc phúc cho ngày trọng đại
                của chúng mình!
              </p>
              <JadeGoldDivider className="my-4" />
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[13.5px] font-semibold uppercase tracking-[0.24em] text-[#9E783D]"
              >
                {groomShort} &amp; {brideShort}
              </p>

              <button
                type="button"
                onClick={handleReplayOpening}
                className="mt-5 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#B5CEC3] bg-white px-4 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#17382F] transition hover:bg-[#ECF4F0]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại nở cánh thiệp</span>
              </button>

              {shouldShowWatermark(card) && (
                <p className="mt-4 text-[10px] tracking-[0.16em] text-[#3B5E54]/80">
                  Thiết kế bởi Thiệp 2T • thiep2t.id.vn
                </p>
              )}
            </JadeBotanicalCard>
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
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#DFC18A]/75 bg-[#17382F]/94 text-[#F7E5BF] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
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
                variant="dark-gold"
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

      {/* VIETQR GIFT MODAL (Opens ONLY when guest taps the sealed jade letter) */}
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
            className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/25"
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
        @keyframes vellumGentleBreathe {
          0%, 100% {
            opacity: 0.56;
            transform: scale(0.96);
          }
          50% {
            opacity: 0.94;
            transform: scale(1.07);
          }
        }
        @keyframes vellumBokehDriftA {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(26px, 20px, 0) scale(1.08);
          }
        }
        @keyframes vellumBokehDriftB {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(-24px, -22px, 0) scale(1.1);
          }
        }
        @keyframes vellumLightExhale {
          0% {
            opacity: 0;
            transform: scale(0.55);
          }
          34% {
            opacity: 0.92;
            transform: scale(1.12);
          }
          100% {
            opacity: 0;
            transform: scale(1.75);
          }
        }
        @keyframes vellumRippleBloom {
          0% {
            opacity: 0.82;
            transform: scale(0.55);
          }
          100% {
            opacity: 0;
            transform: scale(3.5);
          }
        }
        @keyframes vellumPetalFloat {
          0% {
            opacity: 0;
            transform: translate3d(var(--sx), var(--sy), 0) scale(0.45) rotate(0deg);
          }
          24% {
            opacity: 0.9;
          }
          78% {
            opacity: 0.65;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--ex), var(--ey), 0) scale(0.84) rotate(var(--pr));
          }
        }
      `}</style>
    </div>
  );
};
