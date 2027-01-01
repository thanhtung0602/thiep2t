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

export interface PeachAnemoneHexagonCardViewProps {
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

/** Bespoke fine-art & sculptural flat-lay transparent WebP assets */
const PEACH_PAPER_BG = '/images/vn-wedding/peach-apricot-cotton-bg.webp';
const PEACH_TULIP_STEM = '/images/vn-wedding/peach-tulip-stem-accent.webp';
const PEACH_COUPLE_BANNER = '/images/vn-wedding/peach-anemone-couple-banner.webp';
const PEACH_SEAL_CLUSTER = '/images/vn-wedding/peach-anemone-seal-cluster.webp';
const PEACH_GIFT_ENVELOPES = '/images/vn-wedding/peach-anemone-gift-envelopes.webp';

const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-garden-sunlight.webp';
const DEFAULT_GALLERY_FALLBACK = [
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
  '/images/vn-wedding/bride-gown-garden.webp',
];

const PEACH_DEFAULT_SCHEDULE: NonNullable<WeddingCardData['timeline']> = [
  { id: 'pa-1', time: '08:30', title: 'Lễ Thành Hôn Tại Tư Gia' },
  { id: 'pa-2', time: '18:00', title: 'Đón Khách & Chụp Ảnh Lưu Niệm' },
  { id: 'pa-3', time: '19:00', title: 'Khai Tiệc & Nghi Thức Nâng Ly' },
  { id: 'pa-4', time: '20:15', title: 'Giao Lưu Âm Nhạc & Tung Hoa Cưới' },
];

const PEACH_DRESSCODE_SWATCHES = [
  { hex: '#F3B29E', label: 'Hồng Đào' },
  { hex: '#FFF8F4', label: 'Kem Sữa' },
  { hex: '#C79A73', label: 'Nâu Cát Ấm' },
  { hex: '#C23F42', label: 'Đỏ San Hô' },
] as const;

/** 14 delicate translucent apricot petals & golden sparkles drifting along outer edges on unseal (never covering center text) */
const PEACH_OPEN_PETALS: ReadonlyArray<{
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
  { dx: -152, dy: -118, rot: -48, w: 13, h: 8.5, delayMs: 15, durMs: 1480, color: '#F5B59F' },
  { dx: 154, dy: -110, rot: 54, w: 12.5, h: 8, delayMs: 40, durMs: 1540, color: '#FAD4C5' },
  { dx: -168, dy: -20, rot: -78, w: 11.5, h: 7.5, delayMs: 70, durMs: 1600, color: '#FFFFFF' },
  { dx: 170, dy: -14, rot: 72, w: 12, h: 8, delayMs: 60, durMs: 1580, color: '#F2A68F' },
  { dx: -146, dy: 86, rot: -120, w: 11.5, h: 7.5, delayMs: 100, durMs: 1640, color: '#F9CFC0' },
  { dx: 148, dy: 82, rot: 124, w: 12, h: 7.5, delayMs: 90, durMs: 1620, color: '#FFFFFF' },
  { dx: -116, dy: -158, rot: -32, w: 10, h: 6.5, delayMs: 115, durMs: 1680, color: '#F4AE97' },
  { dx: 120, dy: -152, rot: 34, w: 10, h: 6.5, delayMs: 135, durMs: 1700, color: '#FCE2D7' },
  { dx: -136, dy: -134, rot: -64, w: 6, h: 6, delayMs: 35, durMs: 1400, color: '#D7A15E', isSparkle: true },
  { dx: 140, dy: -128, rot: 66, w: 5.5, h: 5.5, delayMs: 70, durMs: 1440, color: '#C68A4B', isSparkle: true },
  { dx: -156, dy: 38, rot: -92, w: 10, h: 6.5, delayMs: 150, durMs: 1720, color: '#FAD5C7' },
  { dx: 160, dy: 42, rot: 96, w: 10, h: 6.5, delayMs: 145, durMs: 1710, color: '#F2A894' },
  { dx: -118, dy: 128, rot: -42, w: 5.5, h: 5.5, delayMs: 100, durMs: 1460, color: '#D7A15E', isSparkle: true },
  { dx: 122, dy: 124, rot: 46, w: 5.5, h: 5.5, delayMs: 125, durMs: 1480, color: '#C68A4B', isSparkle: true },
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

/** Twin Golden Interlocking Wedding Rings Crest (Crowning Top of Elongated Hexagon — Matches HHY-C9275 1:1!) */
const GoldenWeddingRingsCrest: React.FC<{ className?: string }> = ({ className = 'h-7 w-12' }) => (
  <svg viewBox="0 0 64 36" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
    <defs>
      <linearGradient id="peachGoldRing" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E9C786" />
        <stop offset="48%" stopColor="#C89348" />
        <stop offset="100%" stopColor="#E4BD76" />
      </linearGradient>
    </defs>
    <circle cx="25" cy="21" r="10.5" stroke="url(#peachGoldRing)" strokeWidth="2.1" />
    <circle cx="39" cy="21" r="10.5" stroke="url(#peachGoldRing)" strokeWidth="2.1" />
    {/* Tiny diamond stone on left ring */}
    <polygon points="25,6 28.6,9.5 25,12.5 21.4,9.5" fill="#FFFDF8" stroke="#C89348" strokeWidth="1.2" />
    <path d="M18 7.5 L19.8 8.8 M32 7.5 L30.2 8.8 M25 2.5 L25 4.2" stroke="#D7A15E" strokeWidth="1" strokeLinecap="round" />
  </svg>
);

/** Minimalist Warm Apricot & Golden Botanical Sprig Divider (Directly on #FCEAE2 Paper) */
const PeachBotanicalDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none mx-auto flex max-w-[240px] items-center justify-center gap-3 py-2.5 ${className}`}
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#D7A994]/65 to-[#CE967F]" />
    <svg viewBox="0 0 46 18" fill="none" className="h-4 w-11 text-[#C23F42]">
      <path
        d="M4 9 C10 5, 16 5, 20 9 C16 13, 10 13, 4 9 Z M42 9 C36 5, 30 5, 26 9 C30 13, 36 13, 42 9 Z"
        stroke="#C68A4B"
        strokeWidth="0.95"
        strokeOpacity="0.85"
      />
      <path
        d="M23 13 C23 13, 19.6 10.6, 19.6 8.3 C19.6 7.1, 20.6 6.2, 21.7 6.2 C22.3 6.2, 22.8 6.6, 23 7.1 C23.2 6.6, 23.7 6.2, 24.3 6.2 C25.4 6.2, 26.4 7.1, 26.4 8.3 C26.4 10.6, 23 13, 23 13 Z"
        fill="currentColor"
        fillOpacity="0.88"
      />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#D7A994]/65 to-[#CE967F]" />
  </div>
);

/** Lightweight GPU Reveal on Scroll */
const PeachReveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
  disabled?: boolean;
  scrollRootRef?: React.RefObject<HTMLDivElement | null>;
}> = ({ children, className = '', delayMs = 0, disabled = false, scrollRootRef }) => {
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

function computeCountdown(targetIso: string): CountdownParts {
  const target = new Date(targetIso).getTime();
  const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds };
}

function parsePeachCalendar(card: WeddingCardData) {
  const featuredEvent = resolveFeaturedWeddingEvent(card.events);
  const fallbackYmd =
    parseVietnameseDateToYmd(featuredEvent?.date || '') ||
    parseVietnameseDateToYmd(card.weddingDateDisplay) ||
    '2027-12-24';
  const fallbackHm = featuredEvent?.time || card.weddingTimeDisplay || '08:30';
  const parsed = extractYmdHmFromIso(card.targetIsoDate, fallbackYmd, fallbackHm);

  const { year, month, day } = parsed;
  const firstWeekdayMon0 = (new Date(year, month - 1, 1).getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < firstWeekdayMon0; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  return {
    year,
    month,
    day,
    dayPadded: String(day).padStart(2, '0'),
    monthPadded: String(month).padStart(2, '0'),
    weekdayVi: parsed.weekdayUpper || 'THỨ SÁU',
    timeShort: parsed.hm || '08:30',
    cells,
  };
}

function getCoverflowOffset(index: number, active: number, total: number): number {
  if (total <= 1) return 0;
  let diff = index - active;
  if (diff > total / 2) diff -= total;
  if (diff < -total / 2) diff += total;
  return diff;
}

export const PeachAnemoneHexagonCardView: React.FC<PeachAnemoneHexagonCardViewProps> = ({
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

  const cardRootRef = useRef<HTMLDivElement | null>(null);
  const guestbookSectionRef = useRef<HTMLDivElement | null>(null);
  const openTimersRef = useRef<number[]>([]);

  const isEditing = Boolean(
    isPreview && (subElementControls?.enabled || blockControls?.enabled || canvasOverlay?.interactive)
  );
  const resolvedSubControls = useMemo<SubElementControls>(
    () =>
      subElementControls || {
        enabled: false,
        selectedSlotId: null,
        overrides: card.customDesign?.subElementOverrides || {},
        onSelect: () => {},
        onUpdate: () => {},
        onReset: () => {},
      },
    [subElementControls, card.customDesign?.subElementOverrides]
  );

  // Auto-sync live text overrides when user edits in Studio
  const autoTextSyncKey = `peach-anemone-hexagon|${card.slug}|${card.groom.fullName}|${card.groom.shortName}|${card.bride.fullName}|${card.bride.shortName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // Fonts
  const customFontId = card.customDesign?.fontFamily;
  const customScriptFontId = card.customDesign?.scriptFontFamily;
  const customBodyFontId = card.customDesign?.bodyFontFamily;
  useEffect(() => {
    ensureCardFontLoaded(customFontId);
    ensureCardFontLoaded(customScriptFontId);
    ensureCardFontLoaded(customBodyFontId);
  }, [customFontId, customScriptFontId, customBodyFontId]);

  const fontScale = card.customDesign?.fontSizeScale ?? 1;
  const resolvedHeadingFont =
    resolveCardFontCss(customFontId) || '"Cormorant Garamond", "Playfair Display", Georgia, serif';
  const resolvedScriptFont =
    resolveCardFontCss(customScriptFontId) || '"Great Vibes", "Dancing Script", cursive';
  const resolvedBodyFont =
    resolveCardFontCss(customBodyFontId) || '"Be Vietnam Pro", ui-sans-serif, system-ui, sans-serif';

  // Envelope state: 4 silky pure-2D zero-jump phases ('sealed' -> 'unsealing' -> 'unveiling' -> 'dissolving' -> 'open')
  const [internalOpen, setInternalOpen] = useState(Boolean(isPreview));
  const isOpen = envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalOpen;
  const [openPhase, setOpenPhase] = useState<'sealed' | 'unsealing' | 'unveiling' | 'dissolving' | 'open'>(
    isOpen ? 'open' : 'sealed'
  );

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      clearOpenTimers();
      setOpenPhase('open');
    } else if (openPhase === 'open') {
      setOpenPhase('sealed');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    if (animationReplayNonce > 0) {
      clearOpenTimers();
      if (envelopeOpenExternal === undefined) setInternalOpen(false);
      onEnvelopeOpenChange?.(false);
      setOpenPhase('sealed');
      if (!isMobileFrame && typeof window !== 'undefined') {
        window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animationReplayNonce]);

  // Strict scroll lock while peach envelope is sealed
  useEffect(() => {
    if (isOpen || isMobileFrame) return;
    if (typeof window === 'undefined' || typeof document === 'undefined') return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    const html = document.documentElement;
    const body = document.body;
    const prevHtmlOverflow = html.style.overflow;
    const prevBodyOverflow = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';

    const prevent = (e: Event) => e.preventDefault();
    const preventKeys = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          ((e.key === ' ' || e.key === 'Space') &&
            target.closest('button, a, [role="button"], input, textarea, select') ||
            target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA')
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
      html.style.overflow = prevHtmlOverflow;
      body.style.overflow = prevBodyOverflow;
      window.removeEventListener('wheel', prevent);
      window.removeEventListener('touchmove', prevent);
      window.removeEventListener('keydown', preventKeys);
    };
  }, [isOpen, isMobileFrame]);

  // Music Engine (iOS Safari user-gesture safe)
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

    // Synchronous user-gesture music start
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
      scrollContainerRef.current.scrollTop = 0;
    }

    if (reducedMotion) {
      setOpenPhase('open');
      setOpenState(true);
      return;
    }

    clearOpenTimers();
    setOpenPhase('unsealing');
    const t1 = window.setTimeout(() => setOpenPhase('unveiling'), 420);
    const t2 = window.setTimeout(() => setOpenPhase('dissolving'), 1760);
    const t3 = window.setTimeout(() => {
      setOpenPhase('open');
      setOpenState(true);
    }, 2080);
    openTimersRef.current = [t1, t2, t3];
  };

  const handleReplayEnvelope = () => {
    clearOpenTimers();
    setOpenState(false);
    setOpenPhase('sealed');
    if (!isMobileFrame && typeof window !== 'undefined') {
      window.scrollTo({ top: 0, left: 0, behavior: 'smooth' });
    } else if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    }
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

  const isDemo = isCatalogDemoCard(card, undefined, isPreview);
  const galleryPhotos = useMemo(() => {
    const raw = (card.gallery || []).filter(Boolean);
    if (raw.length > 0) return raw;
    return isDemo ? DEFAULT_GALLERY_FALLBACK : [];
  }, [card.gallery, isDemo]);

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

  const dateParts = useMemo(() => parsePeachCalendar(card), [card]);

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
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpWishText, setRsvpWishText] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const rsvpSavedRef = useRef(false);

  const effectiveGuestName =
    (guestName || '').trim() ||
    (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');
  const seededGuestNameRef = useRef(effectiveGuestName);

  useEffect(() => {
    if (effectiveGuestName && effectiveGuestName !== seededGuestNameRef.current) {
      seededGuestNameRef.current = effectiveGuestName;
      setRsvpName((prev) => (prev.trim() ? prev : effectiveGuestName));
    }
  }, [effectiveGuestName]);

  const handleSubmitRsvp = async (e: React.FormEvent) => {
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
          guestCount: rsvpStatus === 'attending' ? Math.max(1, rsvpCount) : 0,
          side: rsvpSide,
          note: rsvpWishText.trim(),
        });
        rsvpSavedRef.current = true;
      }
      if (rsvpWishText.trim()) {
        await submitWish({
          slug: card.slug,
          authorName: trimmedName,
          relationship: rsvpSide === 'bride' ? 'Khách nhà gái' : 'Khách nhà trai',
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

  // Resolved names, events & photos (matching HHY-C9275 defaults)
  const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Huỳnh Thị Minh Thy' : 'Cô Dâu');
  const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Minh Thy' : 'Cô Dâu');
  const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Ngô Anh Tuấn' : 'Chú Rể');
  const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Anh Tuấn' : 'Chú Rể');
  const heroPhoto = card.heroPhotoUrl || DEFAULT_HERO_PHOTO;

  const featuredEvent = resolveFeaturedWeddingEvent(card.events);
  const venueNameDisplay = featuredEvent?.venueName || 'Park Royal';
  const venueAddressDisplay =
    featuredEvent?.address || '309B–311 Nguyễn Văn Trỗi, Phường 1, Q. Tân Bình, TP. HCM';
  const venueMapUrl = sanitizeExternalUrl(
    featuredEvent?.mapUrl ||
      `https://maps.google.com/?q=${encodeURIComponent(`${venueNameDisplay} ${venueAddressDisplay}`)}`
  );
  const venueMapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    `${venueNameDisplay} ${venueAddressDisplay}`
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const scheduleItems =
    card.timeline && card.timeline.length > 0 ? card.timeline : PEACH_DEFAULT_SCHEDULE;
  const hiddenSet = new Set(card.customDesign?.hiddenSections || []);

  const hasCustomGalleryDesign = Boolean(
    (card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto') ||
      (card.customDesign?.galleryPhotoShape && card.customDesign.galleryPhotoShape !== 'auto') ||
      (card.customDesign?.galleryTransition && card.customDesign.galleryTransition !== 'auto')
  );

  const renderSection = (key: CardSectionKey, content: React.ReactNode) => {
    if (hiddenSet.has(key)) return null;
    return (
      <InteractiveSectionBlock
        key={key}
        blockId={key}
        label={key.toUpperCase()}
        transform={card.customDesign?.sectionTransforms?.[key]}
        controls={blockControls}
        allowReorder={false}
      >
        {content}
      </InteractiveSectionBlock>
    );
  };

  const handleSaveCalendar = () => {
    downloadIcsFile(
      {
        title: `Lễ Thành Hôn ${brideShort} & ${groomShort}`,
        targetIsoDate: card.targetIsoDate,
        eventTime: featuredEvent?.time || card.weddingTimeDisplay,
        venueName: venueNameDisplay,
        address: venueAddressDisplay,
      },
      card.slug || 'hong-dao-anemone'
    );
  };

  const isUnsealing = openPhase !== 'sealed';
  const isUnveiling = openPhase === 'unveiling' || openPhase === 'dissolving' || openPhase === 'open';
  const isDissolving = openPhase === 'dissolving' || openPhase === 'open';
  const showOpeningOverlay = !isOpen && openPhase !== 'open';

  /** Continuous unbroken sunlit peach-apricot cotton paper canvas (#FCEAE2) */
  const seamlessPeachCanvasStyle: React.CSSProperties = {
    backgroundColor: '#FCEAE2',
    backgroundImage: `url("${PEACH_PAPER_BG}")`,
    backgroundSize: '100% auto',
    backgroundRepeat: 'repeat-y',
    backgroundPosition: 'top center',
  };

  return (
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
        fontFamily: resolvedBodyFont,
        fontSize: `${14 * fontScale}px`,
      }}
      className={`relative w-full overflow-x-clip text-[#3F332E] ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-[#FCEAE2]'
            : 'min-h-full bg-[#FCEAE2]'
          : 'min-h-[100dvh] bg-[#EAD9D1] sm:py-6'
      }`}
    >
      {/* Pure GPU keyframes for silk ribbon shimmer, ambient peach motes, sunlit halo & outer petal drift */}
      <style>{`
        @keyframes peachHaloExpand {
          0% { transform: scale(0.72); opacity: 0.72; }
          100% { transform: scale(2.25); opacity: 0; }
        }
        @keyframes peachPetalFloat {
          0% { transform: translate3d(0, 0, 0) rotate(0deg) scale(0.45); opacity: 0; }
          18% { opacity: 0.9; }
          80% { opacity: 0.72; }
          100% { transform: translate3d(var(--dx), var(--dy), 0) rotate(var(--rot)) scale(1.02); opacity: 0; }
        }
        @keyframes peachSealBreathe {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(0, -2.5px, 0) scale(1.025); }
        }
        @keyframes peachSilkSheen {
          0% { transform: translate3d(-130%, 0, 0) skewX(-20deg); opacity: 0; }
          35% { opacity: 0.65; }
          70% { transform: translate3d(180%, 0, 0) skewX(-20deg); opacity: 0; }
          100% { transform: translate3d(180%, 0, 0) skewX(-20deg); opacity: 0; }
        }
        @keyframes peachMoteDrift {
          0%, 100% { transform: translate3d(0, 0, 0) scale(0.88); opacity: 0.28; }
          50% { transform: translate3d(0, -9px, 0) scale(1.18); opacity: 0.76; }
        }
        @keyframes peachVeilBloom {
          0% { opacity: 0; transform: scale(0.88); }
          38% { opacity: 0.62; transform: scale(1.04); }
          100% { opacity: 0; transform: scale(1.18); }
        }
      `}</style>

      {/* Center Single Continuous Peach-Apricot Invitation Column (ALWAYS constant width & height = 0px expansion/zoom jolt!) */}
      <div
        style={seamlessPeachCanvasStyle}
        className={`relative mx-auto w-full ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[24px] sm:shadow-[0_32px_90px_-24px_rgba(128,68,52,0.26)] sm:ring-1 sm:ring-[#E1C1B3]/55'
        }`}
      >
        <UniversalTextEditLayer
          rootRef={cardRootRef}
          controls={resolvedSubControls}
          syncKey={autoTextSyncKey}
        />

        {/* ======================================================================
            SCENE 0: ZERO-JUMP VIEWPORT-LOCKED 2D VERTICAL PEACH-APRICOT ENVELOPE
            - Locked to fixed viewport aligned pixel-for-pixel over the 440px column
              so the card underneath NEVER resizes, shifts, or zooms when opening!
            - Full h-[100lvh] opaque backdrop on mobile prevents iOS Safari bottom-bar leak.
            - Silky 4-phase choreography: ribbon untie + outer apricot petals ->
              V-flap glides UP + lower pocket glides DOWN + champagne light veil ->
              smooth cross-dissolve -> 0px jolt reveal!
           ====================================================================== */}
        {showOpeningOverlay && (
          <div
            style={{
              opacity: isDissolving ? 0 : 1,
              pointerEvents: isUnveiling ? 'none' : 'auto',
              transition: reducedMotion
                ? 'opacity 200ms ease-out'
                : 'opacity 320ms cubic-bezier(0.22, 1, 0.36, 1)',
              touchAction: 'none',
              overscrollBehavior: 'none',
              willChange: 'opacity',
            }}
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex h-[100dvh] items-stretch justify-center overflow-hidden pb-[env(safe-area-inset-bottom)] sm:h-auto sm:py-6'
            }
          >
            <section
              aria-label="Mở phong bì thiệp cưới Hồng Đào Hoa Anemone"
              onClick={handleOpenEnvelope}
              className={`relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-[24px] sm:shadow-[0_32px_90px_-24px_rgba(128,68,52,0.26)] sm:ring-1 sm:ring-[#E1C1B3]/55'
              }`}
            >
              {/* Soft Sunlit Champagne Veil Transition Sweeping Gently As Flaps Part */}
              {!reducedMotion && isUnveiling && (
                <div
                  aria-hidden="true"
                  style={{
                    background:
                      'radial-gradient(ellipse at 50% 45%, rgba(255,250,242,0.72) 0%, rgba(252,234,226,0.34) 48%, transparent 78%)',
                    animation: 'peachVeilBloom 1320ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                  }}
                  className="pointer-events-none absolute inset-0 z-[5]"
                />
              )}

              {/* LOWER LAYER — FULL LOWER PEACH-APRICOT ENVELOPE POCKET (Glides silkily DOWNWARD +108%) */}
              <div
                style={{
                  backgroundColor: '#FCEAE2',
                  backgroundImage: `linear-gradient(180deg, rgba(246,214,200,0.36) 0%, rgba(252,234,226,0.12) 22%, rgba(248,220,208,0.28) 100%), url("${PEACH_PAPER_BG}")`,
                  backgroundSize: '100% auto',
                  backgroundPosition: 'center bottom',
                  transform: reducedMotion
                    ? 'translate3d(0, 0, 0)'
                    : isUnveiling
                      ? 'translate3d(0, 108%, 0)'
                      : 'translate3d(0, 0, 0)',
                  opacity: isUnveiling ? 0.15 : 1,
                  transition: reducedMotion
                    ? 'opacity 240ms ease-out'
                    : 'transform 1320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 960ms ease-out 260ms',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-x-0 bottom-0 top-[24%] z-10 flex flex-col items-center justify-end overflow-hidden border-t border-[#E6C3B3]/50 shadow-[0_-10px_28px_-14px_rgba(148,74,56,0.18)]"
              >
                {/* Gentle Ambient Sunlit Champagne Dust Motes */}
                {!reducedMotion && (
                  <>
                    <span
                      aria-hidden="true"
                      style={{
                        left: '14%',
                        top: '28%',
                        animation: 'peachMoteDrift 4.8s ease-in-out infinite',
                      }}
                      className="pointer-events-none absolute h-1.5 w-1.5 rounded-full bg-[#D9A762]/75 shadow-[0_0_6px_rgba(217,167,98,0.7)]"
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        right: '16%',
                        top: '36%',
                        animation: 'peachMoteDrift 5.6s ease-in-out 1.2s infinite',
                      }}
                      className="pointer-events-none absolute h-1 w-1 rounded-full bg-[#C23F42]/45"
                    />
                    <span
                      aria-hidden="true"
                      style={{
                        left: '22%',
                        top: '62%',
                        animation: 'peachMoteDrift 5.2s ease-in-out 0.6s infinite',
                      }}
                      className="pointer-events-none absolute h-1 w-1 rounded-full bg-[#D9A762]/65"
                    />
                  </>
                )}

                {/* Minimalist Sculptural Apricot Tulip Stem (Left) & Fine-Line Champagne Starlight Icon (Right) — Zero Wreaths! */}
                <img
                  src={PEACH_TULIP_STEM}
                  alt=""
                  draggable={false}
                  className="pointer-events-none absolute bottom-10 -left-2 w-24 -rotate-[12deg] opacity-92 drop-shadow-[0_8px_14px_rgba(148,74,56,0.16)] sm:bottom-8 sm:w-28"
                />
                <svg
                  viewBox="0 0 84 84"
                  fill="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-14 right-3 h-16 w-16 opacity-85 sm:bottom-10 sm:h-20 sm:w-20"
                >
                  <path
                    d="M46 12 L48.8 24.2 L61 27 L48.8 29.8 L46 42 L43.2 29.8 L31 27 L43.2 24.2 Z"
                    fill="#E4BE80"
                    fillOpacity="0.42"
                    stroke="#C89348"
                    strokeWidth="1"
                  />
                  <path
                    d="M24 44 L25.6 50.4 L32 52 L25.6 53.6 L24 60 L22.4 53.6 L16 52 L22.4 50.4 Z"
                    fill="#D48D7A"
                    fillOpacity="0.45"
                  />
                  <path
                    d="M58 63 C58 63, 50.5 57.6, 50.5 52.8 C50.5 50.3, 52.5 48.5, 54.8 48.5 C56.2 48.5, 57.3 49.3, 58 50.4 C58.7 49.3, 59.8 48.5, 61.2 48.5 C63.5 48.5, 65.5 50.3, 65.5 52.8 C65.5 57.6, 58 63, 58 63 Z"
                    fill="#E7A596"
                    fillOpacity="0.34"
                    stroke="#C23F42"
                    strokeWidth="0.95"
                    strokeOpacity="0.72"
                  />
                  <circle cx="67" cy="20" r="1.8" fill="#C89348" />
                  <circle cx="36" cy="68" r="1.5" fill="#D48D7A" />
                </svg>

                {/* Lower Pocket Typography & Open Button */}
                <div
                  style={{
                    opacity: isUnsealing ? 0 : 1,
                    transform: isUnsealing ? 'translate3d(0, 12px, 0)' : 'translate3d(0, 0, 0)',
                    transition: 'opacity 360ms ease-out, transform 420ms ease-out',
                  }}
                  className="pointer-events-auto relative z-20 flex w-full flex-col items-center px-6 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+5rem))] text-center sm:pb-12"
                >
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#8E5B4E]"
                  >
                    SAVE THE DATE
                  </p>

                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-2 text-[clamp(26px,7.5vw,38px)] leading-[1.16] text-[#C23F42]"
                  >
                    <SmartCoupleNames
                      left={brideShort}
                      sep={<span className="text-[0.68em] text-[#D79680]">&amp;</span>}
                      right={groomShort}
                    />
                  </p>

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1.5 text-[13.5px] font-bold tracking-[0.24em] text-[#5B443C]"
                  >
                    {dateParts.dayPadded} · {dateParts.monthPadded} · {dateParts.year}
                  </p>

                  {/* Filled Personalized Guest Line */}
                  <div className="mt-4 w-full max-w-[252px]">
                    <p className="text-[11px] italic text-[#7B5A50]">
                      Trân trọng kính mời:{' '}
                      <strong
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[13.5px] font-semibold not-italic text-[#3F332E]"
                      >
                        {effectiveGuestName || 'Quý Khách & Gia Đình'}
                      </strong>
                    </p>
                    <div className="mt-1 w-full border-b border-dotted border-[#C99B87]/75" />
                  </div>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenEnvelope();
                    }}
                    className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#C23F42] via-[#CE4E50] to-[#B6363A] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FFF9F7] shadow-[0_12px_28px_-10px_rgba(194,63,66,0.52)] transition duration-300 hover:-translate-y-0.5 hover:brightness-105 active:scale-97"
                  >
                    <span>Chạm Mở Thiệp Hồng Đào</span>
                  </button>
                  <p className="mt-2 text-[9px] uppercase tracking-[0.2em] text-[#9A7163]">
                    Chạm cụm hoa hoặc phong bì để mở thiệp
                  </p>
                </div>
              </div>

              {/* UPPER LAYER — AUTHENTIC POINTED PEACH-APRICOT V-FLAP (Glides silkily UPWARD -108%) */}
              <div
                aria-hidden="true"
                style={{
                  transform: reducedMotion
                    ? 'translate3d(0, 0, 0)'
                    : isUnveiling
                      ? 'translate3d(0, -108%, 0)'
                      : 'translate3d(0, 0, 0)',
                  opacity: isUnveiling ? 0.15 : 1,
                  transition: reducedMotion
                    ? 'opacity 240ms ease-out'
                    : 'transform 1300ms cubic-bezier(0.22, 1, 0.36, 1), opacity 940ms ease-out 260ms',
                  willChange: 'transform, opacity',
                  filter: 'drop-shadow(0 12px 18px rgba(132, 68, 52, 0.16))',
                }}
                className="pointer-events-none absolute inset-x-0 top-0 z-20 h-[44%] min-h-[255px] max-h-[345px] w-full"
              >
                <div
                  style={{
                    clipPath: 'polygon(0 0, 100% 0, 100% 54%, 50% 100%, 0 54%)',
                    backgroundColor: '#FADFD3',
                    backgroundImage: `linear-gradient(180deg, rgba(247,212,197,0.52) 0%, rgba(253,236,228,0.46) 62%, rgba(246,214,199,0.62) 100%), url("${PEACH_PAPER_BG}")`,
                    backgroundSize: '100% auto',
                    backgroundPosition: 'top center',
                  }}
                  className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden pb-12 pt-5"
                >
                  <GoldenWeddingRingsCrest className="mb-1.5 h-6 w-11 opacity-85" />
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[28px] font-semibold tracking-[0.14em] text-[#D48D7A] drop-shadow-[0_1px_0_rgba(255,255,255,0.8)] sm:text-[32px]"
                  >
                    THANK YOU
                  </p>
                  <div className="mt-1 flex items-center gap-2 opacity-75">
                    <span className="h-px w-8 bg-gradient-to-r from-transparent to-[#D48D7A]" />
                    <span className="h-1.5 w-1.5 rotate-45 bg-[#C89348]" />
                    <span className="h-px w-8 bg-gradient-to-l from-transparent to-[#D48D7A]" />
                  </div>
                  <p className="mt-1.5 text-[8.5px] font-semibold uppercase tracking-[0.28em] text-[#9E6B5E]">
                    WEDDING INVITATION
                  </p>
                </div>
              </div>

              {/* TRANSLUCENT BLUSH-PEACH SILK RIBBON BANDS WITH SOFT LIGHT SHEEN (Untie smoothly Left & Right) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 top-[44%] z-25 flex h-9 -translate-y-1/2 items-center overflow-hidden"
              >
                <div
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(243,198,188,0.22) 0%, rgba(249,224,216,0.78) 28%, rgba(235,180,170,0.68) 54%, rgba(251,232,226,0.72) 82%, rgba(232,175,165,0.28) 100%)',
                    transform: isUnsealing ? 'translate3d(-115%, 0, 0)' : 'translate3d(0, 0, 0)',
                    opacity: isUnsealing ? 0 : 0.94,
                    transition: reducedMotion
                      ? 'opacity 200ms ease-out'
                      : 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms ease-out 140ms',
                    willChange: 'transform, opacity',
                  }}
                  className="relative h-[22px] w-1/2 overflow-hidden border-y border-white/55 shadow-[0_3px_10px_rgba(148,74,56,0.12)]"
                >
                  {!reducedMotion && !isUnsealing && (
                    <span
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)',
                        animation: 'peachSilkSheen 4.6s ease-in-out infinite',
                      }}
                      className="absolute inset-y-0 w-1/2"
                    />
                  )}
                </div>
                <div
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(243,198,188,0.22) 0%, rgba(249,224,216,0.78) 28%, rgba(235,180,170,0.68) 54%, rgba(251,232,226,0.72) 82%, rgba(232,175,165,0.28) 100%)',
                    transform: isUnsealing ? 'translate3d(115%, 0, 0)' : 'translate3d(0, 0, 0)',
                    opacity: isUnsealing ? 0 : 0.94,
                    transition: reducedMotion
                      ? 'opacity 200ms ease-out'
                      : 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms ease-out 140ms',
                    willChange: 'transform, opacity',
                  }}
                  className="relative h-[22px] w-1/2 overflow-hidden border-y border-white/55 shadow-[0_3px_10px_rgba(148,74,56,0.12)]"
                >
                  {!reducedMotion && !isUnsealing && (
                    <span
                      style={{
                        background:
                          'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.65) 50%, transparent 100%)',
                        animation: 'peachSilkSheen 4.6s ease-in-out 0.35s infinite',
                      }}
                      className="absolute inset-y-0 w-1/2"
                    />
                  )}
                </div>
              </div>

              {/* INTERACTIVE WATERCOLOR PEACH ROSE & ANEMONE FLORAL SEAL AT V-FLAP TIP */}
              <div
                style={{
                  opacity: isUnveiling ? 0 : 1,
                  transform: isUnveiling
                    ? 'translate3d(0, -20px, 0)'
                    : isUnsealing
                      ? 'translate3d(0, -4px, 0)'
                      : 'translate3d(0, 0, 0)',
                  transition: 'opacity 460ms ease-out, transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-auto absolute left-1/2 top-[44%] z-30 -translate-x-1/2 -translate-y-1/2"
              >
                {/* Soft Sunlit Apricot Glow Halo + Outer Edge Petals on Tap */}
                {!reducedMotion && isUnsealing && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <span
                      style={{
                        background:
                          'radial-gradient(circle, rgba(244,174,151,0.48) 0%, rgba(215,161,94,0.22) 52%, transparent 74%)',
                        animation: 'peachHaloExpand 860ms cubic-bezier(0.22, 1, 0.36, 1) forwards',
                      }}
                      className="absolute h-28 w-28 rounded-full"
                    />
                    {PEACH_OPEN_PETALS.map((p, idx) => (
                      <span
                        key={idx}
                        style={
                          {
                            width: `${p.w}px`,
                            height: `${p.h}px`,
                            backgroundColor: p.color,
                            borderRadius: p.isSparkle ? '50%' : '72% 18% 70% 20%',
                            boxShadow: p.isSparkle
                              ? '0 0 8px rgba(215,161,94,0.85)'
                              : '0 2px 6px rgba(154, 78, 60, 0.16)',
                            '--dx': `${p.dx}px`,
                            '--dy': `${p.dy}px`,
                            '--rot': `${p.rot}deg`,
                            animation: `peachPetalFloat ${p.durMs}ms cubic-bezier(0.22, 1, 0.36, 1) ${p.delayMs}ms forwards`,
                          } as React.CSSProperties
                        }
                        className="absolute"
                      />
                    ))}
                  </div>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEnvelope();
                  }}
                  aria-label="Chạm cụm hoa hồng đào & anemone để mở thiệp cưới"
                  style={{
                    animation:
                      !reducedMotion && !isUnsealing
                        ? 'peachSealBreathe 3.8s ease-in-out infinite'
                        : undefined,
                  }}
                  className="group relative flex w-[180px] cursor-pointer items-center justify-center focus:outline-none sm:w-[198px]"
                >
                  <img
                    src={PEACH_SEAL_CLUSTER}
                    alt=""
                    draggable={false}
                    className="w-full object-contain drop-shadow-[0_10px_18px_rgba(142,68,52,0.24)] transition duration-300 group-hover:scale-[1.04] group-active:scale-97"
                  />
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ======================================================================
            MAIN CONTINUOUS FRAMELESS PEACH-APRICOT INVITATION BODY (#FCEAE2)
            Glides smoothly into view with ZERO scale/zoom jolt as flaps part!
           ====================================================================== */}
        <main
          aria-hidden={!isOpen}
          style={{
            opacity: isOpen || isUnveiling ? 1 : 0,
            transform:
              reducedMotion || isOpen || isUnveiling
                ? 'translate3d(0, 0, 0)'
                : 'translate3d(0, 14px, 0)',
            transition: reducedMotion
              ? 'none'
              : 'opacity 1050ms cubic-bezier(0.22, 1, 0.36, 1), transform 1150ms cubic-bezier(0.22, 1, 0.36, 1)',
            willChange: isOpen ? 'auto' : 'opacity, transform',
          }}
          className={`relative z-10 pb-24 ${
            !isOpen && !isUnveiling
              ? 'pointer-events-none invisible select-none'
              : !isOpen
                ? 'pointer-events-none select-none'
                : 'visible'
          }`}
        >
          {/* --------------------------------------------------------------------
              ZONE 1: ICONIC ELONGATED HEXAGON FRAME, "Save the Date" & BRIDAL PENNANT
              Faithfully recreates BOTH the front hexagon card AND bridal couple pennant of HHY-C9275!
             -------------------------------------------------------------------- */}
          <section className="relative overflow-hidden px-4 pb-6 pt-7 text-center">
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

            {/* Elongated Geometric Hexagon Badge + Sculptural Apricot Tulip & Champagne Starlight Icons */}
            <div className="relative mx-auto flex min-h-[470px] max-w-[392px] flex-col items-center justify-center px-7 pb-14 pt-14">
              {/* Top-Right Crisp Champagne-Gold Starlight & Twin Heart Filigree Icon (Zero Corner Wreath!) */}
              <svg
                viewBox="0 0 96 96"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute right-2 top-3 z-25 h-20 w-20 opacity-92 sm:right-3 sm:h-24 sm:w-24"
              >
                <path
                  d="M58 14 L61.2 28.8 L76 32 L61.2 35.2 L58 50 L54.8 35.2 L40 32 L54.8 28.8 Z"
                  fill="#E8C588"
                  fillOpacity="0.46"
                  stroke="#C89348"
                  strokeWidth="1.05"
                />
                <path
                  d="M32 18 L33.8 24.2 L40 26 L33.8 27.8 L32 34 L30.2 27.8 L24 26 L30.2 24.2 Z"
                  fill="#E4A394"
                  fillOpacity="0.52"
                />
                <path
                  d="M72 68 C72 68, 63.5 61.8, 63.5 56.2 C63.5 53.3, 65.8 51.2, 68.4 51.2 C70 51.2, 71.2 52.1, 72 53.3 C72.8 52.1, 74 51.2, 75.6 51.2 C78.2 51.2, 80.5 53.3, 80.5 56.2 C80.5 61.8, 72 68, 72 68 Z"
                  fill="#F1B7A7"
                  fillOpacity="0.38"
                  stroke="#C23F42"
                  strokeWidth="1"
                  strokeOpacity="0.72"
                />
                <circle cx="82" cy="22" r="2" fill="#C89348" />
                <circle cx="48" cy="54" r="1.5" fill="#D48D7A" />
                <circle cx="84" cy="45" r="1.4" fill="#C89348" fillOpacity="0.8" />
              </svg>

              {/* Elongated Hexagon Double Hairline Frame SVG (Directly on #FCEAE2 Paper) */}
              <svg
                viewBox="0 0 360 450"
                fill="none"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-15 h-full w-full"
              >
                {/* Soft sunlit porcelain veil inside hexagon letting peach texture breathe softly */}
                <polygon
                  points="180,16 330,104 330,346 180,434 30,346 30,104"
                  fill="rgba(255, 253, 250, 0.56)"
                  stroke="#D9B4A1"
                  strokeWidth="1.4"
                />
                <polygon
                  points="180,25 321,109 321,341 180,425 39,341 39,109"
                  stroke="#E5C8B8"
                  strokeWidth="0.9"
                />
              </svg>

              {/* Bottom-Left Sculptural Pastel Apricot Tulip & Ivory Sweet-Pea Stem Tied with Champagne Thread */}
              <img
                src={PEACH_TULIP_STEM}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute -bottom-3 left-0 z-25 w-[108px] -rotate-[12deg] drop-shadow-[0_10px_18px_rgba(148,74,56,0.18)] sm:left-1 sm:w-[122px]"
              />

              {/* Center Typography Inside Hexagon */}
              <div className="relative z-30 flex w-full flex-col items-center px-3">
                <GoldenWeddingRingsCrest className="mb-1 h-7 w-12" />

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[31px] leading-none text-[#4A3C37] sm:text-[34px]"
                >
                  Save the Date
                </p>

                <h1
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-3 whitespace-nowrap px-2 text-[clamp(30px,8.5vw,44px)] font-normal leading-[1.12] text-[#C23F42]"
                >
                  {brideShort}
                </h1>
                <Heart
                  aria-hidden="true"
                  className="my-0.5 h-3.5 w-3.5 fill-[#C23F42] text-[#C23F42]"
                />
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="whitespace-nowrap px-2 text-[clamp(30px,8.5vw,44px)] font-normal leading-[1.12] text-[#C23F42]"
                >
                  {groomShort}
                </p>

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-2.5 text-[15px] font-bold tracking-[0.22em] text-[#5B443C]"
                >
                  {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                </p>

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-3 text-[11px] font-bold uppercase tracking-[0.24em] text-[#4E3D37]"
                >
                  TRÂN TRỌNG KÍNH MỜI
                </p>

                {/* Filled Personalized "Kính Mời" Line (Never left blank!) */}
                <div className="mt-2 w-full max-w-[210px] text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[14.5px] font-bold text-[#C23F42]"
                  >
                    {effectiveGuestName || 'Quý Khách & Gia Đình'}
                  </p>
                  <div className="mx-auto mt-1 w-full border-b border-dotted border-[#C49682]" />
                </div>
              </div>
            </div>

            {/* Hanging Wedding Invitation Pennant + Custom Watercolor Vietnamese Bridal Couple (HHY-C9275 Top-Right) */}
            <div className="relative mx-auto mt-3 max-w-[300px] pt-2">
              <div className="relative mx-auto flex flex-col items-center">
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[32px] leading-none text-[#3F332E]"
                >
                  Wedding
                </p>
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="-mt-0.5 text-[9.5px] font-bold uppercase tracking-[0.32em] text-[#8E5E50]"
                >
                  INVITATION
                </p>

                <img
                  src={PEACH_COUPLE_BANNER}
                  alt="Minh họa cô dâu chú rể cầm hoa hồng đào & anemone"
                  className="mt-2 w-[212px] object-contain drop-shadow-[0_10px_18px_rgba(148,74,56,0.12)] sm:w-[228px]"
                />
              </div>
            </div>

            {/* Open-Air Real Couple Portrait Directly on Peach Paper (Editable in Studio) */}
            <div className="relative mx-auto mt-6 max-w-[294px]">
              <img
                src={PEACH_SEAL_CLUSTER}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute -top-6 left-1/2 z-30 w-36 -translate-x-1/2 drop-shadow-[0_4px_10px_rgba(148,74,56,0.18)]"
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
                className="group relative aspect-[3/3.85] w-full cursor-pointer overflow-hidden rounded-t-[150px] rounded-b-[14px] border border-[#D9B4A1] p-1.5 shadow-[0_20px_44px_-18px_rgba(148,74,56,0.28)]"
              >
                <div className="h-full w-full overflow-hidden rounded-t-[142px] rounded-b-[10px] bg-[#F7DDD1]">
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

          <PeachBotanicalDivider />

          {/* --------------------------------------------------------------------
              ZONE 2: GIA ĐÌNH HAI BÊN, SONG HỶ & NGÀY LỄ (Matches HHY-C9275 Inner Spread 1:1!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 py-7 text-center">
                {/* Two Balanced Parents Columns Directly on #FCEAE2 Paper */}
                <div className="grid grid-cols-[1fr_1px_1fr] items-start gap-3">
                  <div className="px-1">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#C23F42]">
                      Nhà Gái
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1.5 text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-bold leading-snug text-[#3F332E]"
                    >
                      {card.bride?.fatherName || 'Ông Huỳnh Văn Đăng'}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-bold leading-snug text-[#3F332E]"
                    >
                      {card.bride?.motherName || 'Bà Nguyễn Thị Trang Thư'}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[#7A6158]">
                      {card.bride?.familyAddress || '226 Huỳnh Văn Bánh, Q. Phú Nhuận, TP. HCM'}
                    </p>
                  </div>

                  <div className="mt-2 h-20 w-px bg-[#D7A994]/65" />

                  <div className="px-1">
                    <p className="text-[9.5px] font-bold uppercase tracking-[0.2em] text-[#C23F42]">
                      Nhà Trai
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1.5 text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-bold leading-snug text-[#3F332E]"
                    >
                      {card.groom?.fatherName || 'Ông Ngô Ngọc Thịnh'}
                    </p>
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-bold leading-snug text-[#3F332E]"
                    >
                      {card.groom?.motherName || 'Bà Lê Thị Lệ Thủy'}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[#7A6158]">
                      {card.groom?.familyAddress || '267/87 Hoàng Hoa Thám, P.5, Q. Phú Nhuận, TP. HCM'}
                    </p>
                  </div>
                </div>

                {/* Formal Announcement + Signature Red Song Hỷ (囍) Between TRƯỞNG NỮ & THỨ NAM */}
                <div className="mt-7">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8E5E50]">
                    TRÂN TRỌNG BÁO TIN
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[14px] font-bold uppercase tracking-[0.16em] text-[#3F332E]"
                  >
                    LỄ THÀNH HÔN CỦA CON CHÚNG TÔI
                  </p>

                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-4 text-balance text-[clamp(26px,7.5vw,38px)] font-normal leading-tight text-[#C23F42]"
                  >
                    {brideFull}
                  </h2>

                  <div className="my-2 flex items-center justify-center gap-4">
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#7A6158]">
                      Trưởng Nữ
                    </span>
                    <span
                      aria-hidden="true"
                      className="inline-flex h-8 w-8 items-center justify-center font-serif text-[26px] font-bold leading-none text-[#C23F42]"
                    >
                      囍
                    </span>
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#7A6158]">
                      Thứ Nam
                    </span>
                  </div>

                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-balance text-[clamp(26px,7.5vw,38px)] font-normal leading-tight text-[#C23F42]"
                  >
                    {groomFull}
                  </p>
                </div>

                {/* Signature HHY-C9275 Frameless Diagonal-Slash Date Lockup (NO Box — Hairline Rules Only!) */}
                <div className="mx-auto mt-7 max-w-[330px]">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6B544B]">
                    HÔN LỄ ĐƯỢC CỬ HÀNH TẠI TƯ GIA
                  </p>

                  <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                    <div className="border-y border-[#3F332E]/45 py-1.5 text-center">
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#7A6158]">
                        VÀO LÚC
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-0.5 text-[16px] font-bold tracking-[0.1em] text-[#3F332E]"
                      >
                        {dateParts.timeShort}
                      </p>
                    </div>

                    <div className="flex items-center justify-center px-1">
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="-translate-y-2 text-[28px] font-bold leading-none text-[#3F332E]"
                      >
                        {dateParts.dayPadded}
                      </span>
                      <span className="mx-0.5 text-[30px] font-light leading-none text-[#C23F42]/75">
                        /
                      </span>
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="translate-y-2 text-[28px] font-bold leading-none text-[#3F332E]"
                      >
                        {dateParts.monthPadded}
                      </span>
                    </div>

                    <div className="border-y border-[#3F332E]/45 py-1.5 text-center">
                      <p className="text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#7A6158]">
                        {dateParts.weekdayVi}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-0.5 text-[16px] font-bold tracking-[0.14em] text-[#3F332E]"
                      >
                        {dateParts.year}
                      </p>
                    </div>
                  </div>

                  <p className="mt-2.5 text-[11px] italic text-[#7A6158]">
                    ({card.lunarDateDisplay || 'Nhằm ngày 26 tháng 11 năm Đinh Mùi'})
                  </p>
                </div>
              </section>
            </PeachReveal>
          )}

          <PeachBotanicalDivider />

          {/* --------------------------------------------------------------------
              ZONE 3: TIỆC CƯỚI, ĐẾM NGƯỢC & LỊCH THÁNG (100% FRAMELESS ON #FCEAE2)
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8E5E50]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p className="mx-auto mt-1 max-w-[300px] text-[11.5px] leading-relaxed text-[#6B544B]">
                  Đến dự buổi tiệc rượu chung vui cùng gia đình chúng tôi tại
                </p>

                <h3
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-2.5 text-[38px] font-normal leading-tight text-[#C23F42] sm:text-[42px]"
                >
                  {venueNameDisplay}
                </h3>
                <p className="mx-auto mt-1 max-w-[310px] text-[12px] leading-relaxed text-[#5B443C]">
                  {venueAddressDisplay}
                </p>

                <div className="mt-3 flex items-center justify-center gap-4 text-[11.5px] font-semibold text-[#5B443C]">
                  <span>Đón Khách: 18:00</span>
                  <span className="h-1 w-1 rounded-full bg-[#C23F42]" />
                  <span>Khai Tiệc: 19:00</span>
                </div>

                {/* Frameless Minimal Countdown Directly on Peach Paper */}
                <div className="mx-auto mt-7 max-w-[330px] border-y border-[#D7A994]/65 py-4">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#8E5E50]">
                    ĐẾM NGƯỢC NGÀY CHUNG ĐÔI
                  </p>
                  <div className="mt-3 grid grid-cols-4 divide-x divide-[#D7A994]/55">
                    {[
                      { value: countdown.days, label: 'Ngày' },
                      { value: countdown.hours, label: 'Giờ' },
                      { value: countdown.minutes, label: 'Phút' },
                      { value: countdown.seconds, label: 'Giây' },
                    ].map((unit) => (
                      <div key={unit.label} className="px-1">
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[28px] font-bold leading-none text-[#C23F42]"
                        >
                          {String(unit.value).padStart(2, '0')}
                        </p>
                        <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.16em] text-[#7A6158]">
                          {unit.label}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Frameless Monthly Calendar Directly on #FCEAE2 Paper */}
                <div className="mx-auto mt-7 max-w-[324px]">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[14px] font-bold uppercase tracking-[0.24em] text-[#3F332E]"
                  >
                    THÁNG {dateParts.monthPadded} · {dateParts.year}
                  </p>
                  <div className="mt-3 grid grid-cols-7 gap-y-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9A7163]">
                    {WEEKDAYS_VI.map((wd) => (
                      <span key={wd}>{wd}</span>
                    ))}
                  </div>
                  <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-[12px] font-medium text-[#4A3C37]">
                    {dateParts.cells.map((dayNum, idx) => {
                      if (!dayNum) return <span key={`empty-${idx}`} />;
                      const isWeddingDay = dayNum === dateParts.day;
                      const interactive = Boolean(isEditing && onCalendarDateChange);
                      return (
                        <button
                          key={dayNum}
                          type="button"
                          disabled={!interactive}
                          onClick={() => {
                            if (!interactive) return;
                            onCalendarDateChange?.({
                              year: dateParts.year,
                              month: dateParts.month,
                              day: dayNum,
                            });
                          }}
                          className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full transition ${
                            isWeddingDay
                              ? 'font-bold text-white'
                              : interactive
                                ? 'cursor-pointer hover:bg-[#C23F42]/12'
                                : 'cursor-default'
                          }`}
                        >
                          {isWeddingDay && (
                            <Heart
                              aria-hidden="true"
                              className="absolute inset-0 m-auto h-7 w-7 fill-[#C23F42] text-[#C23F42]"
                            />
                          )}
                          <span className="relative z-10">{dayNum}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Open-Air Map & Save Calendar Actions */}
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setInlineMapOpen((v) => !v)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full bg-[#C23F42] px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#FFF9F7] shadow-[0_10px_22px_-10px_rgba(194,63,66,0.48)] transition hover:bg-[#AA3437]"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{inlineMapOpen ? 'Ẩn Bản Đồ' : 'Xem Chỉ Đường'}</span>
                  </button>

                  <a
                    href={venueMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#C23F42]/55 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#C23F42] transition hover:bg-[#C23F42]/8"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Google Maps</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleSaveCalendar}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C68A4B]/60 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7A5434] transition hover:bg-[#C68A4B]/10"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Lưu Lịch</span>
                  </button>
                </div>

                {inlineMapOpen && (
                  <div className="mx-auto mt-4 max-w-[360px] overflow-hidden rounded-2xl border border-[#D9B4A1]">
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
            </PeachReveal>
          )}

          <PeachBotanicalDivider />

          {/* --------------------------------------------------------------------
              ZONE 4: LỊCH TRÌNH NGÀY CƯỚI & CÂU CHUYỆN TÌNH YÊU (FRAMELESS HAIRLINE)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-6 py-7 text-center">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8E5E50]">
                  WEDDING TIMELINE
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[35px] leading-tight text-[#C23F42]"
                >
                  Lịch Trình Ngày Vui
                </h2>

                <div className="relative mx-auto mt-6 max-w-[330px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-1/2 top-3 w-px -translate-x-1/2 bg-[#D7A994]/70"
                  />
                  <div className="space-y-5">
                    {scheduleItems.map((item, idx) => {
                      const isLeft = idx % 2 === 0;
                      return (
                        <div
                          key={item.id || `${item.time}-${idx}`}
                          className="grid grid-cols-[1fr_20px_1fr] items-center gap-2.5"
                        >
                          <div className={isLeft ? 'text-right' : 'text-right opacity-0'}>
                            {isLeft && (
                              <>
                                <p
                                  style={{ fontFamily: resolvedHeadingFont }}
                                  className="text-[14px] font-bold tracking-[0.12em] text-[#C23F42]"
                                >
                                  {item.time}
                                </p>
                                <p className="mt-0.5 text-[12px] font-medium leading-snug text-[#4A3C37]">
                                  {item.title}
                                </p>
                              </>
                            )}
                          </div>

                          <div className="flex items-center justify-center">
                            <span className="h-2.5 w-2.5 rotate-45 border border-[#C23F42] bg-[#FCEAE2]" />
                          </div>

                          <div className={!isLeft ? 'text-left' : 'text-left opacity-0'}>
                            {!isLeft && (
                              <>
                                <p
                                  style={{ fontFamily: resolvedHeadingFont }}
                                  className="text-[14px] font-bold tracking-[0.12em] text-[#C23F42]"
                                >
                                  {item.time}
                                </p>
                                <p className="mt-0.5 text-[12px] font-medium leading-snug text-[#4A3C37]">
                                  {item.title}
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Romantic Story Prose Directly on Paper */}
                <div className="mx-auto mt-8 max-w-[336px] border-t border-[#D7A994]/55 pt-6">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[14px] font-bold uppercase tracking-[0.2em] text-[#5B443C]"
                  >
                    {card.loveStoryTitle || 'Câu Chuyện Tình Yêu'}
                  </p>
                  <p className="mt-2.5 text-[12.5px] leading-relaxed text-[#5B443C]">
                    {card.loveStoryText ||
                      'Cảm ơn cuộc đời đã mang chúng mình đến bên nhau giữa những ngày rực rỡ nhất. Sự hiện diện của Quý khách chính là món quà ý nghĩa và trọn vẹn nhất trong ngày trọng đại của hai gia đình.'}
                  </p>
                </div>
              </section>
            </PeachReveal>
          )}

          <PeachBotanicalDivider />

          {/* --------------------------------------------------------------------
              ZONE 5: ALBUM ẢNH CƯỚI (Hỗ trợ 30 kiểu GalleryStylePicker!) & DRESSCODE
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section
                onMouseEnter={() => setAlbumPaused(true)}
                onMouseLeave={() => setAlbumPaused(false)}
                className="relative overflow-hidden py-7 text-center"
              >
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#8E5E50]"
                >
                  OUR SWEET MOMENTS
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[35px] leading-tight text-[#C23F42]"
                >
                  Album Ảnh Cưới
                </h2>

                {hasCustomGalleryDesign ? (
                  <div className="mt-4 px-4">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-hong-dao-hoa-anemone-luc-giac"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(card.themeId, 'vn-hong-dao-hoa-anemone-luc-giac')}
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
                            onClick={() => {
                              if (offset !== 0) {
                                setActiveSlide(idx);
                                return;
                              }
                              if (isPreview && onSelectImageAsset) {
                                onSelectImageAsset(`gallery:${idx}`);
                              } else {
                                setLightboxIdx(idx);
                              }
                            }}
                            style={{
                              transform: `translate3d(${translateX}%, 0, 0) scale(${scale})`,
                              zIndex,
                              opacity,
                              transition: reducedMotion
                                ? 'none'
                                : 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-out',
                            }}
                            className={`group absolute aspect-[3/4] w-[202px] cursor-pointer overflow-hidden rounded-[14px] border border-[#D9B4A1] bg-[#F7DDD1] sm:w-[216px] ${
                              offset === 0
                                ? 'shadow-[0_22px_42px_-16px_rgba(148,74,56,0.34)]'
                                : 'shadow-[0_12px_24px_-12px_rgba(148,74,56,0.2)]'
                            }`}
                          >
                            <img
                              src={src}
                              alt={`Ảnh cưới ${idx + 1}`}
                              loading="lazy"
                              className="h-full w-full object-cover object-center"
                            />
                            {isPreview && onSelectImageAsset && offset === 0 && (
                              <span
                                data-studio-chrome="true"
                                className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[9.5px] font-semibold text-white"
                              >
                                <Camera className="h-2.5 w-2.5" /> Đổi ảnh {idx + 1}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {/* Minimal Coverflow Controls */}
                    {galleryPhotos.length > 1 && (
                      <div className="mt-3 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          onClick={() =>
                            setActiveSlide((prev) => (prev - 1 + galleryPhotos.length) % galleryPhotos.length)
                          }
                          aria-label="Ảnh trước"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#D7A994] text-[#C23F42] transition hover:bg-[#C23F42] hover:text-white"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <div className="flex items-center gap-1.5">
                          {galleryPhotos.map((_, idx) => (
                            <button
                              key={idx}
                              type="button"
                              onClick={() => setActiveSlide(idx)}
                              aria-label={`Xem ảnh ${idx + 1}`}
                              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                                idx === activeSlide
                                  ? 'w-5 bg-[#C23F42]'
                                  : 'w-1.5 bg-[#D4A490]/55 hover:bg-[#C23F42]/70'
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => setActiveSlide((prev) => (prev + 1) % galleryPhotos.length)}
                          aria-label="Ảnh tiếp theo"
                          className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#D7A994] text-[#C23F42] transition hover:bg-[#C23F42] hover:text-white"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    )}
                  </>
                )}

                {/* Frameless Dresscode Palette Directly on Peach Paper */}
                <div className="mx-auto mt-7 max-w-[330px] border-t border-[#D7A994]/50 pt-5">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8E5E50]">
                    DRESS CODE GỢI Ý
                  </p>
                  <div className="mt-3.5 flex items-center justify-center gap-4">
                    {PEACH_DRESSCODE_SWATCHES.map((sw) => (
                      <div key={sw.label} className="flex flex-col items-center gap-1.5">
                        <span
                          style={{ backgroundColor: sw.hex }}
                          className="h-8 w-8 rounded-full border border-white/90 shadow-[0_4px_10px_rgba(148,74,56,0.18)]"
                        />
                        <span className="text-[9.5px] font-medium text-[#6B544B]">{sw.label}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </PeachReveal>
          )}

          <PeachBotanicalDivider />

          {/* --------------------------------------------------------------------
              ZONE 6: XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT (FRAMELESS UNDERLINE)
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <div ref={guestbookSectionRef}>
              <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="px-6 py-7">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#8E5E50]"
                    >
                      KINDLY REPLY &amp; WISHES
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[35px] leading-tight text-[#C23F42]"
                    >
                      Xác Nhận Tham Dự
                    </h2>
                    <p className="mx-auto mt-1 max-w-[300px] text-[12px] leading-relaxed text-[#7A6158]">
                      Sự hiện diện và lời chúc phúc của bạn là niềm hạnh phúc lớn nhất của hai gia đình
                    </p>
                  </div>

                  {rsvpSubmitted ? (
                    <div className="mx-auto mt-5 max-w-[330px] border-y border-[#D7A994]/65 py-5 text-center">
                      <CheckCircle2 className="mx-auto h-7 w-7 text-[#C23F42]" />
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[17px] font-bold text-[#3F332E]"
                      >
                        Cảm ơn bạn đã xác nhận!
                      </p>
                      <p className="mt-1 text-[12px] text-[#7A6158]">
                        Hẹn gặp bạn trong ngày vui của {brideShort} &amp; {groomShort} nhé.
                      </p>
                      <button
                        type="button"
                        onClick={() => setRsvpSubmitted(false)}
                        className="mt-3 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.16em] text-[#C23F42] underline underline-offset-4"
                      >
                        Gửi thêm lời chúc
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitRsvp} className="mx-auto mt-5 max-w-[340px] space-y-4">
                      <div>
                        <input
                          type="text"
                          required
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Họ và tên của bạn *"
                          className="w-full border-b border-[#C99B87] bg-transparent px-1 py-2 text-[13px] text-[#3F332E] placeholder:text-[#9C7D72] focus:border-[#C23F42] focus:outline-none"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <input
                          type="tel"
                          value={rsvpPhone}
                          onChange={(e) => setRsvpPhone(e.target.value)}
                          placeholder="Số điện thoại"
                          className="w-full border-b border-[#C99B87] bg-transparent px-1 py-2 text-[13px] text-[#3F332E] placeholder:text-[#9C7D72] focus:border-[#C23F42] focus:outline-none"
                        />
                        <select
                          aria-label="Khách mời phía gia đình"
                          value={rsvpSide}
                          onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                          className="w-full border-b border-[#C99B87] bg-transparent px-1 py-2 text-[13px] text-[#3F332E] focus:border-[#C23F42] focus:outline-none"
                        >
                          <option value="bride">Khách Nhà Gái</option>
                          <option value="groom">Khách Nhà Trai</option>
                        </select>
                      </div>

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('attending')}
                          className={`min-h-[40px] cursor-pointer rounded-full border text-[11.5px] font-semibold transition ${
                            rsvpStatus === 'attending'
                              ? 'border-[#C23F42] bg-[#C23F42] text-white'
                              : 'border-[#D7A994] text-[#5B443C] hover:border-[#C23F42]'
                          }`}
                        >
                          Sẽ tham dự
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('declined')}
                          className={`min-h-[40px] cursor-pointer rounded-full border text-[11.5px] font-semibold transition ${
                            rsvpStatus === 'declined'
                              ? 'border-[#5B443C] bg-[#5B443C] text-white'
                              : 'border-[#D7A994] text-[#5B443C] hover:border-[#5B443C]'
                          }`}
                        >
                          Rất tiếc bận
                        </button>
                      </div>

                      {rsvpStatus === 'attending' && (
                        <div className="flex items-center justify-between border-b border-[#C99B87]/70 pb-2 text-[12.5px] text-[#5B443C]">
                          <span>Số người tham dự</span>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#C99B87] text-sm font-bold"
                            >
                              −
                            </button>
                            <span className="w-5 text-center font-bold text-[#C23F42]">{rsvpCount}</span>
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.min(10, c + 1))}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#C99B87] text-sm font-bold"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )}

                      <div>
                        <textarea
                          rows={3}
                          value={rsvpWishText}
                          onChange={(e) => setRsvpWishText(e.target.value)}
                          placeholder="Gửi lời chúc hạnh phúc tới cô dâu & chú rể..."
                          className="w-full resize-none border-b border-[#C99B87] bg-transparent px-1 py-2 text-[13px] text-[#3F332E] placeholder:text-[#9C7D72] focus:border-[#C23F42] focus:outline-none"
                        />
                      </div>

                      {rsvpError && (
                        <p
                          role="alert"
                          className="rounded-xl border border-[#C23F42]/35 bg-[#FFF1F0] px-3 py-2 text-center text-[12px] font-medium text-[#A12C2F]"
                        >
                          {rsvpError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#C23F42] via-[#CE4E50] to-[#B6363A] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#FFF9F7] shadow-[0_12px_26px_-10px_rgba(194,63,66,0.5)] transition hover:brightness-105 disabled:opacity-60"
                      >
                        <PenLine className="h-3.5 w-3.5" />
                        <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                      </button>
                    </form>
                  )}

                  {/* Frameless Live Guestbook Wishes Stream */}
                  {wishes.length > 0 && (
                    <div className="mx-auto mt-7 max-w-[340px] divide-y divide-[#D7A994]/55 border-t border-[#D7A994]/55 pt-2">
                      {wishes.slice(0, 6).map((w) => (
                        <div key={w.id} className="py-3 text-left">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-[12.5px] font-bold text-[#3F332E]">{w.authorName}</p>
                            <span className="text-[10px] text-[#8E6F64]">
                              {formatRelativeDateVi(w.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] leading-relaxed text-[#5B443C]">{w.message}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </PeachReveal>
            </div>
          )}

          <PeachBotanicalDivider />

          {/* --------------------------------------------------------------------
              ZONE 7: PHONG BAO MỪNG CƯỚI HỒNG ĐÀO (CONCEALED VIETQR — ZERO EXPOSED QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <PeachReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#8E5E50]"
                >
                  WEDDING GIFT
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[35px] leading-tight text-[#C23F42]"
                >
                  Hộp Mừng Cưới
                </h2>
                <p className="mx-auto mt-1.5 max-w-[290px] text-[12px] leading-relaxed text-[#7A6158]">
                  Chạm nhẹ vào phong bao hồng đào thắt ruy-băng để gửi lời chúc mừng tới cô dâu &amp; chú rể
                </p>

                <button
                  type="button"
                  data-studio-ignore="true"
                  onClick={() => setGiftModalOpen(true)}
                  aria-label="Mở phong bao hồng đào mừng cưới"
                  className="group relative mx-auto mt-4 flex max-w-[280px] cursor-pointer flex-col items-center focus:outline-none"
                >
                  <img
                    src={PEACH_GIFT_ENVELOPES}
                    alt="Phong bao hồng đào mừng cưới"
                    loading="lazy"
                    className="w-full object-contain drop-shadow-[0_14px_24px_rgba(148,74,56,0.2)] transition duration-500 group-hover:-translate-y-1 group-hover:scale-[1.02] group-active:scale-98"
                  />
                  <span className="mt-2 inline-flex min-h-[40px] items-center gap-1.5 border-b border-[#C23F42] pb-0.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#C23F42] transition group-hover:text-[#962D30]">
                    Mở Phong Bao Mừng Cưới
                  </span>
                </button>
              </section>
            </PeachReveal>
          )}

          {/* Watercolor "Thank you" Footer Directly on #FCEAE2 Paper */}
          <footer className="relative overflow-hidden px-5 pt-4 text-center">
            <img
              src={PEACH_SEAL_CLUSTER}
              alt=""
              aria-hidden="true"
              className="pointer-events-none mx-auto mb-1 w-32 opacity-90"
            />

            <PeachBotanicalDivider />

            {!isEditing && (
              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="relative z-10 mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#D49D88] bg-white/45 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#7A443B] transition hover:border-[#C23F42] hover:bg-[#C23F42] hover:text-white"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Xem Lại Mở Phong Bì</span>
              </button>
            )}

            <p
              style={{ fontFamily: resolvedScriptFont }}
              className="relative z-10 mt-6 text-[44px] leading-none text-[#C23F42]"
            >
              Thank you
            </p>
            <p
              style={{ fontFamily: resolvedHeadingFont }}
              className="relative z-10 mt-1.5 text-[13.5px] font-semibold uppercase tracking-[0.2em] text-[#3F332E]"
            >
              {brideShort} &amp; {groomShort} • {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
            </p>
            <p className="relative z-10 mx-auto mt-2 max-w-[300px] text-[11px] italic leading-relaxed text-[#7A6158]">
              Sự hiện diện của Quý khách là niềm vinh hạnh lớn lao cho gia đình chúng tôi!
            </p>
            {shouldShowWatermark(card) && (
              <p className="relative z-10 mt-4 text-[10px] tracking-[0.16em] text-[#7A6158]/80">
                Thiết kế bởi Thiệp 2T • thiep2t.id.vn
              </p>
            )}
          </footer>
        </main>

        {/* FLOATING MINIMAL AUTO-SCROLL & MUSIC CONTROLS */}
        {isOpen && !isEditing && (
          <div
            data-studio-ignore="true"
            className={`${
              isMobileFrame
                ? 'sticky bottom-3 ml-auto mr-3 w-fit'
                : 'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4'
            } z-40 flex flex-col items-center gap-2`}
          >
            <CompactAutoScrollButton
              isAutoScrolling={isAutoScrolling}
              onToggle={toggleAutoScroll}
              variant="ivory-gold"
            />
            {card.music?.enabled && musicSpec.source !== 'spotify' && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Phát nhạc nền'}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#D9B4A1] bg-[#FFF8F4]/95 text-[#C23F42] shadow-md backdrop-blur-sm transition hover:scale-105 active:scale-95"
              >
                {isMusicPlaying ? (
                  <Music className="h-4 w-4 animate-spin-slow" />
                ) : (
                  <VolumeX className="h-4 w-4 opacity-70" />
                )}
              </button>
            )}
          </div>
        )}

        {/* OFFICIAL SPOTIFY DOCK (If user picked Spotify track) */}
        <OfficialSpotifyDock
          visible={Boolean(isOpen && !isPreview && card.music?.enabled && musicSpec.source === 'spotify')}
          spotifyTrackId={musicSpec.spotifyTrackId}
          trackTitle={card.music?.trackTitle}
          contained={isMobileFrame}
        />

        {/* LIGHTBOX FOR ALBUM PHOTOS */}
        {lightboxIdx !== null && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem phóng to ảnh cưới"
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Đóng ảnh phóng to"
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            <img
              src={galleryPhotos[lightboxIdx]}
              alt={`Ảnh cưới ${lightboxIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86dvh] max-w-full rounded-xl object-contain shadow-2xl"
            />
            {galleryPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  aria-label="Ảnh trước"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((p) => (p === null ? 0 : (p - 1 + galleryPhotos.length) % galleryPhotos.length));
                  }}
                  className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  aria-label="Ảnh tiếp"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((p) => (p === null ? 0 : (p + 1) % galleryPhotos.length));
                  }}
                  className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
        )}

        {/* CONCEALED DIGITAL GIFT MODAL (VIETQR) */}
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
    </div>
  );
};
