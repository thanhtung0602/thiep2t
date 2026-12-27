import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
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

export interface QuartzAgatePearlCardViewProps {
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

/** Bespoke high-resolution Alabaster Marble, Sage Agate, Pearl & Brocade Gift Envelope assets */
const ALABASTER_MARBLE_BG = '/images/vn-wedding/alabaster-marble-bg.jpg';
const AGATE_PEARL_RIGHT_ART = '/images/vn-wedding/agate-pearl-right.jpg';
const BROCADE_ENVELOPES_ART = '/images/vn-wedding/brocade-gift-envelopes.jpg';
const DEFAULT_GROOM_PHOTO = '/images/vn-wedding/groom-vest-classic.webp';
const DEFAULT_BRIDE_PHOTO = '/images/vn-wedding/bride-gown-garden.webp';
const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-garden-sunlight.webp';

/** Full 9-milestone Vietnamese wedding day schedule matching the reference image */
const QUARTZ_DEFAULT_SCHEDULE: NonNullable<WeddingCardData['timeline']> = [
  { id: 'qt-1', time: '08:30', title: 'Lễ gia tiên tại nhà gái' },
  { id: 'qt-2', time: '09:15', title: 'Đón dâu' },
  { id: 'qt-3', time: '10:00', title: 'Lễ gia tiên tại nhà trai' },
  { id: 'qt-4', time: '19:00', title: 'Đón khách' },
  { id: 'qt-5', time: '19:30', title: 'Nghi thức thành hôn' },
  { id: 'qt-6', time: '20:00', title: 'Rót rượu giao bôi và cắt bánh' },
  { id: 'qt-7', time: '20:30', title: 'Khai tiệc' },
  { id: 'qt-8', time: '21:30', title: 'Cô dâu chú rể chúc mừng từng bàn' },
  { id: 'qt-9', time: '23:00', title: 'Kết thúc tiệc' },
];

/** Dress code palette swatches matching the reference image */
const DRESS_CODE_SWATCHES = [
  { hex: '#143828', label: 'Xanh Rừng Đậm' },
  { hex: '#466A54', label: 'Xanh Rêu Sage' },
  { hex: '#B5DFC5', label: 'Xanh Ngọc Nhạt' },
] as const;

/** 16 drifting crystal petals, eucalyptus leaves & pearl sparkles during 3D envelope opening */
const QUARTZ_OPEN_PARTICLES: ReadonlyArray<{
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  rotate: number;
  size: number;
  delay: number;
  duration: number;
  color: string;
  isPearl?: boolean;
}> = [
  { startX: -16, startY: -6, endX: -142, endY: -172, rotate: -56, size: 13, delay: 0.06, duration: 2.8, color: '#FAF6EA' },
  { startX: 18, startY: -8, endX: 146, endY: -166, rotate: 52, size: 13, delay: 0.12, duration: 2.9, color: '#DCE6D8' },
  { startX: -28, startY: 4, endX: -158, endY: -44, rotate: -82, size: 12, delay: 0.18, duration: 2.75, color: '#869D7A' },
  { startX: 28, startY: 2, endX: 160, endY: -48, rotate: 76, size: 12, delay: 0.15, duration: 2.85, color: '#EAD9A8' },
  { startX: -12, startY: -14, endX: -80, endY: -208, rotate: -34, size: 11, delay: 0.1, duration: 2.65, color: '#F3EDE0' },
  { startX: 14, startY: -12, endX: 86, endY: -202, rotate: 40, size: 11, delay: 0.16, duration: 2.75, color: '#9DB290' },
  { startX: -22, startY: 16, endX: -132, endY: 114, rotate: -110, size: 12, delay: 0.24, duration: 3.05, color: '#EFE6CC' },
  { startX: 22, startY: 14, endX: 136, endY: 110, rotate: 106, size: 12, delay: 0.28, duration: 3.1, color: '#839B76' },
  { startX: -6, startY: 18, endX: -54, endY: 162, rotate: -134, size: 11, delay: 0.32, duration: 3.15, color: '#FFFDF7' },
  { startX: 8, startY: 20, endX: 60, endY: 158, rotate: 130, size: 11, delay: 0.36, duration: 3.2, color: '#E2CEA0' },
  { startX: -36, startY: -4, endX: -120, endY: -114, rotate: 0, size: 8, delay: 0.08, duration: 2.6, color: '#FFFDF8', isPearl: true },
  { startX: 36, startY: -6, endX: 124, endY: -108, rotate: 0, size: 9, delay: 0.14, duration: 2.65, color: '#F6EFE0', isPearl: true },
  { startX: -14, startY: 6, endX: -102, endY: 44, rotate: 0, size: 7, delay: 0.22, duration: 2.7, color: '#EAD6A2', isPearl: true },
  { startX: 16, startY: 8, endX: 106, endY: 40, rotate: 0, size: 8, delay: 0.25, duration: 2.75, color: '#FFFDF9', isPearl: true },
  { startX: 0, startY: -16, endX: -26, endY: -216, rotate: 0, size: 6, delay: 0.04, duration: 2.5, color: '#E5CE94', isPearl: true },
  { startX: 4, startY: -16, endX: 32, endY: -212, rotate: 0, size: 7, delay: 0.15, duration: 2.55, color: '#FFFDF8', isPearl: true },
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

/** 3D Radial-Shaded Lustrous Natural Mother-of-Pearl Bead */
const LustrousPearlBead: React.FC<{
  size?: number;
  className?: string;
}> = ({ size = 18, className = '' }) => (
  <span
    aria-hidden="true"
    style={{
      width: `${size}px`,
      height: `${size}px`,
      background:
        'radial-gradient(circle at 32% 28%, #FFFFFF 0%, #FBF8F1 36%, #E5DECEDE 72%, #C4BCA9 100%)',
      boxShadow:
        '0 5px 10px -2px rgba(58, 56, 44, 0.32), inset -2px -2px 4px rgba(156, 146, 124, 0.45), inset 1.5px 1.5px 3px rgba(255,255,255,0.95)',
    }}
    className={`pointer-events-none inline-block rounded-full ${className}`}
  />
);

/**
 * Faceted Translucent Raw Clear Quartz & Moss-Emerald Crystal Point Cluster SVG
 * Placed cleanly along left/right edges with natural drop shadow to complement the Agate art.
 */
const RawQuartzCrystalCluster: React.FC<{
  variant?: 'clear-moss' | 'rose-quartz';
  flip?: boolean;
  className?: string;
}> = ({ variant = 'clear-moss', flip = false, className = '' }) => (
  <svg
    viewBox="0 0 180 220"
    fill="none"
    aria-hidden="true"
    style={flip ? { transform: 'scaleX(-1)' } : undefined}
    className={`pointer-events-none drop-shadow-[0_12px_18px_rgba(52,54,40,0.18)] ${className}`}
  >
    <defs>
      <linearGradient id={`qz-main-${variant}`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
        <stop offset="45%" stopColor={variant === 'rose-quartz' ? '#F3E4DE' : '#EAEAE2'} stopOpacity="0.86" />
        <stop offset="100%" stopColor="#CCCAC0" stopOpacity="0.78" />
      </linearGradient>
      <linearGradient id={`qz-facet-${variant}`} x1="1" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.98" />
        <stop offset="65%" stopColor={variant === 'rose-quartz' ? '#E9D5CE' : '#DCDCD2'} stopOpacity="0.72" />
        <stop offset="100%" stopColor="#B8B6AA" stopOpacity="0.68" />
      </linearGradient>
      <linearGradient id="qz-moss-rock" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#7C9074" />
        <stop offset="52%" stopColor="#4F6349" />
        <stop offset="100%" stopColor="#354430" />
      </linearGradient>
    </defs>

    {/* Tall Primary Translucent Crystal Prism */}
    <polygon
      points="14,126 58,20 88,36 74,148 24,158"
      fill={`url(#qz-main-${variant})`}
      stroke="#FFFFFF"
      strokeWidth="0.9"
    />
    <polygon points="58,20 88,36 66,68 42,56" fill="#FFFFFF" fillOpacity="0.72" />
    <polygon points="42,56 66,68 50,152 24,158" fill={`url(#qz-facet-${variant})`} />

    {/* Secondary Angled Quartz Point */}
    <polygon
      points="42,152 96,66 120,86 88,176 48,174"
      fill={`url(#qz-facet-${variant})`}
      stroke="#FFFFFF"
      strokeWidth="0.8"
    />
    <polygon points="96,66 120,86 100,110 82,96" fill="#FFFFFF" fillOpacity="0.78" />

    {/* Delicate Champagne-Gold Beaded Berry Sprig */}
    <path
      d="M12 188 C38 164, 68 142, 98 118"
      stroke="#B39857"
      strokeWidth="1.25"
      strokeLinecap="round"
    />
    <circle cx="56" cy="144" r="3.4" fill="#D5BC7C" />
    <circle cx="72" cy="130" r="3.2" fill="#E6D096" />
    <circle cx="88" cy="118" r="3" fill="#C9AE6A" />
    <circle cx="99" cy="115" r="2.8" fill="#E8D49E" />
    <circle cx="64" cy="156" r="3.1" fill="#D4BA78" />

    {/* Raw Moss-Emerald Mineral Accent (on clear-moss variant) */}
    {variant === 'clear-moss' && (
      <g>
        <polygon
          points="6,144 44,124 72,148 58,188 16,192 2,168"
          fill="url(#qz-moss-rock)"
          stroke="#9DB093"
          strokeWidth="0.8"
        />
        <polygon points="22,136 44,124 56,144 34,154" fill="#A2B598" fillOpacity="0.52" />
        <polygon points="34,154 56,144 48,176 22,178" fill="#3B4D36" fillOpacity="0.55" />
      </g>
    )}
  </svg>
);

/** Minimalist Champagne-Gold Line-Art Milestone Icon for Wedding Schedule */
const ScheduleLineIcon: React.FC<{ index: number }> = ({ index }) => {
  const mod = index % 4;
  if (mod === 0) {
    // Interlocking Wedding Rings
    return (
      <svg viewBox="0 0 28 20" fill="none" aria-hidden="true" className="h-4 w-6 text-[#B7A16E]">
        <circle cx="10.5" cy="11" r="5.5" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="17.5" cy="11" r="5.5" stroke="currentColor" strokeWidth="1.1" />
        <polygon points="10.5,3 12.5,5 10.5,6.5 8.5,5" stroke="currentColor" strokeWidth="0.9" />
      </svg>
    );
  }
  if (mod === 1) {
    // Two Champagne Flutes
    return (
      <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#B7A16E]">
        <path d="M9 3 L12 3 L11 12 L9.5 12 Z M10.2 12 V18 M8 18 H12.5" stroke="currentColor" strokeWidth="1.05" />
        <path d="M16 3 L19 3 L18.5 12 L17 12 Z M17.7 12 V18 M15.5 18 H20" stroke="currentColor" strokeWidth="1.05" />
      </svg>
    );
  }
  if (mod === 2) {
    // Two-Tier Wedding Cake
    return (
      <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#B7A16E]">
        <rect x="8" y="12" width="12" height="6" rx="1" stroke="currentColor" strokeWidth="1.05" />
        <rect x="10" y="7" width="8" height="5" rx="1" stroke="currentColor" strokeWidth="1.05" />
        <path d="M6 18 H22" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }
  // Open Vow Book
  return (
    <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#B7A16E]">
      <path
        d="M5 6 C9 5, 12 6, 14 7.5 C16 6, 19 5, 23 6 V16.5 C19 15.5, 16 16.5, 14 18 C12 16.5, 9 15.5, 5 16.5 Z"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <path d="M14 7.5 V18" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
};

/** One-shot calm IntersectionObserver reveal (GPU transform & opacity only) */
const QuartzReveal: React.FC<{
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
  const parsed = extractYmdHmFromIso(iso, fromDisplay || '2027-01-29', '19:00');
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

export const QuartzAgatePearlCardView: React.FC<QuartzAgatePearlCardViewProps> = ({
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
  const guestbookSectionRef = useRef<HTMLDivElement | null>(null);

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

  const autoTextSyncKey = `quartz-agate-pearl|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // ============================================================================
  // GENTLE 3D ENVELOPE OPENING: "PHONG BÌ CẨM THẠCH ĐÁ MÃ NÃO & NGỌC TRAI 3D"
  // ============================================================================
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;
  const [envelopePhase, setEnvelopePhase] = useState<
    'sealed' | 'unseal' | 'flap-open' | 'card-rise' | 'veil-fade' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      setEnvelopePhase('open');
    } else {
      clearOpenTimers();
      setEnvelopePhase('sealed');
    }
  }, [isOpen, clearOpenTimers]);

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      setEnvelopePhase('sealed');
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearOpenTimers]);

  // Prevent desktop wheel/touch scroll while envelope is sealed (0px desktop jolt!)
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

  // Modals, Lightbox & 3D Coverflow Fan Album State
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const [albumPaused, setAlbumPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  // Auto-scroll preserved
  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 1100,
  });

  // Guestbook & RSVP form state
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpWish, setRsvpWish] = useState('');
  const [showRsvpOptions, setShowRsvpOptions] = useState(false);
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpCount, setRsvpCount] = useState(1);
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

  const timelineItems = useMemo(() => {
    if (card.timeline && card.timeline.length >= 4) return card.timeline;
    return QUARTZ_DEFAULT_SCHEDULE;
  }, [card.timeline]);

  // Ceremony & Banquet events synced accurately
  const primaryEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
  const vuQuyEvent = useMemo(
    () => card.events.find((ev) => /vu quy|nhà gái/i.test(ev.title)),
    [card.events]
  );
  const thanhHonEvent = useMemo(
    () => card.events.find((ev) => /thành hôn|tân hôn|nhà trai/i.test(ev.title)),
    [card.events]
  );
  const banquetEvent = useMemo(
    () =>
      card.events.find((ev) => /tiệc|đãi|nhà hàng|khách sạn|hotel/i.test(ev.title)) ||
      primaryEvent,
    [card.events, primaryEvent]
  );

  const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || 'Thanh Tùng';
  const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || 'Ngọc Hân';
  const groomInitial = useMemo(() => extractInitialChar(groomShort, 'T'), [groomShort]);
  const brideInitial = useMemo(() => extractInitialChar(brideShort, 'H'), [brideShort]);

  const vuQuyTime = formatViTimeLabel(vuQuyEvent?.time || '08:00', 'colon');
  const thanhHonTime = formatViTimeLabel(
    thanhHonEvent?.time || card.weddingTimeDisplay || '10:00',
    'colon'
  );
  const banquetTime = formatViTimeLabel(
    banquetEvent?.time || card.weddingTimeDisplay || '19:00',
    'colon'
  );
  const khaiTiecTime = useMemo(() => {
    const m = /^(\d{1,2}):(\d{2})$/.exec(banquetTime);
    if (!m) return '20:30';
    const totalMin = (Number(m[1]) * 60 + Number(m[2]) + 90) % 1440;
    const hh = String(Math.floor(totalMin / 60)).padStart(2, '0');
    const mm = String(totalMin % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }, [banquetTime]);

  const heroPhoto = card.heroPhotoUrl?.trim() || DEFAULT_HERO_PHOTO;
  const groomPhoto = card.groom.avatarUrl?.trim() || DEFAULT_GROOM_PHOTO;
  const bridePhoto = card.bride.avatarUrl?.trim() || DEFAULT_BRIDE_PHOTO;

  const galleryPhotos = useMemo(() => {
    const base = Array.isArray(card.gallery) ? card.gallery.filter(Boolean) : [];
    return base.length > 0 ? base : [heroPhoto, groomPhoto, bridePhoto];
  }, [card.gallery, heroPhoto, groomPhoto, bridePhoto]);

  useEffect(() => {
    if (activeSlide >= galleryPhotos.length) {
      setActiveSlide(0);
    }
  }, [activeSlide, galleryPhotos.length]);

  // Gentle auto-advance on 3D Coverflow Album
  useEffect(() => {
    if (!isOpen || reducedMotion || albumPaused || isEditing || galleryPhotos.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % galleryPhotos.length);
    }, 4200);
    return () => window.clearInterval(id);
  }, [isOpen, reducedMotion, albumPaused, isEditing, galleryPhotos.length]);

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

  const handleOpenEnvelope = useCallback(() => {
    if (envelopePhase !== 'sealed' || isOpen) return;
    clearOpenTimers();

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
      setEnvelopePhase('veil-fade');
      const tReduced = window.setTimeout(() => {
        setEnvelopePhase('open');
        setOpenState(true);
      }, 320);
      openTimersRef.current = [tReduced];
      return;
    }

    setEnvelopePhase('unseal');
    const tFlap = window.setTimeout(() => setEnvelopePhase('flap-open'), 620);
    const tRise = window.setTimeout(() => setEnvelopePhase('card-rise'), 1540);
    const tFade = window.setTimeout(() => setEnvelopePhase('veil-fade'), 2740);
    const tDone = window.setTimeout(() => {
      setEnvelopePhase('open');
      setOpenState(true);
    }, 3720);

    openTimersRef.current = [tFlap, tRise, tFade, tDone];
  }, [
    envelopePhase,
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
      setEnvelopePhase('sealed');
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

  const scrollToGuestbook = () => {
    setShowRsvpOptions(true);
    guestbookSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleSubmitGuestbook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const cleanName = rsvpName.trim();
    const cleanWish = rsvpWish.trim();
    if (!cleanName) {
      setRsvpError('Vui lòng nhập tên của bạn nhé.');
      return;
    }
    if (!cleanWish && !showRsvpOptions) {
      setRsvpError('Vui lòng nhập lời chúc gửi đến cô dâu chú rể nhé.');
      return;
    }
    if (Date.now() - lastSubmitAtRef.current < 5000) {
      setRsvpError('Bạn vừa gửi xong, vui lòng đợi vài giây nếu muốn gửi tiếp.');
      return;
    }

    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      if (!hasSubmittedRsvpRef.current) {
        await submitRsvp({
          slug: card.slug,
          guestName: cleanName,
          phone: '',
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

  const venueNameDisplay = banquetEvent?.venueName || 'Ninh Bình Legend Hotel';
  const venueAddressDisplay =
    banquetEvent?.address || '177 Đ. Lê Thái Tổ, Khu đô thị Xuân Thành, TP. Ninh Bình';
  const safeExternalMapUrl =
    sanitizeExternalUrl(banquetEvent?.mapUrl) ||
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${venueNameDisplay} ${venueAddressDisplay}`
    )}`;
  const embedMapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(
    `${venueNameDisplay}, ${venueAddressDisplay}`
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const calendarPayload = useMemo(
    () => ({
      title: `Tiệc Cưới ${groomShort} & ${brideShort}`,
      targetIsoDate: card.targetIsoDate,
      eventTime: banquetEvent?.time || card.weddingTimeDisplay,
      venueName: venueNameDisplay,
      address: venueAddressDisplay,
    }),
    [groomShort, brideShort, card.targetIsoDate, card.weddingTimeDisplay, banquetEvent, venueNameDisplay, venueAddressDisplay]
  );

  const SECTION_LABELS: Record<CardSectionKey, string> = {
    couple: 'Thông tin lễ cưới & Hai họ',
    gallery: 'Album ảnh 3D',
    countdown: 'Thông tin tiệc cưới & Lịch',
    events: 'Bản đồ & Dress Code',
    story: 'Lịch trình ngày cưới',
    rsvp: 'Sổ lưu bút & Xác nhận',
    gift: 'Hộp quà mừng',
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

  // Compute signed circular offset [-2, -1, 0, 1, 2] for 5-card 3D Coverflow Fan
  const getCoverflowOffset = (idx: number, current: number, len: number): number => {
    if (len <= 1) return 0;
    let diff = idx - current;
    const half = Math.floor(len / 2);
    if (diff > half) diff -= len;
    if (diff < -half) diff += len;
    return diff;
  };

  const isUnsealing = envelopePhase !== 'sealed';
  const isFlapOpen =
    envelopePhase === 'flap-open' ||
    envelopePhase === 'card-rise' ||
    envelopePhase === 'veil-fade';
  const isCardRising = envelopePhase === 'card-rise' || envelopePhase === 'veil-fade';
  const isVeilFading = envelopePhase === 'veil-fade';

  return (
    <div
      style={{
        fontFamily: resolvedBodyFont,
        backgroundColor: '#DADCD0',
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
      {/* ONE UNBROKEN CONTINUOUS ALABASTER-PEARL MARBLE FLAT-LAY CANVAS */}
      <div
        ref={cardRootRef}
        style={{
          backgroundColor: '#F2F0E8',
          backgroundImage: `url('${ALABASTER_MARBLE_BG}')`,
          backgroundRepeat: 'repeat-y',
          backgroundSize: '100% auto',
          color: '#4F5738',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[14px] sm:shadow-[0_32px_88px_-24px_rgba(44,48,32,0.36)] sm:ring-1 sm:ring-[#CECFBFA8]'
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
            PHA 0 — PHONG BÌ CẨM THẠCH ĐÁ MÃ NÃO & NGỌC TRAI 3D (MƯỢT ~3.7s)
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: isUnsealing ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Màn mở phong bì Đá Thạch Anh & Ngọc Trai"
              style={{
                backgroundColor: '#F2F0E8',
                backgroundImage: `url('${ALABASTER_MARBLE_BG}')`,
                backgroundSize: 'cover',
                opacity: isVeilFading ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 320ms ease-out'
                  : 'opacity 980ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-5 select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-t-[14px] sm:shadow-[0_32px_88px_-24px_rgba(44,48,32,0.36)] sm:ring-1 sm:ring-[#CECFBFA8]'
              }`}
            >
              {/* Flat-Lay Quartz & Sage Agate Corner Ornaments on Envelope Stage */}
              <RawQuartzCrystalCluster
                variant="clear-moss"
                className="absolute -left-5 -top-4 z-10 w-36"
              />
              <img
                src={AGATE_PEARL_RIGHT_ART}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-6 -right-4 z-10 w-52 mix-blend-multiply"
              />
              <LustrousPearlBead size={17} className="absolute left-16 top-20 z-10" />

              {/* Top Editorial Header */}
              <div
                style={{
                  opacity: isCardRising ? 0 : 1,
                  transform: isCardRising ? 'translate3d(0, -14px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 720ms ease-out, transform 780ms ease-out',
                }}
                className="relative z-20 mb-6 flex flex-col items-center text-center"
              >
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-medium uppercase tracking-[0.28em] text-[#70755C]"
                >
                  SAVE THE DATE
                </p>
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1.5 text-[30px] font-normal leading-tight text-[#58613B] sm:text-[34px]"
                >
                  {groomShort}{' '}
                  <span style={{ fontFamily: resolvedScriptFont }} className="text-[26px] text-[#8E7C4E]">
                    &amp;
                  </span>{' '}
                  {brideShort}
                </p>
                <p className="mt-1 text-[11px] tracking-[0.24em] text-[#737860]">
                  {dateParts.dayPadded} . {dateParts.monthPadded} . {dateParts.year}
                </p>
              </div>

              {/* 3D ALABASTER-PEARL ENVELOPE WITH GOLD-RIMMED SAGE AGATE SEAL */}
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
                aria-label="Chạm nhẹ để mở phong bì thiệp cưới"
                style={{ perspective: '1400px' }}
                className="group relative z-30 w-full max-w-[348px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[#697248]"
              >
                {/* Light Ripples & 16 Floating Crystal Petals / Pearls on Unseal */}
                {isUnsealing && !reducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[45] flex items-center justify-center overflow-visible"
                  >
                    <span
                      style={{
                        width: '290px',
                        height: '290px',
                        background:
                          'radial-gradient(circle, rgba(255,253,245,0.92) 0%, rgba(226,214,174,0.44) 45%, transparent 72%)',
                        animation: 'qzLightBloom 2200ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
                      }}
                      className="absolute rounded-full"
                    />
                    <span
                      style={{
                        animation: 'qzRippleRing 1900ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
                      }}
                      className="absolute h-20 w-20 rounded-full border border-[#BFA86E]"
                    />
                    <span
                      style={{
                        animation:
                          'qzRippleRing 2300ms cubic-bezier(0.16, 1, 0.3, 1) 220ms forwards',
                      }}
                      className="absolute h-16 w-16 rounded-full border border-[#84997B]"
                    />
                    {QUARTZ_OPEN_PARTICLES.map((pt, idx) => (
                      <span
                        key={idx}
                        style={{
                          width: `${pt.size}px`,
                          height: pt.isPearl ? `${pt.size}px` : `${Math.round(pt.size * 0.66)}px`,
                          backgroundColor: pt.color,
                          borderRadius: pt.isPearl ? '999px' : '74% 16% 74% 16%',
                          boxShadow: pt.isPearl
                            ? '0 2px 8px rgba(176,158,108,0.65), inset 1px 1px 2px #FFF'
                            : '0 3px 8px rgba(58,64,42,0.16)',
                          animation: `qzPetalDrift ${pt.duration}s cubic-bezier(0.16, 1, 0.3, 1) ${pt.delay}s forwards`,
                          ['--sx' as string]: `${pt.startX}px`,
                          ['--sy' as string]: `${pt.startY}px`,
                          ['--ex' as string]: `${pt.endX}px`,
                          ['--ey' as string]: `${pt.endY}px`,
                          ['--pr' as string]: `${pt.rotate}deg`,
                        }}
                        className="absolute opacity-0"
                      />
                    ))}
                  </div>
                )}

                <div
                  style={{
                    transform: isCardRising
                      ? 'translate3d(0, 42px, 0) scale(0.95)'
                      : 'translate3d(0, 0, 0) scale(1)',
                    transition: 'transform 1360ms cubic-bezier(0.19, 1, 0.22, 1)',
                  }}
                  className="relative aspect-[1.38/1] w-full"
                >
                  {/* Envelope Back Liner */}
                  <div
                    style={{
                      background: 'linear-gradient(180deg, #FAF8F2 0%, #ECE9DE 100%)',
                    }}
                    className="absolute inset-0 z-10 overflow-hidden rounded-[8px] border border-[#C8C3AF] shadow-[0_22px_48px_-18px_rgba(48,52,36,0.34)]"
                  />

                  {/* Rising Inner Save-the-Date Portrait Card */}
                  <div
                    style={{
                      transform: isCardRising
                        ? 'translate3d(0, -54%, 0) scale(1.03)'
                        : isFlapOpen
                          ? 'translate3d(0, -14%, 0) scale(1)'
                          : 'translate3d(0, 5%, 0) scale(0.94)',
                      transition: isCardRising
                        ? 'transform 1340ms cubic-bezier(0.19, 1, 0.22, 1)'
                        : 'transform 1040ms cubic-bezier(0.22, 1, 0.36, 1) 160ms',
                    }}
                    className={`absolute inset-x-4 top-2.5 bottom-3 flex flex-col items-center justify-center overflow-hidden rounded-[5px] border border-[#C7B482] bg-[#FAF9F4] px-4 py-3 text-center shadow-md ${
                      isFlapOpen ? 'z-[24]' : 'z-[15]'
                    }`}
                  >
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[9.5px] uppercase tracking-[0.26em] text-[#787C64]"
                    >
                      LỄ THÀNH HÔN
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1 text-[22px] leading-tight text-[#58613B]"
                    >
                      {groomShort} &amp; {brideShort}
                    </p>
                    <p className="mt-1 text-[10px] tracking-[0.2em] text-[#8B7B4F]">
                      {dateParts.dayPadded} • {dateParts.monthPadded} • {dateParts.year}
                    </p>
                  </div>

                  {/* Front Alabaster Silk Pocket */}
                  <div
                    aria-hidden="true"
                    style={{
                      opacity: isCardRising ? 0.38 : 1,
                      transition: 'opacity 1100ms ease-out',
                    }}
                    className="pointer-events-none absolute inset-0 z-[28] overflow-hidden rounded-[8px]"
                  >
                    <svg
                      viewBox="0 0 360 260"
                      fill="none"
                      preserveAspectRatio="none"
                      className="h-full w-full"
                    >
                      <path d="M0 0 L180 142 L0 260 Z" fill="#EFECE2" />
                      <path d="M360 0 L180 142 L360 260 Z" fill="#EAE7DC" />
                      <path
                        d="M0 260 L166 130 Q180 119 194 130 L360 260 Z"
                        fill="#F6F4EC"
                        stroke="#C2AE78"
                        strokeWidth="1.05"
                        strokeOpacity="0.65"
                      />
                    </svg>
                  </div>

                  {/* 3D Hinged Top Flap */}
                  <div
                    aria-hidden="true"
                    style={{
                      transformOrigin: 'top center',
                      transformStyle: 'preserve-3d',
                      transform: isFlapOpen ? 'rotateX(174deg)' : 'rotateX(0deg)',
                      transition: 'transform 1220ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[58%] ${
                      isFlapOpen ? 'z-[18]' : 'z-[34]'
                    }`}
                  >
                    <div
                      style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                      className="absolute inset-0"
                    >
                      <svg
                        viewBox="0 0 360 154"
                        fill="none"
                        preserveAspectRatio="none"
                        className="h-full w-full drop-shadow-[0_8px_16px_rgba(48,52,36,0.14)]"
                      >
                        <path
                          d="M0 0 L360 0 L194 138 Q180 149 166 138 Z"
                          fill="#FAF8F1"
                          stroke="#C2AE78"
                          strokeWidth="1.1"
                        />
                      </svg>
                    </div>
                    <div
                      style={{
                        transform: 'rotateX(180deg)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="absolute inset-0"
                    >
                      <svg
                        viewBox="0 0 360 154"
                        fill="none"
                        preserveAspectRatio="none"
                        className="h-full w-full"
                      >
                        <path
                          d="M0 154 L360 154 L194 16 Q180 5 166 16 Z"
                          fill="#F7F5ED"
                          stroke="#CCC6B2"
                          strokeWidth="1"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Gold-Rimmed Sage Agate & Pearl Seal Medallion */}
                  <div
                    style={{
                      transform: isUnsealing
                        ? 'translate(-50%, -62%) scale(1.15) rotate(10deg)'
                        : 'translate(-50%, -50%) scale(1) rotate(0deg)',
                      opacity: isUnsealing ? 0 : 1,
                      transition: 'transform 660ms cubic-bezier(0.16, 1, 0.3, 1), opacity 520ms ease-out',
                    }}
                    className="pointer-events-none absolute left-1/2 top-[54%] z-[40] flex h-[70px] w-[70px] items-center justify-center"
                  >
                    <span
                      style={{
                        background:
                          'radial-gradient(circle, rgba(196,174,116,0.48) 0%, rgba(196,174,116,0) 72%)',
                        animation: reducedMotion ? 'none' : 'qzSealBreathe 4.6s ease-in-out infinite',
                      }}
                      className="absolute -inset-3.5 rounded-full"
                    />
                    <span
                      style={{
                        background:
                          'radial-gradient(circle at 35% 30%, #B8CBB9 0%, #86A089 48%, #5D7661 84%, #C7AC68 100%)',
                        boxShadow:
                          '0 10px 22px -6px rgba(46,52,36,0.45), inset 0 1.5px 4px rgba(255,255,255,0.65)',
                      }}
                      className="relative flex h-[60px] w-[60px] items-center justify-center rounded-full border-2 border-[#D4BA76] transition-transform duration-500 group-hover:scale-108"
                    >
                      <span
                        style={{ fontFamily: resolvedScriptFont }}
                        className="text-[19px] font-bold leading-none text-[#FFFDF6]"
                      >
                        {groomInitial}&amp;{brideInitial}
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Guest Greeting & Olive Pill Open CTA */}
              <div
                style={{
                  opacity: isUnsealing ? 0 : 1,
                  transition: 'opacity 540ms ease-out',
                }}
                className="relative z-20 mt-8 flex flex-col items-center text-center"
              >
                {guestName && (
                  <p className="mb-3 rounded-full border border-[#C6C9B4] bg-[#FAF9F3]/90 px-4 py-1 text-[11px] text-[#555D3D]">
                    Kính mời: <strong className="font-semibold text-[#3D442A]">{guestName}</strong>
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#6C7647] px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FFFDF8] shadow-md transition hover:bg-[#5B643B] active:scale-97"
                >
                  <span>Chạm Để Mở Thiệp</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN SEAMLESS FLAT-LAY MARBLE INVITATION BODY (IMAGES 1 -> 2 -> 3)
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative z-10 pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              ZONE 1 (IMAGE 1 TOP) — SAVE THE DATE & OVERLAPPING TILTED PORTRAITS
             -------------------------------------------------------------------- */}
          <section className="relative overflow-hidden px-5 pb-10 pt-11">
            {/* Top-Left Raw Clear Quartz & Moss Mineral Rock + Translucent Pearl */}
            <RawQuartzCrystalCluster
              variant="clear-moss"
              className="absolute -left-5 -top-4 z-10 w-36 sm:w-40"
            />
            <LustrousPearlBead size={22} className="absolute left-20 top-14 z-10 opacity-90" />

            {/* Top-Right Eucalyptus & Gold Beaded Sprig + Bottom-Right Gold-Rimmed Sage Agate & 3 Pearls */}
            <img
              src={AGATE_PEARL_RIGHT_ART}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -right-4 top-0 z-10 w-56 mix-blend-multiply sm:w-64"
            />

            {/* Lower-Left Rose-Clear Quartz Crystal Point & Gold Berry Sprig */}
            <RawQuartzCrystalCluster
              variant="rose-quartz"
              className="absolute -left-6 bottom-2 z-10 w-32 opacity-95"
            />
            <LustrousPearlBead size={13} className="absolute bottom-24 left-14 z-10" />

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

            {/* Top SAVE THE DATE Label */}
            <div className="relative z-20 text-center">
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[11px] font-medium uppercase tracking-[0.26em] text-[#73775E]"
              >
                SAVE THE DATE
              </p>
              {guestName && (
                <p className="mx-auto mt-2 inline-block rounded-full border border-[#C8CBB8] bg-[#FAF9F3]/85 px-3.5 py-0.5 text-[10.5px] text-[#555D3E]">
                  Kính mời: <strong className="font-semibold text-[#3C4329]">{guestName}</strong>
                </p>
              )}
            </div>

            {/* OVERLAPPING TILTED GOLD-TRIMMED GROOM & BRIDE PORTRAITS */}
            <div className="relative z-20 mx-auto mt-12 max-w-[336px] pb-6">
              {/* Row 1: Tilted Groom Portrait on Left + Groom Name on Right */}
              <div className="flex items-start justify-between">
                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    isEditing
                      ? onSelectImageAsset?.('groom-avatar')
                      : setLightboxIdx(0)
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setLightboxIdx(0);
                    }
                  }}
                  className="group relative ml-3 w-[51%] -rotate-[12deg] cursor-pointer border-[1.5px] border-[#B69F66] bg-[#FAF9F5] shadow-[0_18px_34px_-12px_rgba(32,38,22,0.38)] transition-transform duration-500 hover:scale-[1.02]"
                >
                  <div className="aspect-[3/4.25] w-full overflow-hidden">
                    <img
                      src={groomPhoto}
                      alt={`Chú rể ${groomShort}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  {isEditing && onSelectImageAsset && (
                    <span className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white">
                      <Camera className="h-3 w-3" />
                    </span>
                  )}
                </div>

                <div className="mt-7 flex w-[43%] flex-col items-center pr-1 text-center">
                  <span
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[12px] italic text-[#767A62]"
                  >
                    {card.groom.roleTitle || 'Chú Rể'}
                  </span>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-0.5 text-[18px] font-normal uppercase tracking-[0.06em] text-[#5B643D] sm:text-[20px]"
                  >
                    {groomShort}
                  </p>
                </div>
              </div>

              {/* Row 2: Bride Name on Left + Overlapping Tilted Bride Portrait on Right */}
              <div className="-mt-11 flex items-end justify-between">
                <div className="mb-10 flex w-[43%] flex-col items-center pl-1 text-center">
                  <span
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[12px] italic text-[#767A62]"
                  >
                    {card.bride.roleTitle || 'Cô Dâu'}
                  </span>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-0.5 text-[18px] font-normal uppercase tracking-[0.06em] text-[#5B643D] sm:text-[20px]"
                  >
                    {brideShort}
                  </p>
                </div>

                <div
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    isEditing
                      ? onSelectImageAsset?.('bride-avatar')
                      : setLightboxIdx(Math.min(1, galleryPhotos.length - 1))
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setLightboxIdx(Math.min(1, galleryPhotos.length - 1));
                    }
                  }}
                  className="group relative z-10 mr-3 w-[52%] rotate-[10.5deg] cursor-pointer border-[1.5px] border-[#B69F66] bg-[#FAF9F5] shadow-[0_20px_38px_-12px_rgba(32,38,22,0.4)] transition-transform duration-500 hover:scale-[1.02]"
                >
                  <div className="aspect-[3/4.25] w-full overflow-hidden">
                    <img
                      src={bridePhoto}
                      alt={`Cô dâu ${brideShort}`}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  {isEditing && onSelectImageAsset && (
                    <span className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white">
                      <Camera className="h-3 w-3" />
                    </span>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* --------------------------------------------------------------------
              ZONE 2 (IMAGE 1 BOTTOM) — THÔNG TIN LỄ CƯỚI, HAI HỌ & LỄ VU QUY / THÀNH HÔN
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <QuartzReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 py-8 text-center">
                {/* Right-Bottom Raw Clear Quartz & Moss Mineral Cluster */}
                <RawQuartzCrystalCluster
                  variant="clear-moss"
                  flip
                  className="absolute -right-6 bottom-12 z-0 w-32 opacity-90"
                />
                {/* Bottom-Left Crystal Tip */}
                <RawQuartzCrystalCluster
                  variant="rose-quartz"
                  className="absolute -bottom-10 -left-7 z-0 w-28 opacity-80"
                />

                <div className="relative z-10">
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[17px] font-bold uppercase tracking-[0.08em] text-[#59623A]"
                  >
                    THÔNG TIN LỄ CƯỚI
                  </h2>

                  {/* Two-Column Parents Block with Center Vertical Olive Hairline */}
                  <div className="mt-5 grid grid-cols-[1fr_1px_1fr] items-start gap-2">
                    <div className="px-1">
                      <p className="text-[10.5px] text-[#7A7E67]">Ông Bà</p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-1 text-[13.5px] font-bold leading-snug text-[#495231]"
                      >
                        {card.groom.fatherName.replace(/^Ông:?\s*/i, '')}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[13.5px] font-bold leading-snug text-[#495231]"
                      >
                        {card.groom.motherName.replace(/^Bà:?\s*/i, '')}
                      </p>
                      <p className="mt-1.5 text-[9.5px] leading-relaxed text-[#7A7E67]">
                        {card.groom.familyAddress}
                      </p>
                    </div>

                    <div className="mx-auto mt-3 h-12 w-px bg-[#8D9476]" />

                    <div className="px-1">
                      <p className="text-[10.5px] text-[#7A7E67]">Ông Bà</p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-1 text-[13.5px] font-bold leading-snug text-[#495231]"
                      >
                        {card.bride.fatherName.replace(/^Ông:?\s*/i, '')}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[13.5px] font-bold leading-snug text-[#495231]"
                      >
                        {card.bride.motherName.replace(/^Bà:?\s*/i, '')}
                      </p>
                      <p className="mt-1.5 text-[9.5px] leading-relaxed text-[#7A7E67]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Wedding Announcement Heading & Full Names */}
                  <div className="mt-7">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-medium uppercase tracking-[0.14em] text-[#6E7458]"
                    >
                      TRÂN TRỌNG BÁO TIN
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-[11px] font-medium uppercase tracking-[0.12em] text-[#6E7458]"
                    >
                      LỄ THÀNH HÔN CỦA CON CHÚNG TÔI
                    </p>

                    <h1
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-4 text-[29px] font-normal leading-tight text-[#5E683E] sm:text-[32px]"
                    >
                      {card.groom.fullName}
                    </h1>
                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="my-1 text-[24px] leading-none text-[#6C7549]"
                    >
                      &amp;
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[29px] font-normal leading-tight text-[#5E683E] sm:text-[32px]"
                    >
                      {card.bride.fullName}
                    </p>
                  </div>

                  {/* CEREMONY 1: LỄ VU QUY — TƯ GIA NHÀ GÁI */}
                  <div className="mt-8">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#5D663E]"
                    >
                      {vuQuyEvent?.title || 'LỄ VU QUY'}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#6A724C]"
                    >
                      {vuQuyEvent?.venueName || 'TƯ GIA NHÀ GÁI'}
                    </p>
                    <div
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mx-auto mt-1.5 flex max-w-[200px] items-center justify-between text-[10.5px] uppercase tracking-[0.1em] text-[#6E7459]"
                    >
                      <span>VÀO LÚC {vuQuyTime}</span>
                      <span>{dateParts.weekdayUpper}</span>
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-3">
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[44px] font-medium leading-none text-[#5B653C]"
                      >
                        {dateParts.dayPadded}
                      </span>
                      <span className="h-9 w-[1.2px] bg-[#757E58]" />
                      <div
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-left text-[12px] font-medium uppercase leading-snug tracking-[0.1em] text-[#5B653C]"
                      >
                        <p>THÁNG {dateParts.monthPadded}</p>
                        <p>{dateParts.year}</p>
                      </div>
                    </div>

                    {card.lunarDateDisplay && (
                      <p className="mt-1.5 text-[9.5px] uppercase tracking-[0.08em] text-[#7D816B]">
                        ({card.lunarDateDisplay})
                      </p>
                    )}
                  </div>

                  {/* CEREMONY 2: LỄ THÀNH HÔN — TƯ GIA NHÀ TRAI */}
                  <div className="mt-7">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[12px] font-semibold uppercase tracking-[0.14em] text-[#5D663E]"
                    >
                      {thanhHonEvent?.title || 'LỄ THÀNH HÔN'}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-[11.5px] font-medium uppercase tracking-[0.12em] text-[#6A724C]"
                    >
                      {thanhHonEvent?.venueName || 'TƯ GIA NHÀ TRAI'}
                    </p>
                    <div
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mx-auto mt-1.5 flex max-w-[200px] items-center justify-between text-[10.5px] uppercase tracking-[0.1em] text-[#6E7459]"
                    >
                      <span>VÀO LÚC {thanhHonTime}</span>
                      <span>{dateParts.weekdayUpper}</span>
                    </div>

                    <div className="mt-2 flex items-center justify-center gap-3">
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[44px] font-medium leading-none text-[#5B653C]"
                      >
                        {dateParts.dayPadded}
                      </span>
                      <span className="h-9 w-[1.2px] bg-[#757E58]" />
                      <div
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-left text-[12px] font-medium uppercase leading-snug tracking-[0.1em] text-[#5B653C]"
                      >
                        <p>THÁNG {dateParts.monthPadded}</p>
                        <p>{dateParts.year}</p>
                      </div>
                    </div>

                    {card.lunarDateDisplay && (
                      <p className="mt-1.5 text-[9.5px] uppercase tracking-[0.08em] text-[#7D816B]">
                        ({card.lunarDateDisplay})
                      </p>
                    )}
                  </div>
                </div>
              </section>
            </QuartzReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 3 (IMAGE 2 TOP) — ALBUM ẢNH (5-CARD 3D PERSPECTIVE COVERFLOW FAN)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <QuartzReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section
                onMouseEnter={() => setAlbumPaused(true)}
                onMouseLeave={() => setAlbumPaused(false)}
                className="relative overflow-hidden py-8 text-center"
              >
                <h2
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[17px] font-bold uppercase tracking-[0.1em] text-[#59623A]"
                >
                  ALBUM ẢNH
                </h2>

                {/* 5-CARD 3D PERSPECTIVE COVERFLOW STAGE */}
                <div
                  onTouchStart={(e) => {
                    touchStartXRef.current = e.touches[0]?.clientX ?? null;
                    setAlbumPaused(true);
                  }}
                  onTouchEnd={(e) => {
                    if (touchStartXRef.current !== null) {
                      const delta = (e.changedTouches[0]?.clientX ?? 0) - touchStartXRef.current;
                      if (Math.abs(delta) > 36 && galleryPhotos.length > 1) {
                        setActiveSlide((prev) =>
                          delta < 0
                            ? (prev + 1) % galleryPhotos.length
                            : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
                        );
                      }
                    }
                    touchStartXRef.current = null;
                    setAlbumPaused(false);
                  }}
                  style={{ perspective: '1100px' }}
                  className="relative mx-auto mt-6 flex h-[328px] w-full items-center justify-center overflow-hidden sm:h-[346px]"
                >
                  {galleryPhotos.map((src, idx) => {
                    const offset = getCoverflowOffset(idx, activeSlide, galleryPhotos.length);
                    const absOff = Math.abs(offset);
                    if (absOff > 2) return null;

                    const translateX =
                      offset === 0
                        ? 0
                        : offset === -1
                          ? -54
                          : offset === 1
                            ? 54
                            : offset < -1
                              ? -96
                              : 96;
                    const scale = offset === 0 ? 1 : absOff === 1 ? 0.84 : 0.68;
                    const rotateY =
                      offset === 0 ? 0 : offset === -1 ? 30 : offset === 1 ? -30 : offset < 0 ? 46 : -46;
                    const zIndex = offset === 0 ? 30 : absOff === 1 ? 20 : 10;
                    const opacity = offset === 0 ? 1 : absOff === 1 ? 0.9 : 0.72;

                    return (
                      <button
                        key={`${src}-${idx}`}
                        type="button"
                        onClick={() => {
                          if (offset !== 0) {
                            setActiveSlide(idx);
                          } else if (isEditing && onSelectImageAsset) {
                            onSelectImageAsset(`gallery:${idx}`);
                          } else {
                            setLightboxIdx(idx);
                          }
                        }}
                        aria-label={`Ảnh cưới ${idx + 1}`}
                        style={{
                          zIndex,
                          opacity,
                          transform: `translate3d(${translateX}%, 0, 0) scale(${scale}) rotateY(${rotateY}deg)`,
                          transition:
                            'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease-out',
                          willChange: 'transform, opacity',
                        }}
                        className={`group absolute aspect-[3/4.45] w-[198px] cursor-pointer overflow-hidden bg-[#EAE8DF] sm:w-[214px] ${
                          offset === 0
                            ? 'rounded-[12px] shadow-[0_22px_44px_-12px_rgba(28,34,20,0.45)]'
                            : 'rounded-[8px] shadow-md'
                        }`}
                      >
                        <img
                          src={src}
                          alt={`Ảnh cưới ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top"
                        />
                        {offset === 0 && isEditing && onSelectImageAsset && (
                          <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white">
                            <Camera className="h-3 w-3" /> Đổi ảnh
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Capsule & Dot Pagination Bar */}
                {galleryPhotos.length > 1 && (
                  <div className="mt-4 flex items-center justify-center gap-1.5">
                    {galleryPhotos.map((_, idx) => {
                      const active = idx === activeSlide;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setActiveSlide(idx)}
                          aria-label={`Chuyển tới ảnh ${idx + 1}`}
                          className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                            active ? 'w-4 bg-[#8D7D52]' : 'w-1.5 bg-[#C5BEA8] hover:bg-[#9E9578]'
                          }`}
                        />
                      );
                    })}
                  </div>
                )}
              </section>
            </QuartzReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 4 (IMAGE 2 MIDDLE) — THÔNG TIN TIỆC CƯỚI, ĐẾM NGƯỢC & KHUNG LỊCH
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <QuartzReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 py-8 text-center">
                {/* Left Raw Quartz Cluster & Right Gold-Rimmed Sage Agate + 3 Pearls */}
                <RawQuartzCrystalCluster
                  variant="clear-moss"
                  className="absolute -left-7 top-36 z-0 w-32 opacity-90"
                />
                <img
                  src={AGATE_PEARL_RIGHT_ART}
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-6 bottom-6 z-0 w-52 mix-blend-multiply"
                />

                <div className="relative z-10">
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[17px] font-bold uppercase tracking-[0.08em] text-[#59623A]"
                  >
                    THÔNG TIN TIỆC CƯỚI
                  </h2>

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-3 text-[11px] uppercase tracking-[0.14em] text-[#6D7358]"
                  >
                    TIỆC CƯỚI SẼ DIỄN RA VÀO LÚC:
                  </p>

                  <div
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mx-auto mt-2.5 flex max-w-[196px] items-center justify-between text-[12px] font-medium uppercase tracking-[0.1em] text-[#5B653C]"
                  >
                    <span>{banquetTime}</span>
                    <span>{dateParts.weekdayUpper}</span>
                  </div>

                  <div className="mt-2 flex items-center justify-center gap-3">
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[46px] font-medium leading-none text-[#5B653C]"
                    >
                      {dateParts.dayPadded}
                    </span>
                    <span className="h-9 w-[1.2px] bg-[#757E58]" />
                    <div
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-left text-[12px] font-medium uppercase leading-snug tracking-[0.1em] text-[#5B653C]"
                    >
                      <p>THÁNG {dateParts.monthPadded}</p>
                      <p>{dateParts.year}</p>
                    </div>
                  </div>

                  {card.lunarDateDisplay && (
                    <p className="mt-1.5 text-[9.5px] uppercase tracking-[0.08em] text-[#7D816B]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}

                  {/* LIVE TEXT COUNTDOWN ("34 ngày 18 giờ 41 phút 55 giây") */}
                  <div className="mt-6">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] uppercase tracking-[0.16em] text-[#73785F]"
                    >
                      CÙNG ĐẾM NGƯỢC
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1 text-[16px] font-bold tracking-wide text-[#49532F]"
                    >
                      {countdown.days} ngày {String(countdown.hours).padStart(2, '0')} giờ{' '}
                      {String(countdown.minutes).padStart(2, '0')} phút{' '}
                      {String(countdown.seconds).padStart(2, '0')} giây
                    </p>
                  </div>

                  {/* ĐÓN KHÁCH & KHAI TIỆC */}
                  <div className="mx-auto mt-5 flex max-w-[200px] items-center justify-around">
                    <div>
                      <p className="text-[9.5px] uppercase tracking-[0.12em] text-[#777B63]">
                        ĐÓN KHÁCH
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-0.5 text-[18px] font-medium text-[#5B653C]"
                      >
                        {banquetTime}
                      </p>
                    </div>
                    <div>
                      <p className="text-[9.5px] uppercase tracking-[0.12em] text-[#777B63]">
                        KHAI TIỆC
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-0.5 text-[18px] font-medium text-[#5B653C]"
                      >
                        {khaiTiecTime}
                      </p>
                    </div>
                  </div>

                  {/* OLIVE-FRAMED MONTHLY CALENDAR BOX */}
                  <div className="mx-auto mt-6 max-w-[264px] border border-[#929879] bg-[#F7F5ED]/75">
                    <div className="py-2 text-center">
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[13px] font-bold text-[#4C5532]"
                      >
                        Tháng {dateParts.monthPadded} / {dateParts.year}
                      </span>
                    </div>

                    <div className="grid grid-cols-7 border-b border-[#7B835E] py-1.5 text-[9.5px] font-medium text-[#7D826B]">
                      {WEEKDAYS_VI.map((wd) => (
                        <div key={wd}>{wd}</div>
                      ))}
                    </div>

                    <div className="grid grid-cols-7 gap-y-1.5 px-2 py-2.5 text-[11px]">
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
                            className={`relative mx-auto flex h-7 w-7 items-center justify-center transition ${
                              isEditing && onCalendarDateChange
                                ? 'cursor-pointer hover:bg-[#E7E8DC]'
                                : 'cursor-default'
                            }`}
                          >
                            {isWeddingDay ? (
                              <span className="relative flex items-center justify-center">
                                <Heart className="h-6 w-6 fill-[#6A7546] text-[#6A7546]" />
                                <span className="absolute text-[9.5px] font-bold text-white">
                                  {dayNum}
                                </span>
                              </span>
                            ) : (
                              <span className="text-[#5A6146]">{dayNum}</span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Underlined "Thêm vào lịch" + Olive Pill "XÁC NHẬN THAM DỰ" */}
                  <div className="mt-3.5 flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(calendarPayload)}
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="cursor-pointer border-b border-[#6C7549] pb-0.5 text-[12px] text-[#58613B] transition hover:text-[#3A4125]"
                    >
                      Thêm vào lịch
                    </button>

                    <button
                      type="button"
                      onClick={scrollToGuestbook}
                      className="inline-flex min-h-[38px] cursor-pointer items-center justify-center rounded-full bg-[#6C7647] px-7 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#FFFDF8] shadow-xs transition hover:bg-[#5B643B] active:scale-97"
                    >
                      XÁC NHẬN THAM DỰ
                    </button>
                  </div>
                </div>
              </section>
            </QuartzReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 5 & 6 (IMAGE 2 BOTTOM) — BẢN ĐỒ TIỆC CƯỚI & DRESS CODE
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <QuartzReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 py-7 text-center">
                <h2
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[17px] font-bold uppercase tracking-[0.06em] text-[#59623A]"
                >
                  TIỆC CƯỚI SẼ TỔ CHỨC TẠI
                </h2>
                <p className="mt-1.5 text-[12.5px] font-medium text-[#4F5738]">
                  {venueNameDisplay}
                </p>
                <p className="mt-0.5 text-[11.5px] text-[#6F745C]">{venueAddressDisplay}</p>

                {/* Embedded Interactive Google Map Frame + Floating Venue Card */}
                <div className="relative mx-auto mt-4 aspect-[4/3.1] w-full overflow-hidden rounded-[10px] border border-[#C6C9B5] bg-[#E5E4DA] shadow-md">
                  <iframe
                    title={`Bản đồ ${venueNameDisplay}`}
                    src={embedMapSrc}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-full w-full border-0"
                  />
                  <div className="pointer-events-none absolute left-2.5 top-2.5 max-w-[185px] rounded-[6px] bg-white/95 p-2 text-left shadow-sm">
                    <p className="truncate text-[10.5px] font-bold text-[#222]">{venueNameDisplay}</p>
                    <p className="mt-0.5 line-clamp-2 text-[9px] leading-tight text-[#555]">
                      {venueAddressDisplay}
                    </p>
                    <a
                      href={safeExternalMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="pointer-events-auto mt-1.5 inline-flex items-center gap-1 rounded bg-[#1A73E8] px-2 py-0.5 text-[9px] font-medium text-white hover:bg-[#155CC0]"
                    >
                      <ExternalLink className="h-2.5 w-2.5" />
                      <span>Mở trong Maps</span>
                    </a>
                  </div>
                </div>

                <a
                  href={safeExternalMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex min-h-[38px] items-center gap-1.5 text-[12px] font-semibold text-[#947C46] transition hover:text-[#6E5A2E]"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Chỉ đường</span>
                </a>

                {/* DRESS CODE SWATCHES */}
                <div className="mt-9">
                  <h3
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[16px] font-bold uppercase tracking-[0.1em] text-[#59623A]"
                  >
                    DRESS CODE
                  </h3>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-0.5 text-[11.5px] italic text-[#767A63]"
                  >
                    Trang phục dự tiệc
                  </p>

                  <div className="mt-3.5 flex items-center justify-center gap-4">
                    {DRESS_CODE_SWATCHES.map((sw) => (
                      <div key={sw.hex} className="flex flex-col items-center">
                        <span
                          title={sw.label}
                          style={{ backgroundColor: sw.hex }}
                          className="h-8 w-8 rounded-full border border-white/80 shadow-sm ring-1 ring-black/10"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </QuartzReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 7 (IMAGE 3 TOP) — LỊCH TRÌNH NGÀY CƯỚI (VERTICAL CENTERLINE)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <QuartzReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 py-8">
                {/* Left Gold Berry Sprig & Right Raw Quartz Cluster */}
                <RawQuartzCrystalCluster
                  variant="rose-quartz"
                  className="absolute -left-8 top-2 z-0 w-32 opacity-85"
                />
                <RawQuartzCrystalCluster
                  variant="clear-moss"
                  flip
                  className="absolute -right-7 top-10 z-0 w-36 opacity-90"
                />

                <div className="relative z-10">
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-center text-[17px] font-bold uppercase tracking-[0.08em] text-[#59623A]"
                  >
                    LỊCH TRÌNH NGÀY CƯỚI
                  </h2>

                  {/* Vertical Olive Centerline Timeline */}
                  <div className="relative mx-auto mt-7 max-w-[320px]">
                    {/* Vertical Olive Line at x = 128px */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-[128px] top-3 w-[1.5px] bg-[#757F52]"
                    />

                    <div className="space-y-5">
                      {timelineItems.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="relative grid grid-cols-[112px_32px_1fr] items-center"
                        >
                          {/* Left: Minimal Gold Line Icon + Time */}
                          <div className="flex items-center justify-end gap-2 pr-1">
                            {idx >= 3 && idx <= 6 && <ScheduleLineIcon index={idx - 3} />}
                            <span
                              style={{ fontFamily: resolvedHeadingFont }}
                              className="text-[12.5px] font-medium tracking-wide text-[#5C653D]"
                            >
                              {item.time}
                            </span>
                          </div>

                          {/* Center Olive Dot */}
                          <div className="flex justify-center">
                            <span className="z-10 h-2.5 w-2.5 rounded-full bg-[#626C40] ring-3 ring-[#F2F0E8]" />
                          </div>

                          {/* Right: Milestone Title */}
                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="pl-1 text-left text-[13.5px] font-medium leading-snug text-[#4E5735]"
                          >
                            {item.title}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </QuartzReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 8 (IMAGE 3 MIDDLE) — SỔ LƯU BÚT & XÁC NHẬN THAM DỰ
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <div ref={guestbookSectionRef}>
              <QuartzReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative overflow-hidden px-6 py-8">
                  <RawQuartzCrystalCluster
                    variant="rose-quartz"
                    className="absolute -left-9 top-64 z-0 w-28 opacity-80"
                  />
                  <LustrousPearlBead size={19} className="absolute right-3 top-60 z-0" />

                  <div className="relative z-10">
                    <h2
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-center text-[17px] font-bold uppercase tracking-[0.08em] text-[#59623A]"
                    >
                      SỔ LƯU BÚT
                    </h2>

                    <form onSubmit={handleSubmitGuestbook} className="mt-5 space-y-2.5">
                      <input
                        type="text"
                        required
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tên của bạn *"
                        className="w-full rounded-[6px] border border-[#6E774B] bg-[#FAF9F4]/90 px-3.5 py-2 text-[12.5px] text-[#3B4229] placeholder:text-[#9A9E89] focus:border-[#4F5734] focus:bg-white focus:outline-none"
                      />

                      <textarea
                        rows={3}
                        value={rsvpWish}
                        onChange={(e) => setRsvpWish(e.target.value)}
                        placeholder="Nhập lời chúc *"
                        className="w-full resize-none rounded-[6px] border border-[#6E774B] bg-[#FAF9F4]/90 px-3.5 py-2 text-[12.5px] text-[#3B4229] placeholder:text-[#9A9E89] focus:border-[#4F5734] focus:bg-white focus:outline-none"
                      />

                      {/* Collapsible / Quick Attendance Confirmation Bar */}
                      {showRsvpOptions && (
                        <div className="space-y-2 rounded-[6px] border border-[#B8BDA6] bg-[#FAF9F3]/90 p-2.5 text-[11.5px]">
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setRsvpStatus('attending')}
                              className={`min-h-[36px] cursor-pointer rounded-[5px] border px-2 py-1 font-medium transition ${
                                rsvpStatus === 'attending'
                                  ? 'border-[#6C7647] bg-[#6C7647] text-white'
                                  : 'border-[#C6CAB6] bg-white text-[#525A3C]'
                              }`}
                            >
                              Sẽ tham dự
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpStatus('declined')}
                              className={`min-h-[36px] cursor-pointer rounded-[5px] border px-2 py-1 font-medium transition ${
                                rsvpStatus === 'declined'
                                  ? 'border-[#7C806E] bg-[#7C806E] text-white'
                                  : 'border-[#C6CAB6] bg-white text-[#525A3C]'
                              }`}
                            >
                              Xin phép vắng mặt
                            </button>
                          </div>

                          <div className="flex items-center justify-between pt-0.5">
                            <div className="flex gap-1.5">
                              {(
                                [
                                  { id: 'groom', label: 'Nhà Trai' },
                                  { id: 'bride', label: 'Nhà Gái' },
                                ] as const
                              ).map((sideOpt) => (
                                <button
                                  key={sideOpt.id}
                                  type="button"
                                  onClick={() => setRsvpSide(sideOpt.id)}
                                  className={`cursor-pointer rounded px-2 py-0.5 text-[10.5px] font-medium ${
                                    rsvpSide === sideOpt.id
                                      ? 'bg-[#555E38] text-white'
                                      : 'bg-[#EAE9DF] text-[#5B6246]'
                                  }`}
                                >
                                  {sideOpt.label}
                                </button>
                              ))}
                            </div>

                            {rsvpStatus === 'attending' && (
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] text-[#5B6246]">Số khách:</span>
                                <button
                                  type="button"
                                  onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#B8BDA6] bg-white font-semibold"
                                >
                                  -
                                </button>
                                <span className="min-w-[18px] text-center font-semibold">
                                  {rsvpCount}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded border border-[#B8BDA6] bg-white font-semibold"
                                >
                                  +
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-1">
                        <button
                          type="button"
                          onClick={() => setShowRsvpOptions((v) => !v)}
                          title="Tùy chọn xác nhận tham dự"
                          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-[5px] border border-[#C6CAB6] bg-[#FAF9F3]/85 px-2.5 text-[11px] text-[#5B6343] hover:bg-white"
                        >
                          <PenLine className="h-3 w-3" />
                          <span>{showRsvpOptions ? 'Ẩn xác nhận' : 'Báo tham dự'}</span>
                        </button>

                        <button
                          type="submit"
                          disabled={rsvpSubmitting}
                          className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-full bg-[#6C7647] px-5 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#FFFDF8] shadow-xs transition hover:bg-[#5A633A] disabled:opacity-60"
                        >
                          {rsvpSubmitting ? 'ĐANG GỬI...' : 'GỬI LỜI CHÚC'}
                        </button>
                      </div>

                      {rsvpError && (
                        <p className="rounded bg-rose-50 px-3 py-1.5 text-[11.5px] text-rose-700">
                          {rsvpError}
                        </p>
                      )}
                      {rsvpDone && (
                        <div className="flex items-center gap-1.5 rounded border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11.5px] font-medium text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Cảm ơn bạn đã gửi lời chúc phúc!</span>
                        </div>
                      )}
                    </form>

                    {/* WISHES STREAM (Matching Alabaster Outlined Cards in Image 3) */}
                    {wishes.length > 0 && (
                      <div className="mt-5 max-h-[420px] space-y-2.5 overflow-y-auto pr-0.5">
                        {wishes.slice(0, 15).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-[7px] border border-[#C7CBB7] bg-[#FAF9F4]/88 px-3.5 py-2.5 text-left shadow-2xs"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11.5px] font-bold text-[#3F472B]">
                                {w.authorName}
                              </span>
                              <span className="text-[9.5px] text-[#9A9D89]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[11.5px] leading-relaxed text-[#52593E]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </QuartzReveal>
            </div>
          )}

          {/* --------------------------------------------------------------------
              ZONE 9 (IMAGE 3 BOTTOM) — HỘP QUÀ MỪNG (TWIN BROCADE SILK ENVELOPES)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <QuartzReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 pb-8 pt-6 text-center">
                <LustrousPearlBead size={15} className="absolute left-10 top-4" />

                <h2
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[17px] font-bold uppercase tracking-[0.08em] text-[#59623A]"
                >
                  HỘP QUÀ MỪNG
                </h2>
                <p className="mt-1 text-[11.5px] text-[#737860]">
                  Chạm nhẹ vào phong bao gấm để gửi quà mừng tới cô dâu &amp; chú rể
                </p>

                {/* Twin Embroidered Brocade & Sage-Agate Envelopes (Zero Exposed QR!) */}
                <div className="mt-3 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setGiftModalOpen(true)}
                    aria-label="Chạm mở hộp quà mừng cưới"
                    className="group relative block w-full max-w-[270px] cursor-pointer transition-transform duration-500 ease-out hover:-translate-y-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#697248]"
                  >
                    <img
                      src={BROCADE_ENVELOPES_ART}
                      alt="Phong bao gấm mừng cưới"
                      loading="lazy"
                      className="mx-auto w-full mix-blend-multiply"
                    />
                  </button>
                </div>

                {/* Subtle Replay Envelope Link */}
                <div className="mt-4">
                  <button
                    type="button"
                    onClick={handleReplayOpening}
                    className="inline-flex min-h-[34px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C6C9B5] bg-[#FAF9F3]/80 px-3.5 py-1 text-[10px] uppercase tracking-[0.14em] text-[#5C6442] transition hover:bg-white"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Xem lại mở thiệp</span>
                  </button>
                </div>
              </section>
            </QuartzReveal>
          )}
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
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#9DA384] bg-[#6C7647]/95 text-[#FFFDF7] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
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

      {/* VIETQR GIFT MODAL (Opens ONLY when guest taps the brocade silk envelopes) */}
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
        @keyframes qzSealBreathe {
          0%, 100% {
            opacity: 0.5;
            transform: scale(0.94);
          }
          50% {
            opacity: 0.94;
            transform: scale(1.1);
          }
        }
        @keyframes qzLightBloom {
          0% {
            opacity: 0;
            transform: scale(0.5);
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
        @keyframes qzRippleRing {
          0% {
            opacity: 0.8;
            transform: scale(0.55);
          }
          100% {
            opacity: 0;
            transform: scale(3.5);
          }
        }
        @keyframes qzPetalDrift {
          0% {
            opacity: 0;
            transform: translate3d(var(--sx), var(--sy), 0) scale(0.45) rotate(0deg);
          }
          22% {
            opacity: 0.92;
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
