import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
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
import { SmartCoupleNames } from './SmartCoupleNames';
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

export interface NewspaperWeddingPostCardViewProps {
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
const MONTHS_EN_SHORT = [
  'JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN',
  'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC',
];
const MONTHS_EN_FULL = [
  'JANUARY', 'FEBRUARY', 'MARCH', 'APRIL', 'MAY', 'JUNE',
  'JULY', 'AUGUST', 'SEPTEMBER', 'OCTOBER', 'NOVEMBER', 'DECEMBER',
];
const WEEKDAYS_EN_UPPER = [
  'SUNDAY', 'MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY',
];

const ORCHID_PROP_ART = '/images/vn-wedding/newspaper-orchid-blossom.webp';
const POSTAL_GIFT_ENVELOPES_ART = '/images/vn-wedding/newspaper-gift-envelope.webp';
const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-garden-sunlight.webp';
const DEFAULT_SECOND_PHOTO = '/images/vn-wedding/couple-dalat-pine.webp';
const DEFAULT_THIRD_PHOTO = '/images/vn-wedding/couple-studio-ivory.webp';

/** Fine archival matte newsprint paper micro-fiber SVG data URI (zero runtime cost) */
const NEWSPRINT_PAPER_FIBER_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160' viewBox='0 0 160 160'%3E%3Cpath d='M12 28 Q34 24 54 30 M96 18 Q116 23 138 17 M24 94 Q46 99 68 91 M86 132 Q112 126 140 135' stroke='%239C9486' stroke-width='0.5' fill='none' opacity='0.14'/%3E%3Ccircle cx='42' cy='58' r='0.75' fill='%23888072' opacity='0.13'/%3E%3Ccircle cx='124' cy='78' r='0.65' fill='%23787165' opacity='0.12'/%3E%3Ccircle cx='78' cy='116' r='0.55' fill='%239C9486' opacity='0.14'/%3E%3C/svg%3E\")";

const NEWSPAPER_DEFAULT_TIMELINE: NonNullable<WeddingCardData['timeline']> = [
  { id: 'np-1', time: '16:00', title: 'Lễ Gia Tiên' },
  { id: 'np-2', time: '16:30', title: 'Đón Khách' },
  { id: 'np-3', time: '17:00', title: 'Chào Bàn' },
  { id: 'np-4', time: '17:30', title: 'Nhập Tiệc' },
  { id: 'np-5', time: '19:00', title: 'Văn Nghệ' },
  { id: 'np-6', time: '20:30', title: 'Chung Vui' },
];

/** Exact 6 refined neutral-editorial dresscode capsules from the reference newspaper spread */
const NEWSPAPER_DRESSCODE_CAPSULES = [
  { label: 'Black', hex: '#181715', textHex: '#F7F4EE' },
  { label: 'Gray', hex: '#9D9B97', textHex: '#FFFFFF' },
  { label: 'Nude', hex: '#DFC7B3', textHex: '#231F1B' },
  { label: 'Cream', hex: '#CBB195', textHex: '#231F1B' },
  { label: 'Beige', hex: '#AC8C6D', textHex: '#FFFFFF' },
  { label: 'Brown', hex: '#866246', textHex: '#FFFFFF' },
] as const;

/** 14 delicate white orchid micro-petals & archival paper flecks released on envelope unseal (GPU transform + opacity) */
const POSTAL_RELEASE_PARTICLES: ReadonlyArray<{
  dx: number;
  dy: number;
  rot: number;
  w: number;
  h: number;
  delayMs: number;
  durMs: number;
  color: string;
}> = [
  { dx: -118, dy: -96, rot: -42, w: 12, h: 7.5, delayMs: 25, durMs: 1480, color: '#FFFFFF' },
  { dx: 122, dy: -88, rot: 48, w: 11.5, h: 7, delayMs: 55, durMs: 1540, color: '#FAF6EE' },
  { dx: -140, dy: -16, rot: -74, w: 10, h: 6.5, delayMs: 90, durMs: 1600, color: '#E8DFCF' },
  { dx: 144, dy: -12, rot: 68, w: 11, h: 7, delayMs: 80, durMs: 1580, color: '#FFFFFF' },
  { dx: -102, dy: 72, rot: -118, w: 9.5, h: 6, delayMs: 120, durMs: 1640, color: '#D7C4B0' },
  { dx: 108, dy: 68, rot: 124, w: 10, h: 6.5, delayMs: 110, durMs: 1620, color: '#FAF5EC' },
  { dx: -48, dy: -138, rot: -20, w: 9, h: 5.5, delayMs: 140, durMs: 1680, color: '#FFFFFF' },
  { dx: 54, dy: -132, rot: 24, w: 9, h: 5.5, delayMs: 155, durMs: 1700, color: '#C9B39B' },
  { dx: -82, dy: -120, rot: -58, w: 8.5, h: 5.5, delayMs: 175, durMs: 1720, color: '#FFFFFF' },
  { dx: 88, dy: -116, rot: 60, w: 8.5, h: 5.5, delayMs: 165, durMs: 1700, color: '#B4564E' },
  { dx: -124, dy: 30, rot: -92, w: 9, h: 6, delayMs: 195, durMs: 1760, color: '#FFFFFF' },
  { dx: 128, dy: 34, rot: 94, w: 9, h: 6, delayMs: 185, durMs: 1740, color: '#DFD6C7' },
  { dx: -38, dy: 112, rot: -138, w: 8, h: 5, delayMs: 210, durMs: 1780, color: '#FAF6EE' },
  { dx: 42, dy: 108, rot: 142, w: 8, h: 5, delayMs: 225, durMs: 1800, color: '#B4564E' },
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

/** Dynamically load classic Blackletter newspaper masthead font (UnifrakturMaguntia) once per document */
function ensureNewspaperMastheadFont(): void {
  if (typeof document === 'undefined') return;
  const id = 'thiep2t-newspaper-blackletter-font';
  if (document.getElementById(id)) return;
  const link = document.createElement('link');
  link.id = id;
  link.rel = 'stylesheet';
  link.href = 'https://fonts.googleapis.com/css2?family=UnifrakturMaguntia&display=swap';
  document.head.appendChild(link);
}

/** Crisp Editorial Double Newspaper Rule (Thick 1.5px + Thin 0.75px directly on #F4F1EA) */
const EditorialDoubleRule: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div aria-hidden="true" className={`w-full ${className}`}>
    <div className="h-[1.5px] w-full bg-[#181715]" />
    <div className="mt-[2.5px] h-[0.75px] w-full bg-[#181715]/80" />
  </div>
);

/** Authentic Circular Vintage Postal Stamp SVG (Terracotta #8C2D2B for envelope OR Graphite #524E48 for newspaper spread) */
const VintagePostmarkStamp: React.FC<{
  topArc: string;
  centerTop: string;
  centerBottom: string;
  bottomArc: string;
  colorHex?: string;
  withWaves?: boolean;
  className?: string;
}> = ({
  topArc,
  centerTop,
  centerBottom,
  bottomArc,
  colorHex = '#8C2D2B',
  withWaves = false,
  className = 'h-20 w-20',
}) => {
  const uid = useMemo(() => `pm-${Math.random().toString(36).slice(2, 8)}`, []);
  return (
    <div className={`pointer-events-none inline-flex items-center ${className}`}>
      {withWaves && (
        <svg viewBox="0 0 42 32" fill="none" aria-hidden="true" className="-mr-2 h-8 w-10 shrink-0 opacity-75">
          {[5, 11, 17, 23, 29].map((y) => (
            <path
              key={y}
              d={`M1 ${y} Q 10 ${y - 3}, 20 ${y} T 41 ${y}`}
              stroke={colorHex}
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          ))}
        </svg>
      )}
      <svg viewBox="0 0 100 100" fill="none" aria-hidden="true" className="h-full w-full">
        <defs>
          <path id={`${uid}-top`} d="M 18,50 A 32,32 0 1,1 82,50" />
          <path id={`${uid}-bot`} d="M 84,52 A 34,34 0 1,1 16,52" />
        </defs>
        <circle cx="50" cy="50" r="45" stroke={colorHex} strokeWidth="2.1" strokeOpacity="0.88" />
        <circle cx="50" cy="50" r="41" stroke={colorHex} strokeWidth="0.8" strokeOpacity="0.65" />
        <circle cx="50" cy="50" r="24" stroke={colorHex} strokeWidth="1" strokeOpacity="0.72" />
        <text
          fill={colorHex}
          fontSize="8.2"
          fontWeight="700"
          letterSpacing="1.6"
          style={{ fontFamily: '"Be Vietnam Pro", sans-serif' }}
        >
          <textPath href={`#${uid}-top`} startOffset="50%" textAnchor="middle">
            ★ {topArc.slice(0, 14)} ★
          </textPath>
        </text>
        <text
          fill={colorHex}
          fontSize="7.8"
          fontWeight="700"
          letterSpacing="1.4"
          style={{ fontFamily: '"Be Vietnam Pro", sans-serif' }}
        >
          <textPath href={`#${uid}-bot`} startOffset="50%" textAnchor="middle">
            {bottomArc.slice(0, 16)}
          </textPath>
        </text>
        <text
          x="50"
          y="47"
          textAnchor="middle"
          fill={colorHex}
          fontSize="8.4"
          fontWeight="700"
          letterSpacing="0.8"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          {centerTop}
        </text>
        <text
          x="50"
          y="58"
          textAnchor="middle"
          fill={colorHex}
          fontSize="9.2"
          fontWeight="800"
          letterSpacing="0.6"
          style={{ fontFamily: '"Cormorant Garamond", Georgia, serif' }}
        >
          {centerBottom}
        </text>
      </svg>
    </div>
  );
};

/** Fine Black-Ink Hand-Drawn Editorial Wedding Timeline Icons (Matching Reference Newspaper 1:1) */
const EditorialTimelineIcon: React.FC<{ index: number }> = ({ index }) => {
  const mod = index % 6;
  if (mod === 0) {
    // Interlocking Wedding Rings
    return (
      <svg viewBox="0 0 36 26" fill="none" aria-hidden="true" className="h-6 w-8 text-[#181715]">
        <circle cx="13.5" cy="14.5" r="7" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="22.5" cy="14.5" r="7" stroke="currentColor" strokeWidth="1.2" />
        <polygon points="13.5,3 16,6 13.5,8 11,6" stroke="currentColor" strokeWidth="1" />
        <path d="M9 4 L10.5 5.2 M18 4 L16.5 5.2" stroke="currentColor" strokeWidth="0.9" strokeLinecap="round" />
      </svg>
    );
  }
  if (mod === 1) {
    // Vintage Camera
    return (
      <svg viewBox="0 0 36 26" fill="none" aria-hidden="true" className="h-6 w-8 text-[#181715]">
        <rect x="6" y="8" width="24" height="14" rx="2" stroke="currentColor" strokeWidth="1.2" />
        <path d="M13 8 L15 5 H21 L23 8" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="18" cy="15" r="4.2" stroke="currentColor" strokeWidth="1.15" />
        <circle cx="25.5" cy="11.5" r="1" fill="currentColor" />
      </svg>
    );
  }
  if (mod === 2) {
    // Floral / Welcome Toast Arch
    return (
      <svg viewBox="0 0 36 26" fill="none" aria-hidden="true" className="h-6 w-8 text-[#181715]">
        <path d="M9 22 V13 A9 9 0 0 1 27 13 V22" stroke="currentColor" strokeWidth="1.2" />
        <path d="M14 22 C14 17, 16 14, 18 14 C20 14, 22 17, 22 22" stroke="currentColor" strokeWidth="1.1" />
        <circle cx="18" cy="10.5" r="1.8" stroke="currentColor" strokeWidth="1.05" />
        <path d="M6 22 H30" stroke="currentColor" strokeWidth="1.1" />
      </svg>
    );
  }
  if (mod === 3) {
    // Fine Dining Plate & Cutlery
    return (
      <svg viewBox="0 0 36 26" fill="none" aria-hidden="true" className="h-6 w-8 text-[#181715]">
        <circle cx="18" cy="13.5" r="7" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="18" cy="13.5" r="4.2" stroke="currentColor" strokeWidth="0.9" strokeDasharray="2 1.5" />
        <path d="M7.5 7 V20 M6 7 V11.5 M9 7 V11.5 M6 11.5 H9" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
        <path d="M28.5 7 V20 M28.5 7 C30.5 8.5, 30.5 12, 28.5 13.5" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round" />
      </svg>
    );
  }
  if (mod === 4) {
    // Vintage Acoustic Music & Microphone
    return (
      <svg viewBox="0 0 36 26" fill="none" aria-hidden="true" className="h-6 w-8 text-[#181715]">
        <path d="M14 19 V7 L25 5 V16.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        <ellipse cx="11.8" cy="19.2" rx="2.6" ry="2" stroke="currentColor" strokeWidth="1.15" />
        <ellipse cx="22.8" cy="16.8" rx="2.6" ry="2" stroke="currentColor" strokeWidth="1.15" />
      </svg>
    );
  }
  // Champagne Glasses Clinking (Ending Party / Chung vui)
  return (
    <svg viewBox="0 0 36 26" fill="none" aria-hidden="true" className="h-6 w-8 text-[#181715]">
      <path d="M10 6 L15 5 L14 13 C13.5 15, 11 15.2, 10.2 13.4 Z M12.2 14.8 L11 21 M8.8 21 H13.6" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M21 5 L26 6 L25.8 13.4 C25 15.2, 22.5 15, 22 13 Z M23.8 14.8 L25 21 M22.4 21 H27.2" stroke="currentColor" strokeWidth="1.15" strokeLinejoin="round" />
      <path d="M18 2 V4.5 M15.5 3.5 L16.8 4.8 M20.5 3.5 L19.2 4.8" stroke="currentColor" strokeWidth="0.95" strokeLinecap="round" />
    </svg>
  );
};

/** One-shot calm IntersectionObserver reveal (GPU transform + opacity only) */
const EditorialReveal: React.FC<{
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

function parseNewspaperCalendar(card: WeddingCardData) {
  const featured = resolveFeaturedWeddingEvent(card.events);
  const fallbackYmd =
    parseVietnameseDateToYmd(featured?.date || '') ||
    parseVietnameseDateToYmd(card.weddingDateDisplay) ||
    '2027-01-21';
  const fallbackHm = featured?.time || card.weddingTimeDisplay || '18:00';
  const parsed = extractYmdHmFromIso(card.targetIsoDate, fallbackYmd, fallbackHm);

  const { year, month, day } = parsed;
  const firstDayJs = new Date(year, month - 1, 1).getDay();
  const leadingBlanks = (firstDayJs + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();

  const cells: Array<number | null> = [];
  for (let i = 0; i < leadingBlanks; i += 1) cells.push(null);
  for (let d = 1; d <= daysInMonth; d += 1) cells.push(d);

  const jsDay = new Date(year, month - 1, day).getDay();

  return {
    year,
    yearShort: String(year).slice(-2),
    month,
    day,
    dayPadded: String(day).padStart(2, '0'),
    monthPadded: String(month).padStart(2, '0'),
    monthEnShort: MONTHS_EN_SHORT[month - 1] || 'JAN',
    monthEnFull: MONTHS_EN_FULL[month - 1] || 'JANUARY',
    weekdayUpperVi: parsed.weekdayUpper || 'CHỦ NHẬT',
    weekdayEnUpper: WEEKDAYS_EN_UPPER[jsDay] || 'SUNDAY',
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

export const NewspaperWeddingPostCardView: React.FC<NewspaperWeddingPostCardViewProps> = ({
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

  useEffect(() => {
    ensureNewspaperMastheadFont();
  }, []);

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

  const autoTextSyncKey = `newspaper-wedding-post|${card.slug}|${card.groom.fullName}|${card.groom.shortName}|${card.bride.fullName}|${card.bride.shortName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  const customHeadingFontId = card.customDesign?.fontFamily;
  const customScriptFontId = card.customDesign?.scriptFontFamily;
  const customBodyFontId = card.customDesign?.bodyFontFamily;

  useEffect(() => {
    ensureCardFontLoaded(customHeadingFontId);
    ensureCardFontLoaded(customScriptFontId);
    ensureCardFontLoaded(customBodyFontId);
  }, [customHeadingFontId, customScriptFontId, customBodyFontId]);

  const mastheadFont = '"UnifrakturMaguntia", "Playfair Display", Georgia, serif';
  const resolvedHeadingFont =
    resolveCardFontCss(customHeadingFontId) ||
    '"Playfair Display", "Cormorant Garamond", Georgia, serif';
  const resolvedScriptFont =
    resolveCardFontCss(customScriptFontId) ||
    '"Dancing Script", "Great Vibes", cursive';
  const resolvedBodyFont =
    resolveCardFontCss(customBodyFontId) || '"Be Vietnam Pro", system-ui, sans-serif';
  const fontScale = card.customDesign?.fontSizeScale ?? 1;

  // Zero-Jump 1:1 Pure-2D Two-Wing Vintage Postal Jacket Opening:
  // 'sealed' -> 'stamping' (terracotta circular postmark stamps + ink ripple + AIR MAIL strip glides + 14 delicate petals)
  // -> 'parting' (left & right matte cream cotton postal wings glide smoothly apart to ±104%, directly revealing the real live 1:1 front page underneath with ZERO zoom/scale jump!)
  // -> 'open' (wings are already off-screen; clean unmount with 0px layout shift)
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview || isEditing));
  const [openPhase, setOpenPhase] = useState<'sealed' | 'stamping' | 'parting' | 'open'>(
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
      setOpenPhase('parting');
      const t = window.setTimeout(() => {
        setOpenPhase('open');
        setOpenState(true);
      }, 260);
      timersRef.current = [t];
      return;
    }

    clearTimers();
    setOpenPhase('stamping');
    const tPart = window.setTimeout(() => setOpenPhase('parting'), 340);
    const tOpen = window.setTimeout(() => {
      setOpenPhase('open');
      setOpenState(true);
    }, 1780);
    timersRef.current = [tPart, tOpen];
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
      DEFAULT_SECOND_PHOTO,
      DEFAULT_THIRD_PHOTO,
      '/images/vn-wedding/couple-aodai-ivory.webp',
      '/images/vn-wedding/couple-aodai-red.webp',
      '/images/vn-wedding/bride-gown-garden.webp',
    ];
  }, [card.gallery]);

  useEffect(() => {
    if (!isOpen || isEditing || reducedMotion || albumPaused || galleryPhotos.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % galleryPhotos.length);
    }, 4400);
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

  const dateParts = useMemo(() => parseNewspaperCalendar(card), [card]);

  // RSVP & Guestbook
  useEffect(() => {
    if (!isPreview && card.slug) {
      void syncCardFeedback(card.slug);
    }
  }, [isPreview, card.slug, syncCardFeedback]);

  const wishes = getWishesBySlug(card.slug);
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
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
        err instanceof Error ? err.message : 'Chưa thể gửi hồi âm lúc này. Vui lòng thử lại nhé!'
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

  // Resolved names, events & photos
  const isDemo = isCatalogDemoCard(card, undefined, isPreview);
  const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Ngô Duy Long' : 'Chú Rể');
  const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Duy Long' : 'Chú Rể');
  const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Đoàn Phương Hân' : 'Cô Dâu');
  const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Phương Hân' : 'Cô Dâu');
  const heroPhoto = card.heroPhotoUrl || DEFAULT_HERO_PHOTO;
  const featureSecondPhoto = galleryPhotos[1] || (isDemo ? DEFAULT_SECOND_PHOTO : heroPhoto);
  const dresscodeSidePhoto = galleryPhotos[2] || (isDemo ? DEFAULT_THIRD_PHOTO : galleryPhotos[0] || heroPhoto);

  const featuredEvent = resolveFeaturedWeddingEvent(card.events);
  const venueNameDisplay = featuredEvent?.venueName || 'PARK HYATT SAIGON';
  const venueAddressDisplay =
    featuredEvent?.address || '02 Công Trường Lam Sơn, Bến Nghé, Quận 1, TP. Hồ Chí Minh';
  const venueMapUrl = sanitizeExternalUrl(
    featuredEvent?.mapUrl ||
      `https://maps.google.com/?q=${encodeURIComponent(`${venueNameDisplay} ${venueAddressDisplay}`)}`
  );
  const venueMapEmbedUrl = `https://maps.google.com/maps?q=${encodeURIComponent(
    `${venueNameDisplay} ${venueAddressDisplay}`
  )}&t=&z=15&ie=UTF8&iwloc=&output=embed`;

  const scheduleItems =
    card.timeline && card.timeline.length > 0 ? card.timeline : NEWSPAPER_DEFAULT_TIMELINE;
  const hiddenSet = new Set(card.customDesign?.hiddenSections || []);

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

  const hasCustomGalleryDesign = Boolean(
    (card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto') ||
      (card.customDesign?.galleryPhotoShape && card.customDesign.galleryPhotoShape !== 'auto') ||
      (card.customDesign?.galleryTransition && card.customDesign.galleryTransition !== 'auto')
  );

  const dressCodeCapsules = useMemo(() => {
    const custom = card.customDesign?.vipDressCode?.colors?.filter(Boolean);
    if (custom && custom.length > 0) {
      return custom.map((hex, i) => ({
        label: `Tone ${i + 1}`,
        hex,
        textHex: '#FFFFFF',
      }));
    }
    return NEWSPAPER_DRESSCODE_CAPSULES;
  }, [card.customDesign?.vipDressCode?.colors]);

  const handleDownloadIcs = () => {
    downloadIcsFile(
      {
        title: `Lễ Thành Hôn ${groomShort} & ${brideShort}`,
        targetIsoDate: card.targetIsoDate,
        eventTime: featuredEvent?.time || card.weddingTimeDisplay,
        venueName: venueNameDisplay,
        address: venueAddressDisplay,
      },
      card.slug || 'the-wedding-post'
    );
  };

  const isStamping = openPhase !== 'sealed';
  const isParting = openPhase === 'parting' || openPhase === 'open';
  const showOpeningOverlay = !isOpen && openPhase !== 'open';

  /** Continuous unbroken archival matte newsprint paper canvas */
  const seamlessNewsprintStyle: React.CSSProperties = {
    backgroundColor: '#F4F1EA',
    backgroundImage: `${NEWSPRINT_PAPER_FIBER_URI}, radial-gradient(ellipse at 50% 0%, rgba(255,253,248,0.65) 0%, rgba(244,241,234,0) 64%)`,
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
      className={`relative w-full overflow-x-clip text-[#181715] ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-[#F4F1EA]'
            : 'min-h-full bg-[#F4F1EA]'
          : 'min-h-[100dvh] bg-[#DED9CE] sm:py-6'
      }`}
    >
      {/* Lightweight GPU-only keyframes for postal stamp pulse & floating petals */}
      <style>{`
        @keyframes npStampPulse {
          0% { transform: scale(1) rotate(-8deg); }
          35% { transform: scale(0.9) rotate(-11deg); }
          70% { transform: scale(1.04) rotate(-7deg); }
          100% { transform: scale(1) rotate(-8deg); }
        }
        @keyframes npInkRipple {
          0% { transform: scale(0.75); opacity: 0.72; }
          100% { transform: scale(1.85); opacity: 0; }
        }
        @keyframes npPetalFloat {
          0% { transform: translate3d(0, 0, 0) rotate(0deg) scale(0.5); opacity: 0; }
          16% { opacity: 0.92; }
          82% { opacity: 0.78; }
          100% { transform: translate3d(var(--dx), var(--dy), 0) rotate(var(--rot)) scale(1.02); opacity: 0; }
        }
      `}</style>

      {/* Center Single Continuous Archival Newspaper Column */}
      <div
        style={seamlessNewsprintStyle}
        className={`relative mx-auto w-full ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[22px] sm:shadow-[0_32px_90px_-24px_rgba(24,23,21,0.34)] sm:ring-1 sm:ring-[#181715]/12'
        }`}
      >
        <UniversalTextEditLayer
          rootRef={cardRootRef}
          controls={resolvedSubControls}
          syncKey={autoTextSyncKey}
        />

        {/* ======================================================================
            SCENE 0: ZERO-JUMP 1:1 PURE-2D TWO-WING VINTAGE POSTAL JACKET
            Aligned pixel-for-pixel inside the exact 440px column directly over
            the real live "The Wedding Post" front page — ZERO scale/zoom jolt!
           ====================================================================== */}
        {showOpeningOverlay && (
          <div
            style={{
              pointerEvents: isParting ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex h-[100dvh] items-stretch justify-center overflow-hidden pb-[env(safe-area-inset-bottom)] sm:h-auto sm:py-6'
            }
          >
            <section
              aria-label="Mở phong bì thư báo cưới The Wedding Post"
              onClick={handleOpenEnvelope}
              className={`relative flex h-full w-full cursor-pointer flex-col items-center justify-between overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-[22px] sm:shadow-[0_32px_90px_-24px_rgba(24,23,21,0.34)] sm:ring-1 sm:ring-[#181715]/12'
              }`}
            >
            {/* LEFT MATTE CREAM COTTON POSTAL WING — Glides smoothly off left edge (Pure 2D GPU translate3d) */}
            <div
              aria-hidden="true"
              style={{
                backgroundColor: '#FAF8F3',
                backgroundImage: `${NEWSPRINT_PAPER_FIBER_URI}, linear-gradient(90deg, #F5F2EA 0%, #FAF8F3 84%, #EFECE3 100%)`,
                transform: reducedMotion
                  ? 'translate3d(0, 0, 0)'
                  : isParting
                    ? 'translate3d(-104%, 0, 0)'
                    : 'translate3d(0, 0, 0)',
                opacity: reducedMotion && isParting ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 240ms ease-out'
                  : 'transform 1380ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[50.4%] border-r border-[#181715]/12 shadow-[8px_0_24px_-8px_rgba(24,23,21,0.16)]"
            >
              {/* Subtle Inner Hairline Stationery Margin on Left Wing */}
              <div className="absolute inset-y-5 left-5 right-0 border-y border-l border-[#181715]/12" />

              {/* Left Wing Top-Left Postal Return Mark */}
              <div className="relative z-10 px-6 pt-10 text-left">
                <p className="text-[7.5px] font-semibold uppercase tracking-[0.26em] text-[#7A756D]">
                  SPECIAL EDITION
                </p>
                <p className="mt-0.5 text-[7px] uppercase tracking-[0.2em] text-[#8E887D]">
                  NO. {dateParts.dayPadded} • {dateParts.year}
                </p>
              </div>

              {/* Left Wing Bottom-Left Handwritten "To:" Addressee Line */}
              <div className="absolute bottom-24 left-6 right-2 z-10 text-left">
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[19px] leading-none text-[#5B564E]"
                >
                  To:
                </p>
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-0.5 truncate text-[21px] leading-tight text-[#181715]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>
                <div className="mt-1 w-[92%] border-b border-dotted border-[#181715]/38" />
              </div>
            </div>

            {/* RIGHT MATTE CREAM COTTON POSTAL WING — Carries Postage Stamp, Cancellation Waves & White Orchid */}
            <div
              aria-hidden="true"
              style={{
                backgroundColor: '#FAF8F3',
                backgroundImage: `${NEWSPRINT_PAPER_FIBER_URI}, linear-gradient(270deg, #F5F2EA 0%, #FAF8F3 84%, #EFECE3 100%)`,
                transform: reducedMotion
                  ? 'translate3d(0, 0, 0)'
                  : isParting
                    ? 'translate3d(104%, 0, 0)'
                    : 'translate3d(0, 0, 0)',
                opacity: reducedMotion && isParting ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 240ms ease-out'
                  : 'transform 1380ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'transform',
              }}
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[50.4%] border-l border-[#181715]/10 shadow-[-8px_0_24px_-8px_rgba(24,23,21,0.16)]"
            >
              {/* Subtle Inner Hairline Stationery Margin on Right Wing */}
              <div className="absolute inset-y-5 left-0 right-5 border-y border-r border-[#181715]/12" />

              {/* Photographed White Phalaenopsis Orchid Resting Naturally on Upper-Right Wing */}
              <img
                src={ORCHID_PROP_ART}
                alt=""
                draggable={false}
                className="pointer-events-none absolute -right-10 -top-6 z-20 w-36 opacity-95 sm:w-40"
              />

              {/* Top-Right Perforated Vintage B&W Couple Postage Stamp + Wavy Ink Cancellation Lines */}
              <div className="relative z-10 flex items-start justify-end pr-6 pt-14">
                <svg
                  viewBox="0 0 96 38"
                  fill="none"
                  className="pointer-events-none absolute right-[72px] top-[66px] z-20 h-9 w-24 text-[#181715]/68"
                >
                  {[6, 12, 18, 24, 30].map((y) => (
                    <path
                      key={y}
                      d={`M2 ${y} Q 16 ${y - 4}, 30 ${y} T 58 ${y} T 90 ${y}`}
                      stroke="currentColor"
                      strokeWidth="1.05"
                      strokeLinecap="round"
                    />
                  ))}
                </svg>

                <div className="relative z-10 bg-white p-[5px] shadow-[0_3px_10px_rgba(24,23,21,0.16)] ring-1 ring-dashed ring-[#181715]/32">
                  <div className="h-[72px] w-[56px] overflow-hidden bg-[#242321]">
                    <img
                      src={heroPhoto}
                      alt=""
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {/* Right Wing Bottom-Right Archival Postal Date */}
              <div className="absolute bottom-24 right-6 z-10 text-right">
                <p className="text-[7.5px] font-semibold uppercase tracking-[0.22em] text-[#7A756D]">
                  {dateParts.monthEnShort} {dateParts.dayPadded}, {dateParts.year}
                </p>
                <p className="mt-0.5 text-[7px] uppercase tracking-[0.18em] text-[#8E887D]">
                  PAR AVION • SAIGON
                </p>
              </div>
            </div>

            {/* TOP PERFORATED AIR MAIL TEAR-STRIP (Glides cleanly right on stamp!) */}
            <div
              aria-hidden="true"
              style={{
                transform: isStamping ? 'translate3d(105%, 0, 0)' : 'translate3d(0, 0, 0)',
                opacity: isStamping ? 0 : 1,
                transition:
                  'transform 540ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease-out 120ms',
              }}
              className="pointer-events-none relative z-20 flex h-5 w-full items-center justify-center border-b border-dashed border-[#181715]/20 bg-[#F2EFE7]/92"
            >
              <span className="text-[7px] font-semibold uppercase tracking-[0.36em] text-[#6E6960]">
                AIR MAIL • THE WEDDING POST • PAR AVION
              </span>
            </div>

            {/* CENTER CALLIGRAPHY & INTERACTIVE TERRACOTTA POSTAL SEAL HOLDING BOTH WINGS SHUT */}
            <div
              style={{
                opacity: isParting ? 0 : 1,
                transition: 'opacity 320ms ease-out',
              }}
              className="relative z-30 my-auto flex flex-col items-center px-6 text-center"
            >
              {/* Subtle Newspaper Masthead Whisper */}
              <p
                style={{ fontFamily: mastheadFont }}
                className="text-[28px] leading-none text-[#181715]/88 sm:text-[31px]"
              >
                The Wedding Post
              </p>
              <div className="mt-2 h-px w-24 bg-[#181715]/30" />

              {/* Handwritten Tilted Calligraphy ("from Duy Long and Phương Hân") */}
              <div className="mt-5 -rotate-[7deg]">
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[18px] leading-none text-[#6B665D]"
                >
                  from
                </p>
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-0.5 whitespace-nowrap text-[clamp(26px,7vw,34px)] leading-[1.12] text-[#181715]"
                >
                  {groomShort}
                </p>
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="-mt-0.5 whitespace-nowrap text-[clamp(22px,6vw,28px)] leading-[1.15] text-[#2B2926]"
                >
                  <span className="mr-1.5 text-[19px] text-[#6B665D]">and</span>
                  {brideShort}
                </p>
              </div>

              {/* Center Interactive Terracotta Circular Postal Seal + Micro-Petal Burst */}
              <div className="relative mt-6 flex items-center justify-center">
                {!reducedMotion && isStamping && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-40 h-0 w-0"
                  >
                    {POSTAL_RELEASE_PARTICLES.map((p, idx) => (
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
                            borderRadius: '65% 35% 70% 30% / 55% 45% 55% 45%',
                            boxShadow: '0 1px 4px rgba(24,23,21,0.14)',
                            animation: `npPetalFloat ${p.durMs}ms cubic-bezier(0.18, 0.88, 0.32, 1) ${p.delayMs}ms forwards`,
                          } as React.CSSProperties
                        }
                        className="absolute -left-1.5 -top-1"
                      />
                    ))}
                  </div>
                )}

                {!reducedMotion && isStamping && (
                  <span
                    style={{ animation: 'npInkRipple 680ms ease-out forwards' }}
                    className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#8C2D2B]/70"
                  />
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleOpenEnvelope();
                  }}
                  aria-label="Chạm con dấu bưu điện để mở thư báo cưới"
                  style={{
                    animation:
                      !reducedMotion && isStamping ? 'npStampPulse 360ms ease-out' : undefined,
                  }}
                  className="group relative -rotate-[8deg] cursor-pointer rounded-full bg-[#FAF8F3] p-1.5 shadow-[0_10px_26px_-10px_rgba(24,23,21,0.28)] ring-1 ring-[#8C2D2B]/25 transition duration-300 hover:scale-[1.06] active:scale-95 focus:outline-none"
                >
                  <VintagePostmarkStamp
                    topArc={venueNameDisplay.split(' ').slice(0, 2).join(' ')}
                    centerTop={dateParts.weekdayEnUpper.slice(0, 6)}
                    centerBottom={dateParts.timeLabel}
                    bottomArc={`${dateParts.monthEnShort} ${dateParts.dayPadded}, ${dateParts.yearShort}`}
                    colorHex="#8C2D2B"
                    className="h-[82px] w-[82px]"
                  />
                </button>
              </div>
            </div>

            {/* BOTTOM MINIMALIST EDITORIAL CTA */}
            <div
              style={{
                opacity: isStamping ? 0 : 1,
                transform: isStamping ? 'translate3d(0, 8px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 300ms ease-out, transform 360ms ease-out',
              }}
              className="relative z-30 pb-[max(5.5rem,calc(env(safe-area-inset-bottom)+5rem))] text-center sm:pb-14"
            >
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEnvelope();
                }}
                className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 rounded-full border border-[#181715] bg-[#181715] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#F4F1EA] shadow-[0_12px_28px_-12px_rgba(24,23,21,0.45)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#2F2D29] active:scale-97"
              >
                <span>Chạm Mở Thư Báo Cưới</span>
              </button>
              <p className="mt-2 text-[9px] uppercase tracking-[0.22em] text-[#6E6960]">
                Chạm con dấu đỏ để rẽ mở ấn phẩm
              </p>
            </div>
            </section>
          </div>
        )}

        {/* ======================================================================
            MAIN CONTINUOUS FRAMELESS "THE WEDDING POST" ARCHIVAL NEWSPAPER BODY
            100% directly on #F4F1EA — ZERO boxes around calendar, schedule, RSVP!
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
              ZONE 1: FRONT PAGE MASTHEAD — "The Wedding Post • THE BEST DAY EVER"
             -------------------------------------------------------------------- */}
          <section className="relative overflow-hidden px-5 pb-8 pt-6 text-center">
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

            {/* Top Editorial Dateline Bar */}
            <div className="flex items-center justify-between gap-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#4C4944]">
              <span className="truncate text-left">{venueNameDisplay}</span>
              <span className="shrink-0 text-right">
                {dateParts.monthEnFull} {dateParts.dayPadded}, {dateParts.year}
              </span>
            </div>
            <EditorialDoubleRule className="mt-1.5" />

            {/* Iconic Blackletter Newspaper Masthead */}
            <h1
              style={{ fontFamily: mastheadFont }}
              className="mt-3 text-[44px] font-normal leading-[1.06] tracking-normal text-[#181715] sm:text-[50px]"
            >
              The Wedding Post
            </h1>
            <p
              style={{ fontFamily: resolvedHeadingFont }}
              className="mt-1.5 text-[15px] font-bold uppercase tracking-[0.2em] text-[#181715] sm:text-[16px]"
            >
              THE BEST DAY EVER
            </p>
            <div className="mt-2.5 h-[1px] w-full bg-[#181715]/85" />

            {effectiveGuestName && (
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-3 text-[12.5px] italic text-[#4C4944]"
              >
                Ấn phẩm đặc biệt trân trọng gửi tới:{' '}
                <strong className="font-semibold not-italic text-[#181715]">{effectiveGuestName}</strong>
              </p>
            )}

            {/* Front-Page Editorial Hero Photograph Directly on Newsprint */}
            <div className="relative mt-3.5">
              <div
                data-image-asset="hero"
                role="button"
                tabIndex={0}
                onClick={() => (isEditing ? onSelectImageAsset?.('hero') : setLightboxIdx(0))}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    if (isEditing) onSelectImageAsset?.('hero');
                    else setLightboxIdx(0);
                  }
                }}
                className="group relative aspect-[3/3.9] w-full cursor-pointer overflow-hidden bg-[#22211F]"
              >
                <img
                  src={heroPhoto}
                  alt={`${groomFull} & ${brideFull}`}
                  style={{
                    objectPosition: card.customDesign?.heroImageFocalPoint
                      ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                      : '50% 20%',
                  }}
                  className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.02]"
                />
                {/* Classic Front-Page Bottom Editorial Headline Overlay */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#141311]/82 via-[#141311]/35 to-transparent px-4 pb-5 pt-16 text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[clamp(20px,5.8vw,29px)] font-bold uppercase leading-[1.08] tracking-[0.08em] text-[#FAF8F4]"
                  >
                    <SmartCoupleNames
                      left={groomShort}
                      sep={<span className="font-normal italic">&amp;</span>}
                      right={brideShort}
                    />
                  </p>
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[20px] text-[#EDE7DB]"
                  >
                    are getting married
                  </p>
                </div>
                {isEditing && (
                  <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white">
                    <Camera className="h-3 w-3" /> Đổi ảnh bìa
                  </span>
                )}
              </div>

              {/* Subtle White Orchid Blossom Overlapping Bottom-Right Corner of Front Page Photo */}
              <img
                src={ORCHID_PROP_ART}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="pointer-events-none absolute -bottom-7 -right-5 z-20 w-28 opacity-95 sm:w-32"
              />
            </div>

            <div className="mt-5 flex items-center justify-between text-[9px] uppercase tracking-[0.18em] text-[#6B665D]">
              <span>VOL. 01 — ISSUE NO. {dateParts.dayPadded}</span>
              <span>{card.lunarDateDisplay || 'NGÀY LÀNH THÁNG TỐT'}</span>
            </div>
          </section>

          {/* --------------------------------------------------------------------
              ZONE 2: "SAVE THE DATE" TWO-COLUMN EDITORIAL SPREAD (Matches Photo 1:1!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <EditorialReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="flex items-center justify-between text-[8.5px] font-semibold uppercase tracking-[0.2em] text-[#5B564E]">
                  <span>
                    THE WEDDING OF {groomShort.toUpperCase()} &amp; {brideShort.toUpperCase()}
                  </span>
                  <span>
                    {dateParts.weekdayEnUpper.slice(0, 3)}, {dateParts.monthEnShort} {dateParts.dayPadded}.{dateParts.yearShort}
                  </span>
                </div>
                <EditorialDoubleRule className="mt-1.5" />

                <h2
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-4 text-center text-[24px] font-medium uppercase tracking-[0.2em] text-[#181715] sm:text-[26px]"
                >
                  SAVE THE DATE
                </h2>

                {/* Asymmetric Newspaper Column: Left Candid Photo + Right Two Families */}
                <div className="mt-5 grid grid-cols-[1.08fr_1fr] items-start gap-4">
                  <div
                    data-image-asset="gallery:1"
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      isEditing ? onSelectImageAsset?.('gallery:1') : setLightboxIdx(1 % galleryPhotos.length)
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isEditing) onSelectImageAsset?.('gallery:1');
                        else setLightboxIdx(1 % galleryPhotos.length);
                      }
                    }}
                    className="group relative aspect-[3/3.8] w-full cursor-pointer overflow-hidden bg-[#262523]"
                  >
                    <img
                      src={featureSecondPhoto}
                      alt={`${groomShort} & ${brideShort}`}
                      className="h-full w-full object-cover object-center transition duration-500 group-hover:scale-[1.03]"
                    />
                    {isEditing && (
                      <span className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold text-white">
                        <Camera className="h-2.5 w-2.5" /> Đổi ảnh
                      </span>
                    )}
                  </div>

                  {/* Right Family Column Directly on #F4F1EA */}
                  <div className="space-y-3.5 text-left">
                    <div>
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#8C2D2B]">
                        Nhà Trai
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-1 text-balance text-[clamp(11.5px,3.1vw,13px)] font-semibold leading-snug text-[#181715]"
                      >
                        {card.groom?.fatherName || 'Ông Ngô Duy Hải'}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-balance text-[clamp(11.5px,3.1vw,13px)] font-semibold leading-snug text-[#181715]"
                      >
                        {card.groom?.motherName || 'Bà Nguyễn Thanh Anh'}
                      </p>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-[#625D55]">
                        {card.groom?.familyAddress || 'Quận Bình Thạnh, TP. HCM'}
                      </p>
                    </div>

                    <div className="h-px w-12 bg-[#181715]/25" />

                    <div>
                      <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#8C2D2B]">
                        Nhà Gái
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-1 text-balance text-[clamp(11.5px,3.1vw,13px)] font-semibold leading-snug text-[#181715]"
                      >
                        {card.bride?.fatherName || 'Ông Đoàn Tùng Linh'}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-balance text-[clamp(11.5px,3.1vw,13px)] font-semibold leading-snug text-[#181715]"
                      >
                        {card.bride?.motherName || 'Bà Hồ Thị Phương Thảo'}
                      </p>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-[#625D55]">
                        {card.bride?.familyAddress || 'Quận 1, TP. HCM'}
                      </p>
                    </div>

                    <p className="pt-1 text-[9.5px] font-medium uppercase leading-relaxed tracking-[0.14em] text-[#4C4944]">
                      Trân trọng báo tin lễ thành hôn của con chúng tôi
                    </p>
                  </div>
                </div>

                {/* Bold Editorial Full Names + Handwritten Subline */}
                <div className="mt-6 border-t border-[#181715]/20 pt-5 text-left">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-balance text-[clamp(22px,6.2vw,29px)] font-bold leading-[1.16] text-[#181715]"
                  >
                    {groomFull}
                  </p>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-balance text-[clamp(22px,6.2vw,29px)] font-bold leading-[1.16] text-[#181715]"
                  >
                    {brideFull}
                  </p>
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[23px] text-[#4C4944]"
                  >
                    are getting married
                  </p>
                </div>

                {/* Editorial Invitation Strip + Circular Gray Postal Stamp */}
                <div className="mt-4 flex items-center justify-between gap-3 border-t border-[#181715]/20 pt-4">
                  <div className="min-w-0 flex-1 text-left">
                    <p className="text-[11px] leading-relaxed text-[#4C4944]">
                      Trân trọng kính mời Quý khách đến dự bữa tiệc chung vui cùng gia đình chúng tôi:
                    </p>
                    <div
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[14px] font-bold text-[#181715]"
                    >
                      <span>{dateParts.timeLabel}</span>
                      <span className="text-[#181715]/40">|</span>
                      <span>
                        {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                      </span>
                    </div>
                    <p className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-[#181715]">
                      {venueNameDisplay}
                    </p>
                  </div>

                  <VintagePostmarkStamp
                    topArc="WEDDING POST"
                    centerTop={`${dateParts.monthEnShort} ${dateParts.dayPadded}`}
                    centerBottom={String(dateParts.year)}
                    bottomArc="SAIGON • VN"
                    colorHex="#59554E"
                    withWaves
                    className="h-[72px] w-[104px] shrink-0"
                  />
                </div>
              </section>
            </EditorialReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 3: "WEDDING TIMELINE" ILLUSTRATED EDITORIAL RAIL (Matches Photo!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <EditorialReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7">
                <EditorialDoubleRule />

                <div className="mt-5 text-center">
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-[clamp(24px,6.8vw,32px)] leading-tight text-[#181715]"
                  >
                    <SmartCoupleNames
                      left={groomShort}
                      sep={<span className="text-[0.75em] text-[#8C2D2B]">&amp;</span>}
                      right={brideShort}
                    />
                  </p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5B564E]">
                    {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year} &nbsp;|&nbsp; {venueNameDisplay}
                  </p>
                  <div className="mx-auto mt-3 h-[1px] w-full bg-[#181715]/25" />
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-4 text-[18px] font-semibold uppercase tracking-[0.24em] text-[#181715]"
                  >
                    WEDDING TIMELINE
                  </h2>
                </div>

                {/* Clean Vertical Editorial Hairline Rail with Fine Black-Ink Hand-Drawn Icons (Zero Boxes!) */}
                <div className="relative mx-auto mt-6 max-w-[344px]">
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-1/2 top-3 w-px -translate-x-1/2 bg-[#181715]/35"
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
                                  className="text-[14px] font-bold tracking-[0.06em] text-[#8C2D2B]"
                                >
                                  {item.time}
                                </p>
                                <p className="text-[12px] font-medium leading-snug text-[#181715]">
                                  {item.title}
                                </p>
                              </div>
                            ) : (
                              <EditorialTimelineIcon index={idx} />
                            )}
                          </div>

                          <div className="flex justify-center">
                            <span className="h-2 w-2 rounded-full border border-[#181715] bg-[#F4F1EA]" />
                          </div>

                          <div className={!isLeft ? 'pl-2 text-left' : 'flex justify-start pl-2'}>
                            {!isLeft ? (
                              <div>
                                <p
                                  style={{ fontFamily: resolvedHeadingFont }}
                                  className="text-[14px] font-bold tracking-[0.06em] text-[#8C2D2B]"
                                >
                                  {item.time}
                                </p>
                                <p className="text-[12px] font-medium leading-snug text-[#181715]">
                                  {item.title}
                                </p>
                              </div>
                            ) : (
                              <EditorialTimelineIcon index={idx} />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Editorial Love Story Pull-Quote Directly on Newsprint */}
                {card.loveStoryText && (
                  <div className="mt-7 border-t border-[#181715]/20 pt-5 text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[13.5px] italic leading-relaxed text-[#3A3732]"
                    >
                      “{card.loveStoryText}”
                    </p>
                  </div>
                )}
              </section>
            </EditorialReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 4: FRAMELESS EDITORIAL COUNTDOWN & MONTHLY CALENDAR
              100% directly on #F4F1EA — ZERO calendar or timer boxes!
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <EditorialReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <EditorialDoubleRule />

                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#5B564E]">
                  COUNTDOWN TO THE DAY
                </p>

                {/* Open-Air 4-Column Hairline Countdown */}
                <div className="mx-auto mt-4 grid max-w-[330px] grid-cols-4 divide-x divide-[#181715]/22 border-y border-[#181715]/25 py-3">
                  {[
                    { value: countdown.days, label: 'Ngày' },
                    { value: countdown.hours, label: 'Giờ' },
                    { value: countdown.minutes, label: 'Phút' },
                    { value: countdown.seconds, label: 'Giây' },
                  ].map((unit) => (
                    <div key={unit.label} className="px-1">
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[26px] font-bold leading-none text-[#181715]"
                      >
                        {String(unit.value).padStart(2, '0')}
                      </p>
                      <p className="mt-1 text-[9.5px] uppercase tracking-[0.16em] text-[#6B665D]">
                        {unit.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Frameless Typographic Monthly Calendar Directly on #F4F1EA */}
                <div className="mx-auto mt-6 max-w-[320px]">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[16px] font-semibold uppercase tracking-[0.22em] text-[#181715]"
                  >
                    THÁNG {dateParts.monthPadded} &nbsp;•&nbsp; {dateParts.year}
                  </p>

                  <div className="mt-3 grid grid-cols-7 border-b border-[#181715]/30 pb-1.5 text-[9.5px] font-bold uppercase tracking-[0.14em] text-[#5B564E]">
                    {WEEKDAYS_VI.map((wd) => (
                      <span key={wd}>{wd}</span>
                    ))}
                  </div>

                  <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-[12.5px]">
                    {dateParts.cells.map((dayNum, idx) => {
                      if (dayNum === null) return <span key={`empty-${idx}`} />;
                      const isWeddingDay = dayNum === dateParts.day;
                      const handlePickDay = () => {
                        if (!isEditing || !onCalendarDateChange) return;
                        onCalendarDateChange({
                          year: dateParts.year,
                          month: dateParts.month,
                          day: dayNum,
                        });
                      };

                      return (
                        <button
                          key={`day-${dayNum}`}
                          type="button"
                          data-studio-ignore="true"
                          onClick={handlePickDay}
                          disabled={!isEditing}
                          className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full text-[12.5px] transition ${
                            isWeddingDay
                              ? 'font-bold text-[#8C2D2B]'
                              : 'text-[#2B2926]'
                          } ${isEditing ? 'cursor-pointer hover:bg-[#181715]/10' : 'cursor-default'}`}
                        >
                          {isWeddingDay && (
                            <span
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 rounded-full border-[1.75px] border-dashed border-[#8C2D2B]"
                            />
                          )}
                          <span>{dayNum}</span>
                        </button>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleDownloadIcs}
                    className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b border-[#181715] pb-0.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#181715] transition hover:border-[#8C2D2B] hover:text-[#8C2D2B]"
                  >
                    <span>+ Lưu Ngày Cưới Vào Lịch (.ics)</span>
                  </button>
                </div>
              </section>
            </EditorialReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 5: "DRESSCODE COLOR PALETTE" + EDITORIAL ALBUM COVERFLOW
              Exact 2-column Dresscode Palette from photo + Coverflow Gallery
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <EditorialReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7">
                <EditorialDoubleRule />

                {/* Exact 2-Column Editorial Dresscode Spread (Left Capsules + Right Photo) */}
                <div className="mt-6 grid grid-cols-[1fr_1.15fr] items-center gap-4">
                  <div className="text-left">
                    <h2
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[14px] font-bold uppercase leading-snug tracking-[0.14em] text-[#181715]"
                    >
                      DRESSCODE
                      <br />
                      COLOR
                      <br />
                      PALETTE
                    </h2>
                    <div className="mt-3 grid grid-cols-2 gap-1.5">
                      {dressCodeCapsules.map((item) => (
                        <span
                          key={item.label}
                          style={{
                            backgroundColor: item.hex,
                            color: item.textHex,
                          }}
                          className="inline-flex items-center justify-center rounded-full px-2 py-1 text-[9.5px] font-medium tracking-[0.06em]"
                        >
                          {item.label}
                        </span>
                      ))}
                    </div>
                    <p className="mt-2.5 text-[9.5px] italic leading-relaxed text-[#5B564E]">
                      Hãy diện trang phục theo tông màu gợi ý để những bức ảnh kỷ niệm thật đồng điệu nhé!
                    </p>
                  </div>

                  <div
                    data-image-asset="gallery:2"
                    role="button"
                    tabIndex={0}
                    onClick={() =>
                      isPreview && onSelectImageAsset
                        ? onSelectImageAsset('gallery:2')
                        : setLightboxIdx(2 % galleryPhotos.length)
                    }
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isPreview && onSelectImageAsset) onSelectImageAsset('gallery:2');
                        else setLightboxIdx(2 % galleryPhotos.length);
                      }
                    }}
                    className="group relative aspect-[3/3.9] w-full cursor-pointer overflow-hidden bg-[#22211F]"
                  >
                    <img
                      src={dresscodeSidePhoto}
                      alt="Dresscode lookbook"
                      style={{
                        objectPosition: card.customDesign?.galleryImageFocalPoints?.[dresscodeSidePhoto]
                          ? `${card.customDesign.galleryImageFocalPoints[dresscodeSidePhoto].x}% ${card.customDesign.galleryImageFocalPoints[dresscodeSidePhoto].y}%`
                          : '50% 35%',
                      }}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                  </div>
                </div>

                {/* Editorial Photo Album Coverflow (switches live to WeddingGalleryCarousel when user customizes album style/shape/transition!) */}
                <div className="mt-8 border-t border-[#181715]/22 pt-6 text-center">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#5B564E]">
                    PHOTO EDITORIAL
                  </p>
                  <h3
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[22px] font-bold uppercase tracking-[0.14em] text-[#181715]"
                  >
                    Album Khoảnh Khắc
                  </h3>

                  {hasCustomGalleryDesign ? (
                    <div className="mt-4">
                      <WeddingGalleryCarousel
                        gallery={galleryPhotos}
                        focalPoints={card.customDesign?.galleryImageFocalPoints}
                        coverLayout="vn-bao-cuoi-the-wedding-post"
                        galleryStyleOverride={card.customDesign?.galleryStyle}
                        galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                        galleryTransitionOverride={card.customDesign?.galleryTransition}
                        tokens={resolveCardVisualTokens(card.themeId, 'vn-bao-cuoi-the-wedding-post')}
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
                        onMouseEnter={() => setAlbumPaused(true)}
                        onMouseLeave={() => setAlbumPaused(false)}
                        onTouchStart={(e) => {
                          setAlbumPaused(true);
                          touchStartXRef.current = e.touches[0]?.clientX ?? null;
                        }}
                        onTouchEnd={(e) => {
                          const startX = touchStartXRef.current;
                          const endX = e.changedTouches[0]?.clientX ?? null;
                          touchStartXRef.current = null;
                          if (startX !== null && endX !== null) {
                            const dx = endX - startX;
                            if (Math.abs(dx) > 36) {
                              setActiveSlide((prev) =>
                                dx < 0
                                  ? (prev + 1) % galleryPhotos.length
                                  : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
                              );
                            }
                          }
                          window.setTimeout(() => setAlbumPaused(false), 2600);
                        }}
                        className="relative mx-auto mt-5 h-[300px] w-full overflow-hidden sm:h-[324px]"
                      >
                        {galleryPhotos.map((src, idx) => {
                          const offset = getCoverflowOffset(idx, activeSlide, galleryPhotos.length);
                          const absOff = Math.abs(offset);
                          if (absOff > 2) return null;
                          const translateX = offset * 56;
                          const scale = offset === 0 ? 1 : absOff === 1 ? 0.84 : 0.7;
                          const opacity = offset === 0 ? 1 : absOff === 1 ? 0.68 : 0.32;
                          const zIndex = 30 - absOff * 10;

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
                              style={{
                                transform: `translate3d(calc(-50% + ${translateX}%), -50%, 0) scale(${scale})`,
                                opacity,
                                zIndex,
                                transition:
                                  'transform 560ms cubic-bezier(0.22, 1, 0.36, 1), opacity 460ms ease-out',
                              }}
                              className="absolute left-1/2 top-1/2 aspect-[3/4] w-[204px] cursor-pointer overflow-hidden border border-[#181715]/18 bg-[#242321] shadow-[0_18px_36px_-14px_rgba(24,23,21,0.34)] focus:outline-none sm:w-[218px]"
                            >
                              <img
                                src={src}
                                alt={`Ảnh cưới ${idx + 1}`}
                                loading="lazy"
                                style={{
                                  objectPosition: card.customDesign?.galleryImageFocalPoints?.[src]
                                    ? `${card.customDesign.galleryImageFocalPoints[src].x}% ${card.customDesign.galleryImageFocalPoints[src].y}%`
                                    : '50% 25%',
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

                      {/* Minimalist Newspaper Dot Navigation */}
                      <div className="mt-3 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          data-studio-ignore="true"
                          onClick={() =>
                            setActiveSlide((p) => (p - 1 + galleryPhotos.length) % galleryPhotos.length)
                          }
                          aria-label="Ảnh trước"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#181715]/30 text-[#181715] transition hover:bg-[#181715] hover:text-[#F4F1EA]"
                        >
                          <ChevronLeft className="h-4 w-4" />
                        </button>
                        <div className="flex items-center gap-1.5">
                          {galleryPhotos.map((_, idx) => (
                            <button
                              key={`dot-${idx}`}
                              type="button"
                              data-studio-ignore="true"
                              onClick={() => setActiveSlide(idx)}
                              aria-label={`Chọn ảnh ${idx + 1}`}
                              className={`h-1.5 cursor-pointer rounded-full transition-all ${
                                idx === activeSlide
                                  ? 'w-5 bg-[#8C2D2B]'
                                  : 'w-1.5 bg-[#181715]/28 hover:bg-[#181715]/55'
                              }`}
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          data-studio-ignore="true"
                          onClick={() => setActiveSlide((p) => (p + 1) % galleryPhotos.length)}
                          aria-label="Ảnh tiếp theo"
                          className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[#181715]/30 text-[#181715] transition hover:bg-[#181715] hover:text-[#F4F1EA]"
                        >
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </section>
            </EditorialReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 6: ĐỊA ĐIỂM TỔ CHỨC & CHỈ ĐƯỜNG GOOGLE MAPS (FRAMELESS)
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <EditorialReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <EditorialDoubleRule />

                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#5B564E]">
                  VENUE DISPATCH
                </p>
                <h2
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1 text-[21px] font-bold uppercase tracking-[0.12em] text-[#181715]"
                >
                  {venueNameDisplay}
                </h2>
                <p className="mx-auto mt-2 max-w-[310px] text-[12.5px] leading-relaxed text-[#4C4944]">
                  {venueAddressDisplay}
                </p>

                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={venueMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#181715] px-6 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#F4F1EA] transition hover:bg-[#312F2B]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Chỉ Đường Google Maps</span>
                    <ExternalLink className="h-3 w-3 opacity-75" />
                  </a>
                  <button
                    type="button"
                    onClick={() => setInlineMapOpen((v) => !v)}
                    className="inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#181715]/40 px-4 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#181715] transition hover:border-[#181715]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#8C2D2B]" />
                    <span>{inlineMapOpen ? 'Ẩn Bản Đồ' : 'Xem Bản Đồ'}</span>
                  </button>
                </div>

                {inlineMapOpen && (
                  <div className="mt-4 overflow-hidden border border-[#181715]/25">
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
            </EditorialReveal>
          )}

          {/* --------------------------------------------------------------------
              ZONE 7: XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT (FRAMELESS LETTERPRESS)
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <div ref={guestbookSectionRef}>
              <EditorialReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="px-6 py-7">
                  <EditorialDoubleRule />

                  <div className="mx-auto mt-5 max-w-[348px]">
                    <p className="text-center text-[10px] font-semibold uppercase tracking-[0.28em] text-[#5B564E]">
                      KINDLY REPLY &amp; GUESTBOOK
                    </p>
                    <h2
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1 text-center text-[23px] font-bold uppercase tracking-[0.12em] text-[#181715]"
                    >
                      Xác Nhận Tham Dự
                    </h2>

                    {rsvpSubmitted ? (
                      <div className="mt-6 border-y border-[#181715]/25 py-6 text-center">
                        <CheckCircle2 className="mx-auto h-7 w-7 text-[#8C2D2B]" />
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="mt-2.5 text-[18px] font-semibold text-[#181715]"
                        >
                          Cảm ơn {rsvpName} đã hồi âm!
                        </p>
                        <p className="mt-1 text-[12px] text-[#5B564E]">
                          Lời chúc và thông tin tham dự của bạn đã được ghi nhận trân trọng.
                        </p>
                        <button
                          type="button"
                          onClick={() => setRsvpSubmitted(false)}
                          className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 border-b border-[#181715] pb-0.5 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#181715]"
                        >
                          <PenLine className="h-3.5 w-3.5" />
                          <span>Gửi Thêm Lời Chúc</span>
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitRsvpAndWish} className="mt-6 space-y-4">
                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5B564E]">
                            Họ và Tên Quý Khách *
                          </label>
                          <input
                            type="text"
                            required
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Nhập họ tên của bạn..."
                            className="mt-1 w-full border-b border-[#181715]/45 bg-transparent py-2 text-[13.5px] text-[#181715] placeholder:text-[#8E887D] focus:border-[#8C2D2B] focus:outline-none"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5B564E]">
                              Số Điện Thoại
                            </label>
                            <input
                              type="tel"
                              value={rsvpPhone}
                              onChange={(e) => setRsvpPhone(e.target.value)}
                              placeholder="Tùy chọn..."
                              className="mt-1 w-full border-b border-[#181715]/45 bg-transparent py-2 text-[13px] text-[#181715] placeholder:text-[#8E887D] focus:border-[#8C2D2B] focus:outline-none"
                            />
                          </div>
                          <div>
                            <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5B564E]">
                              Khách Mời Bên
                            </label>
                            <div className="mt-1.5 flex gap-2">
                              {(['groom', 'bride'] as const).map((side) => (
                                <button
                                  key={side}
                                  type="button"
                                  onClick={() => setRsvpSide(side)}
                                  className={`flex-1 cursor-pointer border-b-2 py-1 text-[11px] font-semibold transition ${
                                    rsvpSide === side
                                      ? 'border-[#8C2D2B] text-[#8C2D2B]'
                                      : 'border-transparent text-[#6B665D] hover:text-[#181715]'
                                  }`}
                                >
                                  {side === 'groom' ? 'Nhà Trai' : 'Nhà Gái'}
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
                                ? 'border-[#181715] bg-[#181715] text-[#F4F1EA]'
                                : 'border-[#181715]/35 text-[#4C4944]'
                            }`}
                          >
                            Sẽ Tham Dự
                          </button>
                          <button
                            type="button"
                            onClick={() => setRsvpStatus('declined')}
                            className={`min-h-[42px] cursor-pointer rounded-full border text-[11px] font-semibold uppercase tracking-[0.14em] transition ${
                              rsvpStatus === 'declined'
                                ? 'border-[#8C2D2B] bg-[#8C2D2B] text-[#F4F1EA]'
                                : 'border-[#181715]/35 text-[#4C4944]'
                            }`}
                          >
                            Gửi Lời Chúc
                          </button>
                        </div>

                        {rsvpStatus === 'attending' && (
                          <div className="flex items-center justify-between border-b border-[#181715]/30 pb-2">
                            <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#5B564E]">
                              Số lượng khách đi cùng
                            </span>
                            <div className="flex items-center gap-3">
                              <button
                                type="button"
                                onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#181715]/35 text-sm font-bold text-[#181715]"
                              >
                                −
                              </button>
                              <span className="min-w-[20px] text-center text-[14px] font-bold text-[#181715]">
                                {rsvpCount}
                              </span>
                              <button
                                type="button"
                                onClick={() => setRsvpCount((c) => Math.min(10, c + 1))}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#181715]/35 text-sm font-bold text-[#181715]"
                              >
                                +
                              </button>
                            </div>
                          </div>
                        )}

                        <div>
                          <label className="block text-[10px] font-semibold uppercase tracking-[0.18em] text-[#5B564E]">
                            Lời Chúc Gửi Cô Dâu &amp; Chú Rể
                          </label>
                          <textarea
                            rows={2}
                            value={rsvpWishText}
                            onChange={(e) => setRsvpWishText(e.target.value)}
                            placeholder="Viết vài dòng chúc phúc chân thành..."
                            className="mt-1 w-full resize-none border-b border-[#181715]/45 bg-transparent py-2 text-[13px] text-[#181715] placeholder:text-[#8E887D] focus:border-[#8C2D2B] focus:outline-none"
                          />
                        </div>

                        {rsvpError && (
                          <p
                            role="alert"
                            className="rounded-lg border border-[#8C2D2B]/35 bg-[#FAF0EE] px-3 py-2 text-center text-[12px] font-medium text-[#8C2D2B]"
                          >
                            {rsvpError}
                          </p>
                        )}

                        <button
                          type="submit"
                          disabled={rsvpSubmitting}
                          className="min-h-[44px] w-full cursor-pointer rounded-full bg-[#181715] py-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#F4F1EA] transition hover:bg-[#312F2B] disabled:opacity-60"
                        >
                          {rsvpSubmitting ? 'Đang gửi hồi âm...' : 'Gửi Xác Nhận & Lời Chúc'}
                        </button>
                      </form>
                    )}

                    {/* Clean Hairline-Divided Guestbook Wishes Directly on Newsprint */}
                    {wishes.length > 0 && (
                      <div className="mt-7 border-t border-[#181715]/25 pt-5">
                        <p className="text-center text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5B564E]">
                          SỔ LƯU BÚT ({wishes.length})
                        </p>
                        <div className="mt-3 divide-y divide-[#181715]/15">
                          {wishes.slice(0, 6).map((w) => (
                            <div key={w.id} className="py-3 text-left">
                              <div className="flex items-baseline justify-between gap-2">
                                <p
                                  style={{ fontFamily: resolvedHeadingFont }}
                                  className="text-[13.5px] font-bold text-[#181715]"
                                >
                                  {w.authorName}
                                </p>
                                <span className="text-[9.5px] uppercase tracking-[0.1em] text-[#7A756D]">
                                  {formatRelativeDateVi(w.createdAt)}
                                </span>
                              </div>
                              <p className="mt-1 text-[12px] leading-relaxed text-[#3D3A35]">
                                {w.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </EditorialReveal>
            </div>
          )}

          {/* --------------------------------------------------------------------
              ZONE 8: PHONG BAO BƯU THIẾP MỪNG CƯỚI (CONCEALED VIETQR) & COLOPHON
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <EditorialReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <EditorialDoubleRule />

                <p className="mt-5 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#5B564E]">
                  WEDDING GIFT POST
                </p>
                <h2
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1 text-[22px] font-bold uppercase tracking-[0.14em] text-[#181715]"
                >
                  Hộp Mừng Cưới
                </h2>
                <p className="mx-auto mt-1.5 max-w-[290px] text-[12px] leading-relaxed text-[#5B564E]">
                  Chạm nhẹ vào phong bao bưu thiếp để gửi lời chúc &amp; quà mừng tới cô dâu chú rể
                </p>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  aria-label="Mở phong bao bưu thiếp mừng cưới"
                  className="group relative mx-auto mt-4 flex max-w-[290px] cursor-pointer flex-col items-center focus:outline-none"
                >
                  <img
                    src={POSTAL_GIFT_ENVELOPES_ART}
                    alt="Phong bao bưu thiếp mừng cưới"
                    loading="lazy"
                    className="w-full object-contain transition duration-500 group-hover:-translate-y-1 group-hover:scale-[1.02] group-active:scale-98"
                  />
                  <span className="mt-1 inline-flex min-h-[40px] items-center gap-1.5 border-b border-[#181715] pb-0.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#181715] transition group-hover:border-[#8C2D2B] group-hover:text-[#8C2D2B]">
                    Mở Phong Bao Mừng Cưới
                  </span>
                </button>
              </section>
            </EditorialReveal>
          )}

          {/* Newspaper Colophon & Replay Opening */}
          <footer className="px-5 pt-4 text-center">
            <EditorialDoubleRule />

            {!isEditing && (
              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="mt-6 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#181715]/35 px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#181715] transition hover:border-[#181715] hover:bg-[#181715] hover:text-[#F4F1EA]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Xem Lại Mở Thư Báo</span>
              </button>
            )}

            <p
              style={{ fontFamily: mastheadFont }}
              className="mt-6 text-[28px] leading-none text-[#181715]"
            >
              The Wedding Post
            </p>
            <p
              style={{ fontFamily: resolvedHeadingFont }}
              className="mt-1.5 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#4C4944]"
            >
              {groomShort} &amp; {brideShort} • {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
            </p>
            <p className="mt-2 text-[10.5px] italic text-[#6E6960]">
              Chân thành cảm ơn sự hiện diện và lời chúc phúc của Quý khách.
            </p>
            {shouldShowWatermark(card) && (
              <p className="mt-4 text-[10px] tracking-[0.16em] text-[#6E6960]/85">
                Thiết kế bởi Thiệp 2T • thiep2t.id.vn
              </p>
            )}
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
              className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-[#181715]/25 bg-[#F4F1EA]/95 text-[#181715] shadow-md backdrop-blur-sm transition hover:scale-105 active:scale-95"
            >
              {isMusicPlaying ? (
                <Music className="h-4 w-4 animate-pulse text-[#8C2D2B]" />
              ) : (
                <VolumeX className="h-4 w-4 text-[#6B665D]" />
              )}
            </button>
          )}
        </div>
      )}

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
            className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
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
            className="max-h-[84dvh] max-w-[92vw] object-contain shadow-2xl"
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
            themeId="modern-ivory"
          />
        </Suspense>
      )}
    </div>
  );
};
