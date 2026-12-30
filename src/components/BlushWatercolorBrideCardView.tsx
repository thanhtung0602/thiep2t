import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  MapPin,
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
  parseVietnameseDateToYmd,
  resolveFeaturedWeddingEvent,
} from '../utils/weddingDateSync';
import { useCardAutoScroll } from '../hooks/useCardAutoScroll';
import { CanvasElementsLayer } from './CanvasElementsLayer';
import { SmartCoupleNames } from './SmartCoupleNames';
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

export interface BlushWatercolorBrideCardViewProps {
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

/** Bespoke watercolor & fine-art transparent WebP assets */
const BLUSH_COUPLE_WATERCOLOR = '/images/vn-wedding/blush-watercolor-couple.webp';
const BLUSH_BUTTERFLY_LILY = '/images/vn-wedding/blush-butterfly-lily.webp';
const BLUSH_PEARL_SATIN_BOW = '/images/vn-wedding/blush-pearl-satin-bow.webp';
const BLUSH_WATERCOLOR_PAPER_BG = '/images/vn-wedding/blush-pearl-champagne-bg-v2.webp';
const BLUSH_GIFT_ENVELOPES = '/images/vn-wedding/blush-watercolor-gifts.webp';
const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-studio-ivory.webp';
const DEFAULT_GALLERY_FALLBACK = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
];

const BLUSH_DEFAULT_SCHEDULE: NonNullable<WeddingCardData['timeline']> = [
  { id: 'bl-1', time: '09:00', title: 'Lễ Gia Tiên & Vu Quy' },
  { id: 'bl-2', time: '10:30', title: 'Đón Khách & Chụp Ảnh Lưu Niệm' },
  { id: 'bl-3', time: '11:30', title: 'Nghi Thức Lễ Thành Hôn' },
  { id: 'bl-4', time: '12:00', title: 'Khai Tiệc & Nâng Ly Chúc Phúc' },
  { id: 'bl-5', time: '13:30', title: 'Giao Lưu Âm Nhạc & Tung Hoa Cưới' },
];

const BLUSH_DRESSCODE_SWATCHES = [
  { hex: '#F6C6D4', label: 'Hồng Phấn' },
  { hex: '#FAF3F0', label: 'Kem Ngọc Trai' },
  { hex: '#C792A4', label: 'Hồng Tím Mauve' },
  { hex: '#D9B684', label: 'Vàng Champagne' },
] as const;

/** 18 translucent blush-pink petals & champagne-gold sparkles drifting smoothly when wax seal opens */
const BLUSH_OPEN_PETALS: ReadonlyArray<{
  dx: number;
  dy: number;
  rot: number;
  w: number;
  h: number;
  delayMs: number;
  durMs: number;
  color: string;
  isSparkle?: boolean;
}> = [
  { dx: -132, dy: -112, rot: -52, w: 14, h: 9, delayMs: 15, durMs: 1520, color: '#F7C6D4' },
  { dx: 136, dy: -104, rot: 58, w: 13, h: 8.5, delayMs: 45, durMs: 1580, color: '#FADCE5' },
  { dx: -154, dy: -22, rot: -82, w: 12, h: 8, delayMs: 80, durMs: 1640, color: '#F3B4C5' },
  { dx: 158, dy: -16, rot: 74, w: 13, h: 8.5, delayMs: 65, durMs: 1600, color: '#FFF6F8' },
  { dx: -116, dy: 82, rot: -124, w: 12, h: 7.5, delayMs: 110, durMs: 1680, color: '#E8B4C6' },
  { dx: 120, dy: 76, rot: 128, w: 12.5, h: 8, delayMs: 95, durMs: 1650, color: '#F8CEDB' },
  { dx: -56, dy: -156, rot: -24, w: 11, h: 7, delayMs: 125, durMs: 1700, color: '#FFFFFF' },
  { dx: 62, dy: -152, rot: 28, w: 11, h: 7, delayMs: 145, durMs: 1720, color: '#F5C1D0' },
  { dx: -90, dy: -132, rot: -66, w: 6, h: 6, delayMs: 40, durMs: 1420, color: '#E2BA7B', isSparkle: true },
  { dx: 96, dy: -126, rot: 68, w: 5.5, h: 5.5, delayMs: 75, durMs: 1460, color: '#D8AB67', isSparkle: true },
  { dx: -138, dy: 34, rot: -96, w: 10.5, h: 7, delayMs: 165, durMs: 1760, color: '#FBE4EC' },
  { dx: 142, dy: 38, rot: 98, w: 10.5, h: 7, delayMs: 155, durMs: 1740, color: '#E7A9BC' },
  { dx: -44, dy: 124, rot: -144, w: 9.5, h: 6, delayMs: 185, durMs: 1780, color: '#F6C8D6' },
  { dx: 48, dy: 120, rot: 148, w: 9.5, h: 6, delayMs: 195, durMs: 1800, color: '#FFFFFF' },
  { dx: -74, dy: 114, rot: -38, w: 5, h: 5, delayMs: 105, durMs: 1480, color: '#E2BA7B', isSparkle: true },
  { dx: 78, dy: 108, rot: 42, w: 5.5, h: 5.5, delayMs: 130, durMs: 1500, color: '#D8AB67', isSparkle: true },
  { dx: -18, dy: -160, rot: -14, w: 9, h: 6, delayMs: 210, durMs: 1820, color: '#C68CA2' },
  { dx: 24, dy: 132, rot: 162, w: 9, h: 6, delayMs: 225, durMs: 1840, color: '#FADCE5' },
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

/** Signature Pearlescent Scallop-Shell & Diamond Filigree Divider (Echoes Embossed Cardstock — Zero Wreaths!) */
const BlushFlourishDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none mx-auto flex max-w-[240px] items-center justify-center gap-2.5 py-2.5 ${className}`}
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#B8887F]/55 to-[#B6827B]" />
    <svg viewBox="0 0 56 20" fill="none" className="h-5 w-14 text-[#9B6369]">
      {/* Embossed miniature Art-Deco pearl scallop fan */}
      <path
        d="M28 16 L28 4 M28 16 L21 6.5 M28 16 L35 6.5 M28 16 L16.5 11.5 M28 16 L39.5 11.5"
        stroke="currentColor"
        strokeWidth="0.9"
        strokeLinecap="round"
        strokeOpacity="0.82"
      />
      <path
        d="M15.5 13 C18 6.5, 22.5 3.5, 28 3.5 C33.5 3.5, 38 6.5, 40.5 13"
        stroke="#C89B62"
        strokeWidth="0.95"
        strokeLinecap="round"
      />
      <circle cx="28" cy="16.2" r="2.1" fill="#D5AD6F" />
      <circle cx="9" cy="10" r="1.4" fill="#B8887F" fillOpacity="0.7" />
      <circle cx="47" cy="10" r="1.4" fill="#B8887F" fillOpacity="0.7" />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#B8887F]/55 to-[#B6827B]" />
  </div>
);

/** Interlocking Minimalist Wedding Rings Icon (Matching Reference Card Center Between TRƯỞNG NỮ & ÚT NAM) */
const InterlockingWeddingRingsSvg: React.FC<{ className?: string }> = ({ className = 'h-6 w-10' }) => (
  <svg viewBox="0 0 48 28" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
    <circle cx="19" cy="16" r="8.5" stroke="#8E3449" strokeWidth="1.25" />
    <circle cx="29" cy="16" r="8.5" stroke="#8E3449" strokeWidth="1.25" />
    <polygon points="19,3.5 22,6.5 19,9 16,6.5" stroke="#C89B5B" strokeWidth="1" fill="#F8E7C8" />
    <path d="M13 4.5 L14.5 5.8 M25 4.5 L23.5 5.8" stroke="#C89B5B" strokeWidth="0.9" strokeLinecap="round" />
  </svg>
);

/** Luminous Champagne-Pearl Botanical Wax Seal SVG (Sits at V-Flap Tip in Scene 0) */
const PearlBotanicalWaxSeal: React.FC<{ className?: string }> = ({ className = 'h-16 w-16' }) => (
  <svg viewBox="0 0 88 88" fill="none" aria-hidden="true" className={className}>
    <defs>
      <radialGradient id="blushPearlSealBg" cx="34%" cy="30%" r="72%">
        <stop offset="0%" stopColor="#FFFDFB" />
        <stop offset="48%" stopColor="#F4E6DF" />
        <stop offset="86%" stopColor="#DEC5B9" />
        <stop offset="100%" stopColor="#C8A99D" />
      </radialGradient>
    </defs>
    {/* Organic hand-pressed wax seal rim */}
    <path
      d="M44 4 C54 3, 66 7, 74 16 C82 25, 85 37, 83 49 C81 62, 73 74, 61 80 C49 86, 35 85, 24 79 C12 73, 5 61, 4 47 C3 34, 8 20, 19 12 C27 6, 35 4, 44 4 Z"
      fill="url(#blushPearlSealBg)"
      stroke="#C9AAA0"
      strokeWidth="1.1"
    />
    <circle cx="44" cy="44" r="30.5" stroke="#BE9A8E" strokeWidth="1.15" strokeOpacity="0.65" />
    <circle cx="44" cy="44" r="27" stroke="#FFFDFC" strokeWidth="0.9" strokeOpacity="0.85" />
    {/* Delicate embossed botanical sprig */}
    <path
      d="M44 62 C44 50, 44 38, 44 26"
      stroke="#A77F76"
      strokeWidth="1.35"
      strokeLinecap="round"
    />
    <path
      d="M44 53 C38 51, 34 47, 33 42 C38 43, 42 47, 44 53 Z M44 49 C50 47, 54 43, 55 38 C50 39, 46 43, 44 49 Z M44 41 C39 39, 36 35, 35 31 C40 32, 43 36, 44 41 Z M44 37 C49 35, 52 32, 53 28 C48 29, 45 32, 44 37 Z"
      fill="#C9A89F"
      fillOpacity="0.55"
      stroke="#A77F76"
      strokeWidth="0.95"
    />
    <circle cx="44" cy="24.5" r="2.2" fill="#B88E83" />
  </svg>
);

/** Minimalist Rose-Wine Line-Art Milestone Icon (Directly on Blush Canvas — Zero Box) */
const BlushScheduleIcon: React.FC<{ index: number }> = ({ index }) => {
  const mod = index % 4;
  if (mod === 0) {
    return <InterlockingWeddingRingsSvg className="h-4 w-7" />;
  }
  if (mod === 1) {
    return (
      <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#8E3449]">
        <rect x="4" y="6" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="1.15" />
        <path d="M10 6 L11.5 3.5 H16.5 L18 6" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="14" cy="12" r="3.4" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }
  if (mod === 2) {
    return (
      <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#8E3449]">
        <path d="M8 4 L12 4 L11 12 L9 12 Z M10 12 V18 M7.5 18 H12.5" stroke="currentColor" strokeWidth="1.1" />
        <path d="M16 4 L20 4 L19 12 L17 12 Z M18 12 V18 M15.5 18 H20.5" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#8E3449]">
      <path d="M11 17 V6 L21 4 V14.5" stroke="currentColor" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" />
      <ellipse cx="9.2" cy="17.2" rx="2.3" ry="1.8" stroke="currentColor" strokeWidth="1.1" />
      <ellipse cx="19.2" cy="14.8" rx="2.3" ry="1.8" stroke="currentColor" strokeWidth="1.1" />
    </svg>
  );
};

/** One-shot calm IntersectionObserver reveal (GPU transform + opacity only) */
const BlushReveal: React.FC<{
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
        transform: visible ? 'none' : 'translate3d(0, 14px, 0)',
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

function parseBlushCalendar(card: WeddingCardData) {
  const featured = resolveFeaturedWeddingEvent(card.events);
  const fallbackYmd =
    parseVietnameseDateToYmd(featured?.date || '') ||
    parseVietnameseDateToYmd(card.weddingDateDisplay) ||
    '2027-05-18';
  const fallbackHm = featured?.time || card.weddingTimeDisplay || '11:30';
  const parsed = extractYmdHmFromIso(card.targetIsoDate, fallbackYmd, fallbackHm);

  const { year, month, day } = parsed;
  const firstDayJs = new Date(year, month - 1, 1).getDay();
  const leadingBlanks = (firstDayJs + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: Array<number | null> = [];
  for (let i = 0; i < leadingBlanks; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  return {
    year,
    month,
    day,
    dayPadded: String(day).padStart(2, '0'),
    monthPadded: String(month).padStart(2, '0'),
    weekdayUpper: parsed.weekdayUpper || 'CHỦ NHẬT',
    timeLabel: parsed.hm,
    cells,
  };
}

function getCoverflowOffset(idx: number, active: number, total: number): number {
  if (total <= 1) return 0;
  let diff = idx - active;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
}

export const BlushWatercolorBrideCardView: React.FC<BlushWatercolorBrideCardViewProps> = ({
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
  const reducedMotion = usePrefersReducedMotion();
  const isEditing = Boolean(
    blockControls?.enabled || subElementControls?.enabled || canvasOverlay?.interactive
  );
  const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();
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

  const autoTextSyncKey = `blush-watercolor-bride|${card.slug}|${card.groom.fullName}|${card.groom.shortName}|${card.bride.fullName}|${card.bride.shortName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  const customHeadingFontId = card.customDesign?.fontFamily;
  const customScriptFontId = card.customDesign?.scriptFontFamily;
  const customBodyFontId = card.customDesign?.bodyFontFamily;

  useEffect(() => {
    ensureCardFontLoaded(customHeadingFontId);
    ensureCardFontLoaded(customScriptFontId);
    ensureCardFontLoaded(customBodyFontId);
  }, [customHeadingFontId, customScriptFontId, customBodyFontId]);

  const resolvedHeadingFont =
    resolveCardFontCss(customHeadingFontId) ||
    '"Cormorant Garamond", "Playfair Display", Georgia, serif';
  const resolvedScriptFont =
    resolveCardFontCss(customScriptFontId) ||
    '"Great Vibes", "Dancing Script", cursive';
  const resolvedBodyFont =
    resolveCardFontCss(customBodyFontId) || '"Be Vietnam Pro", system-ui, sans-serif';
  const fontScale = card.customDesign?.fontSizeScale ?? 1;

  // Zero-Jump 1:1 Pure-2D Watercolor Blush V-Flap Envelope Opening:
  // 'sealed' -> 'unsealing' (pearl botanical wax seal shimmers & releases 18 watercolor blush petals + champagne gold flecks)
  // -> 'gliding' (top blush watercolor V-flap glides smoothly UP -108% while left & right pearl-blush cotton pocket leaves glide APART ±104%, revealing the exact 1:1 live Hero underneath!)
  // -> 'open' (clean unmount with 0px shift & 0% zoom jolt!)
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview || isEditing));
  const [openPhase, setOpenPhase] = useState<'sealed' | 'unsealing' | 'gliding' | 'open'>(
    isPreview || isEditing ? 'open' : 'sealed'
  );
  const timersRef = useRef<number[]>([]);

  const effectiveGuestName =
    (guestName || '').trim() ||
    (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');
  const isOpen = envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalOpen;

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (envelopeOpenExternal !== undefined) {
      clearTimers();
      setOpenPhase(envelopeOpenExternal ? 'open' : 'sealed');
    }
  }, [envelopeOpenExternal, clearTimers]);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearTimers();
      setOpenPhase('sealed');
      if (envelopeOpenExternal === undefined) {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearTimers]);

  // Prevent background page scroll while sealed without touching scrollbar width
  useEffect(() => {
    if (isOpen || isMobileFrame || typeof window === 'undefined') return;
    const prevent = (e: Event) => e.preventDefault();
    const preventKeys = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' '].includes(e.key)) {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            (e.key === ' ' && target.closest('button, a, [role="button"], select')))
        ) {
          return;
        }
        e.preventDefault();
      }
    };
    window.addEventListener('wheel', prevent, { passive: false });
    window.addEventListener('touchmove', prevent, { passive: false });
    window.addEventListener('keydown', preventKeys, { passive: false });
    return () => {
      window.removeEventListener('wheel', prevent);
      window.removeEventListener('touchmove', prevent);
      window.removeEventListener('keydown', preventKeys);
    };
  }, [isOpen, isMobileFrame]);

  // Music engine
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
      if (!isPreview) musicPlayer.stop();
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

  const setOpenState = (next: boolean) => {
    if (envelopeOpenExternal === undefined) setInternalOpen(next);
    onEnvelopeOpenChange?.(next);
  };

  const handleOpenEnvelope = () => {
    if (openPhase !== 'sealed') return;

    // Synchronous user-gesture music start (iOS Safari / Android autoplay-safe)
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
      clearTimers();
      setOpenPhase('gliding');
      const t = window.setTimeout(() => {
        setOpenPhase('open');
        setOpenState(true);
      }, 260);
      timersRef.current = [t];
      return;
    }

    clearTimers();
    setOpenPhase('unsealing');
    const tGlide = window.setTimeout(() => setOpenPhase('gliding'), 360);
    const tOpen = window.setTimeout(() => {
      setOpenPhase('open');
      setOpenState(true);
    }, 1820);
    timersRef.current = [tGlide, tOpen];
  };

  const handleReplayEnvelope = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      clearTimers();
      setOpenPhase('sealed');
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

  // Gallery Coverflow + Lightbox + Gift Modal + Inline Map Toggle
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [inlineMapOpen, setInlineMapOpen] = useState(false);
  const [activeSlide, setActiveSlide] = useState(0);
  const [albumPaused, setAlbumPaused] = useState(false);
  const touchStartXRef = useRef<number | null>(null);

  const galleryPhotos = useMemo(() => {
    const raw = (card.gallery || []).filter(Boolean);
    return raw.length > 0 ? raw : DEFAULT_GALLERY_FALLBACK;
  }, [card.gallery]);

  useEffect(() => {
    if (!isOpen || isEditing || reducedMotion || albumPaused || galleryPhotos.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % galleryPhotos.length);
    }, 4300);
    return () => window.clearInterval(timer);
  }, [isOpen, isEditing, reducedMotion, albumPaused, galleryPhotos.length]);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      if (e.key === 'ArrowRight') setLightboxIdx((p) => (p === null ? 0 : (p + 1) % galleryPhotos.length));
      if (e.key === 'ArrowLeft')
        setLightboxIdx((p) => (p === null ? 0 : (p - 1 + galleryPhotos.length) % galleryPhotos.length));
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIdx, galleryPhotos.length]);

  // Countdown & Calendar
  const [countdown, setCountdown] = useState<CountdownParts>(() => computeCountdown(card.targetIsoDate));
  useEffect(() => {
    setCountdown(computeCountdown(card.targetIsoDate));
    const timer = window.setInterval(() => setCountdown(computeCountdown(card.targetIsoDate)), 1000);
    return () => window.clearInterval(timer);
  }, [card.targetIsoDate]);

  const dateParts = useMemo(() => parseBlushCalendar(card), [card]);

  // RSVP & Guestbook
  useEffect(() => {
    if (!isPreview && card.slug) {
      void syncCardFeedback(card.slug);
    }
  }, [isPreview, card.slug, syncCardFeedback]);

  const wishes = getWishesBySlug(card.slug);
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('bride');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpCount, setRsvpCount] = useState(2);
  const [rsvpWishText, setRsvpWishText] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const rsvpSavedRef = useRef(false);
  const seededGuestNameRef = useRef((guestName || '').trim());

  useEffect(() => {
    const incoming = (guestName || '').trim();
    if (incoming && incoming !== seededGuestNameRef.current) {
      seededGuestNameRef.current = incoming;
      setRsvpName((prev) => (prev.trim() ? prev : incoming));
    }
  }, [guestName]);

  const handleSubmitRsvpAndWish = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = rsvpName.trim();
    if (!trimmedName || rsvpSubmitting) return;
    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      if (!rsvpSavedRef.current) {
        await submitRsvp({
          slug: card.slug,
          guestName: trimmedName,
          phone: rsvpPhone.trim(),
          status: rsvpStatus,
          guestCount: rsvpStatus === 'attending' ? rsvpCount : 0,
          side: rsvpSide,
          note: rsvpWishText.trim(),
        });
        rsvpSavedRef.current = true;
      }
      if (rsvpWishText.trim()) {
        await submitWish({
          slug: card.slug,
          authorName: trimmedName,
          relationship: rsvpSide === 'groom' ? 'Khách nhà trai' : 'Khách nhà gái',
          message: rsvpWishText.trim(),
        });
      }
      rsvpSavedRef.current = false;
      setRsvpSubmitted(true);
      setRsvpWishText('');
    } catch (err) {
      setRsvpError(
        err instanceof Error ? err.message : 'Chưa thể gửi xác nhận lúc này. Vui lòng thử lại nhé!'
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // Smooth auto-scroll hook
  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen && !isEditing,
    isPreview: Boolean(isPreview),
    isPaused: lightboxIdx !== null || giftModalOpen,
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
  });

  // Resolved names, initials, events & photos
  const groomFull = card.groom?.fullName || 'Trần Trung Thành';
  const groomShort = card.groom?.shortName || 'Trung Thành';
  const brideFull = card.bride?.fullName || 'Nguyễn Thùy Bảo Trâm';
  const brideShort = card.bride?.shortName || 'Bảo Trâm';
  const heroPhoto = card.heroPhotoUrl || DEFAULT_HERO_PHOTO;

  const monogramPair = useMemo(() => {
    const bInit = (brideShort.trim().split(/\s+/).pop() || 'T').charAt(0).toUpperCase();
    const gInit = (groomShort.trim().split(/\s+/).pop() || 'T').charAt(0).toUpperCase();
    return `${bInit}${gInit}`;
  }, [brideShort, groomShort]);

  const featuredEvent = resolveFeaturedWeddingEvent(card.events);
  const venueNameDisplay = featuredEvent?.venueName || 'Tư Gia Nhà Gái';
  const venueAddressDisplay =
    featuredEvent?.address || '338 Hiệp Thành 2, Tam Bố, Di Linh, Lâm Đồng';
  const venueMapUrl = sanitizeExternalUrl(
    featuredEvent?.mapUrl ||
      `https://maps.google.com/?q=${encodeURIComponent(`${venueNameDisplay} ${venueAddressDisplay}`)}`
  );
  const venueMapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    `${venueNameDisplay} ${venueAddressDisplay}`
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const scheduleItems =
    card.timeline && card.timeline.length > 0 ? card.timeline : BLUSH_DEFAULT_SCHEDULE;
  const hiddenSet = new Set(card.customDesign?.hiddenSections || []);

  const hasCustomGalleryDesign = Boolean(
    (card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto') ||
      (card.customDesign?.galleryPhotoShape && card.customDesign.galleryPhotoShape !== 'auto') ||
      (card.customDesign?.galleryTransition && card.customDesign.galleryTransition !== 'auto')
  );

  const dressCodeSwatches = useMemo(() => {
    const custom = card.customDesign?.vipDressCode?.colors?.filter(Boolean);
    if (custom && custom.length > 0) {
      return custom.map((hex, i) => ({ hex, label: `Màu ${i + 1}` }));
    }
    return BLUSH_DRESSCODE_SWATCHES;
  }, [card.customDesign?.vipDressCode?.colors]);

  const SECTION_LABELS: Record<CardSectionKey, string> = {
    couple: 'Thông tin hai gia đình',
    countdown: 'Ngày chung đôi & Lịch tháng',
    story: 'Lịch trình hôn lễ',
    gallery: 'Album ảnh cưới',
    events: 'Địa điểm & Chỉ đường',
    rsvp: 'Xác nhận tham dự & Lưu bút',
    gift: 'Phong bao mừng cưới',
  };

  const renderSection = (key: CardSectionKey, content: React.ReactNode) => {
    if (hiddenSet.has(key)) return null;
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

  const handleDownloadIcs = () => {
    downloadIcsFile(
      {
        title: `Lễ Thành Hôn ${brideShort} & ${groomShort}`,
        targetIsoDate: card.targetIsoDate,
        eventTime: featuredEvent?.time || card.weddingTimeDisplay,
        venueName: venueNameDisplay,
        address: venueAddressDisplay,
      },
      card.slug || 'hong-phan-mau-nuoc'
    );
  };

  const isUnsealing = openPhase !== 'sealed';
  const isGliding = openPhase === 'gliding' || openPhase === 'open';
  const showOpeningOverlay = !isOpen && openPhase !== 'open';

  /** Continuous unbroken pearlescent blush-champagne embossed scalloped shell cardstock */
  const seamlessBlushCanvasStyle: React.CSSProperties = {
    backgroundColor: '#E5D0C6',
    backgroundImage: `url("${BLUSH_WATERCOLOR_PAPER_BG}")`,
    backgroundSize: '100% auto',
    backgroundRepeat: 'repeat-y',
    backgroundPosition: 'top center',
  };

  const archCurveUid = useMemo(() => `blush-arch-${Math.random().toString(36).slice(2, 7)}`, []);

  return (
    <div
      ref={cardRootRef}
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
        fontFamily: resolvedBodyFont,
        fontSize: `${14 * fontScale}px`,
      }}
      className={`relative w-full overflow-x-clip text-[#4A2E35] ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-[#E5D0C6]'
            : 'min-h-full bg-[#E5D0C6]'
          : 'min-h-[100dvh] bg-[#F2ECE7] sm:py-6'
      }`}
    >
      {/* Pure GPU keyframes for pearl wax seal pulse, rose-gold ripple & watercolor petals */}
      <style>{`
        @keyframes blushSealPulse {
          0% { transform: scale(1); }
          35% { transform: scale(0.91); }
          72% { transform: scale(1.06); }
          100% { transform: scale(1); }
        }
        @keyframes blushSealRipple {
          0% { transform: scale(0.76); opacity: 0.78; }
          100% { transform: scale(2.05); opacity: 0; }
        }
        @keyframes blushPetalDrift {
          0% { transform: translate3d(0, 0, 0) rotate(0deg) scale(0.45); opacity: 0; }
          16% { opacity: 0.94; }
          82% { opacity: 0.78; }
          100% { transform: translate3d(var(--dx), var(--dy), 0) rotate(var(--rot)) scale(1.04); opacity: 0; }
        }
      `}</style>

      {/* Center Single Continuous Blush Watercolor Column */}
      <div
        style={seamlessBlushCanvasStyle}
        className={`relative mx-auto w-full ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[24px] sm:shadow-[0_32px_90px_-24px_rgba(116,52,72,0.28)] sm:ring-1 sm:ring-[#D9A7B6]/45'
        }`}
      >
        <UniversalTextEditLayer
          rootRef={cardRootRef}
          controls={resolvedSubControls}
          syncKey={autoTextSyncKey}
        />

        {/* ======================================================================
            SCENE 0: ZERO-JUMP 1:1 PURE-2D BLUSH WATERCOLOR V-FLAP ENVELOPE
            Matches the exact top-left V-flap envelope from the reference photo!
            Top blush V-flap glides UP while pearl-blush cotton leaves part LEFT/RIGHT,
            directly revealing the 1:1 live Hero underneath — ZERO zoom jump!
           ====================================================================== */}
        {showOpeningOverlay && (
          <div
            style={{
              pointerEvents: isGliding ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex h-[100lvh] items-stretch justify-center overflow-hidden sm:h-auto sm:py-6'
            }
          >
            <section
              aria-label="Mở phong bì thiệp cưới Hồng Phấn Cô Dâu Màu Nước"
              onClick={handleOpenEnvelope}
              className={`relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-[24px] sm:shadow-[0_32px_90px_-24px_rgba(116,52,72,0.28)] sm:ring-1 sm:ring-[#D9A7B6]/45'
              }`}
            >
            {/* LOWER LAYER — LEFT PEARLESCENT BLUSH-CHAMPAGNE ENVELOPE LEAF (Glides smoothly LEFT -104%) */}
            <div
              aria-hidden="true"
              style={{
                backgroundColor: '#EAD8D0',
                backgroundImage: `linear-gradient(90deg, rgba(223,196,185,0.42) 0%, rgba(242,229,222,0.52) 86%, rgba(223,196,185,0.48) 100%), url("${BLUSH_WATERCOLOR_PAPER_BG}")`,
                backgroundSize: '200% auto',
                backgroundPosition: 'left top',
                transform: reducedMotion
                  ? 'translate3d(0, 0, 0)'
                  : isGliding
                    ? 'translate3d(-104%, 0, 0)'
                    : 'translate3d(0, 0, 0)',
                opacity: reducedMotion && isGliding ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 240ms ease-out'
                  : 'transform 1380ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[50.4%] border-r border-[#E6C5D0]/55 shadow-[8px_0_24px_-8px_rgba(142,52,73,0.14)]"
            >
              {/* Delicate single fluttering gold-edged butterfly whisper at bottom-left */}
              <img
                src={BLUSH_BUTTERFLY_LILY}
                alt=""
                draggable={false}
                className="pointer-events-none absolute -left-4 bottom-8 w-28 -scale-x-100 opacity-75"
              />
            </div>

            {/* LOWER LAYER — RIGHT PEARLESCENT BLUSH-CHAMPAGNE ENVELOPE LEAF (Glides smoothly RIGHT +104%) */}
            <div
              aria-hidden="true"
              style={{
                backgroundColor: '#EAD8D0',
                backgroundImage: `linear-gradient(270deg, rgba(223,196,185,0.42) 0%, rgba(242,229,222,0.52) 86%, rgba(223,196,185,0.48) 100%), url("${BLUSH_WATERCOLOR_PAPER_BG}")`,
                backgroundSize: '200% auto',
                backgroundPosition: 'right top',
                transform: reducedMotion
                  ? 'translate3d(0, 0, 0)'
                  : isGliding
                    ? 'translate3d(104%, 0, 0)'
                    : 'translate3d(0, 0, 0)',
                opacity: reducedMotion && isGliding ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 240ms ease-out'
                  : 'transform 1380ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
              }}
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[50.4%] border-l border-[#E6C5D0]/45 shadow-[-8px_0_24px_-8px_rgba(142,52,73,0.14)]"
            >
              {/* Subtle translucent watercolor couple silhouette preview at bottom-right */}
              <img
                src={BLUSH_COUPLE_WATERCOLOR}
                alt=""
                draggable={false}
                className="pointer-events-none absolute -right-4 bottom-8 w-36 opacity-25"
              />
            </div>

            {/* TOP LAYER — SIGNATURE HANDMADE BLUSH WATERCOLOR POINTED V-FLAP
                Glides smoothly UPWARD (-108%) on open! */}
            <div
              aria-hidden="true"
              style={{
                transform: reducedMotion
                  ? 'translate3d(0, 0, 0)'
                  : isGliding
                    ? 'translate3d(0, -108%, 0)'
                    : 'translate3d(0, 0, 0)',
                opacity: reducedMotion && isGliding ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 240ms ease-out'
                  : 'transform 1320ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
                filter: 'drop-shadow(0 14px 20px rgba(132, 60, 78, 0.16))',
              }}
              className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[43%] min-h-[250px] max-h-[325px] w-full"
            >
              <div
                style={{
                  clipPath: 'polygon(0 0, 100% 0, 100% 56%, 50% 100%, 0 56%)',
                  backgroundColor: '#DFC4B9',
                  backgroundImage: `linear-gradient(180deg, rgba(217,186,174,0.48) 0%, rgba(236,221,214,0.34) 58%, rgba(223,196,185,0.54) 100%), url("${BLUSH_WATERCOLOR_PAPER_BG}")`,
                  backgroundSize: '100% auto',
                  backgroundPosition: 'top center',
                }}
                className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden pb-10 pt-5"
              >
                {/* Airy Gold-Edged Watercolor Butterflies & White Lily-of-the-Valley Flanking V-Flap */}
                <img
                  src={BLUSH_BUTTERFLY_LILY}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute -left-3 top-2 w-28 -scale-x-100 opacity-92 sm:w-32"
                />
                <img
                  src={BLUSH_BUTTERFLY_LILY}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute -right-3 top-2 w-28 opacity-92 sm:w-32"
                />

                {/* Exact "Save the Date" Romantic Script Centered on Blush V-Flap */}
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="relative z-10 text-[34px] leading-none text-[#6B2737] drop-shadow-[0_1px_4px_rgba(255,255,255,0.8)] sm:text-[38px]"
                >
                  Save the Date
                </p>
                <p className="relative z-10 mt-1.5 text-[9px] font-semibold uppercase tracking-[0.28em] text-[#9E5B6D]">
                  THE WEDDING INVITATION
                </p>
              </div>
            </div>

            {/* INTERACTIVE CHAMPAGNE-PEARL BOTANICAL WAX SEAL AT THE EXACT V-FLAP TIP */}
            <div
              style={{
                top: 'calc(min(max(43%, 250px), 325px) - 34px)',
                opacity: isGliding ? 0 : 1,
                transition: 'opacity 280ms ease-out',
              }}
              className="absolute left-1/2 z-40 -translate-x-1/2"
            >
              {/* 18 watercolor blush petals & gold flecks bursting from wax seal */}
              {!reducedMotion && isUnsealing && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 z-50 h-0 w-0"
                >
                  {BLUSH_OPEN_PETALS.map((p, idx) => (
                    <span
                      key={idx}
                      style={
                        {
                          '--dx': `${p.dx}px`,
                          '--dy': `${p.dy}px`,
                          '--rot': `${p.rot}deg`,
                          width: `${p.w}px`,
                          height: `${p.h}px`,
                          backgroundColor: p.color,
                          borderRadius: p.isSparkle
                            ? '9999px'
                            : '68% 32% 72% 28% / 54% 46% 54% 46%',
                          boxShadow: p.isSparkle
                            ? '0 0 8px rgba(216,171,103,0.8)'
                            : '0 1px 4px rgba(142,52,73,0.14)',
                          animation: `blushPetalDrift ${p.durMs}ms cubic-bezier(0.18, 0.88, 0.32, 1) ${p.delayMs}ms forwards`,
                        } as React.CSSProperties
                      }
                      className="absolute -left-1.5 -top-1"
                    />
                  ))}
                </div>
              )}

              {!reducedMotion && isUnsealing && (
                <span
                  style={{ animation: 'blushSealRipple 680ms ease-out forwards' }}
                  className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#D4AC6E]/75"
                />
              )}

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEnvelope();
                }}
                aria-label="Chạm con dấu sáp ngọc trai để mở thiệp hồng"
                style={{
                  animation:
                    !reducedMotion && isUnsealing ? 'blushSealPulse 340ms ease-out' : undefined,
                  filter: 'drop-shadow(0 8px 16px rgba(132, 60, 78, 0.24))',
                }}
                className="group relative cursor-pointer rounded-full transition-transform duration-300 hover:scale-[1.07] active:scale-95 focus:outline-none"
              >
                <PearlBotanicalWaxSeal className="h-[72px] w-[72px]" />
              </button>
            </div>

            {/* LOWER ENVELOPE FACE TYPOGRAPHY & OPEN BUTTON */}
            <div
              style={{
                opacity: isGliding ? 0 : 1,
                transform: isGliding ? 'translate3d(0, 10px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 320ms ease-out, transform 380ms ease-out',
              }}
              className="relative z-30 mt-auto flex w-full flex-col items-center px-6 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+5rem))] text-center sm:pb-12"
            >
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#9E5B6D]"
              >
                THIỆP MỜI CƯỚI
              </p>
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-2 text-[clamp(26px,7.5vw,38px)] leading-[1.16] text-[#6B2737]"
              >
                <SmartCoupleNames
                  left={brideShort}
                  sep={<span className="text-[0.68em] text-[#C68EA0]">&amp;</span>}
                  right={groomShort}
                />
              </p>
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-1.5 text-[14px] font-bold tracking-[0.22em] text-[#8E3449]"
              >
                {dateParts.dayPadded} | {dateParts.monthPadded} | {dateParts.year}
              </p>

              {/* Dotted Personalized Guest Line */}
              <div className="mt-4 w-full max-w-[260px]">
                <p className="text-[11px] italic text-[#7B525D]">
                  Kính mời:{' '}
                  <strong
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[13.5px] font-semibold not-italic text-[#5D2230]"
                  >
                    {effectiveGuestName || 'Quý Khách & Gia Đình'}
                  </strong>
                </p>
                <div className="mt-1 w-full border-b border-dotted border-[#C88EA0]/70" />
              </div>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEnvelope();
                }}
                className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#8E3449] via-[#A24157] to-[#8E3449] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FFF9FA] shadow-[0_12px_28px_-10px_rgba(142,52,73,0.52)] transition duration-300 hover:-translate-y-0.5 hover:brightness-105 active:scale-97"
              >
                <span>Chạm Mở Thiệp Hồng</span>
              </button>
              <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-[#9A6E7B]">
                Chạm con dấu ngọc trai hoặc phong bì để mở
              </p>
            </div>
            </section>
          </div>
        )}

        {/* ======================================================================
            MAIN CONTINUOUS FRAMELESS BLUSH WATERCOLOR INVITATION BODY
            100% directly on #FCEFF2 paper — ZERO calendar/time/event/RSVP boxes!
           ====================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative z-10 pb-24 ${
            !isOpen && openPhase === 'sealed'
              ? 'pointer-events-none invisible opacity-0 select-none'
              : !isOpen
                ? 'pointer-events-none select-none'
                : ''
          }`}
        >
          {/* --------------------------------------------------------------------
              ZONE 1: ICONIC WATERCOLOR CAPSULE ARCH, "THIỆP MỜI" & BRIDAL COUPLE
              Faithfully recreates the front panel of reference card HHY-9396!
             -------------------------------------------------------------------- */}
          <section className="relative overflow-hidden px-4 pb-8 pt-7 text-center">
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

            {/* Open-Air Translucent Rose-Gold Capsule Arch + Curved "THE WEDDING OF" + Watercolor Flora & Couple */}
            <div className="relative mx-auto flex min-h-[530px] max-w-[392px] flex-col items-center justify-start px-6 pb-20 pt-14">
              {/* Thin Delicate Rose-Blush Arch Wireframe & Curved "THE WEDDING OF" SVG */}
              <svg
                viewBox="0 0 380 510"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-10 h-full w-full"
              >
                <defs>
                  <path id={archCurveUid} d="M 46,162 A 144,144 0 0,1 190,26" />
                </defs>
                {/* Soft luminous veil inside arch letting real pearlescent embossed shell paper shine through */}
                <rect
                  x="30"
                  y="14"
                  width="320"
                  height="472"
                  rx="160"
                  fill="rgba(255, 250, 247, 0.14)"
                  stroke="#BFA095"
                  strokeWidth="1.25"
                />
                <rect
                  x="38"
                  y="22"
                  width="304"
                  height="456"
                  rx="152"
                  stroke="#DFB982"
                  strokeOpacity="0.62"
                  strokeWidth="0.85"
                />
                <text
                  fill="#9E6275"
                  fontSize="11.5"
                  fontWeight="600"
                  letterSpacing="3.4"
                  style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
                >
                  <textPath href={`#${archCurveUid}`} startOffset="12%">
                    THE WEDDING OF
                  </textPath>
                </text>
              </svg>

              {/* Top-Center Couture Blush Satin Silk Bow & Magnolia Pearl Bud (ZERO Floral Wreath!) */}
              <img
                src={BLUSH_PEARL_SATIN_BOW}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute left-1/2 top-0 z-30 w-[68px] -translate-x-1/2 drop-shadow-[0_6px_12px_rgba(91,34,48,0.16)] sm:w-[74px]"
              />

              {/* Top-Right Airy Champagne-Gold Butterflies & Slender Lily Sprig */}
              <img
                src={BLUSH_BUTTERFLY_LILY}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute -right-1 top-5 z-20 w-28 opacity-90 sm:w-32"
              />

              {/* Bottom-Left Delicate Pearl Heart & Champagne Starburst Icon */}
              <svg
                viewBox="0 0 64 64"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute bottom-6 left-2 z-20 h-14 w-14 opacity-90"
              >
                <path
                  d="M20 10 L22.2 19.2 L31.5 21.5 L22.2 23.8 L20 33 L17.8 23.8 L8.5 21.5 L17.8 19.2 Z"
                  fill="#E4C18A"
                  fillOpacity="0.48"
                  stroke="#BA8C55"
                  strokeWidth="0.9"
                />
                <path
                  d="M42 42 C42 42, 34.5 36.8, 34.5 31.8 C34.5 29.2, 36.6 27.4, 39 27.4 C40.5 27.4, 41.5 28.2, 42 29.3 C42.5 28.2, 43.5 27.4, 45 27.4 C47.4 27.4, 49.5 29.2, 49.5 31.8 C49.5 36.8, 42 42, 42 42 Z"
                  fill="#DFB6AE"
                  fillOpacity="0.42"
                  stroke="#A86D73"
                  strokeWidth="1"
                />
                <circle cx="38" cy="18" r="1.9" fill="#D5AD6F" />
                <circle cx="14" cy="46" r="1.6" fill="#C4968C" />
              </svg>

              {/* Center Typography Matching Reference Cover */}
              <div className="relative z-30 mt-10 flex w-full flex-col items-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[20px] font-bold uppercase tracking-[0.22em] text-[#C86B82] sm:text-[22px]"
                >
                  THIỆP MỜI
                </p>

                <h1
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-4 whitespace-nowrap px-2 text-[clamp(30px,8.5vw,44px)] font-normal leading-[1.18] text-[#5B2230]"
                >
                  {brideShort}
                </h1>
                <span
                  style={{ fontFamily: resolvedScriptFont }}
                  className="-my-1 text-[28px] text-[#C5768C]"
                >
                  &amp;
                </span>
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="whitespace-nowrap px-2 text-[clamp(30px,8.5vw,44px)] font-normal leading-[1.18] text-[#5B2230]"
                >
                  {groomShort}
                </p>

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-3 text-[16px] font-bold tracking-[0.24em] text-[#8E3449]"
                >
                  {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                </p>

                {/* Filled Personalized "Kính Mời" Greeting (NEVER left blank!) */}
                <div className="mt-5 w-full max-w-[234px] self-start pl-4 text-left">
                  <p className="text-[11px] font-medium tracking-[0.04em] text-[#7A4D58]">
                    Kính Mời:{' '}
                    <strong
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[14px] font-bold text-[#5B2230]"
                    >
                      {effectiveGuestName || 'Quý Khách & Gia Đình'}
                    </strong>
                  </p>
                  <div className="mt-1 w-full border-b border-dotted border-[#B7778B]/75" />
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1.5 text-[11.5px] italic text-[#8A5A67]"
                  >
                    Đến dự tiệc chung vui cùng gia đình
                  </p>
                  <div className="mt-1 w-[82%] border-b border-dotted border-[#B7778B]/50" />
                </div>
              </div>

              {/* Signature Watercolor Bride in Billowing Blush-Pink Tulle Gown & Groom at Bottom-Right! */}
              <img
                src={BLUSH_COUPLE_WATERCOLOR}
                alt="Minh họa màu nước cô dâu chú rể"
                draggable={false}
                className="pointer-events-none absolute -bottom-3 -right-1 z-30 w-[194px] sm:w-[214px]"
              />
            </div>

            {/* Open-Air Arch-Masked Real Couple Portrait Directly on Pearlescent Blush Paper */}
            <div className="relative mx-auto mt-8 max-w-[292px]">
              {/* Couture Miniature Blush Satin Silk Bow Crowning Portrait Arch */}
              <img
                src={BLUSH_PEARL_SATIN_BOW}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute -top-7 left-1/2 z-30 w-16 -translate-x-1/2 drop-shadow-[0_6px_12px_rgba(91,34,48,0.18)]"
              />
              <div
                data-image-asset="hero"
                role="button"
                tabIndex={0}
                onClick={() =>
                  isPreview && onSelectImageAsset ? onSelectImageAsset('hero') : setLightboxIdx(0)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isPreview && onSelectImageAsset) onSelectImageAsset('hero');
                    else setLightboxIdx(0);
                  }
                }}
                className="group relative aspect-[3/3.9] w-full cursor-pointer overflow-hidden rounded-t-[150px] rounded-b-[16px] border border-[#E2B8C5] p-1.5 shadow-[0_22px_46px_-18px_rgba(142,52,73,0.28)]"
              >
                <div className="h-full w-full overflow-hidden rounded-t-[142px] rounded-b-[11px] bg-[#F5DFE5]">
                  <img
                    src={heroPhoto}
                    alt={`${brideFull} & ${groomFull}`}
                    style={{
                      objectPosition: card.customDesign?.heroImageFocalPoint
                        ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                        : '50% 24%',
                    }}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                {isPreview && onSelectImageAsset && (
                  <span
                    data-studio-chrome="true"
                    className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white"
                  >
                    <Camera className="h-3 w-3" /> Đổi ảnh bìa
                  </span>
                )}
              </div>
            </div>
          </section>

          <BlushFlourishDivider />

          {/* --------------------------------------------------------------------
              ZONE 2: GIA ĐÌNH HAI BÊN & BÁO TIN LỄ CƯỚI (Matches Inner Left Spread!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <BlushReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 py-7 text-center">
                {/* Two Balanced Parents Columns Directly on Blush Paper */}
                <div className="grid grid-cols-[1fr_1px_1fr] items-start gap-3">
                  <div className="px-1">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#8E3449]">
                      Nhà Gái
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1.5 text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-bold leading-snug text-[#4A2E35]"
                    >
                      {card.bride?.fatherName || 'Ông Nguyễn Huy Đạt'}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-bold leading-snug text-[#4A2E35]"
                    >
                      {card.bride?.motherName || 'Bà Nguyễn Thị Ánh'}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[#7E5B64]">
                      {card.bride?.familyAddress || '338 Hiệp Thành 2, Tam Bố, Di Linh, Lâm Đồng'}
                    </p>
                  </div>

                  <div className="mt-2 h-20 w-px bg-[#D4A2B2]/60" />

                  <div className="px-1">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#8E3449]">
                      Nhà Trai
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1.5 text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-bold leading-snug text-[#4A2E35]"
                    >
                      {card.groom?.fatherName || 'Ông Trần Hoài Nam'}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-bold leading-snug text-[#4A2E35]"
                    >
                      {card.groom?.motherName || 'Bà Nguyễn Thị Thọ'}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[#7E5B64]">
                      {card.groom?.familyAddress || '330 Tân Phú 2, Đinh Lạc, Di Linh, Lâm Đồng'}
                    </p>
                  </div>
                </div>

                <BlushFlourishDivider className="my-4" />

                <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#7D4B58]">
                  TRÂN TRỌNG BÁO TIN
                </p>
                <p className="mt-0.5 text-[11px] font-bold uppercase tracking-[0.18em] text-[#8E3449]">
                  {featuredEvent?.title || 'LỄ THÀNH HÔN'} CỦA CON CHÚNG TÔI
                </p>

                {/* Full Couple Script Names with TRƯỞNG NỮ — Rings — ÚT NAM */}
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-4 text-balance text-[clamp(26px,7.5vw,38px)] leading-[1.2] text-[#5B2230]"
                >
                  {brideFull}
                </p>

                <div className="my-2 flex items-center justify-center gap-4 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#8A5A67]">
                  <span>{card.bride?.roleTitle || 'Trưởng Nữ'}</span>
                  <InterlockingWeddingRingsSvg className="h-6 w-10" />
                  <span>{card.groom?.roleTitle || 'Út Nam'}</span>
                </div>

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-balance text-[clamp(26px,7.5vw,38px)] leading-[1.2] text-[#5B2230]"
                >
                  {groomFull}
                </p>

                {/* Ceremony Announcement Strip Directly on Blush Paper */}
                <div className="mt-6 space-y-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7E5B64]">
                    HÔN LỄ ĐƯỢC CỬ HÀNH TẠI
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[20px] font-bold text-[#8E3449]"
                  >
                    {venueNameDisplay}
                  </p>
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#5B2230]">
                    VÀO LÚC {dateParts.timeLabel} &nbsp;•&nbsp; {dateParts.weekdayUpper}
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="pt-0.5 text-[24px] font-bold tracking-[0.14em] text-[#8E3449]"
                  >
                    {dateParts.dayPadded} <span className="font-light text-[#CFA2B1]">|</span>{' '}
                    {dateParts.monthPadded} <span className="font-light text-[#CFA2B1]">|</span>{' '}
                    {dateParts.year}
                  </p>
                  <p className="text-[11px] italic text-[#7E5B64]">
                    ({card.lunarDateDisplay || 'Nhằm ngày 19 tháng 04 năm Đinh Mùi'})
                  </p>
                </div>
              </section>
            </BlushReveal>
          )}

          <BlushFlourishDivider />

          {/* --------------------------------------------------------------------
              ZONE 3: ĐẾM NGƯỢC & LỊCH THÁNG KHÔNG KHUNG (100% FRAMELESS ON BLUSH)
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <BlushReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E5B6D]"
                >
                  CÙNG ĐẾM NGƯỢC NGÀY CHUNG ĐÔI
                </p>

                {/* Open-Air 4-Column Hairline Countdown Directly on Blush Cotton Paper */}
                <div className="mx-auto mt-4 grid max-w-[330px] grid-cols-4 divide-x divide-[#D4A2B2]/55 border-y border-[#D4A2B2]/55 py-3">
                  {[
                    { value: countdown.days, label: 'Ngày' },
                    { value: countdown.hours, label: 'Giờ' },
                    { value: countdown.minutes, label: 'Phút' },
                    { value: countdown.seconds, label: 'Giây' },
                  ].map((u) => (
                    <div key={u.label} className="px-1">
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[26px] font-bold leading-none text-[#8E3449]"
                      >
                        {String(u.value).padStart(2, '0')}
                      </p>
                      <p className="mt-1 text-[9.5px] uppercase tracking-[0.16em] text-[#855A66]">
                        {u.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Frameless Monthly Calendar Directly on #FCEFF2 Paper */}
                <div className="mx-auto mt-7 max-w-[312px]">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[16px] font-bold uppercase tracking-[0.22em] text-[#6B2737]"
                  >
                    THÁNG {dateParts.monthPadded} &nbsp;•&nbsp; {dateParts.year}
                  </p>

                  <div className="mt-3 grid grid-cols-7 border-b border-[#D4A2B2]/60 pb-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#9E5B6D]">
                    {WEEKDAYS_VI.map((wd) => (
                      <span key={wd}>{wd}</span>
                    ))}
                  </div>

                  <div className="mt-2.5 grid grid-cols-7 gap-y-2 text-[12.5px]">
                    {dateParts.cells.map((dayNum, idx) => {
                      if (!dayNum) return <span key={`empty-${idx}`} />;
                      const isWeddingDay = dayNum === dateParts.day;
                      return (
                        <button
                          key={`day-${dayNum}`}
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
                            isEditing && onCalendarDateChange
                              ? 'cursor-pointer hover:bg-[#8E3449]/10'
                              : 'cursor-default'
                          }`}
                        >
                          {isWeddingDay ? (
                            <span className="relative flex items-center justify-center">
                              <Heart className="h-7 w-7 fill-[#C85C76] text-[#C85C76]" />
                              <span className="absolute text-[10px] font-bold text-white">
                                {dayNum}
                              </span>
                            </span>
                          ) : (
                            <span className="text-[#593540]">{dayNum}</span>
                          )}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    data-studio-ignore="true"
                    onClick={handleDownloadIcs}
                    className="mt-5 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b border-[#8E3449]/70 pb-0.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8E3449] transition hover:border-[#5B2230] hover:text-[#5B2230]"
                  >
                    <span>+ Lưu Ngày Cưới Vào Lịch (.ics)</span>
                  </button>
                </div>
              </section>
            </BlushReveal>
          )}

          <BlushFlourishDivider />

          {/* --------------------------------------------------------------------
              ZONE 4: LỊCH TRÌNH HÔN LỄ & CÂU CHUYỆN TÌNH YÊU (FRAMELESS RAIL)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <BlushReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E5B6D]"
                >
                  WEDDING TIMELINE
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[34px] leading-tight text-[#6B2737]"
                >
                  Lịch Trình Hôn Lễ
                </h2>

                <div className="relative mx-auto mt-6 max-w-[340px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-1/2 top-3 w-px -translate-x-1/2 bg-[#D4A2B2]/65"
                  />
                  <div className="space-y-4">
                    {scheduleItems.map((item, idx) => {
                      const isLeft = idx % 2 === 0;
                      return (
                        <div
                          key={item.id || idx}
                          className="relative grid grid-cols-[1fr_24px_1fr] items-center gap-2"
                        >
                          <div className={isLeft ? 'pr-2 text-right' : 'flex justify-end pr-2'}>
                            {isLeft ? (
                              <div>
                                <p
                                  style={{ fontFamily: resolvedHeadingFont }}
                                  className="text-[14.5px] font-bold text-[#8E3449]"
                                >
                                  {item.time}
                                </p>
                                <p className="text-[12px] font-medium leading-snug text-[#4A2E35]">
                                  {item.title}
                                </p>
                              </div>
                            ) : (
                              <BlushScheduleIcon index={idx} />
                            )}
                          </div>

                          <div className="flex justify-center">
                            <span className="h-2 w-2 rounded-full border border-[#8E3449] bg-[#E6D2C9]" />
                          </div>

                          <div className={!isLeft ? 'pl-2 text-left' : 'flex justify-start pl-2'}>
                            {!isLeft ? (
                              <div>
                                <p
                                  style={{ fontFamily: resolvedHeadingFont }}
                                  className="text-[14.5px] font-bold text-[#8E3449]"
                                >
                                  {item.time}
                                </p>
                                <p className="text-[12px] font-medium leading-snug text-[#4A2E35]">
                                  {item.title}
                                </p>
                              </div>
                            ) : (
                              <BlushScheduleIcon index={idx} />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {card.loveStoryText && (
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mx-auto mt-7 max-w-[332px] border-t border-[#D4A2B2]/45 pt-5 text-[14px] italic leading-relaxed text-[#6E4551]"
                  >
                    “{card.loveStoryText}”
                  </p>
                )}
              </section>
            </BlushReveal>
          )}

          <BlushFlourishDivider />

          {/* --------------------------------------------------------------------
              ZONE 5: ALBUM ẢNH CƯỚI (Hỗ trợ 30 kiểu GalleryStylePicker!) & DRESSCODE
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <BlushReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section
                onMouseEnter={() => setAlbumPaused(true)}
                onMouseLeave={() => setAlbumPaused(false)}
                className="relative overflow-hidden py-7 text-center"
              >
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E5B6D]"
                >
                  OUR SWEET MOMENTS
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[34px] leading-tight text-[#6B2737]"
                >
                  Album Ảnh Cưới
                </h2>

                {hasCustomGalleryDesign ? (
                  <div className="mt-4 px-4">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-hong-phan-co-dau-mau-nuoc"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(card.themeId, 'vn-hong-phan-co-dau-mau-nuoc')}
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
                  <>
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
                      className="relative mx-auto mt-5 flex h-[320px] w-full items-center justify-center overflow-hidden sm:h-[338px]"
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
                                  ? -94
                                  : 94;
                        const scale = offset === 0 ? 1 : absOff === 1 ? 0.84 : 0.7;
                        const zIndex = offset === 0 ? 30 : absOff === 1 ? 20 : 10;
                        const opacity = offset === 0 ? 1 : absOff === 1 ? 0.82 : 0.46;

                        return (
                          <button
                            key={`${src}-${idx}`}
                            type="button"
                            data-image-asset={`gallery:${idx}`}
                            data-studio-ignore="true"
                            onClick={() => {
                              if (offset !== 0) {
                                setActiveSlide(idx);
                              } else if (isPreview && onSelectImageAsset) {
                                onSelectImageAsset(`gallery:${idx}`);
                              } else {
                                setLightboxIdx(idx);
                              }
                            }}
                            aria-label={`Ảnh cưới ${idx + 1}`}
                            style={{
                              zIndex,
                              opacity,
                              transform: `translate3d(${translateX}%, 0, 0) scale(${scale})`,
                              transition:
                                'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease-out',
                              willChange: 'transform, opacity',
                            }}
                            className={`group absolute aspect-[3/4] w-[202px] cursor-pointer overflow-hidden border border-[#E5BAC8] bg-[#F6E2E8] sm:w-[216px] ${
                              offset === 0
                                ? 'rounded-t-[106px] rounded-b-[14px] shadow-[0_22px_44px_-14px_rgba(142,52,73,0.34)]'
                                : 'rounded-[12px] shadow-sm'
                            }`}
                          >
                            <img
                              src={src}
                              alt={`Ảnh cưới ${idx + 1}`}
                              loading="lazy"
                              style={{
                                objectPosition: card.customDesign?.galleryImageFocalPoints?.[src]
                                  ? `${card.customDesign.galleryImageFocalPoints[src].x}% ${card.customDesign.galleryImageFocalPoints[src].y}%`
                                  : '50% 22%',
                              }}
                              className="h-full w-full object-cover"
                            />
                            {offset === 0 && isPreview && onSelectImageAsset && (
                              <span
                                data-studio-chrome="true"
                                className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white"
                              >
                                <Camera className="h-3 w-3" /> Đổi ảnh
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {galleryPhotos.length > 1 && (
                      <div className="mt-4 flex items-center justify-center gap-2">
                        {galleryPhotos.map((_, idx) => (
                          <button
                            key={idx}
                            type="button"
                            data-studio-ignore="true"
                            onClick={() => setActiveSlide(idx)}
                            aria-label={`Chuyển tới ảnh ${idx + 1}`}
                            className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                              idx === activeSlide
                                ? 'w-5 bg-[#8E3449]'
                                : 'w-1.5 bg-[#C88EA0]/45 hover:bg-[#8E3449]/70'
                            }`}
                          />
                        ))}
                      </div>
                    )}
                  </>
                )}

                {/* Open-Air Pastel Dresscode Palette Directly on Paper */}
                <div className="mt-7 px-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E5B6D]">
                    DRESS CODE GỢI Ý
                  </p>
                  <div className="mt-3 flex flex-wrap items-center justify-center gap-4">
                    {dressCodeSwatches.map((sw, idx) => (
                      <div key={`${sw.hex}-${idx}`} className="flex flex-col items-center gap-1.5">
                        <span
                          style={{ backgroundColor: sw.hex }}
                          className="h-8 w-8 rounded-full border border-[#CFA2B1]/70 shadow-xs"
                        />
                        <span className="text-[10px] font-medium text-[#6D4752]">{sw.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </BlushReveal>
          )}

          <BlushFlourishDivider />

          {/* --------------------------------------------------------------------
              ZONE 6: ĐỊA ĐIỂM TỔ CHỨC & CHỈ ĐƯỜNG (Matches Inner Right Spread!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <BlushReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                {/* Interlocking Script Monogram Crest Matching Inner Right Top of Photo */}
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[44px] leading-none text-[#8E3449]"
                >
                  {monogramPair}
                </p>
                <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.26em] text-[#7D4B58]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p className="mx-auto mt-1 max-w-[280px] text-[11.5px] leading-relaxed text-[#7E5B64]">
                  Đến dự bữa tiệc chung vui cùng gia đình chúng tôi tại
                </p>

                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-3 text-[36px] leading-[1.18] text-[#6B2737]"
                >
                  {venueNameDisplay}
                </h2>
                <p className="mx-auto mt-1.5 max-w-[310px] text-[12px] font-medium uppercase leading-relaxed tracking-[0.06em] text-[#5B2230]">
                  {venueAddressDisplay}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={venueMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#8E3449] px-6 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-white shadow-[0_10px_24px_-10px_rgba(142,52,73,0.5)] transition hover:bg-[#75283B]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Chỉ Đường Google Maps</span>
                    <ExternalLink className="h-3 w-3 opacity-80" />
                  </a>
                  <button
                    type="button"
                    data-studio-ignore="true"
                    onClick={() => setInlineMapOpen((v) => !v)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C88EA0] px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6B2737] transition hover:border-[#8E3449]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#8E3449]" />
                    <span>{inlineMapOpen ? 'Ẩn Bản Đồ' : 'Xem Bản Đồ'}</span>
                  </button>
                </div>

                {inlineMapOpen && (
                  <div className="mt-4 overflow-hidden rounded-2xl border border-[#DFB6C3]">
                    <iframe
                      title={`Bản đồ ${venueNameDisplay}`}
                      src={venueMapEmbedUrl}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-[220px] w-full"
                    />
                  </div>
                )}
              </section>
            </BlushReveal>
          )}

          <BlushFlourishDivider />

          {/* --------------------------------------------------------------------
              ZONE 7: XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT (FRAMELESS ON BLUSH)
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <div ref={guestbookSectionRef}>
              <BlushReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="px-6 py-7">
                  <div className="mx-auto max-w-[348px]">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-center text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E5B6D]"
                    >
                      KINDLY REPLY
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-center text-[34px] leading-tight text-[#6B2737]"
                    >
                      Xác Nhận &amp; Lời Chúc
                    </h2>

                    {rsvpSubmitted ? (
                      <div className="mt-6 border-y border-[#D4A2B2]/55 py-6 text-center">
                        <CheckCircle2 className="mx-auto h-7 w-7 text-[#8E3449]" />
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="mt-2.5 text-[18px] font-semibold text-[#6B2737]"
                        >
                          Cảm ơn {rsvpName} đã gửi phản hồi!
                        </p>
                        <p className="mt-1 text-[12px] text-[#7E5B64]">
                          Sự hiện diện và lời chúc phúc của bạn là niềm vinh hạnh lớn lao của gia đình.
                        </p>
                        <button
                          type="button"
                          onClick={() => setRsvpSubmitted(false)}
                          className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b border-[#8E3449] pb-0.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#8E3449]"
                        >
                          <PenLine className="h-3.5 w-3.5" />
                          <span>Gửi Thêm Lời Chúc</span>
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitRsvpAndWish} className="mt-6 space-y-4">
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A5A67]">
                            Tên Khách Mời *
                          </label>
                          <input
                            type="text"
                            required
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Nhập họ tên của bạn..."
                            className="mt-1 w-full border-b border-[#C88EA0] bg-transparent py-2 text-[13.5px] text-[#4A2E35] placeholder:text-[#B18B96] focus:border-[#8E3449] focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A5A67]">
                              Số Điện Thoại
                            </label>
                            <input
                              type="tel"
                              value={rsvpPhone}
                              onChange={(e) => setRsvpPhone(e.target.value)}
                              placeholder="Tùy chọn..."
                              className="mt-1 w-full border-b border-[#C88EA0] bg-transparent py-2 text-[13px] text-[#4A2E35] placeholder:text-[#B18B96] focus:border-[#8E3449] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A5A67]">
                              Khách Mời Bên
                            </label>
                            <div className="mt-1.5 flex gap-2">
                              {(['bride', 'groom'] as const).map((side) => (
                                <button
                                  key={side}
                                  type="button"
                                  onClick={() => setRsvpSide(side)}
                                  className={`flex-1 cursor-pointer border-b-2 py-1 text-[11px] font-semibold transition ${
                                    rsvpSide === side
                                      ? 'border-[#8E3449] text-[#8E3449]'
                                      : 'border-transparent text-[#8A5A67] hover:text-[#5B2230]'
                                  }`}
                                >
                                  {side === 'bride' ? 'Nhà Gái' : 'Nhà Trai'}
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-1">
                          <button
                            type="button"
                            onClick={() => setRsvpStatus('attending')}
                            className={`min-h-[42px] cursor-pointer rounded-full border text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                              rsvpStatus === 'attending'
                                ? 'border-[#8E3449] bg-[#8E3449] text-white'
                                : 'border-[#C88EA0] text-[#6B2737]'
                            }`}
                          >
                            Sẽ Tham Dự
                          </button>
                          <button
                            type="button"
                            onClick={() => setRsvpStatus('declined')}
                            className={`min-h-[42px] cursor-pointer rounded-full border text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                              rsvpStatus === 'declined'
                                ? 'border-[#5B2230] bg-[#5B2230] text-white'
                                : 'border-[#C88EA0] text-[#6B2737]'
                            }`}
                          >
                            Gửi Lời Chúc
                          </button>
                        </div>

                        {rsvpStatus === 'attending' && (
                          <div className="flex items-center justify-between border-b border-[#D4A2B2]/60 pb-2">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#8A5A67]">
                              Số người tham dự
                            </span>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C88EA0] text-sm font-bold text-[#6B2737]"
                              >
                                −
                              </button>
                              <span className="min-w-[20px] text-center text-[14px] font-bold text-[#5B2230]">
                                {rsvpCount}
                              </span>
                              <button
                                type="button"
                                onClick={() => setRsvpCount((c) => Math.min(10, c + 1))}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#C88EA0] text-sm font-bold text-[#6B2737]"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#8A5A67]">
                            Lời Chúc Phúc Gửi Đôi Uyên Ương
                          </label>
                          <textarea
                            rows={2}
                            value={rsvpWishText}
                            onChange={(e) => setRsvpWishText(e.target.value)}
                            placeholder="Gửi lời chúc ngọt ngào tới cô dâu & chú rể..."
                            className="mt-1 w-full resize-none border-b border-[#C88EA0] bg-transparent py-2 text-[13px] text-[#4A2E35] placeholder:text-[#B18B96] focus:border-[#8E3449] focus:outline-none"
                          />
                        </div>

                        {rsvpError && (
                          <p
                            role="alert"
                            className="rounded-xl border border-[#C24157]/35 bg-[#FFF1F3] px-3 py-2 text-center text-[12px] font-medium text-[#8E2438]"
                          >
                            {rsvpError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={rsvpSubmitting}
                          className="min-h-[44px] w-full cursor-pointer rounded-full bg-gradient-to-r from-[#8E3449] via-[#A24157] to-[#8E3449] py-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-white shadow-[0_12px_28px_-10px_rgba(142,52,73,0.48)] transition hover:brightness-105 disabled:opacity-60"
                        >
                          {rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}
                        </button>
                      </form>
                    )}

                    {/* Clean Hairline-Divided Wishes Directly on Blush Paper */}
                    {wishes.length > 0 && (
                      <div className="mt-7 border-t border-[#D4A2B2]/55 pt-5">
                        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-[#9E5B6D]">
                          SỔ LƯU BÚT ({wishes.length})
                        </p>
                        <div className="mt-3 divide-y divide-[#D4A2B2]/35">
                          {wishes.slice(0, 6).map((w) => (
                            <div key={w.id} className="py-3 text-left">
                              <div className="flex items-baseline justify-between gap-2">
                                <p
                                  style={{ fontFamily: resolvedHeadingFont }}
                                  className="text-[14px] font-bold text-[#6B2737]"
                                >
                                  {w.authorName}
                                </p>
                                <span className="text-[9.5px] text-[#9A6E7B]">
                                  {formatRelativeDateVi(w.createdAt)}
                                </span>
                              </div>
                              <p className="mt-1 text-[12px] leading-relaxed text-[#593540]">
                                {w.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </BlushReveal>
            </div>
          )}

          <BlushFlourishDivider />

          {/* --------------------------------------------------------------------
              ZONE 8: PHONG BAO MỪNG CƯỚI HỒNG PHẤN (CONCEALED VIETQR) & THANK YOU
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <BlushReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#9E5B6D]"
                >
                  WEDDING GIFT
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[34px] leading-tight text-[#6B2737]"
                >
                  Hộp Mừng Cưới
                </h2>
                <p className="mx-auto mt-1.5 max-w-[290px] text-[12px] leading-relaxed text-[#7E5B64]">
                  Chạm nhẹ vào phong bao hồng phấn để gửi quà mừng tới cô dâu &amp; chú rể
                </p>

                <button
                  type="button"
                  data-studio-ignore="true"
                  onClick={() => setGiftModalOpen(true)}
                  aria-label="Mở phong bao hồng phấn mừng cưới"
                  className="group relative mx-auto mt-4 flex max-w-[300px] cursor-pointer flex-col items-center focus:outline-none"
                >
                  <img
                    src={BLUSH_GIFT_ENVELOPES}
                    alt="Phong bao hồng phấn mừng cưới"
                    loading="lazy"
                    className="w-full object-contain transition duration-500 group-hover:-translate-y-1 group-hover:scale-[1.02] group-active:scale-98"
                  />
                  <span className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 border-b border-[#8E3449] pb-0.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8E3449] transition group-hover:text-[#5B2230]">
                    Mở Phong Bao Mừng Cưới
                  </span>
                </button>
              </section>
            </BlushReveal>
          )}

          {/* Couture Satin Bow & "Thank you" Footer Directly on Pearlescent Blush Paper */}
          <footer className="relative overflow-hidden px-5 pt-4 text-center">
            <img
              src={BLUSH_PEARL_SATIN_BOW}
              alt=""
              aria-hidden="true"
              className="pointer-events-none mx-auto mb-1 w-14 drop-shadow-[0_4px_10px_rgba(91,34,48,0.14)]"
            />

            <BlushFlourishDivider />

            {!isEditing && (
              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="relative z-10 mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#C88EA0] bg-white/55 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6B2737] transition hover:border-[#8E3449] hover:bg-[#8E3449] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Xem Lại Mở Phong Bì</span>
              </button>
            )}

            <p
              style={{ fontFamily: resolvedScriptFont }}
              className="relative z-10 mt-6 text-[42px] leading-none text-[#8E3449]"
            >
              Thank you
            </p>
            <p
              style={{ fontFamily: resolvedHeadingFont }}
              className="relative z-10 mt-1.5 text-[13.5px] font-semibold uppercase tracking-[0.2em] text-[#5B2230]"
            >
              {brideShort} &amp; {groomShort} • {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
            </p>
            <p className="relative z-10 mx-auto mt-2 max-w-[300px] text-[11px] italic leading-relaxed text-[#7E5B64]">
              Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao cho gia đình chúng tôi!
            </p>
          </footer>
        </main>
      </div>

      {/* Floating Compact Auto-Scroll & Music Controls (Safe Area Aware) */}
      {isOpen && !isEditing && (
        <div
          className={`${
            isMobileFrame
              ? 'sticky bottom-3 ml-auto mr-3 w-fit'
              : 'fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] right-4 sm:right-5'
          } z-40 flex flex-col items-end gap-2`}
        >
          {(card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && (
            <CompactAutoScrollButton
              isAutoScrolling={isAutoScrolling}
              onToggle={toggleAutoScroll}
              variant="ivory-gold"
            />
          )}

          {card.music?.enabled && musicSpec.source !== 'spotify' && (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              title={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D4A2B2] bg-[#FFF8FA]/95 text-[#8E3449] shadow-md backdrop-blur-sm transition hover:scale-105 active:scale-95"
            >
              {isMusicPlaying ? (
                <Music className="h-4 w-4 animate-pulse text-[#8E3449]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#9A6E7B]" />
              )}
            </button>
          )}
        </div>
      )}

      {/* Official Spotify Dock */}
      <OfficialSpotifyDock
        visible={Boolean(isOpen && !isPreview && card.music?.enabled && musicSpec.source === 'spotify')}
        spotifyTrackId={musicSpec.spotifyTrackId}
        trackTitle={card.music?.trackTitle}
        contained={isMobileFrame}
      />

      {/* Fullscreen Lightbox */}
      {lightboxIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[70] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Đóng xem ảnh"
            className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          {galleryPhotos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length);
              }}
              aria-label="Ảnh trước"
              className="absolute left-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          )}

          <img
            src={galleryPhotos[lightboxIdx]}
            alt={`Ảnh cưới ${lightboxIdx + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[84dvh] max-w-[92vw] rounded-xl object-contain shadow-2xl"
          />

          {galleryPhotos.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length);
              }}
              aria-label="Ảnh tiếp theo"
              className="absolute right-3 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          )}
        </div>
      )}

      {/* Concealed VietQR Digital Gift Modal */}
      {giftModalOpen && (
        <Suspense fallback={null}>
          <DigitalGiftModal
            isOpen={giftModalOpen}
            onClose={() => setGiftModalOpen(false)}
            bankGroom={card.bankGroom}
            bankBride={card.bankBride}
            groomShortName={groomShort}
            brideShortName={brideShort}
            themeId="lotus-pastel"
          />
        </Suspense>
      )}
    </div>
  );
};
