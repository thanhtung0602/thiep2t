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

export interface BurgundyPolygonFloralCardViewProps {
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

/** Bespoke studio-photographed & true-alpha deep burgundy (#470A14) assets */
const BURGUNDY_CALLA_BOUQUET = '/images/vn-wedding/burgundy-calla-bouquet.webp';
const BURGUNDY_BROCADE_GIFTS_ART = '/images/vn-wedding/burgundy-brocade-gifts.webp';
const BURGUNDY_ENV_CAVITY = '/images/vn-wedding/burgundy-cotton-env-cavity.webp';
const BURGUNDY_ENV_POCKET = '/images/vn-wedding/burgundy-cotton-env-pocket.webp';
const BURGUNDY_ENV_FLAP = '/images/vn-wedding/burgundy-cotton-env-flap.webp';
const BURGUNDY_VELLUM_LEFT = '/images/vn-wedding/burgundy-vellum-ribbon-left.webp';
const BURGUNDY_VELLUM_RIGHT = '/images/vn-wedding/burgundy-vellum-ribbon-right.webp';
const BURGUNDY_ROSEGOLD_SEAL = '/images/vn-wedding/burgundy-rosegold-wax-seal.webp';
const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-aodai-red.webp';
const DEFAULT_GROOM_PHOTO = '/images/vn-wedding/groom-vest-classic.webp';
const DEFAULT_BRIDE_PHOTO = '/images/vn-wedding/bride-gown-classic.webp';

/** Fine matte wine-cotton paper micro-fiber URI (static SVG, zero runtime CPU cost) */
const BURGUNDY_COTTON_FIBER_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cpath d='M10 26 Q28 21 44 28 M84 18 Q102 24 120 19 M22 82 Q40 88 58 80 M76 112 Q98 106 122 115' stroke='%23F4C8CE' stroke-width='0.55' fill='none' opacity='0.065'/%3E%3Ccircle cx='38' cy='52' r='0.75' fill='%23E5BC9B' opacity='0.08'/%3E%3Ccircle cx='106' cy='68' r='0.65' fill='%23FADEE3' opacity='0.07'/%3E%3C/svg%3E\")";

const BURGUNDY_DEFAULT_SCHEDULE: NonNullable<WeddingCardData['timeline']> = [
  { id: 'bg-1', time: '08:30', title: 'Lễ Vu Quy & Rước Dâu' },
  { id: 'bg-2', time: '10:00', title: 'Lễ Gia Tiên & Thành Hôn' },
  { id: 'bg-3', time: '17:30', title: 'Đón Khách & Chụp Hình Kỷ Niệm' },
  { id: 'bg-4', time: '18:30', title: 'Nghi Thức Lễ Thành Hôn' },
  { id: 'bg-5', time: '19:00', title: 'Rót Rượu Champagne & Cắt Bánh Cưới' },
  { id: 'bg-6', time: '19:30', title: 'Khai Tiệc & Giao Lưu Chúc Phúc' },
];

const BURGUNDY_DRESS_CODE_SWATCHES = [
  { hex: '#681120', label: 'Đỏ Rượu Burgundy' },
  { hex: '#E5BC9B', label: 'Vàng Hồng Champagne' },
  { hex: '#FADEE3', label: 'Kem Phấn Blush' },
] as const;

/** 8 delicate 4-point champagne-gold diamond starlights strictly along far outer left/right margins (NEVER covering the center invitation card!) */
const PERIMETER_STARLIGHT_SPARKS: ReadonlyArray<{
  left: string;
  top: string;
  size: number;
  riseY: number;
  delayMs: number;
}> = [
  { left: '6%', top: '24%', size: 11, riseY: -26, delayMs: 40 },
  { left: '91%', top: '22%', size: 10, riseY: -28, delayMs: 90 },
  { left: '4.5%', top: '46%', size: 8, riseY: -22, delayMs: 140 },
  { left: '93%', top: '44%', size: 9, riseY: -24, delayMs: 120 },
  { left: '7%', top: '68%', size: 9.5, riseY: -20, delayMs: 180 },
  { left: '90%', top: '70%', size: 11, riseY: -22, delayMs: 160 },
  { left: '10%', top: '14%', size: 7.5, riseY: -18, delayMs: 210 },
  { left: '88%', top: '15%', size: 8, riseY: -18, delayMs: 230 },
];

/** Gentle ambient candlelight rose-gold dust motes on Scene 0 */
const AMBIENT_CANDLE_MOTES: ReadonlyArray<{
  left: string;
  top: string;
  size: number;
  delay: string;
  dur: string;
}> = [
  { left: '14%', top: '18%', size: 3.5, delay: '0s', dur: '5.4s' },
  { left: '84%', top: '22%', size: 3, delay: '1.1s', dur: '6.2s' },
  { left: '20%', top: '74%', size: 4, delay: '0.6s', dur: '5.8s' },
  { left: '79%', top: '78%', size: 3.5, delay: '1.8s', dur: '6.5s' },
  { left: '11%', top: '46%', size: 2.5, delay: '2.2s', dur: '5.2s' },
  { left: '89%', top: '51%', size: 3, delay: '1.4s', dur: '5.9s' },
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
 * Iconic Double Intersecting Rose-Gold Geometric Polygon Wireframe SVG
 * Faithful original recreation of the asymmetric faceted rose-gold wireframe from the reference artwork.
 */
const DoubleRoseGoldPolygonWireframe: React.FC<{
  className?: string;
  compact?: boolean;
}> = ({ className = '', compact = false }) => (
  <svg
    viewBox="0 0 400 540"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none ${className}`}
  >
    <defs>
      <linearGradient id="bgPolyRoseGoldA" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F4D3B6" />
        <stop offset="35%" stopColor="#DDA985" />
        <stop offset="68%" stopColor="#F7DCC4" />
        <stop offset="100%" stopColor="#C58E6B" />
      </linearGradient>
      <linearGradient id="bgPolyRoseGoldB" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#E6B694" stopOpacity="0.88" />
        <stop offset="50%" stopColor="#F9E2CE" stopOpacity="0.95" />
        <stop offset="100%" stopColor="#BD8562" stopOpacity="0.85" />
      </linearGradient>
    </defs>

    {/* Primary Asymmetric 7-Faceted Geometric Polygon */}
    <polygon
      points="156,28 264,28 358,136 334,438 156,512 44,442 68,118"
      stroke="url(#bgPolyRoseGoldA)"
      strokeWidth={compact ? '1.8' : '1.45'}
    />

    {/* Offset Intersecting Secondary 7-Faceted Geometric Polygon */}
    <polygon
      points="82,94 252,30 344,178 366,386 244,508 54,412 32,216"
      stroke="url(#bgPolyRoseGoldB)"
      strokeWidth={compact ? '1.4' : '1.15'}
    />
  </svg>
);

/** Refined Metallic Rose-Gold Interlocking Wedding Rings & Botanical Laurel Crest SVG (Top Crown Accent) */
const RoseGoldWeddingCrest: React.FC<{ className?: string }> = ({ className = 'h-9 w-24' }) => (
  <svg
    viewBox="0 0 120 44"
    fill="none"
    aria-hidden="true"
    className={`pointer-events-none ${className}`}
  >
    <defs>
      <linearGradient id="bgCrestGold" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FCE6CF" />
        <stop offset="48%" stopColor="#E5BC9B" />
        <stop offset="100%" stopColor="#C48D6A" />
      </linearGradient>
    </defs>
    {/* Subtle left & right filigree rays */}
    <path d="M12 24 H34 M86 24 H108" stroke="url(#bgCrestGold)" strokeWidth="0.9" strokeOpacity="0.7" />
    <path
      d="M25 24 C29 19, 34 18, 38 22 M95 24 C91 19, 86 18, 82 22"
      stroke="url(#bgCrestGold)"
      strokeWidth="0.9"
      strokeOpacity="0.82"
    />
    <circle cx="10" cy="24" r="1.4" fill="#E5BC9B" />
    <circle cx="110" cy="24" r="1.4" fill="#E5BC9B" />
    {/* Interlocking wedding rings */}
    <circle cx="53.5" cy="24" r="10.5" stroke="url(#bgCrestGold)" strokeWidth="1.45" />
    <circle cx="66.5" cy="24" r="10.5" stroke="url(#bgCrestGold)" strokeWidth="1.45" />
    {/* Solitaire diamond crown & starburst sparkle above rings */}
    <polygon points="60,5 63.5,9.5 60,13.5 56.5,9.5" stroke="#FCE6CF" strokeWidth="1.1" fill="#E5BC9B" fillOpacity="0.28" />
    <path d="M60 1 V3.5 M52.5 9.5 H55 M65 9.5 H67.5" stroke="#FCE6CF" strokeWidth="0.9" strokeLinecap="round" />
  </svg>
);

/** Frameless Rose-Gold Geometric Facet Divider (Zero Box — Thin Hairline & Faceted Diamond Directly on Burgundy) */
const BurgundyFacetDivider: React.FC = () => (
  <div
    aria-hidden="true"
    className="pointer-events-none mx-auto flex max-w-[250px] items-center justify-center gap-3 py-2 opacity-80"
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#E5BC9B]/55 to-[#E5BC9B]" />
    <svg viewBox="0 0 28 14" fill="none" className="h-3.5 w-7 text-[#E5BC9B]">
      <polygon points="14,1 20,7 14,13 8,7" stroke="currentColor" strokeWidth="1" />
      <polygon points="14,3.5 17.5,7 14,10.5 10.5,7" fill="currentColor" fillOpacity="0.45" />
      <circle cx="3" cy="7" r="1.1" fill="currentColor" />
      <circle cx="25" cy="7" r="1.1" fill="currentColor" />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#E5BC9B]/55 to-[#E5BC9B]" />
  </div>
);

/** Minimalist Rose-Gold Line-Art Milestone Icon (Directly on Burgundy Canvas — Zero Box) */
const BurgundyScheduleIcon: React.FC<{ index: number }> = ({ index }) => {
  const mod = index % 4;
  if (mod === 0) {
    return (
      <svg viewBox="0 0 28 20" fill="none" aria-hidden="true" className="h-4 w-6 text-[#E5BC9B]">
        <circle cx="10.5" cy="11" r="5.2" stroke="currentColor" strokeWidth="1.15" />
        <circle cx="17.5" cy="11" r="5.2" stroke="currentColor" strokeWidth="1.15" />
        <polygon points="10.5,3 12.4,5 10.5,6.4 8.6,5" stroke="currentColor" strokeWidth="0.95" />
      </svg>
    );
  }
  if (mod === 1) {
    return (
      <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#E5BC9B]">
        <path d="M9 3 L12 3 L11 12 L9.5 12 Z M10.2 12 V18 M8 18 H12.5" stroke="currentColor" strokeWidth="1.1" />
        <path d="M16 3 L19 3 L18.5 12 L17 12 Z M17.7 12 V18 M15.5 18 H20" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }
  if (mod === 2) {
    return (
      <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#E5BC9B]">
        <rect x="8" y="12" width="12" height="6" rx="1" stroke="currentColor" strokeWidth="1.1" />
        <rect x="10" y="7" width="8" height="5" rx="1" stroke="currentColor" strokeWidth="1.1" />
        <path d="M6 18 H22" stroke="currentColor" strokeWidth="1.15" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 28 22" fill="none" aria-hidden="true" className="h-4 w-6 text-[#E5BC9B]">
      <path
        d="M5 6 C9 5, 12 6, 14 7.5 C16 6, 19 5, 23 6 V16.5 C19 15.5, 16 16.5, 14 18 C12 16.5, 9 15.5, 5 16.5 Z"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path d="M14 7.5 V18" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
};

/** One-shot calm IntersectionObserver reveal (GPU transform & opacity only) */
const BurgundyReveal: React.FC<{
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
        transform: visible ? 'none' : 'translate3d(0, 16px, 0)',
        transition: disabled
          ? 'none'
          : `opacity 720ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 760ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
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
    '2027-04-25';
  const fallbackHm = featured?.time || card.weddingTimeDisplay || '18:00';
  const parsed = extractYmdHmFromIso(card.targetIsoDate, fallbackYmd, fallbackHm);

  const { year, month, day } = parsed;
  const firstDayJs = new Date(year, month - 1, 1).getDay(); // 0=Sun..6=Sat
  const leadingBlanks = (firstDayJs + 6) % 7; // Monday-first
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
    weekdayUpper: weekdayMap[jsDay] || 'CHỦ NHẬT',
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

export const BurgundyPolygonFloralCardView: React.FC<BurgundyPolygonFloralCardViewProps> = ({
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

  const autoTextSyncKey = `burgundy-polygon-floral|${card.slug}|${card.groom.fullName}|${card.groom.shortName}|${card.bride.fullName}|${card.bride.shortName}|${card.weddingDateDisplay}|${card.events.length}`;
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
    '"Great Vibes", "Dancing Script", "Alex Brush", cursive';
  const resolvedBodyFont =
    resolveCardFontCss(customBodyFontId) || '"Be Vietnam Pro", system-ui, sans-serif';
  const fontScale = card.customDesign?.fontSizeScale ?? 1;

  // Photorealistic non-3D envelope phases:
  // 'sealed' -> 'untying' (rose-gold wax seal lifts + frosted vellum & satin ribbons untie & glide apart + 16 rose petals drift)
  // -> 'gliding' (burgundy cotton pocket glides softly down while burgundy polygon card emerges from inside throat)
  // -> 'dissolving' (silky candlelight cross-dissolve onto continuous frameless #470A14 hero) -> 'open'
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview || isEditing));
  const [openPhase, setOpenPhase] = useState<
    'sealed' | 'untying' | 'gliding' | 'dissolving' | 'open'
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
    const tGlide = window.setTimeout(() => setOpenPhase('gliding'), 480);
    const tDissolve = window.setTimeout(() => setOpenPhase('dissolving'), 1820);
    const tOpen = window.setTimeout(() => {
      setOpenPhase('open');
      setOpenState(true);
    }, 2660);
    timersRef.current = [tGlide, tDissolve, tOpen];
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

  // Gallery Coverflow + Lightbox + Gift Modal + Inline Map Toggle (keeps burgundy canvas unbroken!)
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
      '/images/vn-wedding/couple-studio-ivory.webp',
      '/images/vn-wedding/couple-garden-sunlight.webp',
      '/images/vn-wedding/couple-dalat-pine.webp',
      '/images/vn-wedding/couple-aodai-ivory.webp',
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
    }, 4200);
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
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('bride');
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
  const brideFull = card.bride.fullName.trim() || (isDemo ? 'Nguyễn Huyền Trang' : 'Cô Dâu');
  const groomFull = card.groom.fullName.trim() || (isDemo ? 'Hà Anh Tuấn' : 'Chú Rể');
  const brideShort = card.bride.shortName.trim() || (isDemo ? 'Huyền Trang' : 'Cô Dâu');
  const groomShort = card.groom.shortName.trim() || (isDemo ? 'Anh Tuấn' : 'Chú Rể');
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
    card.timeline && card.timeline.length > 0 ? card.timeline : BURGUNDY_DEFAULT_SCHEDULE;
  const wishes = getWishesBySlug(card.slug);

  const dressCodeColors = useMemo(() => {
    const custom = card.customDesign?.vipDressCode?.colors?.filter(Boolean);
    if (custom && custom.length > 0) {
      return custom.map((hex, i) => ({ hex, label: `Màu ${i + 1}` }));
    }
    return [...BURGUNDY_DRESS_CODE_SWATCHES];
  }, [card.customDesign?.vipDressCode?.colors]);

  const venueNameDisplay = primaryEvent?.venueName || 'TRỐNG ĐỒNG PALACE TRẦN ĐĂNG NINH';
  const venueAddressDisplay =
    primaryEvent?.address || 'Đường Nam Sơn, CV Bán Đảo Linh Đàm, Hoàng Mai, Hà Nội';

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
      title: `Lễ Thành Hôn ${brideShort} & ${groomShort}`,
      targetIsoDate: card.targetIsoDate,
      eventTime: primaryEvent?.time || card.weddingTimeDisplay,
      venueName: venueNameDisplay,
      address: venueAddressDisplay,
    }),
    [brideShort, groomShort, card.targetIsoDate, primaryEvent?.time, card.weddingTimeDisplay, venueNameDisplay, venueAddressDisplay]
  );

  const hiddenSections = useMemo(
    () => new Set<CardSectionKey>(card.customDesign?.hiddenSections || []),
    [card.customDesign?.hiddenSections]
  );

  const SECTION_LABELS: Record<CardSectionKey, string> = {
    couple: 'Thông tin lễ cưới & Hai họ',
    gallery: 'Album ảnh cưới',
    countdown: 'Ngày chung đôi & Lịch tháng',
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

  // Single Unbroken Deep Burgundy Matte Cotton Canvas Style — Shared 1:1 Between Cover & Entire Scroll Body
  const seamlessBurgundyCanvasStyle: React.CSSProperties = {
    backgroundColor: '#470A14',
    backgroundImage: `${BURGUNDY_COTTON_FIBER_URI}, radial-gradient(ellipse at 50% 14%, rgba(128, 22, 42, 0.36) 0%, rgba(71, 10, 20, 0) 62%), radial-gradient(ellipse at 50% 86%, rgba(112, 18, 36, 0.28) 0%, rgba(71, 10, 20, 0) 64%)`,
    backgroundSize: '140px 140px, 100% 100%, 100% 100%',
    backgroundRepeat: 'repeat, no-repeat, no-repeat',
    fontFamily: resolvedBodyFont,
    color: '#FAF0F2',
    ...(fontScale !== 1 ? { fontSize: `${Math.round(fontScale * 100)}%` } : {}),
  };

  const isUntying = openPhase !== 'sealed';
  const isCardGliding = openPhase === 'gliding' || openPhase === 'dissolving';
  const isDissolving = openPhase === 'dissolving';

  const vuQuyTime = vuQuyEvent?.time || '08:30';
  const thanhHonTime = thanhHonEvent?.time || '10:00';
  const banquetTime = primaryEvent?.time || card.weddingTimeDisplay || '18:00';
  const khaiTiecTime = useMemo(() => {
    const m = banquetTime.match(/^(\d{1,2}):(\d{2})/);
    if (!m) return '19:00';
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
            ? 'h-full overflow-hidden bg-[#470A14]'
            : 'min-h-full bg-[#470A14]'
          : 'min-h-[100dvh] bg-[#28050B] sm:px-4 sm:py-6'
      }`}
    >
      {/* Keyframes for subtle candlelight dust motes & rose-gold shimmer (GPU opacity + transform only) */}
      <style>{`
        @keyframes bgCandleFloat {
          0%, 100% { transform: translate3d(0, 0, 0) scale(0.9); opacity: 0.25; }
          50% { transform: translate3d(0, -10px, 0) scale(1.2); opacity: 0.78; }
        }
        @keyframes bgSealGleam {
          0%, 100% { transform: translate3d(-120%, 0, 0) rotate(24deg); opacity: 0; }
          35% { opacity: 0.55; }
          65% { transform: translate3d(160%, 0, 0) rotate(24deg); opacity: 0; }
        }
      `}</style>

      {/* ========================================================================
          SINGLE CONTINUOUS FRAMELESS DEEP BURGUNDY INVITATION CANVAS (#470A14)
          Zero white cards, zero calendar boxes, zero time boxes — 100% unified!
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
        style={seamlessBurgundyCanvasStyle}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[26px] sm:shadow-[0_36px_96px_-22px_rgba(0,0,0,0.72)]'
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
            SCENE 0: PHOTOREALISTIC BURGUNDY COTTON ENVELOPE, FROSTED VELLUM &
            ROSE-GOLD WAX SEAL OPENING (ZERO FAKE 3D — 100% UNIFIED WITH CONTENT!)
           ====================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex h-[100dvh] items-stretch justify-center overflow-hidden pb-[env(safe-area-inset-bottom)] sm:h-auto sm:px-4 sm:py-6'
            }
            style={{
              pointerEvents: isUntying ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Mở phong bì thiệp cưới Hoa Hồng Đỏ Rượu & Khung Đa Giác Vàng Hồng"
              style={{
                ...seamlessBurgundyCanvasStyle,
                opacity: isDissolving ? 0 : 1,
                transform: isDissolving ? 'scale(1.018)' : 'scale(1)',
                transition: reducedMotion
                  ? 'opacity 200ms ease-out'
                  : 'opacity 820ms cubic-bezier(0.22, 1, 0.36, 1), transform 880ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity, transform',
              }}
              className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-5 py-8 select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-[26px] sm:shadow-[0_36px_96px_-22px_rgba(0,0,0,0.72)]'
              }`}
            >
              {/* Ambient Floating Rose-Gold Candlelight Motes */}
              {!reducedMotion &&
                AMBIENT_CANDLE_MOTES.map((mote, i) => (
                  <span
                    key={i}
                    aria-hidden="true"
                    style={{
                      left: mote.left,
                      top: mote.top,
                      width: `${mote.size}px`,
                      height: `${mote.size}px`,
                      background:
                        'radial-gradient(circle, #FFEAD6 0%, #E5BC9B 55%, rgba(229,188,155,0) 100%)',
                      animation: `bgCandleFloat ${mote.dur} ease-in-out ${mote.delay} infinite`,
                    }}
                    className="pointer-events-none absolute z-[4] rounded-full"
                  />
                ))}

              {/* BACKLIGHT LAYER (z-[5]): Twin Soft Champagne Silk Light Beams + Perimeter 4-Point Diamond Starlights
                  Strictly BEHIND & OUTSIDE the envelope/card — 0% obstruction of the rising invitation! */}
              {!reducedMotion && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
                  {/* Soft Diagonal Ballroom Champagne Light Sheen Fanning Behind Rising Card */}
                  <div
                    style={{
                      opacity: isDissolving ? 0 : isCardGliding ? 0.52 : isUntying ? 0.34 : 0,
                      transform: isCardGliding
                        ? 'translate3d(0, -14px, 0) scale(1.12)'
                        : 'translate3d(0, 18px, 0) scale(0.92)',
                      background:
                        'conic-gradient(from 180deg at 50% 56%, transparent 132deg, rgba(242,207,175,0.22) 158deg, rgba(255,234,214,0.34) 180deg, rgba(242,207,175,0.22) 202deg, transparent 228deg)',
                      transition:
                        'opacity 920ms cubic-bezier(0.22, 1, 0.36, 1), transform 1280ms cubic-bezier(0.22, 1, 0.36, 1)',
                      willChange: 'opacity, transform',
                    }}
                    className="absolute inset-0"
                  />

                  {/* Delicate 4-Point Champagne-Gold Starlights Along Far Outer Left & Right Margins Only */}
                  {isUntying &&
                    PERIMETER_STARLIGHT_SPARKS.map((spark, idx) => (
                      <svg
                        key={idx}
                        viewBox="0 0 24 24"
                        fill="none"
                        style={{
                          left: spark.left,
                          top: spark.top,
                          width: `${spark.size}px`,
                          height: `${spark.size}px`,
                          opacity: isDissolving ? 0 : isCardGliding ? 0.85 : 0.45,
                          transform: isCardGliding
                            ? `translate3d(0, ${spark.riseY}px, 0) scale(1.08) rotate(24deg)`
                            : 'translate3d(0, 8px, 0) scale(0.55) rotate(0deg)',
                          transition: `transform 1180ms cubic-bezier(0.22, 1, 0.36, 1) ${spark.delayMs}ms, opacity 740ms ease-out ${spark.delayMs}ms`,
                          willChange: 'transform, opacity',
                        }}
                        className="absolute drop-shadow-[0_0_6px_rgba(242,207,175,0.75)]"
                      >
                        <path
                          d="M12 1 L14.2 9.8 L23 12 L14.2 14.2 L12 23 L9.8 14.2 L1 12 L9.8 9.8 Z"
                          fill="#F5DAC0"
                        />
                      </svg>
                    ))}
                </div>
              )}

              {/* CENTER STUDIO-PHOTOGRAPHED BURGUNDY COTTON ENVELOPE & FROSTED VELLUM SASH ONLY */}
              <div className="relative z-30 flex w-full flex-col items-center justify-center">
                {/* Warm Rose-Gold Candlelight Halo Strictly Behind Envelope (z-0) */}
                <div
                  aria-hidden="true"
                  style={{
                    width: '340px',
                    height: '340px',
                    opacity: isCardGliding ? 0.78 : isUntying ? 0.56 : 0.16,
                    transform: isCardGliding
                      ? 'scale(1.26)'
                      : isUntying
                        ? 'scale(1.04)'
                        : 'scale(0.84)',
                    background:
                      'radial-gradient(circle, rgba(235,176,138,0.44) 0%, rgba(168,42,68,0.2) 48%, transparent 74%)',
                    transition:
                      'transform 1150ms cubic-bezier(0.22, 1, 0.36, 1), opacity 880ms ease-out',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute z-0 rounded-full"
                />

                {/* TACTILE FLAT-LAY BURGUNDY COTTON ENVELOPE (Pure 2D Overhead Studio Physics — Zero Fake 3D!) */}
                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  aria-label="Chạm dấu sáp vàng hồng để mở phong bì thiệp cưới"
                  style={{
                    aspectRatio: '706 / 514',
                    transform: isCardGliding
                      ? 'translate3d(0, 22px, 0) scale(1.015)'
                      : 'translate3d(0, 0, 0) scale(1)',
                    filter:
                      'drop-shadow(0 24px 36px rgba(16, 2, 5, 0.62)) drop-shadow(0 6px 14px rgba(16, 2, 5, 0.38))',
                    transition: 'transform 1240ms cubic-bezier(0.22, 1, 0.36, 1)',
                    willChange: 'transform',
                  }}
                  className="group relative w-[min(90%,344px)] cursor-pointer overflow-visible text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5BC9B]"
                >
                  {/* LAYER 1 (z-10): REAL SHADED BURGUNDY COTTON INNER CAVITY */}
                  <img
                    src={BURGUNDY_ENV_CAVITY}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      transform: isCardGliding
                        ? 'translate3d(0, 14%, 0)'
                        : 'translate3d(0, 0, 0)',
                      transition: 'transform 1240ms cubic-bezier(0.22, 1, 0.36, 1)',
                      willChange: 'transform',
                    }}
                    className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain"
                  />

                  {/* LAYER 2 (z-20): CONCEALED BURGUNDY & DOUBLE ROSE-GOLD POLYGON INVITATION CARD
                      - Strictly 0% visible while sealed (tucked completely behind opaque front pocket & top flap).
                      - Glides smoothly UPWARD out of the burgundy cotton V-throat during 'gliding'! */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[12%] bottom-[6%] top-[-68%] z-20 overflow-hidden"
                  >
                    <div
                      style={{
                        backgroundColor: '#470A14',
                        backgroundImage: BURGUNDY_COTTON_FIBER_URI,
                        opacity: isCardGliding ? 1 : 0,
                        transform: isCardGliding
                          ? 'translate3d(0, 2%, 0)'
                          : 'translate3d(0, 64%, 0)',
                        boxShadow:
                          '0 18px 36px -8px rgba(14, 1, 4, 0.72), 0 0 0 1px rgba(229, 188, 155, 0.48)',
                        transition:
                          'transform 1340ms cubic-bezier(0.22, 1, 0.36, 1), opacity 260ms ease-out',
                        willChange: 'transform, opacity',
                      }}
                      className="relative mx-auto flex h-[86%] w-full flex-col items-center justify-between overflow-hidden rounded-[6px] px-4 py-4 text-center"
                    >
                      {/* Double Rose-Gold Geometric Polygon Inside Rising Card! */}
                      <DoubleRoseGoldPolygonWireframe compact className="absolute inset-2 h-[calc(100%-16px)] w-[calc(100%-16px)]" />
                      <div className="pointer-events-none absolute left-1/2 top-2.5 z-10 -translate-x-1/2 rounded-full bg-[#470A14] px-1.5">
                        <RoseGoldWeddingCrest className="h-5 w-14 opacity-95" />
                      </div>
                      <img
                        src={BURGUNDY_CALLA_BOUQUET}
                        alt=""
                        className="pointer-events-none absolute -bottom-1 left-1/2 w-28 -translate-x-1/2 opacity-95"
                      />

                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="relative z-10 pt-2 text-[7.5px] font-semibold uppercase tracking-[0.32em] text-[#E5BC9B]"
                      >
                        SAVE THE DATE
                      </span>

                      <div className="relative z-10 my-auto flex flex-col items-center px-2">
                        <p
                          style={{ fontFamily: resolvedScriptFont }}
                          className="text-balance text-[clamp(17px,4.8vw,22px)] leading-[1.22] text-[#FFF9F8]"
                        >
                          {brideFull}
                        </p>
                        <span
                          style={{ fontFamily: resolvedScriptFont }}
                          className="-my-0.5 text-[17px] text-[#E5BC9B]"
                        >
                          &amp;
                        </span>
                        <p
                          style={{ fontFamily: resolvedScriptFont }}
                          className="text-balance text-[clamp(17px,4.8vw,22px)] leading-[1.22] text-[#FFF9F8]"
                        >
                          {groomFull}
                        </p>
                      </div>

                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="relative z-10 pb-1.5 text-[9.5px] font-semibold tracking-[0.22em] text-[#F5DCE0]"
                      >
                        {dateParts.dayPadded} / {dateParts.monthPadded} / {dateParts.year}
                      </p>
                    </div>
                  </div>

                  {/* LAYER 3 (z-30): REAL PHOTOGRAPHED OPAQUE LOWER & SIDE BURGUNDY COTTON POCKET */}
                  <img
                    src={BURGUNDY_ENV_POCKET}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      transform: isCardGliding
                        ? 'translate3d(0, 20%, 0)'
                        : 'translate3d(0, 0, 0)',
                      transition: 'transform 1240ms cubic-bezier(0.22, 1, 0.36, 1)',
                      willChange: 'transform',
                    }}
                    className="pointer-events-none absolute inset-0 z-30 h-full w-full object-contain"
                  />

                  {/* LAYER 4: REAL DECKLE-EDGE TOP BURGUNDY V-FLAP (Pure 2D Flat-Lay Slide — Zero 3D Hinge!) */}
                  <img
                    src={BURGUNDY_ENV_FLAP}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      zIndex: isCardGliding ? 15 : 35,
                      opacity: isCardGliding ? 0.32 : 1,
                      transform: isCardGliding
                        ? 'translate3d(0, -18%, 0) scale(0.985)'
                        : 'translate3d(0, 0, 0) scale(1)',
                      filter: isCardGliding
                        ? 'none'
                        : 'drop-shadow(0 3px 5px rgba(18, 2, 5, 0.42))',
                      transition:
                        'transform 1120ms cubic-bezier(0.22, 1, 0.36, 1), opacity 840ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute inset-0 h-full w-full object-contain"
                  />

                  {/* LAYER 5A & 5B (z-40): REAL TRANSLUCENT FROSTED-VELLUM & ROSE-GOLD SATIN BELLY-BAND */}
                  <img
                    src={BURGUNDY_VELLUM_LEFT}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      opacity: isUntying ? 0 : 1,
                      transform: isUntying
                        ? 'translate3d(-56%, 5px, 0) rotate(-2deg)'
                        : 'translate3d(0, 0, 0) rotate(0deg)',
                      transition:
                        'transform 780ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms ease-out 110ms',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute inset-0 z-40 h-full w-full object-contain"
                  />
                  <img
                    src={BURGUNDY_VELLUM_RIGHT}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      opacity: isUntying ? 0 : 1,
                      transform: isUntying
                        ? 'translate3d(56%, 5px, 0) rotate(2deg)'
                        : 'translate3d(0, 0, 0) rotate(0deg)',
                      transition:
                        'transform 780ms cubic-bezier(0.22, 1, 0.36, 1), opacity 540ms ease-out 110ms',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute inset-0 z-40 h-full w-full object-contain"
                  />

                  {/* LAYER 6 (z-50): REAL METALLIC ROSE-GOLD INTERLOCKING RINGS & ROSE WAX SEAL */}
                  <div
                    aria-hidden="true"
                    style={{
                      left: '36.544%',
                      top: '31.907%',
                      width: '27.195%',
                      height: '37.354%',
                      opacity: isUntying ? 0 : 1,
                      transform: isUntying
                        ? 'translate3d(14px, -16px, 0) scale(1.07) rotate(9deg)'
                        : 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
                      filter: isUntying
                        ? 'drop-shadow(0 16px 20px rgba(18, 2, 5, 0.55))'
                        : 'drop-shadow(0 6px 12px rgba(18, 2, 5, 0.45))',
                      transition:
                        'transform 600ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease-out 170ms, filter 420ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute z-50 overflow-hidden rounded-full"
                  >
                    <img
                      src={BURGUNDY_ROSEGOLD_SEAL}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.045] group-active:scale-97"
                    />
                    {!reducedMotion && !isUntying && (
                      <span
                        style={{
                          background:
                            'linear-gradient(90deg, transparent 0%, rgba(255,244,232,0.55) 50%, transparent 100%)',
                          animation: 'bgSealGleam 4.2s ease-in-out infinite',
                        }}
                        className="pointer-events-none absolute inset-y-0 w-1/2"
                      />
                    )}
                  </div>
                </button>
              </div>

              {/* PERSONALIZED VIP GUEST INVITATION LINE ON ENVELOPE */}
              {effectiveGuestName && (
                <div
                  style={{
                    opacity: isUntying ? 0 : 1,
                    transform: isUntying ? 'translate3d(0, 8px, 0)' : 'translate3d(0, 0, 0)',
                    transition: 'opacity 360ms ease-out, transform 420ms ease-out',
                  }}
                  className="relative z-20 mt-6 flex flex-col items-center text-center"
                >
                  <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#E5BC9B]/80">
                    TRÂN TRỌNG KÍNH MỜI
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[17px] font-semibold italic text-[#FFF6EB]"
                  >
                    {effectiveGuestName}
                  </p>
                </div>
              )}

              {/* WHISPER-SOFT BORDERLESS TAP CUE BELOW CENTERED ENVELOPE */}
              <p
                style={{
                  fontFamily: resolvedHeadingFont,
                  opacity: isUntying ? 0 : 0.78,
                  transform: isUntying ? 'translate3d(0, 8px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 360ms ease-out, transform 420ms ease-out',
                }}
                onClick={handleOpenEnvelope}
                className={`relative z-20 ${effectiveGuestName ? 'mt-3.5' : 'mt-7'} cursor-pointer text-[11px] font-medium uppercase tracking-[0.3em] text-[#E5BC9B]`}
              >
                Chạm mở phong bì
              </p>
            </section>
          </div>
        )}

        {/* ======================================================================
            MAIN CONTINUOUS FRAMELESS DEEP BURGUNDY INVITATION BODY
            Strictly hidden until the envelope opens — reveals smoothly on open!
           ====================================================================== */}
        <main
          aria-hidden={!isOpen}
          style={{
            opacity: isOpen || isDissolving ? 1 : 0,
            transition: reducedMotion ? 'none' : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`relative z-10 pb-24 ${
            !isOpen && !isDissolving
              ? 'pointer-events-none invisible select-none'
              : !isOpen
                ? 'pointer-events-none select-none'
                : 'visible'
          }`}
        >
          {/* --------------------------------------------------------------------
              ZONE 1: ICONIC DOUBLE ROSE-GOLD GEOMETRIC POLYGON & FLORAL WREATH HERO
              (Matches uploaded reference image layout, colors, florals & typography!)
             -------------------------------------------------------------------- */}
          <section className="relative overflow-hidden px-4 pb-10 pt-8 text-center">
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

            {/* Geometric Double Rose-Gold Polygon Stage */}
            <div className="relative mx-auto flex min-h-[565px] max-w-[392px] flex-col items-center justify-center px-7 pb-28 pt-16">
              {/* Double Intersecting 7-Faceted Rose-Gold Polygon Wireframe */}
              <DoubleRoseGoldPolygonWireframe className="absolute inset-0 z-10 h-full w-full" />

              {/* Crown Emblem: Metallic Rose-Gold Interlocking Wedding Rings & Diamond Starburst */}
              <div className="pointer-events-none absolute left-1/2 top-[11px] z-20 -translate-x-1/2 rounded-full bg-[#470A14] px-3">
                <RoseGoldWeddingCrest className="h-9 w-24" />
              </div>

              {/* Base Focal Bouquet: Photorealistic Sculptural Ivory Calla Lilies & Champagne Satin Ribbon */}
              <img
                src={BURGUNDY_CALLA_BOUQUET}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute -bottom-2 left-1/2 z-20 w-[264px] -translate-x-1/2 drop-shadow-[0_10px_22px_rgba(18,2,5,0.45)] sm:w-[284px]"
              />

              {/* Center Typography Directly on Deep Burgundy #470A14 */}
              <div className="relative z-30 flex flex-col items-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[12px] font-semibold uppercase tracking-[0.36em] text-[#E5BC9B]"
                >
                  SAVE THE DATE
                </p>

                {effectiveGuestName && (
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-2.5 border-b border-[#E5BC9B]/40 pb-0.5 text-[12.5px] italic text-[#FADEE3]"
                  >
                    Kính mời: <strong className="font-semibold not-italic text-white">{effectiveGuestName}</strong>
                  </p>
                )}

                <h1
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-7 text-balance px-2 text-[clamp(28px,7.8vw,40px)] font-normal leading-[1.26] text-[#FFF9F8] drop-shadow-[0_2px_12px_rgba(20,2,6,0.45)]"
                >
                  {brideFull}
                </h1>

                <span
                  style={{ fontFamily: resolvedScriptFont }}
                  className="my-1.5 text-[30px] leading-none text-[#E5BC9B]"
                >
                  &amp;
                </span>

                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-balance px-2 text-[clamp(28px,7.8vw,40px)] font-normal leading-[1.26] text-[#FFF9F8] drop-shadow-[0_2px_12px_rgba(20,2,6,0.45)]"
                >
                  {groomFull}
                </p>

                <div className="mt-8 space-y-1.5 px-2">
                  <p className="text-[12px] font-bold uppercase tracking-[0.11em] text-[#FFFDFC] sm:text-[13px]">
                    {venueNameDisplay}
                  </p>
                  <p className="mx-auto max-w-[270px] text-[9.5px] font-normal uppercase leading-relaxed tracking-[0.08em] text-[#ECCAD0]">
                    {venueAddressDisplay}
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="pt-1 text-[22px] font-semibold tracking-[0.12em] text-[#FFF9F8]"
                  >
                    {dateParts.dayPadded}/{dateParts.monthPadded}/{dateParts.year}
                  </p>
                </div>
              </div>
            </div>

            {/* Polygon-Trimmed Open-Air Couple Portrait Directly on Burgundy Canvas */}
            <div className="relative mx-auto mt-4 max-w-[288px]">
              <div
                data-image-asset="hero"
                role="button"
                tabIndex={0}
                onClick={() =>
                  isEditing ? onSelectImageAsset?.('hero') : setLightboxIdx(0)
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setLightboxIdx(0);
                  }
                }}
                style={{
                  clipPath:
                    'polygon(14% 0%, 86% 0%, 100% 14%, 100% 86%, 86% 100%, 14% 100%, 0% 86%, 0% 14%)',
                }}
                className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden bg-[#5D101E] p-[1.5px] shadow-[0_24px_48px_-14px_rgba(10,1,3,0.68)]"
              >
                <div
                  style={{
                    clipPath:
                      'polygon(14% 0%, 86% 0%, 100% 14%, 100% 86%, 86% 100%, 14% 100%, 0% 86%, 0% 14%)',
                  }}
                  className="h-full w-full overflow-hidden bg-[#E5BC9B] p-[1.5px]"
                >
                  <img
                    src={heroPhoto}
                    alt={`${brideShort} & ${groomShort}`}
                    style={{
                      clipPath:
                        'polygon(14% 0%, 86% 0%, 100% 14%, 100% 86%, 86% 100%, 14% 100%, 0% 86%, 0% 14%)',
                      objectPosition: card.customDesign?.heroImageFocalPoint
                        ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                        : '50% 20%',
                    }}
                    className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                  />
                </div>
                {isEditing && onSelectImageAsset && (
                  <span className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white">
                    <Camera className="h-3 w-3" /> Đổi ảnh chính
                  </span>
                )}
              </div>
            </div>
          </section>

          <BurgundyFacetDivider />

          {/* --------------------------------------------------------------------
              ZONE 2: GIA ĐÌNH HAI BÊN & LỄ VU QUY / LỄ THÀNH HÔN (100% FRAMELESS)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <BurgundyReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 py-8 text-center">
                <div className="relative z-10">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#E5BC9B]"
                  >
                    THÔNG TIN LỄ CƯỚI
                  </p>

                  {/* Two-Column Parents Directly on #470A14 Divided Only by 1px Rose-Gold Hairline */}
                  <div className="mt-6 grid grid-cols-[1fr_1px_1fr] items-start gap-3">
                    <div className="px-1">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#E5BC9B]">
                        Nhà Gái
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-1.5 text-balance text-[clamp(12px,3.3vw,14.5px)] font-semibold leading-snug text-[#FFF9F8]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-balance text-[clamp(12px,3.3vw,14.5px)] font-semibold leading-snug text-[#FFF9F8]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#E3C1C7]">
                        {card.bride.familyAddress}
                      </p>
                    </div>

                    <div className="mx-auto mt-2 h-16 w-px bg-gradient-to-b from-transparent via-[#E5BC9B]/60 to-transparent" />

                    <div className="px-1">
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#E5BC9B]">
                        Nhà Trai
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-1.5 text-balance text-[clamp(12px,3.3vw,14.5px)] font-semibold leading-snug text-[#FFF9F8]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-balance text-[clamp(12px,3.3vw,14.5px)] font-semibold leading-snug text-[#FFF9F8]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#E3C1C7]">
                        {card.groom.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Open-Air Bride & Groom Circular Cameos Directly on Burgundy */}
                  <div className="mx-auto mt-8 flex max-w-[290px] items-center justify-center gap-7">
                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() =>
                          isEditing
                            ? onSelectImageAsset?.('bride-avatar')
                            : setLightboxIdx(Math.min(1, galleryPhotos.length - 1))
                        }
                        className="group relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border border-[#E5BC9B]/85 p-1 shadow-[0_12px_28px_-8px_rgba(12,1,4,0.65)]"
                      >
                        <img
                          src={bridePhoto}
                          alt={brideShort}
                          className="h-full w-full rounded-full object-cover object-top transition duration-500 group-hover:scale-105"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white">
                            <Camera className="h-4 w-4" />
                          </span>
                        )}
                      </button>
                      <span className="mt-2 text-[9.5px] uppercase tracking-[0.2em] text-[#E5BC9B]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <span
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 whitespace-nowrap text-[clamp(18px,5.2vw,24px)] leading-tight text-[#FFF9F8]"
                      >
                        {brideShort}
                      </span>
                    </div>

                    <span
                      style={{ fontFamily: resolvedScriptFont }}
                      className="-mt-4 text-[26px] text-[#E5BC9B]"
                    >
                      &amp;
                    </span>

                    <div className="flex flex-col items-center">
                      <button
                        type="button"
                        onClick={() =>
                          isEditing
                            ? onSelectImageAsset?.('groom-avatar')
                            : setLightboxIdx(0)
                        }
                        className="group relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border border-[#E5BC9B]/85 p-1 shadow-[0_12px_28px_-8px_rgba(12,1,4,0.65)]"
                      >
                        <img
                          src={groomPhoto}
                          alt={groomShort}
                          className="h-full w-full rounded-full object-cover object-top transition duration-500 group-hover:scale-105"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute inset-0 flex items-center justify-center rounded-full bg-black/45 text-white">
                            <Camera className="h-4 w-4" />
                          </span>
                        )}
                      </button>
                      <span className="mt-2 text-[9.5px] uppercase tracking-[0.2em] text-[#E5BC9B]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <span
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 whitespace-nowrap text-[clamp(18px,5.2vw,24px)] leading-tight text-[#FFF9F8]"
                      >
                        {groomShort}
                      </span>
                    </div>
                  </div>

                  {/* Invitation Proclamation & Ceremonies Directly on Canvas (Zero Boxes!) */}
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mx-auto mt-7 max-w-[310px] text-[14px] italic leading-relaxed text-[#F5DCE0]"
                  >
                    {card.loveStoryText ||
                      'Trân trọng kính mời Quý khách tới dự buổi tiệc rượu chung vui và chúc phúc cho hành trình trăm năm của hai con chúng tôi.'}
                  </p>

                  <div className="mt-7 grid grid-cols-2 gap-4 pt-1">
                    <div>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#E5BC9B]"
                      >
                        {vuQuyEvent?.title || 'LỄ VU QUY'}
                      </p>
                      <p className="mt-1 text-[11px] text-[#F2D5DA]">
                        {vuQuyTime} • {dateParts.weekdayUpper}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-0.5 text-[18px] font-semibold tracking-[0.1em] text-[#FFF9F8]"
                      >
                        {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                      </p>
                    </div>

                    <div>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[11.5px] font-bold uppercase tracking-[0.18em] text-[#E5BC9B]"
                      >
                        {thanhHonEvent?.title || 'LỄ THÀNH HÔN'}
                      </p>
                      <p className="mt-1 text-[11px] text-[#F2D5DA]">
                        {thanhHonTime} • {dateParts.weekdayUpper}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-0.5 text-[18px] font-semibold tracking-[0.1em] text-[#FFF9F8]"
                      >
                        {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </BurgundyReveal>
          )}

          <BurgundyFacetDivider />

          {/* --------------------------------------------------------------------
              ZONE 3: THỜI ĐIỂM TIỆC CƯỚI, ĐẾM NGƯỢC & LỊCH THÁNG KHÔNG KHUNG
              (100% Frameless — ZERO calendar border box, ZERO countdown card boxes!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <BurgundyReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 py-8 text-center">
                <div className="relative z-10">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E5BC9B]"
                  >
                    NGÀY CHUNG ĐÔI
                  </p>

                  {/* Large Open-Air Date Typography Directly on Burgundy */}
                  <div className="mt-4 flex items-center justify-center gap-4">
                    <span className="text-[11px] uppercase tracking-[0.2em] text-[#ECC8CE]">
                      {banquetTime}
                    </span>
                    <span className="h-3.5 w-px bg-[#E5BC9B]/55" />
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[48px] font-medium leading-none text-[#FFF9F8]"
                    >
                      {dateParts.dayPadded}
                    </span>
                    <span className="h-3.5 w-px bg-[#E5BC9B]/55" />
                    <div className="text-left text-[11px] uppercase leading-snug tracking-[0.16em] text-[#ECC8CE]">
                      <p>THÁNG {dateParts.monthPadded}</p>
                      <p>{dateParts.year}</p>
                    </div>
                  </div>

                  {card.lunarDateDisplay && (
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1.5 text-[12px] italic text-[#DFB8BE]"
                    >
                      ({card.lunarDateDisplay})
                    </p>
                  )}

                  {/* Open-Air Reception Times (Đón khách / Khai tiệc — Zero Boxes) */}
                  <div className="mx-auto mt-5 flex max-w-[220px] items-center justify-center gap-8">
                    <div>
                      <span className="block text-[9.5px] uppercase tracking-[0.2em] text-[#E5BC9B]">
                        ĐÓN KHÁCH
                      </span>
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-0.5 block text-[20px] font-semibold text-[#FFF9F8]"
                      >
                        {banquetTime}
                      </span>
                    </div>
                    <span className="text-xs text-[#E5BC9B]/65">✦</span>
                    <div>
                      <span className="block text-[9.5px] uppercase tracking-[0.2em] text-[#E5BC9B]">
                        KHAI TIỆC
                      </span>
                      <span
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-0.5 block text-[20px] font-semibold text-[#FFF9F8]"
                      >
                        {khaiTiecTime}
                      </span>
                    </div>
                  </div>

                  {/* FRAMELESS OPEN-AIR COUNTDOWN (Numbers float directly on #470A14!) */}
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
                          <span className="-translate-y-3 text-[11px] text-[#E5BC9B]/75">✦</span>
                        )}
                        <div className="flex min-w-[54px] flex-col items-center">
                          <span
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[34px] font-medium leading-none tabular-nums text-[#FFF9F8]"
                          >
                            {u.val}
                          </span>
                          <span className="mt-1.5 text-[9.5px] uppercase tracking-[0.22em] text-[#E5BC9B]">
                            {u.label}
                          </span>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>

                  {/* FRAMELESS MONTHLY CALENDAR DIRECTLY ON #470A14 (ZERO OUTER BORDER / ZERO BOX!) */}
                  <div className="mx-auto mt-9 max-w-[276px]">
                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="text-[28px] leading-tight text-[#E5BC9B]"
                    >
                      Tháng {dateParts.monthPadded}, {dateParts.year}
                    </p>

                    <div className="mt-2 grid grid-cols-7 border-b border-[#E5BC9B]/28 pb-2 text-[9.5px] font-semibold tracking-[0.14em] text-[#E5BC9B]">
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
                                ? 'cursor-pointer hover:bg-white/10'
                                : 'cursor-default'
                            }`}
                          >
                            {isWeddingDay ? (
                              <span className="relative flex items-center justify-center">
                                <Heart className="h-7 w-7 fill-[#E5BC9B] text-[#E5BC9B] drop-shadow-[0_2px_8px_rgba(229,188,155,0.45)]" />
                                <span className="absolute text-[10px] font-bold text-[#470A14]">
                                  {dayNum}
                                </span>
                              </span>
                            ) : (
                              <span
                                style={{ fontFamily: resolvedHeadingFont }}
                                className="text-[13.5px] text-[#F5E0E4]"
                              >
                                {dayNum}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Minimalist Actions Directly on Burgundy */}
                  <div className="mt-6 flex flex-col items-center gap-3">
                    <button
                      type="button"
                      onClick={() => downloadIcsFile(calendarPayload, card.slug || 'ngay-cuoi')}
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="cursor-pointer border-b border-[#E5BC9B]/65 pb-0.5 text-[12.5px] tracking-wider text-[#E5BC9B] transition hover:border-[#FFF9F8] hover:text-[#FFF9F8]"
                    >
                      Lưu ngày cưới vào lịch (.ics)
                    </button>

                    <button
                      type="button"
                      onClick={scrollToGuestbook}
                      className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full border border-[#E5BC9B]/80 px-7 py-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FFF9F8] transition hover:bg-[#E5BC9B] hover:text-[#470A14] active:scale-97"
                    >
                      Xác nhận tham dự
                    </button>
                  </div>
                </div>
              </section>
            </BurgundyReveal>
          )}

          <BurgundyFacetDivider />

          {/* --------------------------------------------------------------------
              ZONE 4: ALBUM KHOẢNH KHẮC (OPEN-AIR 3:4 PORTRAIT COVERFLOW ON #470A14)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <BurgundyReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section
                onMouseEnter={() => setAlbumPaused(true)}
                onMouseLeave={() => setAlbumPaused(false)}
                className="relative overflow-hidden py-8 text-center"
              >
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E5BC9B]"
                >
                  KHOẢNH KHẮC HẠNH PHÚC
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[34px] leading-[1.25] text-[#FFF9F8]"
                >
                  Album Ảnh Cưới
                </h2>

                {hasCustomGalleryDesign ? (
                  <div className="mt-4 px-4">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-do-ruou-khung-da-giac-hoa-hong"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(card.themeId, 'vn-do-ruou-khung-da-giac-hoa-hong')}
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
                        const opacity = offset === 0 ? 1 : absOff === 1 ? 0.78 : 0.46;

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
                            className={`group absolute aspect-[3/4] w-[206px] cursor-pointer overflow-hidden border border-[#E5BC9B]/65 bg-[#5B0F1D] sm:w-[220px] ${
                              offset === 0
                                ? 'rounded-[10px] shadow-[0_24px_48px_-12px_rgba(8,1,3,0.75)]'
                                : 'rounded-[8px] shadow-md'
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
                                  ? 'w-5 bg-[#E5BC9B]'
                                  : 'w-1.5 bg-[#E5BC9B]/35 hover:bg-[#E5BC9B]/65'
                              }`}
                            />
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </section>
            </BurgundyReveal>
          )}

          <BurgundyFacetDivider />

          {/* --------------------------------------------------------------------
              ZONE 5: LỊCH TRÌNH NGÀY CƯỚI KHÔNG KHUNG (FRAMELESS HAIRLINE TIMELINE)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <BurgundyReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 py-8">
                <div className="relative z-10">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-center text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E5BC9B]"
                  >
                    CHƯƠNG TRÌNH HÔN LỄ
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-center text-[34px] leading-[1.25] text-[#FFF9F8]"
                  >
                    Lịch Trình Ngày Cưới
                  </h2>

                  {/* Open-Air Rose-Gold Thread Timeline Directly on #470A14 (Zero Boxes!) */}
                  <div className="relative mx-auto mt-8 max-w-[330px]">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-[118px] top-3 w-px bg-gradient-to-b from-transparent via-[#E5BC9B]/65 to-transparent"
                    />

                    <div className="space-y-6">
                      {timelineItems.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="relative grid grid-cols-[102px_32px_1fr] items-center"
                        >
                          <div className="flex items-center justify-end gap-2 pr-1">
                            <BurgundyScheduleIcon index={idx} />
                            <span
                              style={{ fontFamily: resolvedHeadingFont }}
                              className="text-[14px] font-semibold tracking-wider text-[#E5BC9B]"
                            >
                              {item.time}
                            </span>
                          </div>

                          <div className="flex justify-center">
                            <span className="z-10 h-2 w-2 rotate-45 border border-[#E5BC9B] bg-[#470A14]" />
                          </div>

                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="pl-1 text-left text-[15px] font-medium leading-snug text-[#FFF9F8]"
                          >
                            {item.title}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            </BurgundyReveal>
          )}

          <BurgundyFacetDivider />

          {/* --------------------------------------------------------------------
              ZONE 6: ĐỊA ĐIỂM TỔ CHỨC, CHỈ ĐƯỜNG & DRESS CODE TRỰC TIẾP TRÊN NỀN ĐỎ RƯỢU
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <BurgundyReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 py-8 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E5BC9B]"
                >
                  ĐỊA ĐIỂM TỔ CHỨC
                </p>
                <h2 className="mt-2.5 text-[15px] font-bold uppercase tracking-[0.1em] text-[#FFF9F8]">
                  {venueNameDisplay}
                </h2>
                <p className="mx-auto mt-1.5 max-w-[300px] text-[11.5px] leading-relaxed text-[#ECCAD0]">
                  {venueAddressDisplay}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <a
                    href={safeExternalMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#E5BC9B] bg-[#E5BC9B] px-6 py-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#470A14] shadow-[0_10px_24px_-8px_rgba(12,1,4,0.6)] transition hover:bg-[#F2CFAF]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Mở Google Maps Chỉ Đường</span>
                  </a>

                  <button
                    type="button"
                    onClick={() => setInlineMapOpen((v) => !v)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#E5BC9B]/55 px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#E5BC9B] transition hover:border-[#E5BC9B] hover:text-white"
                  >
                    <MapPin className="h-3.5 w-3.5" />
                    <span>{inlineMapOpen ? 'Thu gọn bản đồ' : 'Xem bản đồ tại đây'}</span>
                  </button>
                </div>

                {inlineMapOpen && (
                  <div className="relative mx-auto mt-5 aspect-[4/3] max-w-[356px] overflow-hidden rounded-[12px] border border-[#E5BC9B]/55 shadow-lg">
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
                      className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-[#470A14]/90 px-3 py-1 text-[10px] font-semibold text-[#E5BC9B] backdrop-blur-xs hover:text-white"
                    >
                      <ExternalLink className="h-3 w-3" />
                      <span>Mở rộng</span>
                    </a>
                  </div>
                )}

                {/* Open-Air Dress Code Swatches Directly on #470A14 */}
                <div className="mt-10">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#E5BC9B]"
                  >
                    DRESS CODE
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[12.5px] italic text-[#ECCAD0]"
                  >
                    Gợi ý sắc màu trang phục dự tiệc
                  </p>

                  <div className="mt-4 flex items-center justify-center gap-5">
                    {dressCodeColors.map((sw) => (
                      <div key={sw.hex} className="flex flex-col items-center gap-1.5">
                        <span
                          title={sw.label}
                          style={{ backgroundColor: sw.hex }}
                          className="h-9 w-9 rounded-full border border-[#FFF9F8]/75 shadow-[0_6px_16px_rgba(12,1,4,0.5)] ring-1 ring-[#E5BC9B]/45"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </BurgundyReveal>
          )}

          <BurgundyFacetDivider />

          {/* --------------------------------------------------------------------
              ZONE 7: SỔ LƯU BÚT & XÁC NHẬN THAM DỰ KHÔNG KHUNG
              (Underline-only inputs & hairline wish list directly on #470A14!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <div ref={guestbookSectionRef}>
              <BurgundyReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative overflow-hidden px-6 py-8">
                  <div className="relative z-10 mx-auto max-w-[348px]">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-center text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E5BC9B]"
                    >
                      LỜI CHÚC HẠNH PHÚC
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-center text-[34px] leading-[1.25] text-[#FFF9F8]"
                    >
                      Sổ Lưu Bút &amp; RSVP
                    </h2>

                    <form onSubmit={handleSubmitGuestbook} className="mt-6 space-y-4">
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tên của bạn *"
                        className="w-full border-0 border-b border-[#E5BC9B]/45 bg-transparent px-1 py-2.5 text-[13px] text-[#FFF9F8] placeholder:text-[#D8AFB7]/70 focus:border-[#E5BC9B] focus:outline-none"
                      />

                      <textarea
                        rows={2}
                        maxLength={600}
                        value={rsvpWish}
                        onChange={(e) => setRsvpWish(e.target.value)}
                        placeholder="Gửi lời chúc tốt đẹp tới cô dâu & chú rể..."
                        className="w-full resize-none border-0 border-b border-[#E5BC9B]/45 bg-transparent px-1 py-2 text-[13px] text-[#FFF9F8] placeholder:text-[#D8AFB7]/70 focus:border-[#E5BC9B] focus:outline-none"
                      />

                      {showRsvpOptions && (
                        <div className="space-y-3 pt-1 text-[11.5px]">
                          <div className="grid grid-cols-2 gap-2.5">
                            <button
                              type="button"
                              onClick={() => setRsvpStatus('attending')}
                              className={`min-h-[38px] cursor-pointer rounded-full border px-3 py-1 font-medium transition ${
                                rsvpStatus === 'attending'
                                  ? 'border-[#E5BC9B] bg-[#E5BC9B] text-[#470A14]'
                                  : 'border-[#E5BC9B]/40 bg-transparent text-[#F2D5DA]'
                              }`}
                            >
                              Sẽ tham dự
                            </button>
                            <button
                              type="button"
                              onClick={() => setRsvpStatus('declined')}
                              className={`min-h-[38px] cursor-pointer rounded-full border px-3 py-1 font-medium transition ${
                                rsvpStatus === 'declined'
                                  ? 'border-[#E5BC9B] bg-[#E5BC9B] text-[#470A14]'
                                  : 'border-[#E5BC9B]/40 bg-transparent text-[#F2D5DA]'
                              }`}
                            >
                              Rất tiếc bận việc
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-3">
                            <select
                              value={rsvpSide}
                              onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                              className="border-0 border-b border-[#E5BC9B]/45 bg-[#470A14] py-2 text-[12px] text-[#FFF9F8] focus:border-[#E5BC9B] focus:outline-none"
                            >
                              <option value="bride">Khách Nhà Gái</option>
                              <option value="groom">Khách Nhà Trai</option>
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
                                className="border-0 border-b border-[#E5BC9B]/45 bg-transparent py-2 text-[12px] text-[#FFF9F8] focus:border-[#E5BC9B] focus:outline-none"
                              />
                            ) : (
                              <input
                                type="tel"
                                maxLength={25}
                                value={rsvpPhone}
                                onChange={(e) => setRsvpPhone(e.target.value)}
                                placeholder="Số điện thoại"
                                className="border-0 border-b border-[#E5BC9B]/45 bg-transparent py-2 text-[12px] text-[#FFF9F8] focus:border-[#E5BC9B] focus:outline-none"
                              />
                            )}
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between pt-2">
                        <button
                          type="button"
                          onClick={() => setShowRsvpOptions((v) => !v)}
                          className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 text-[11px] text-[#E5BC9B] transition hover:text-white"
                        >
                          <PenLine className="h-3.5 w-3.5" />
                          <span>{showRsvpOptions ? 'Ẩn tùy chọn tham dự' : 'Chọn tham dự / số khách'}</span>
                        </button>

                        <button
                          type="submit"
                          disabled={submitting}
                          className="inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full border border-[#E5BC9B] bg-[#E5BC9B] px-6 py-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#470A14] shadow-sm transition hover:bg-[#F2CFAF] disabled:opacity-60"
                        >
                          {submitting ? 'Đang gửi...' : 'Gửi Lời Chúc'}
                        </button>
                      </div>

                      {submitError && (
                        <p className="text-center text-[11.5px] text-[#FFB8C6]">{submitError}</p>
                      )}
                      {submitSuccess && (
                        <p className="flex items-center justify-center gap-1.5 text-center text-[11.5px] text-[#F5D6B8]">
                          <CheckCircle2 className="h-3.5 w-3.5 text-[#E5BC9B]" />
                          <span>Cảm ơn bạn đã gửi lời chúc phúc tới hai vợ chồng!</span>
                        </p>
                      )}
                    </form>

                    {/* Open-Air Hairline Guestbook Wishes Directly on Burgundy (Zero White Cards!) */}
                    {wishes.length > 0 && (
                      <div className="mt-8 max-h-64 space-y-3.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 15).map((w) => (
                          <div
                            key={w.id}
                            className="border-b border-[#E5BC9B]/20 pb-3 text-left last:border-b-0"
                          >
                            <div className="flex items-baseline justify-between gap-2">
                              <span
                                style={{ fontFamily: resolvedHeadingFont }}
                                className="text-[14px] font-semibold text-[#E5BC9B]"
                              >
                                {w.authorName}
                              </span>
                              <span className="text-[9.5px] text-[#CFA3AC]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12px] leading-relaxed text-[#FAF0F2]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </section>
              </BurgundyReveal>
            </div>
          )}

          <BurgundyFacetDivider />

          {/* --------------------------------------------------------------------
              ZONE 8: ĐÔI PHONG BAO GẤM ĐỎ RƯỢU THÊU HOA MỪNG CƯỚI & CHÂN TRANG
              (True-alpha silk brocade envelopes directly on #470A14 — hides QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <BurgundyReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 pb-8 pt-8 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#E5BC9B]"
                >
                  HỘP QUÀ MỪNG CƯỚI
                </p>
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mx-auto mt-1.5 max-w-[280px] text-[12.5px] italic text-[#ECCAD0]"
                >
                  Chạm nhẹ vào đôi phong bao gấm để gửi quà mừng tới cô dâu &amp; chú rể
                </p>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  aria-label="Mở phong bao gấm mừng cưới VietQR"
                  className="group relative mx-auto mt-4 block w-56 cursor-pointer transition-transform duration-500 hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E5BC9B]"
                >
                  <img
                    src={BURGUNDY_BROCADE_GIFTS_ART}
                    alt="Đôi phong bao gấm đỏ rượu mừng cưới"
                    className="mx-auto h-auto w-full object-contain drop-shadow-[0_18px_30px_rgba(10,1,3,0.65)] transition duration-500 group-hover:scale-[1.03]"
                  />
                </button>

                {/* Closing Floral & Signature Footer Directly on #470A14 */}
                <div className="relative mt-10 flex flex-col items-center pt-2">
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="px-2 text-[34px] leading-[1.25] text-[#FFF9F8]"
                  >
                    {brideShort} <span className="text-[26px] text-[#E5BC9B]">&amp;</span> {groomShort}
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[11px] uppercase tracking-[0.3em] text-[#E5BC9B]"
                  >
                    THANK YOU • {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                  </p>

                  {!isEditing && (
                    <button
                      type="button"
                      onClick={handleReplayEnvelope}
                      className="mt-6 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b border-[#E5BC9B]/45 pb-0.5 text-[10.5px] uppercase tracking-[0.22em] text-[#E5BC9B] transition hover:border-[#FFF9F8] hover:text-[#FFF9F8]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Xem lại mở phong bì</span>
                    </button>
                  )}

                  {shouldShowWatermark(card) && (
                    <p className="mt-4 text-[10px] tracking-[0.16em] text-[#E5BC9B]/75">
                      Thiết kế bởi Thiệp 2T • thiep2t.id.vn
                    </p>
                  )}
                </div>
              </section>
            </BurgundyReveal>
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
                variant="velvet-gold"
              />
            )}

            {card.music?.enabled && musicSpec.source !== 'spotify' && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
                className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#E5BC9B]/75 bg-[#5E0F1D]/92 text-[#FFF7F4] shadow-[0_10px_24px_rgba(8,1,3,0.65)] backdrop-blur-md transition hover:scale-105 active:scale-95"
              >
                {isMusicPlaying ? (
                  <Music className="h-4 w-4 animate-spin text-[#E5BC9B] [animation-duration:5s]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#D8AFB7]" />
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

        {/* Concealed VietQR Gift Modal (styled in matching Royal Crimson palette) */}
        <Suspense fallback={null}>
          {giftModalOpen && (
            <DigitalGiftModal
              isOpen={giftModalOpen}
              onClose={() => setGiftModalOpen(false)}
              bankGroom={card.bankGroom}
              bankBride={card.bankBride}
              groomShortName={groomShort}
              brideShortName={brideShort}
              themeId="royal-crimson"
            />
          )}
        </Suspense>

        {/* Fullscreen Photo Lightbox */}
        {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-4"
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
