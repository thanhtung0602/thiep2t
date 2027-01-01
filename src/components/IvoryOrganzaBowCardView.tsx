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
import { isCatalogDemoCard, shouldShowWatermark } from '../utils/vipRules';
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

export interface IvoryOrganzaBowCardViewProps {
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

/** Bespoke studio-photographed transparent assets for the minimalist dove-ivory stationery */
const MEADOW_SPRIG_ART = '/images/vn-wedding/ivory-meadow-sprig.webp';
const ORGANZA_BOW_FULL = '/images/vn-wedding/ivory-organza-bow-full.webp';
const ORGANZA_BOW_LEFT = '/images/vn-wedding/ivory-organza-bow-left.webp';
const ORGANZA_BOW_RIGHT = '/images/vn-wedding/ivory-organza-bow-right.webp';
const ORGANZA_BOW_KNOT = '/images/vn-wedding/ivory-organza-bow-knot.webp';
const IVORY_GIFTS_ART = '/images/vn-wedding/ivory-organza-gifts.webp';
const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-studio-ivory.webp';
const DEFAULT_GROOM_PHOTO = '/images/vn-wedding/groom-vest-ivory.webp';
const DEFAULT_BRIDE_PHOTO = '/images/vn-wedding/bride-gown-classic.webp';

/** Ultra-fine matte cold-pressed cotton stationery micro-grain (static SVG, zero runtime CPU cost) */
const DOVE_COTTON_PAPER_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cpath d='M12 28 Q32 22 50 30 M92 20 Q114 27 136 21 M24 94 Q46 100 68 91 M86 128 Q112 121 140 131' stroke='%23FFFFFF' stroke-width='0.65' fill='none' opacity='0.52'/%3E%3Ccircle cx='42' cy='58' r='0.7' fill='%239F9B90' opacity='0.16'/%3E%3Ccircle cx='118' cy='76' r='0.65' fill='%238A877D' opacity='0.14'/%3E%3Ccircle cx='74' cy='142' r='0.6' fill='%23A8A49A' opacity='0.15'/%3E%3C/svg%3E\")";

const MINIMAL_DEFAULT_SCHEDULE: NonNullable<WeddingCardData['timeline']> = [
  { id: 'io-1', time: '08:30', title: 'Lễ Vu Quy tại Tư Gia Nhà Gái' },
  { id: 'io-2', time: '10:00', title: 'Lễ Thành Hôn tại Tư Gia Nhà Trai' },
  { id: 'io-3', time: '11:00', title: 'Đón Khách & Chụp Ảnh Lưu Niệm' },
  { id: 'io-4', time: '11:30', title: 'Nghi Thức Lễ Cưới & Nâng Ly' },
  { id: 'io-5', time: '12:00', title: 'Khai Tiệc Chung Vui Hai Gia Đình' },
];

const MINIMAL_DRESS_CODE_SWATCHES = [
  { hex: '#F6F4EE', label: 'Trắng Kem Ngà' },
  { hex: '#8F9C89', label: 'Xanh Lá Cỏ Dịu' },
  { hex: '#282B27', label: 'Đen Than Thanh Lịch' },
] as const;

/** 16 whisper-light white baby's breath blossoms & silver-sage meadow wisps drifting smoothly as silk bow unties */
const MEADOW_DRIFT_FLAKES: ReadonlyArray<{
  dx: number;
  dy: number;
  rot: number;
  w: number;
  h: number;
  delayMs: number;
  durMs: number;
  color: string;
  isLeaf?: boolean;
}> = [
  { dx: -118, dy: -94, rot: -42, w: 9, h: 9, delayMs: 40, durMs: 1620, color: '#FFFFFF' },
  { dx: 122, dy: -88, rot: 48, w: 12, h: 6, delayMs: 75, durMs: 1680, color: '#9BA894', isLeaf: true },
  { dx: -142, dy: -14, rot: -74, w: 8, h: 8, delayMs: 110, durMs: 1740, color: '#FAF8F2' },
  { dx: 146, dy: -10, rot: 68, w: 8.5, h: 8.5, delayMs: 90, durMs: 1700, color: '#FFFFFF' },
  { dx: -104, dy: 72, rot: -116, w: 11, h: 5.5, delayMs: 135, durMs: 1760, color: '#83917C', isLeaf: true },
  { dx: 108, dy: 68, rot: 122, w: 8.5, h: 8.5, delayMs: 120, durMs: 1740, color: '#FDFCF8' },
  { dx: -48, dy: -136, rot: -18, w: 10, h: 5.5, delayMs: 155, durMs: 1800, color: '#AEB9A7', isLeaf: true },
  { dx: 54, dy: -132, rot: 22, w: 8, h: 8, delayMs: 175, durMs: 1820, color: '#FFFFFF' },
  { dx: -82, dy: -120, rot: -58, w: 7.5, h: 7.5, delayMs: 195, durMs: 1850, color: '#F5F2E8' },
  { dx: 86, dy: -116, rot: 62, w: 11, h: 5.5, delayMs: 185, durMs: 1840, color: '#8E9B87', isLeaf: true },
  { dx: -128, dy: 34, rot: -88, w: 8, h: 8, delayMs: 220, durMs: 1880, color: '#FFFFFF' },
  { dx: 132, dy: 38, rot: 92, w: 8, h: 8, delayMs: 210, durMs: 1860, color: '#FAF8F3' },
  { dx: -42, dy: 112, rot: -138, w: 10, h: 5, delayMs: 245, durMs: 1900, color: '#9DA996', isLeaf: true },
  { dx: 46, dy: 108, rot: 142, w: 7.5, h: 7.5, delayMs: 255, durMs: 1920, color: '#FFFFFF' },
  { dx: -16, dy: -146, rot: -10, w: 7, h: 7, delayMs: 270, durMs: 1940, color: '#FDFBF7' },
  { dx: 20, dy: 124, rot: 156, w: 9.5, h: 5, delayMs: 285, durMs: 1960, color: '#869480', isLeaf: true },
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

/** Ultra-minimalist hairline & sage leaf stationery divider directly on matte dove-ivory paper */
const MinimalStationeryDivider: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none mx-auto flex max-w-[230px] items-center justify-center gap-3 py-2 opacity-75"
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#2F332E]/30 to-[#2F332E]/45" />
    <svg viewBox="0 0 28 14" fill="none" className="h-3.5 w-7 text-[#62705D]">
      <path d="M14 12 C14 7, 10 3, 4 3 C5 8, 9 11, 14 12 Z" stroke="currentColor" strokeWidth="1" />
      <path d="M14 12 C14 7, 18 3, 24 3 C23 8, 19 11, 14 12 Z" stroke="currentColor" strokeWidth="1" />
      <circle cx="14" cy="4" r="1.1" fill="currentColor" />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#2F332E]/30 to-[#2F332E]/45" />
  </div>
);

/** Crisp thin-ink schedule icon directly on matte paper (zero boxes) */
const MinimalInkScheduleIcon: React.FC<{ index: number }> = ({ index }) => {
  const mod = index % 4;
  if (mod === 0) {
    return (
      <svg viewBox="0 0 28 20" fill="none" aria-hidden="true" className="h-4 w-6 text-[#5E6B59]">
        <circle cx="10.5" cy="11" r="5" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="17.5" cy="11" r="5" stroke="currentColor" strokeWidth="1.1" />
        <polygon points="10.5,3.2 12.2,5 10.5,6.4 8.8,5" stroke="currentColor" strokeWidth="0.9" />
      </svg>
    );
  }
  if (mod === 1) {
    return (
      <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#5E6B59]">
        <path d="M9 3 L12 3 L11 12 L9.5 12 Z M10.2 12 V18 M8 18 H12.5" stroke="currentColor" strokeWidth="1.05" />
        <path d="M16 3 L19 3 L18.5 12 L17 12 Z M17.7 12 V18 M15.5 18 H20" stroke="currentColor" strokeWidth="1.05" />
      </svg>
    );
  }
  if (mod === 2) {
    return (
      <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#5E6B59]">
        <rect x="8" y="12" width="12" height="6" rx="1" stroke="currentColor" strokeWidth="1.05" />
        <rect x="10" y="7" width="8" height="5" rx="1" stroke="currentColor" strokeWidth="1.05" />
        <path d="M6 18 H22" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#5E6B59]">
      <path
        d="M5 6 C9 5, 12 6, 14 7.5 C16 6, 19 5, 23 6 V16.5 C19 15.5, 16 16.5, 14 18 C12 16.5, 9 15.5, 5 16.5 Z"
        stroke="currentColor"
        strokeWidth="1.05"
      />
      <path d="M14 7.5 V18" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
};

/** Calm one-shot IntersectionObserver reveal (GPU transform & opacity only) */
const PaperReveal: React.FC<{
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
          : `opacity 700ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 740ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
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

function parseWeddingCalendar(card: WeddingCardData) {
  const featured = resolveFeaturedWeddingEvent(card.events);
  const fallbackYmd =
    parseVietnameseDateToYmd(featured?.date || '') ||
    parseVietnameseDateToYmd(card.weddingDateDisplay) ||
    '2027-01-07';
  const fallbackHm = featured?.time || card.weddingTimeDisplay || '11:00';
  const parsed = extractYmdHmFromIso(card.targetIsoDate, fallbackYmd, fallbackHm);

  const { year, month, day } = parsed;
  const firstDayJs = new Date(year, month - 1, 1).getDay();
  const leadingBlanks = (firstDayJs + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: Array<number | null> = [];
  for (let i = 0; i < leadingBlanks; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  const jsDay = new Date(year, month - 1, day).getDay();
  const weekdayMap = [
    'CHỦ NHẬT',
    'THỨ HAI',
    'THỨ BA',
    'THỨ TƯ',
    'THỨ NĂM',
    'THỨ SÁU',
    'THỨ BẢY',
  ];

  return {
    year,
    month,
    day,
    dayPadded: String(day).padStart(2, '0'),
    monthPadded: String(month).padStart(2, '0'),
    weekdayUpper: weekdayMap[jsDay] || 'THỨ BA',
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

export const IvoryOrganzaBowCardView: React.FC<IvoryOrganzaBowCardViewProps> = ({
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

  const autoTextSyncKey = `ivory-organza-bow|${card.slug}|${card.groom.fullName}|${card.groom.shortName}|${card.bride.fullName}|${card.bride.shortName}|${card.weddingDateDisplay}|${card.events.length}`;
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
    '"Dancing Script", "Great Vibes", cursive';
  const resolvedBodyFont =
    resolveCardFontCss(customBodyFontId) || '"Be Vietnam Pro", system-ui, sans-serif';
  const fontScale = card.customDesign?.fontSizeScale ?? 1;

  // Photorealistic non-3D Silk Organza Bow & Matte Cotton Wrap Opening:
  // 'sealed' -> 'untying' (3-part sheer white organza bow unties left/right + 16 baby's breath flakes drift)
  // -> 'parting' (two overlapping matte cotton paper wrap leaves glide smoothly apart left/right!)
  // -> 'dissolving' (0px-jump silky cross-dissolve onto continuous frameless dove-ivory sheet) -> 'open'
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview || isEditing));
  const [openPhase, setOpenPhase] = useState<
    'sealed' | 'untying' | 'parting' | 'dissolving' | 'open'
  >(isPreview || isEditing ? 'open' : 'sealed');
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
      setOpenPhase('dissolving');
      const t = window.setTimeout(() => {
        setOpenPhase('open');
        setOpenState(true);
      }, 220);
      timersRef.current = [t];
      return;
    }

    clearTimers();
    setOpenPhase('untying');
    const tPart = window.setTimeout(() => setOpenPhase('parting'), 520);
    const tDissolve = window.setTimeout(() => setOpenPhase('dissolving'), 1640);
    const tOpen = window.setTimeout(() => {
      setOpenPhase('open');
      setOpenState(true);
    }, 2380);
    timersRef.current = [tPart, tDissolve, tOpen];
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
    if (raw.length > 0) return raw;
    return [
      DEFAULT_HERO_PHOTO,
      '/images/vn-wedding/couple-garden-sunlight.webp',
      '/images/vn-wedding/couple-aodai-ivory.webp',
      '/images/vn-wedding/couple-dalat-pine.webp',
      '/images/vn-wedding/couple-editorial-bw.webp',
    ];
  }, [card.gallery]);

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

  useEffect(() => {
    if (!isOpen || reducedMotion || albumPaused || isEditing || galleryPhotos.length <= 1) return;
    const id = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % galleryPhotos.length);
    }, 4300);
    return () => window.clearInterval(id);
  }, [isOpen, reducedMotion, albumPaused, isEditing, galleryPhotos.length]);

  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen && !isEditing,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 900,
  });

  // Live countdown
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

  useEffect(() => {
    if (!isPreview) void syncCardFeedback(card.slug);
  }, [card.slug, isPreview, syncCardFeedback]);

  // Frameless RSVP & Guestbook state
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpWish, setRsvpWish] = useState('');
  const [showRsvpOptions, setShowRsvpOptions] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const hasSubmittedRsvpRef = useRef(false);
  const lastSubmitAtRef = useRef(0);

  const handleSubmitGuestbook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setSubmitError('Vui lòng nhập tên của bạn nhé!');
      return;
    }
    if (Date.now() - lastSubmitAtRef.current < 5000) {
      setSubmitError('Bạn vừa gửi xong, vui lòng đợi vài giây trước khi gửi tiếp.');
      return;
    }
    const cleanWish = rsvpWish.trim();
    if (hasSubmittedRsvpRef.current && !cleanWish) {
      setSubmitError('Vui lòng nhập lời chúc bạn muốn gửi!');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);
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
          relationship: rsvpSide === 'bride' ? 'Khách Nhà Gái' : 'Khách Nhà Trai',
          message: cleanWish,
        });
      }
      lastSubmitAtRef.current = Date.now();
      setSubmitSuccess(true);
      setRsvpWish('');
    } catch (err) {
      setSubmitError(
        err instanceof Error && err.message
          ? err.message
          : 'Chưa thể gửi lúc này, bạn vui lòng thử lại sau ít giây.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const scrollToGuestbook = () => {
    setShowRsvpOptions(true);
    guestbookSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  // Derived Wedding Data
  const isDemo = isCatalogDemoCard(card, undefined, isPreview);
  const groomFull = card.groom.fullName.trim() || (isDemo ? 'Nguyễn Tuấn Anh' : 'Chú Rể');
  const brideFull = card.bride.fullName.trim() || (isDemo ? 'Trần Lê Na' : 'Cô Dâu');
  const groomShort = card.groom.shortName.trim() || (isDemo ? 'Tuấn Anh' : 'Chú Rể');
  const brideShort = card.bride.shortName.trim() || (isDemo ? 'Lê Na' : 'Cô Dâu');
  const heroPhoto = card.heroPhotoUrl || DEFAULT_HERO_PHOTO;
  const groomPhoto = card.groom.avatarUrl || DEFAULT_GROOM_PHOTO;
  const bridePhoto = card.bride.avatarUrl || DEFAULT_BRIDE_PHOTO;

  const dateParts = useMemo(() => parseWeddingCalendar(card), [card]);
  const primaryEvent = useMemo(
    () => resolveFeaturedWeddingEvent(card.events) || card.events[0],
    [card.events]
  );
  const vuQuyEvent = card.events[0];
  const thanhHonEvent = card.events[1] || card.events[0];
  const timelineItems =
    card.timeline && card.timeline.length > 0 ? card.timeline : MINIMAL_DEFAULT_SCHEDULE;
  const wishes = getWishesBySlug(card.slug);

  const dressCodeColors = useMemo(() => {
    const custom = card.customDesign?.vipDressCode?.colors?.filter(Boolean);
    if (custom && custom.length > 0) {
      return custom.map((hex, i) => ({ hex, label: `Màu ${i + 1}` }));
    }
    return [...MINIMAL_DRESS_CODE_SWATCHES];
  }, [card.customDesign?.vipDressCode?.colors]);

  const venueNameDisplay = primaryEvent?.venueName || 'Nhà Hàng Tiệc Cưới Maison Ivory';
  const venueAddressDisplay =
    primaryEvent?.address || 'Số 28 Lý Thường Kiệt, Quận Hoàn Kiếm, TP. Hà Nội';

  const embedMapSrc = useMemo(() => {
    const q = `${venueNameDisplay} ${venueAddressDisplay}`.trim();
    return `https://maps.google.com/maps?q=${encodeURIComponent(q)}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
  }, [venueNameDisplay, venueAddressDisplay]);

  const safeExternalMapUrl = useMemo(() => {
    if (primaryEvent?.mapUrl) {
      const cleaned = sanitizeExternalUrl(primaryEvent.mapUrl);
      if (cleaned && cleaned !== '#') return cleaned;
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${venueNameDisplay} ${venueAddressDisplay}`.trim()
    )}`;
  }, [primaryEvent?.mapUrl, venueNameDisplay, venueAddressDisplay]);

  const calendarPayload = useMemo(
    () => ({
      title: `Lễ Thành Hôn ${groomShort} & ${brideShort}`,
      targetIsoDate: card.targetIsoDate,
      eventTime: primaryEvent?.time || card.weddingTimeDisplay,
      venueName: venueNameDisplay,
      address: venueAddressDisplay,
    }),
    [groomShort, brideShort, card.targetIsoDate, primaryEvent?.time, card.weddingTimeDisplay, venueNameDisplay, venueAddressDisplay]
  );

  const hiddenSections = useMemo(
    () => new Set<CardSectionKey>(card.customDesign?.hiddenSections || []),
    [card.customDesign?.hiddenSections]
  );

  const SECTION_LABELS: Record<CardSectionKey, string> = {
    couple: 'Thông tin hai gia đình',
    gallery: 'Album ảnh cưới',
    countdown: 'Ngày trọng đại & Lịch tháng',
    events: 'Địa điểm & Dress Code',
    story: 'Lịch trình ngày cưới',
    rsvp: 'Sổ lưu bút & RSVP',
    gift: 'Phong bao mừng cưới',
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

  // Single Unbroken Matte Dove-Ivory Cotton Paper Sheet (#ECE9E2) — 100% Unified from Scene 0 to Footer!
  const doveIvoryPaperStyle: React.CSSProperties = {
    backgroundColor: '#ECE9E2',
    backgroundImage: `${DOVE_COTTON_PAPER_URI}, linear-gradient(155deg, rgba(255,255,255,0.44) 0%, rgba(236,233,226,0) 42%, rgba(212,208,198,0.22) 100%)`,
    backgroundSize: '160px 160px, 100% 100%',
    backgroundRepeat: 'repeat, no-repeat',
    fontFamily: resolvedBodyFont,
    color: '#1F221E',
    ...(fontScale !== 1 ? { fontSize: `${Math.round(fontScale * 100)}%` } : {}),
  };

  const isUntying = openPhase !== 'sealed';
  const isParting = openPhase === 'parting' || openPhase === 'dissolving';
  const isDissolving = openPhase === 'dissolving';

  const vuQuyTime = vuQuyEvent?.time || '08:30';
  const thanhHonTime = thanhHonEvent?.time || '10:00';
  const banquetTime = primaryEvent?.time || card.weddingTimeDisplay || '11:00';
  const khaiTiecTime = useMemo(() => {
    const m = banquetTime.match(/^(\d{1,2}):(\d{2})/);
    if (!m) return '12:00';
    const total = Number(m[1]) * 60 + Number(m[2]) + 60;
    const hh = String(Math.floor(total / 60) % 24).padStart(2, '0');
    const mm = String(total % 60).padStart(2, '0');
    return `${hh}:${mm}`;
  }, [banquetTime]);

  return (
    <div
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-[#ECE9E2]'
            : 'min-h-full bg-[#ECE9E2]'
          : 'min-h-[100dvh] bg-[#DDD9D0] sm:px-4 sm:py-6'
      }`}
    >
      {/* Subtle GPU keyframes for silky bow breathe & gentle morning light glint */}
      <style>{`
        @keyframes ioBowBreathe {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(0, -1.5px, 0) scale(1.016); }
        }
        @keyframes ioLightSweep {
          0%, 100% { transform: translate3d(-120%, 0, 0) skewX(-18deg); opacity: 0; }
          45% { opacity: 0.36; }
          75% { transform: translate3d(180%, 0, 0) skewX(-18deg); opacity: 0; }
        }
      `}</style>

      {/* ========================================================================
          SINGLE CONTINUOUS FRAMELESS DOVE-IVORY COTTON PAPER SHEET (#ECE9E2)
          Zero calendar boxes, zero countdown boxes, zero heavy frames!
         ======================================================================== */}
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
        style={doveIvoryPaperStyle}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[20px] sm:shadow-[0_32px_88px_-24px_rgba(38,38,34,0.28)] sm:ring-1 sm:ring-white/80'
        }`}
      >
        <UniversalTextEditLayer
          rootRef={cardRootRef}
          controls={
            isOpen && isEditing
              ? resolvedSubControls
              : { ...resolvedSubControls, enabled: false }
          }
          syncKey={autoTextSyncKey}
        />

        {/* ======================================================================
            SCENE 0: PHOTOREALISTIC MATTE COTTON WRAP & UNTYING PEARL ORGANZA BOW
            Matches Image 2 cover 1:1 — zero fake 3D doors, pure physical flat-lay!
           ====================================================================== */}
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
              aria-label="Mở nơ lụa trắng trên thiệp giấy mỹ thuật tối giản"
              style={{
                opacity: isDissolving ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 200ms ease-out'
                  : 'opacity 720ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full flex-col items-center justify-between overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-t-[20px] sm:shadow-[0_32px_88px_-24px_rgba(38,38,34,0.28)] sm:ring-1 sm:ring-white/80'
              }`}
            >
              {/* LEFT MATTE COTTON PAPER WRAP LEAF (Glides smoothly left in pure 2D after bow unties!) */}
              <div
                aria-hidden="true"
                style={{
                  ...doveIvoryPaperStyle,
                  transform: isParting ? 'translate3d(-105%, 0, 0)' : 'translate3d(0, 0, 0)',
                  boxShadow: isParting
                    ? '12px 0 36px -8px rgba(32, 32, 28, 0.22)'
                    : '1px 0 0 rgba(46, 49, 45, 0.08)',
                  transition: 'transform 1180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 500ms ease-out',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[50.5%] overflow-hidden"
              >
                {/* Delicate vertical blind-debossed "Thank you" stationery crease like background cards in Image 2 */}
                <span
                  style={{ fontFamily: resolvedScriptFont }}
                  className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 -rotate-90 text-[22px] tracking-wider text-[#2A2D28]/[0.07]"
                >
                  Thank you
                </span>
              </div>

              {/* RIGHT MATTE COTTON PAPER WRAP LEAF (Glides smoothly right in pure 2D after bow unties!) */}
              <div
                aria-hidden="true"
                style={{
                  ...doveIvoryPaperStyle,
                  transform: isParting ? 'translate3d(105%, 0, 0)' : 'translate3d(0, 0, 0)',
                  boxShadow: isParting
                    ? '-12px 0 36px -8px rgba(32, 32, 28, 0.22)'
                    : '-1px 0 0 rgba(255, 255, 255, 0.65)',
                  transition: 'transform 1180ms cubic-bezier(0.22, 1, 0.36, 1), box-shadow 500ms ease-out',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[50.5%] overflow-hidden"
              >
                <span
                  style={{ fontFamily: resolvedScriptFont }}
                  className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 rotate-90 text-[22px] tracking-wider text-[#2A2D28]/[0.07]"
                >
                  Save the Date
                </span>
              </div>

              {/* Soft horizontal sheer pearl organza wrap band running across middle behind bow */}
              <div
                aria-hidden="true"
                style={{
                  opacity: isUntying ? 0 : 0.72,
                  transform: isUntying ? 'scaleX(1.18)' : 'scaleX(1)',
                  background:
                    'linear-gradient(180deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0.68) 46%, rgba(226,223,215,0.52) 100%)',
                  boxShadow:
                    '0 6px 14px -6px rgba(42, 42, 38, 0.16), inset 0 1px 0 rgba(255,255,255,0.9), inset 0 -1px 0 rgba(164,160,150,0.28)',
                  transition: 'opacity 520ms ease-out, transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-x-0 top-[43.5%] z-20 h-[22px]"
              />

              {/* FOREGROUND STATIONERY COVER CONTENT (Exact Image 2 Composition!) */}
              <div className="relative z-30 flex h-full w-full flex-col items-center justify-between px-7 pb-8 pt-11 text-center sm:pb-10 sm:pt-12">
                {/* 1. TOP "— THIỆP MỜI —" */}
                <div
                  style={{
                    opacity: isParting ? 0 : isUntying ? 0.5 : 1,
                    transform: isParting ? 'translate3d(0, -14px, 0)' : 'translate3d(0, 0, 0)',
                    transition: 'opacity 520ms ease-out, transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="flex items-center justify-center gap-2.5 text-[#252824]"
                >
                  <span className="h-px w-4 bg-[#252824]/65" />
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[14px] font-semibold uppercase tracking-[0.22em] sm:text-[15px]"
                  >
                    THIỆP MỜI
                  </p>
                  <span className="h-px w-4 bg-[#252824]/65" />
                </div>

                {/* 2. INTERACTIVE PRESSED MEADOW SPRIG + 3-PART REAL SHEER ORGANZA BOW */}
                <div className="relative my-auto flex w-full flex-col items-center justify-center py-2">
                  {/* Whisper-Light White Baby's Breath & Sage Leaf Drifting Flakes on Untie */}
                  {isUntying && !reducedMotion && (
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
                    >
                      <span
                        style={{
                          transform: isParting ? 'scale(2.35)' : 'scale(1.05)',
                          opacity: isParting ? 0 : 0.65,
                          transition:
                            'transform 960ms cubic-bezier(0.16, 1, 0.3, 1), opacity 880ms ease-out',
                        }}
                        className="absolute h-24 w-24 rounded-full border border-white/85"
                      />
                      {MEADOW_DRIFT_FLAKES.map((f, idx) => (
                        <span
                          key={idx}
                          style={{
                            width: `${f.w}px`,
                            height: `${f.h}px`,
                            backgroundColor: f.color,
                            borderRadius: f.isLeaf ? '78% 12% 78% 12%' : '999px',
                            boxShadow: '0 2px 6px rgba(42, 46, 38, 0.16)',
                            opacity: isDissolving ? 0 : 0.94,
                            transform: `translate3d(${f.dx}px, ${f.dy}px, 0) rotate(${f.rot}deg)`,
                            transition: `transform ${f.durMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${f.delayMs}ms, opacity 640ms ease-out ${f.delayMs + 760}ms`,
                            willChange: 'transform, opacity',
                          }}
                          className="absolute"
                        />
                      ))}
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleOpenEnvelope}
                    aria-label="Chạm vào nơ lụa trắng để tháo nơ và mở thiệp cưới"
                    className="group relative flex w-[238px] cursor-pointer flex-col items-center justify-center overflow-visible focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5A6856] sm:w-[252px]"
                  >
                    {/* Pressed Minimalist Sage Meadow & Baby's Breath Sprig */}
                    <img
                      src={MEADOW_SPRIG_ART}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      style={{
                        opacity: isParting ? 0 : 1,
                        transform: isParting
                          ? 'translate3d(0, -14px, 0) scale(0.95)'
                          : 'translate3d(0, 0, 0) scale(1)',
                        transition:
                          'transform 900ms cubic-bezier(0.22, 1, 0.36, 1), opacity 640ms ease-out',
                        willChange: 'transform, opacity',
                      }}
                      className="pointer-events-none relative z-10 w-[166px] object-contain sm:w-[176px]"
                    />

                    {/* 3-PART REAL PHOTOGRAPHED SHEER WHITE ORGANZA RIBBON BOW TIED AT STEM WAIST */}
                    <div
                      style={{
                        aspectRatio: '560 / 393',
                        animation:
                          !reducedMotion && !isUntying
                            ? 'ioBowBreathe 3.8s ease-in-out infinite'
                            : undefined,
                      }}
                      className="pointer-events-none absolute top-[45%] z-20 w-[198px] overflow-visible sm:w-[210px]"
                    >
                      {/* LEFT ORGANZA LOOP & TAIL (Unties gracefully left-downward!) */}
                      <img
                        src={ORGANZA_BOW_LEFT}
                        alt=""
                        draggable={false}
                        style={{
                          opacity: isParting ? 0 : 1,
                          transform: isUntying
                            ? 'translate3d(-76px, 16px, 0) rotate(-14deg) scale(0.94)'
                            : 'translate3d(0, 0, 0) rotate(0deg) scale(1)',
                          transition:
                            'transform 860ms cubic-bezier(0.22, 1, 0.36, 1), opacity 580ms ease-out 240ms',
                          willChange: 'transform, opacity',
                        }}
                        className="absolute inset-0 h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />

                      {/* RIGHT ORGANZA LOOP & TAIL (Unties gracefully right-downward!) */}
                      <img
                        src={ORGANZA_BOW_RIGHT}
                        alt=""
                        draggable={false}
                        style={{
                          opacity: isParting ? 0 : 1,
                          transform: isUntying
                            ? 'translate3d(76px, 16px, 0) rotate(14deg) scale(0.94)'
                            : 'translate3d(0, 0, 0) rotate(0deg) scale(1)',
                          transition:
                            'transform 860ms cubic-bezier(0.22, 1, 0.36, 1), opacity 580ms ease-out 240ms',
                          willChange: 'transform, opacity',
                        }}
                        className="absolute inset-0 h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />

                      {/* CENTER SILK KNOT (Softly loosens & dissolves first as loops release!) */}
                      <img
                        src={ORGANZA_BOW_KNOT}
                        alt=""
                        draggable={false}
                        style={{
                          opacity: isUntying ? 0 : 1,
                          transform: isUntying
                            ? 'translate3d(0, -10px, 0) scale(1.12)'
                            : 'translate3d(0, 0, 0) scale(1)',
                          transition:
                            'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease-out 80ms',
                          willChange: 'transform, opacity',
                        }}
                        className="absolute inset-0 h-full w-full object-contain"
                      />

                      {/* Subtle Morning Silk Glint Across Bow Before Tap */}
                      {!reducedMotion && !isUntying && (
                        <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
                          <span
                            style={{
                              background:
                                'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.68) 50%, transparent 100%)',
                              animation: 'ioLightSweep 4.6s ease-in-out infinite',
                            }}
                            className="absolute inset-y-0 w-1/3"
                          />
                        </div>
                      )}
                    </div>
                  </button>
                </div>

                {/* 3. BOTTOM EDITORIAL TYPOGRAPHY (EXACT IMAGE 2 HIERARCHY!) */}
                <div
                  style={{
                    opacity: isParting ? 0 : isUntying ? 0.35 : 1,
                    transform: isParting ? 'translate3d(0, 18px, 0)' : 'translate3d(0, 0, 0)',
                    transition: 'opacity 520ms ease-out, transform 640ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="flex w-full max-w-[310px] flex-col items-center"
                >
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[clamp(15.5px,4.4vw,20px)] font-semibold uppercase tracking-[0.1em] text-[#1E201D]"
                  >
                    <SmartCoupleNames
                      left={groomShort}
                      sep={<span className="mx-0.5 font-normal">&amp;</span>}
                      right={brideShort}
                    />
                  </p>

                  {/* Twin-Hairline Date Strip: THỨ BA | 07.01 | NĂM 2025 */}
                  <div
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-4 flex w-full max-w-[276px] items-center justify-center gap-3 text-[#1F221E]"
                  >
                    <span className="flex-1 border-y border-[#2E312D]/60 py-1 text-[11px] font-medium uppercase tracking-[0.12em]">
                      {dateParts.weekdayUpper}
                    </span>
                    <span className="px-1 text-[27px] font-bold leading-none tracking-[0.04em]">
                      {dateParts.dayPadded}.{dateParts.monthPadded}
                    </span>
                    <span className="flex-1 border-y border-[#2E312D]/60 py-1 text-[11px] font-medium uppercase tracking-[0.12em]">
                      NĂM {dateParts.year}
                    </span>
                  </div>

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-4 text-[13px] font-bold uppercase tracking-[0.18em] text-[#1E201D]"
                  >
                    TRÂN TRỌNG KÍNH MỜI
                  </p>

                  {/* Dotted Guest Name Line Matching Image 2 Bottom */}
                  <div className="mt-4 w-full max-w-[258px]">
                    {effectiveGuestName && (
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="-mb-1 text-[22px] leading-snug text-[#2E352B]"
                      >
                        {effectiveGuestName}
                      </p>
                    )}
                    <div className="w-full border-b border-dotted border-[#2E312D]/55 pt-2" />
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenEnvelope}
                    className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#2C302B]/35 bg-white/65 px-6 py-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#232622] shadow-[0_6px_18px_-8px_rgba(32,34,30,0.22)] backdrop-blur-xs transition duration-300 hover:-translate-y-0.5 hover:border-[#232622] hover:bg-white active:scale-97"
                  >
                    <span>Chạm mở nơ lụa thiệp mời</span>
                  </button>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ======================================================================
            MAIN CONTINUOUS FRAMELESS DOVE-IVORY INVITATION BODY (#ECE9E2)
            Every single section rests directly on the matte cotton paper — ZERO boxes!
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
              ZONE 1: ICONIC MINIMALIST ORGANZA BOW COVER HERO + EDITORIAL PORTRAIT
             -------------------------------------------------------------------- */}
          <section className="relative overflow-hidden px-6 pb-8 pt-11 text-center">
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

            {/* Top "— THIỆP MỜI —" */}
            <div className="flex items-center justify-center gap-2.5 text-[#252824]">
              <span className="h-px w-4 bg-[#252824]/65" />
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[14px] font-semibold uppercase tracking-[0.22em]"
              >
                THIỆP MỜI
              </p>
              <span className="h-px w-4 bg-[#252824]/65" />
            </div>

            {/* Pressed Meadow Sprig Tied With Real Sheer White Organza Bow */}
            <div className="relative mx-auto mt-3 flex w-[230px] flex-col items-center justify-center">
              <img
                src={MEADOW_SPRIG_ART}
                alt="Cành hoa cỏ tối giản"
                draggable={false}
                className="pointer-events-none relative z-10 w-[160px] object-contain"
              />
              <img
                src={ORGANZA_BOW_FULL}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute top-[45%] z-20 w-[188px] object-contain"
              />
            </div>

            {/* Classic Spaced Serif Couple Names & Twin-Hairline Date Strip */}
            <h1
              style={{ fontFamily: resolvedHeadingFont }}
              className="mt-2 text-[clamp(17px,4.8vw,23px)] font-semibold uppercase tracking-[0.1em] text-[#1E201D]"
            >
              <SmartCoupleNames
                left={groomShort}
                sep={<span className="mx-0.5 font-normal">&amp;</span>}
                right={brideShort}
              />
            </h1>

            <div
              style={{ fontFamily: resolvedHeadingFont }}
              className="mx-auto mt-4 flex max-w-[278px] items-center justify-center gap-3 text-[#1F221E]"
            >
              <span className="flex-1 border-y border-[#2E312D]/60 py-1 text-[11px] font-medium uppercase tracking-[0.12em]">
                {dateParts.weekdayUpper}
              </span>
              <span className="px-1 text-[28px] font-bold leading-none tracking-[0.04em]">
                {dateParts.dayPadded}.{dateParts.monthPadded}
              </span>
              <span className="flex-1 border-y border-[#2E312D]/60 py-1 text-[11px] font-medium uppercase tracking-[0.12em]">
                NĂM {dateParts.year}
              </span>
            </div>

            <p
              style={{ fontFamily: resolvedHeadingFont }}
              className="mt-4 text-[13px] font-bold uppercase tracking-[0.18em] text-[#1E201D]"
            >
              TRÂN TRỌNG KÍNH MỜI
            </p>

            {/* Dotted Guest Name Line Directly on Paper */}
            <div className="mx-auto mt-3 w-full max-w-[260px]">
              {effectiveGuestName && (
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="-mb-1 text-[23px] leading-snug text-[#2E352B]"
                >
                  {effectiveGuestName}
                </p>
              )}
              <div className="w-full border-b border-dotted border-[#2E312D]/50 pt-2" />
            </div>

            {/* Open-Air Minimalist Editorial Couple Portrait Directly on Cotton Paper */}
            <div className="mx-auto mt-8 max-w-[306px]">
              <div
                data-image-asset="hero"
                role="button"
                tabIndex={0}
                onClick={() => (isEditing ? onSelectImageAsset?.('hero') : setLightboxIdx(0))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLightboxIdx(0);
                  }
                }}
                className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-t-[153px] rounded-b-[4px] shadow-[0_22px_44px_-18px_rgba(32,34,30,0.28)]"
              >
                <img
                  src={heroPhoto}
                  alt={`${groomShort} & ${brideShort}`}
                  style={{
                    objectPosition: card.customDesign?.heroImageFocalPoint
                      ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                      : '50% 20%',
                  }}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                {isEditing && onSelectImageAsset && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white">
                    <Camera className="h-3 w-3" /> Đổi ảnh bìa
                  </span>
                )}
              </div>
            </div>
          </section>

          <MinimalStationeryDivider />

          {/* --------------------------------------------------------------------
              ZONE 2: THÔNG TIN HAI GIA ĐÌNH & NGHI LỄ (100% FRAMELESS ON PAPER)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <PaperReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-8 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5B6857]"
                >
                  THÔNG TIN GIA ĐÌNH
                </p>

                {/* Two-Column Parents Directly on Paper with Fine Center Hairline */}
                <div className="mt-6 grid grid-cols-[1fr_1px_1fr] items-start gap-3">
                  <div className="px-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5B6857]">
                      Nhà Trai
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1.5 text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#1E201D]"
                    >
                      {card.groom.fatherName}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#1E201D]"
                    >
                      {card.groom.motherName}
                    </p>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#595C55]">
                      {card.groom.familyAddress}
                    </p>
                  </div>

                  <div className="mx-auto mt-2 h-16 w-px bg-[#2E312D]/25" />

                  <div className="px-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5B6857]">
                      Nhà Gái
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1.5 text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#1E201D]"
                    >
                      {card.bride.fatherName}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#1E201D]"
                    >
                      {card.bride.motherName}
                    </p>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#595C55]">
                      {card.bride.familyAddress}
                    </p>
                  </div>
                </div>

                {/* Open-Air Circular Groom & Bride Cameos Directly on Paper */}
                <div className="mx-auto mt-8 flex max-w-[290px] items-center justify-center gap-7">
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() =>
                        isEditing ? onSelectImageAsset?.('groom-avatar') : setLightboxIdx(0)
                      }
                      className="group relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border border-[#2E312D]/25 p-1 shadow-[0_10px_24px_-10px_rgba(32,34,30,0.28)]"
                    >
                      <img
                        src={groomPhoto}
                        alt={groomShort}
                        className="h-full w-full rounded-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                      {isEditing && onSelectImageAsset && (
                        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white">
                          <Camera className="h-4 w-4" />
                        </span>
                      )}
                    </button>
                    <span className="mt-2 text-[9.5px] uppercase tracking-[0.2em] text-[#5B6857]">
                      {card.groom.roleTitle || 'Chú Rể'}
                    </span>
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-balance text-[clamp(13.5px,3.8vw,16.5px)] font-semibold leading-snug text-[#1E201D]"
                    >
                      {groomFull}
                    </span>
                  </div>

                  <span
                    style={{ fontFamily: resolvedScriptFont }}
                    className="-mt-5 text-[26px] text-[#5B6857]"
                  >
                    &amp;
                  </span>

                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() =>
                        isEditing
                          ? onSelectImageAsset?.('bride-avatar')
                          : setLightboxIdx(Math.min(1, galleryPhotos.length - 1))
                      }
                      className="group relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border border-[#2E312D]/25 p-1 shadow-[0_10px_24px_-10px_rgba(32,34,30,0.28)]"
                    >
                      <img
                        src={bridePhoto}
                        alt={brideShort}
                        className="h-full w-full rounded-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                      {isEditing && onSelectImageAsset && (
                        <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/40 text-white">
                          <Camera className="h-4 w-4" />
                        </span>
                      )}
                    </button>
                    <span className="mt-2 text-[9.5px] uppercase tracking-[0.2em] text-[#5B6857]">
                      {card.bride.roleTitle || 'Cô Dâu'}
                    </span>
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-balance text-[clamp(13.5px,3.8vw,16.5px)] font-semibold leading-snug text-[#1E201D]"
                    >
                      {brideFull}
                    </span>
                  </div>
                </div>

                {/* Warm Minimalist Invitation Message */}
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mx-auto mt-7 max-w-[310px] text-[14.5px] italic leading-relaxed text-[#3F433C]"
                >
                  {card.loveStoryText ||
                    'Sự hiện diện của bạn và gia đình là niềm vinh hạnh lớn lao, góp phần làm nên ngày vui trọn vẹn và ấm áp nhất của chúng mình.'}
                </p>

                {/* Frameless Ceremony Times Directly on Cotton Paper */}
                <div className="mt-7 grid grid-cols-2 gap-4 pt-1">
                  <div>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#5B6857]"
                    >
                      {vuQuyEvent?.title || 'LỄ VU QUY'}
                    </p>
                    <p className="mt-1 text-[11px] text-[#52564F]">
                      {vuQuyTime} • {dateParts.weekdayUpper}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-[19px] font-semibold tracking-[0.08em] text-[#1E201D]"
                    >
                      {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                    </p>
                  </div>

                  <div>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#5B6857]"
                    >
                      {thanhHonEvent?.title || 'LỄ THÀNH HÔN'}
                    </p>
                    <p className="mt-1 text-[11px] text-[#52564F]">
                      {thanhHonTime} • {dateParts.weekdayUpper}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 text-[19px] font-semibold tracking-[0.08em] text-[#1E201D]"
                    >
                      {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                    </p>
                  </div>
                </div>
              </section>
            </PaperReveal>
          )}

          <MinimalStationeryDivider />

          {/* --------------------------------------------------------------------
              ZONE 3: NGÀY TRỌNG ĐẠI, ĐẾM NGƯỢC & LỊCH THÁNG KHÔNG KHUNG
              (100% Frameless — ZERO calendar border box, ZERO countdown boxes!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <PaperReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-8 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5B6857]"
                >
                  SAVE THE DATE
                </p>

                {/* Open-Air Twin-Hairline Date Focal Block */}
                <div
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mx-auto mt-4 flex max-w-[276px] items-center justify-center gap-3 text-[#1E201D]"
                >
                  <span className="flex-1 border-y border-[#2E312D]/45 py-1 text-[11px] font-medium uppercase tracking-[0.12em]">
                    {banquetTime}
                  </span>
                  <span className="px-1 text-[34px] font-bold leading-none tracking-[0.04em]">
                    {dateParts.dayPadded}.{dateParts.monthPadded}
                  </span>
                  <span className="flex-1 border-y border-[#2E312D]/45 py-1 text-[11px] font-medium uppercase tracking-[0.12em]">
                    NĂM {dateParts.year}
                  </span>
                </div>

                {card.lunarDateDisplay && (
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-2 text-[12.5px] italic text-[#5B5F58]"
                  >
                    ({card.lunarDateDisplay})
                  </p>
                )}

                {/* Open-Air Reception Times (Zero Boxes!) */}
                <div className="mx-auto mt-5 flex max-w-[220px] items-center justify-center gap-8">
                  <div>
                    <span className="block text-[9.5px] uppercase tracking-[0.2em] text-[#5B6857]">
                      ĐÓN KHÁCH
                    </span>
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 block text-[20px] font-semibold text-[#1E201D]"
                    >
                      {banquetTime}
                    </span>
                  </div>
                  <span className="h-5 w-px bg-[#2E312D]/25" />
                  <div>
                    <span className="block text-[9.5px] uppercase tracking-[0.2em] text-[#5B6857]">
                      KHAI TIỆC
                    </span>
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-0.5 block text-[20px] font-semibold text-[#1E201D]"
                    >
                      {khaiTiecTime}
                    </span>
                  </div>
                </div>

                {/* FRAMELESS OPEN-AIR COUNTDOWN DIRECTLY ON MATTE PAPER */}
                <div className="mx-auto mt-7 flex max-w-[320px] items-baseline justify-center gap-3">
                  {(
                    [
                      { val: String(countdown.days).padStart(2, '0'), label: 'Ngày' },
                      { val: String(countdown.hours).padStart(2, '0'), label: 'Giờ' },
                      { val: String(countdown.minutes).padStart(2, '0'), label: 'Phút' },
                      { val: String(countdown.seconds).padStart(2, '0'), label: 'Giây' },
                    ] as const
                  ).map((u, idx) => (
                    <React.Fragment key={u.label}>
                      {idx > 0 && (
                        <span className="-translate-y-3 text-xs text-[#2E312D]/40">·</span>
                      )}
                      <div className="flex min-w-[54px] flex-col items-center">
                        <span
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[34px] font-medium leading-none tabular-nums text-[#1E201D]"
                        >
                          {u.val}
                        </span>
                        <span className="mt-1.5 text-[9.5px] uppercase tracking-[0.2em] text-[#5B6857]">
                          {u.label}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                {/* FRAMELESS MONTHLY CALENDAR DIRECTLY ON MATTE PAPER (ZERO OUTER BORDER BOX!) */}
                <div className="mx-auto mt-9 max-w-[276px]">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[15px] font-semibold uppercase tracking-[0.22em] text-[#1E201D]"
                  >
                    THÁNG {dateParts.monthPadded} / {dateParts.year}
                  </p>

                  <div className="mt-3 grid grid-cols-7 border-b border-[#2E312D]/25 pb-2 text-[9.5px] font-semibold tracking-[0.14em] text-[#5B6857]">
                    {WEEKDAYS_VI.map((wd) => (
                      <div key={wd}>{wd}</div>
                    ))}
                  </div>

                  <div className="mt-2.5 grid grid-cols-7 gap-y-2 text-[12px]">
                    {dateParts.cells.map((dayNum, idx) => {
                      if (!dayNum) return <div key={`empty-${idx}`} />;
                      const isWeddingDay = dayNum === dateParts.day;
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
                            isEditing && onCalendarDateChange
                              ? 'cursor-pointer hover:bg-black/5'
                              : 'cursor-default'
                          }`}
                        >
                          {isWeddingDay ? (
                            <span className="relative flex items-center justify-center">
                              <Heart className="h-7 w-7 fill-[#5B6857] text-[#5B6857]" />
                              <span className="absolute text-[10px] font-bold text-[#FAF8F3]">
                                {dayNum}
                              </span>
                            </span>
                          ) : (
                            <span
                              style={{ fontFamily: resolvedHeadingFont }}
                              className="text-[14px] text-[#2A2D28]"
                            >
                              {dayNum}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Minimalist Actions Directly on Paper */}
                <div className="mt-6 flex flex-col items-center gap-3">
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(calendarPayload, card.slug || 'ngay-cuoi')}
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="cursor-pointer border-b border-[#2E312D]/45 pb-0.5 text-[13px] tracking-wider text-[#2A2D28] transition hover:border-[#1E201D] hover:text-black"
                  >
                    Lưu ngày cưới vào lịch (.ics)
                  </button>

                  <button
                    type="button"
                    onClick={scrollToGuestbook}
                    className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full bg-[#242723] px-7 py-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FAF8F3] shadow-xs transition hover:bg-[#3A3F38] active:scale-97"
                  >
                    Xác nhận tham dự
                  </button>
                </div>
              </section>
            </PaperReveal>
          )}

          <MinimalStationeryDivider />

          {/* --------------------------------------------------------------------
              ZONE 4: ALBUM KHOẢNH KHẮC (OPEN-AIR 3:4 PORTRAIT COVERFLOW ON PAPER)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <PaperReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section
                onMouseEnter={() => setAlbumPaused(true)}
                onMouseLeave={() => setAlbumPaused(false)}
                className="relative overflow-hidden py-8 text-center"
              >
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5B6857]"
                >
                  OUR MOMENTS
                </p>
                <h2
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1 text-[24px] font-semibold tracking-[0.06em] text-[#1E201D]"
                >
                  Album Ảnh Cưới
                </h2>

                {hasCustomGalleryDesign ? (
                  <div className="mt-4 px-4">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-no-lua-trang-co-hoa-toi-gian"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(card.themeId, 'vn-no-lua-trang-co-hoa-toi-gian')}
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
                      className="relative mx-auto mt-5 flex h-[326px] w-full items-center justify-center overflow-hidden sm:h-[344px]"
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
                        const opacity = offset === 0 ? 1 : absOff === 1 ? 0.82 : 0.48;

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
                                'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease-out',
                              willChange: 'transform, opacity',
                            }}
                            className={`group absolute aspect-[3/4] w-[206px] cursor-pointer overflow-hidden bg-[#E2DFD7] sm:w-[220px] ${
                              offset === 0
                                ? 'rounded-[6px] shadow-[0_22px_44px_-14px_rgba(32,34,30,0.34)]'
                                : 'rounded-[4px] shadow-sm'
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
                        {galleryPhotos.map((_, idx) => {
                          const active = idx === activeSlide;
                          return (
                            <button
                              key={idx}
                              type="button"
                              data-studio-ignore="true"
                              onClick={() => setActiveSlide(idx)}
                              aria-label={`Chuyển tới ảnh ${idx + 1}`}
                              className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                                active
                                  ? 'w-5 bg-[#242723]'
                                  : 'w-1.5 bg-[#242723]/25 hover:bg-[#242723]/55'
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </section>
            </PaperReveal>
          )}

          <MinimalStationeryDivider />

          {/* --------------------------------------------------------------------
              ZONE 5: LỊCH TRÌNH NGÀY CƯỚI KHÔNG KHUNG (HAIRLINE INK THREAD)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <PaperReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-8">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-center text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5B6857]"
                >
                  TIMELINE
                </p>
                <h2
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1 text-center text-[24px] font-semibold tracking-[0.06em] text-[#1E201D]"
                >
                  Lịch Trình Ngày Cưới
                </h2>

                <div className="relative mx-auto mt-8 max-w-[330px]">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-[118px] top-3 w-px bg-[#2E312D]/25"
                  />

                  <div className="space-y-6">
                    {timelineItems.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="relative grid grid-cols-[102px_32px_1fr] items-center"
                      >
                        <div className="flex items-center justify-end gap-2 pr-1">
                          <MinimalInkScheduleIcon index={idx} />
                          <span
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[14.5px] font-semibold tracking-wider text-[#242723]"
                          >
                            {item.time}
                          </span>
                        </div>

                        <div className="flex justify-center">
                          <span className="z-10 h-2 w-2 rounded-full border border-[#5B6857] bg-[#ECE9E2]" />
                        </div>

                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="pl-1 text-left text-[15px] font-medium leading-snug text-[#2A2D28]"
                        >
                          {item.title}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </PaperReveal>
          )}

          <MinimalStationeryDivider />

          {/* --------------------------------------------------------------------
              ZONE 6: ĐỊA ĐIỂM TỔ CHỨC, CHỈ ĐƯỜNG & DRESS CODE TRỰC TIẾP TRÊN GIẤY
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <PaperReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-8 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5B6857]"
                >
                  ĐỊA ĐIỂM TỔ CHỨC
                </p>
                <h2
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-2.5 text-[18px] font-semibold uppercase tracking-[0.08em] text-[#1E201D]"
                >
                  {venueNameDisplay}
                </h2>
                <p className="mx-auto mt-1.5 max-w-[300px] text-[12px] leading-relaxed text-[#52564F]">
                  {venueAddressDisplay}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={safeExternalMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#242723] px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#FAF8F3] shadow-xs transition hover:bg-[#3A3F38]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Mở Google Maps Chỉ Đường</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setInlineMapOpen((v) => !v)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#2E312D]/35 px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#2A2D28] transition hover:border-[#1E201D]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{inlineMapOpen ? 'Thu gọn bản đồ' : 'Xem bản đồ tại đây'}</span>
                  </button>
                </div>

                {inlineMapOpen && (
                  <div className="relative mx-auto mt-5 aspect-[4/3] max-w-[356px] overflow-hidden rounded-[8px] border border-[#2E312D]/20 shadow-md">
                    <iframe
                      title={`Bản đồ ${venueNameDisplay}`}
                      src={embedMapSrc}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-full w-full border-0"
                    />
                    <a
                      href={safeExternalMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#242723]/90 px-3 py-1 text-[10px] font-semibold text-white backdrop-blur-xs"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Mở rộng</span>
                    </a>
                  </div>
                )}

                {/* Open-Air Minimalist Dress Code Swatches */}
                <div className="mt-10">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5B6857]"
                  >
                    DRESS CODE
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[13px] italic text-[#52564F]"
                  >
                    Gợi ý sắc màu trang phục thanh lịch
                  </p>

                  <div className="mt-4 flex items-center justify-center gap-5">
                    {dressCodeColors.map((sw) => (
                      <span
                        key={sw.hex}
                        title={sw.label}
                        style={{ backgroundColor: sw.hex }}
                        className="h-9 w-9 rounded-full border border-white shadow-sm ring-1 ring-[#2E312D]/20"
                      />
                    ))}
                  </div>
                </div>
              </section>
            </PaperReveal>
          )}

          <MinimalStationeryDivider />

          {/* --------------------------------------------------------------------
              ZONE 7: SỔ LƯU BÚT & XÁC NHẬN THAM DỰ KHÔNG KHUNG
              (Dotted / Hairline stationery inputs directly on matte dove-ivory paper!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <div ref={guestbookSectionRef}>
              <PaperReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-8">
                  <div className="mx-auto max-w-[348px]">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-center text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5B6857]"
                    >
                      RSVP &amp; GUESTBOOK
                    </p>
                    <h2
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1 text-center text-[24px] font-semibold tracking-[0.06em] text-[#1E201D]"
                    >
                      Sổ Lưu Bút &amp; Xác Nhận
                    </h2>

                    <form onSubmit={handleSubmitGuestbook} className="mt-6 space-y-4">
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tên của bạn *"
                        className="w-full border-0 border-b border-dotted border-[#2E312D]/55 bg-transparent px-1 py-2.5 text-[13px] text-[#1E201D] placeholder:text-[#7A7D75] focus:border-solid focus:border-[#1E201D] focus:outline-none"
                      />

                      <textarea
                        rows={2}
                        maxLength={600}
                        value={rsvpWish}
                        onChange={(e) => setRsvpWish(e.target.value)}
                        placeholder="Viết đôi lời chúc phúc gửi tới cô dâu & chú rể..."
                        className="w-full resize-none border-0 border-b border-dotted border-[#2E312D]/55 bg-transparent px-1 py-2 text-[13px] text-[#1E201D] placeholder:text-[#7A7D75] focus:border-solid focus:border-[#1E201D] focus:outline-none"
                      />

                      {showRsvpOptions && (
                        <div className="space-y-3 pt-1 text-[11.5px]">
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setRsvpStatus('attending')}
                              className={`min-h-[38px] cursor-pointer rounded-full border px-3 py-1 font-medium transition ${
                                rsvpStatus === 'attending'
                                  ? 'border-[#242723] bg-[#242723] text-[#FAF8F3]'
                                  : 'border-[#2E312D]/35 bg-transparent text-[#2A2D28]'
                              }`}
                            >
                              Sẽ tham dự
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpStatus('declined')}
                              className={`min-h-[38px] cursor-pointer rounded-full border px-3 py-1 font-medium transition ${
                                rsvpStatus === 'declined'
                                  ? 'border-[#242723] bg-[#242723] text-[#FAF8F3]'
                                  : 'border-[#2E312D]/35 bg-transparent text-[#2A2D28]'
                              }`}
                            >
                              Rất tiếc bận việc
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <select
                              value={rsvpSide}
                              onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                              className="border-0 border-b border-dotted border-[#2E312D]/55 bg-[#ECE9E2] py-2 text-[12px] text-[#1E201D] focus:outline-none"
                            >
                              <option value="groom">Khách Nhà Trai</option>
                              <option value="bride">Khách Nhà Gái</option>
                            </select>
                            {rsvpStatus === 'attending' ? (
                              <input
                                type="number"
                                min={1}
                                max={20}
                                value={rsvpCount}
                                onChange={(e) =>
                                  setRsvpCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))
                                }
                                placeholder="Số người"
                                className="border-0 border-b border-dotted border-[#2E312D]/55 bg-transparent py-2 text-[12px] text-[#1E201D] focus:outline-none"
                              />
                            ) : (
                              <input
                                type="tel"
                                maxLength={25}
                                value={rsvpPhone}
                                onChange={(e) => setRsvpPhone(e.target.value)}
                                placeholder="Số điện thoại"
                                className="border-0 border-b border-dotted border-[#2E312D]/55 bg-transparent py-2 text-[12px] text-[#1E201D] focus:outline-none"
                              />
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={() => setShowRsvpOptions((v) => !v)}
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-[11px] text-[#5B6857] transition hover:text-[#1E201D]"
                        >
                          <PenLine className="h-3.5 w-3.5" />
                          <span>{showRsvpOptions ? 'Ẩn tùy chọn tham dự' : 'Chọn tham dự / số khách'}</span>
                        </button>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full bg-[#242723] px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#FAF8F3] shadow-xs transition hover:bg-[#3A3F38] disabled:opacity-60"
                        >
                          {submitting ? 'Đang gửi...' : 'Gửi Lời Chúc'}
                        </button>
                      </div>

                      {submitError && (
                        <p className="text-center text-[11.5px] text-rose-700">{submitError}</p>
                      )}
                      {submitSuccess && (
                        <p className="flex items-center justify-center gap-1.5 text-center text-[11.5px] text-[#4C5C47]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          <span>Cảm ơn bạn đã gửi lời chúc phúc tới hai vợ chồng!</span>
                        </p>
                      )}
                    </form>

                    {/* Open-Air Hairline Guestbook Wishes Directly on Cotton Paper */}
                    {wishes.length > 0 && (
                      <div className="mt-8 max-h-64 space-y-3.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 15).map((w) => (
                          <div
                            key={w.id}
                            className="border-b border-[#2E312D]/15 pb-3 text-left last:border-b-0"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span
                                style={{ fontFamily: resolvedHeadingFont }}
                                className="text-[14.5px] font-semibold text-[#1E201D]"
                              >
                                {w.authorName}
                              </span>
                              <span className="text-[9.5px] text-[#6E726A]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12px] leading-relaxed text-[#3F433C]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </PaperReveal>
            </div>
          )}

          <MinimalStationeryDivider />

          {/* --------------------------------------------------------------------
              ZONE 8: ĐÔI PHONG BAO GIẤY KEM NƠ LỤA TRẮNG (GIẤU MÃ VIETQR) & CHÂN TRANG
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <PaperReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 pb-8 pt-8 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5B6857]"
                >
                  HỘP QUÀ MỪNG CƯỚI
                </p>
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mx-auto mt-1.5 max-w-[280px] text-[13px] italic text-[#52564F]"
                >
                  Chạm nhẹ vào đôi phong bao giấy kem buộc nơ trắng để gửi quà mừng tới cô dâu &amp; chú rể
                </p>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  aria-label="Mở phong bao giấy kem mừng cưới VietQR"
                  className="group relative mx-auto mt-4 block w-64 cursor-pointer transition-transform duration-500 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5B6857]"
                >
                  <img
                    src={IVORY_GIFTS_ART}
                    alt="Đôi phong bao giấy kem buộc nơ lụa trắng mừng cưới"
                    className="mx-auto h-auto w-full object-contain transition duration-500 group-hover:scale-[1.03]"
                  />
                </button>

                {/* Minimalist Closing Signature Directly on Matte Dove-Ivory Paper */}
                <div className="mt-10 flex flex-col items-center pt-2">
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-[32px] leading-tight text-[#5B6857]"
                  >
                    Thank you
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[17px] font-semibold uppercase tracking-[0.16em] text-[#1E201D]"
                  >
                    {groomShort} &amp; {brideShort}
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[11px] tracking-[0.24em] text-[#5B6857]"
                  >
                    {dateParts.dayPadded} . {dateParts.monthPadded} . {dateParts.year}
                  </p>

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={handleReplayEnvelope}
                      className="mt-6 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b border-[#2E312D]/35 pb-0.5 text-[10.5px] uppercase tracking-[0.2em] text-[#4C5048] transition hover:border-[#1E201D] hover:text-[#1E201D]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Xem lại mở nơ thiệp</span>
                    </button>
                  )}

                  {shouldShowWatermark(card) && (
                    <p className="mt-4 text-[10px] tracking-[0.16em] text-[#5B6857]/80">
                      Thiết kế bởi Thiệp 2T • thiep2t.id.vn
                    </p>
                  )}
                </div>
              </section>
            </PaperReveal>
          )}
        </main>

        {/* FLOATING CONTROLS: AUTO-SCROLL & MUSIC */}
        {isOpen && !isPreview && (
          <div
            className={`${
              isMobileFrame
                ? 'sticky bottom-3 ml-auto mr-3 w-fit'
                : 'fixed bottom-[max(1.25rem,calc(0.75rem+env(safe-area-inset-bottom)))] right-4'
            } z-40 flex flex-col items-end gap-2`}
          >
            {(card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && !isEditing && (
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
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#2E312D]/25 bg-white/88 text-[#242723] shadow-[0_8px_22px_rgba(32,34,30,0.16)] backdrop-blur-md transition hover:scale-105 active:scale-95"
              >
                {isMusicPlaying ? (
                  <Music className="h-4 w-4 animate-spin text-[#5B6857] [animation-duration:5s]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#7D8078]" />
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

        {/* Concealed VietQR Gift Modal */}
        <Suspense fallback={null}>
          {giftModalOpen && (
            <DigitalGiftModal
              isOpen={giftModalOpen}
              onClose={() => setGiftModalOpen(false)}
              bankGroom={card.bankGroom}
              bankBride={card.bankBride}
              groomShortName={groomShort}
              brideShortName={brideShort}
              themeId="modern-ivory"
            />
          )}
        </Suspense>

        {/* Fullscreen Photo Lightbox */}
        {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/90 p-4"
          >
            <button
              type="button"
              aria-label="Đóng ảnh"
              onClick={() => setLightboxIdx(null)}
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            {galleryPhotos.length > 1 && (
              <button
                type="button"
                aria-label="Ảnh trước"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length);
                }}
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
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
                aria-label="Ảnh tiếp theo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length);
                }}
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
