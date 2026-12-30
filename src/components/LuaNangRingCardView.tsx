import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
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
import { CompactAutoScrollButton } from './CompactAutoScrollButton';
import { SubElementControls } from './EditableSlot';
import { HeroCanvasOverlayProps } from './CardHeroSection';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { SmartCoupleNames } from './SmartCoupleNames';
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface LuaNangRingCardViewProps {
  card: WeddingCardData;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  envelopeOpenExternal?: boolean;
  onEnvelopeOpenChange?: (open: boolean) => void;
  canvasOverlay?: HeroCanvasOverlayProps;
  blockControls?: InteractiveBlockControls;
  subElementControls?: SubElementControls;
  guestName?: string;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  onSelectImageAsset?: (
    asset: 'hero' | 'groom-avatar' | 'bride-avatar' | `gallery:${number}`
  ) => void;
}

const SOLITAIRE_RING_RGBA = '/images/lua-nang-ring/solitaire-diamond-ring-rgba.webp';
const LUA_NANG_SILK_BG = '/images/lua-nang-ring/lua-nang-silk-paper.webp';
const SUNLIT_DRAPE_BG = '/images/save-our-date-pearl/sunlit-linen-drape.webp';

const DEFAULT_LUA_NANG_GALLERY = [
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
];

const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const LUA_NANG_KEYFRAMES = `
@keyframes lnRingFloat {
  0%, 100% { transform: translate3d(0, 0, 0) rotate(-3deg); }
  50% { transform: translate3d(0, -7px, 0) rotate(3deg); }
}
@keyframes lnDiamondSparkle {
  0%, 100% { opacity: 0.28; transform: scale(0.65) rotate(0deg); }
  45% { opacity: 1; transform: scale(1.22) rotate(32deg); }
  65% { opacity: 0.45; transform: scale(0.85) rotate(48deg); }
}
@keyframes lnPrismFlare {
  0% { transform: scale(0.45); opacity: 0.9; }
  100% { transform: scale(2.6); opacity: 0; }
}
@keyframes lnSparkDrift {
  0% { transform: translate3d(0, 0, 0) scale(0.4) rotate(0deg); opacity: 0; }
  20% { opacity: 0.95; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.9) rotate(var(--rot)); opacity: 0; }
}
@keyframes lnSunDust {
  0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.22; }
  50% { transform: translate3d(5px, -11px, 0); opacity: 0.68; }
}
`;

const UNSEAL_SPARKS = [
  { dx: '-96px', dy: '-64px', rot: '-42deg', w: 8, h: 8, color: '#FFFDF7', delay: 15 },
  { dx: '98px', dy: '-60px', rot: '48deg', w: 7, h: 7, color: '#F0D59C', delay: 40 },
  { dx: '-114px', dy: '12px', rot: '-64deg', w: 9, h: 5, color: '#F6E4C2', delay: 65 },
  { dx: '112px', dy: '18px', rot: '58deg', w: 9, h: 5, color: '#DFBA76', delay: 55 },
  { dx: '-68px', dy: '80px', rot: '-30deg', w: 7, h: 5, color: '#FFF9EC', delay: 90 },
  { dx: '72px', dy: '82px', rot: '36deg', w: 8, h: 5, color: '#E8C688', delay: 105 },
  { dx: '-28px', dy: '-96px', rot: '-18deg', w: 6, h: 6, color: '#FFFFFF', delay: 25 },
  { dx: '32px', dy: '-92px', rot: '26deg', w: 6, h: 6, color: '#F5DEC0', delay: 60 },
  { dx: '-84px', dy: '-18px', rot: '-26deg', w: 5, h: 5, color: '#EED3A1', delay: 115 },
  { dx: '86px', dy: '-16px', rot: '30deg', w: 5, h: 5, color: '#FFFBF0', delay: 130 },
  { dx: '-46px', dy: '52px', rot: '-40deg', w: 6, h: 4, color: '#D7AE67', delay: 80 },
  { dx: '48px', dy: '56px', rot: '42deg', w: 6, h: 4, color: '#F9EBD0', delay: 95 },
];

const AMBIENT_SUN_DUST = [
  { left: '12%', top: '14%', size: 4, dur: 4.9, delay: 0.2 },
  { left: '86%', top: '18%', size: 5, dur: 5.5, delay: 0.8 },
  { left: '16%', top: '74%', size: 4, dur: 5.1, delay: 1.3 },
  { left: '82%', top: '78%', size: 4, dur: 4.6, delay: 0.5 },
  { left: '50%', top: '10%', size: 3, dur: 4.8, delay: 1.1 },
];

interface RingWaypointConfig {
  dockId: string;
  rotDeg: number;
  scale: number;
  swingDir: number; // +1 curves right, -1 curves left between waypoints
}

const RING_WAYPOINT_CONFIGS: RingWaypointConfig[] = [
  { dockId: 'hero', rotDeg: -6, scale: 1.04, swingDir: 1 },
  { dockId: 'couple', rotDeg: 14, scale: 0.88, swingDir: -1 },
  { dockId: 'story', rotDeg: -22, scale: 0.82, swingDir: 1 },
  { dockId: 'countdown', rotDeg: 19, scale: 0.86, swingDir: -1 },
  { dockId: 'events', rotDeg: -16, scale: 0.84, swingDir: 1 },
  { dockId: 'gallery', rotDeg: 23, scale: 0.8, swingDir: -1 },
  { dockId: 'rsvp', rotDeg: -15, scale: 0.82, swingDir: 1 },
  { dockId: 'footer', rotDeg: 0, scale: 1.14, swingDir: 0 },
];

interface MeasuredRingPoint {
  dockId: string;
  x: number;
  y: number;
  rotDeg: number;
  scale: number;
  swingDir: number;
}

function buildMonthGrid(year: number, monthIndex0: number): Array<number | null> {
  const firstDay = new Date(year, monthIndex0, 1).getDay();
  const mondayOffset = firstDay === 0 ? 6 : firstDay - 1;
  const daysInMonth = new Date(year, monthIndex0 + 1, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < mondayOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function parseEmbedVideoUrl(rawUrl?: string): string | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const clean = rawUrl.trim();
  const ytMatch = clean.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch?.[1]) {
    return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
  }
  const vimeoMatch = clean.match(/vimeo\.com\/(?:video\/)?(\d{6,12})/);
  if (vimeoMatch?.[1]) {
    return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  }
  return null;
}

/* ============================================================================
   PURE INLINE VECTOR SUNLIT-GOLD ICONS (ZERO square boxes!)
   ============================================================================ */
const LuaNangLineIcon: React.FC<{
  kind: 'rings' | 'ceremony' | 'banquet' | 'calendar' | 'location' | 'camera' | 'rsvp' | 'gift' | 'heart' | 'sun';
  className?: string;
}> = ({ kind, className = 'h-4.5 w-4.5' }) => {
  const shared = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.3,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: `shrink-0 ${className}`,
  };

  if (kind === 'sun') {
    return (
      <svg {...shared}>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 3 V5.5 M12 18.5 V21 M3 12 H5.5 M18.5 12 H21 M5.6 5.6 L7.4 7.4 M16.6 16.6 L18.4 18.4 M18.4 5.6 L16.6 7.4 M7.4 16.6 L5.6 18.4" />
      </svg>
    );
  }
  if (kind === 'rings') {
    return (
      <svg {...shared}>
        <circle cx="9.2" cy="14" r="5.2" />
        <circle cx="15" cy="14" r="5.2" />
        <path d="M9.2 8.8 L7.5 6.2 L9.2 4.5 L10.9 6.2 Z" />
      </svg>
    );
  }
  if (kind === 'ceremony') {
    return (
      <svg {...shared}>
        <path d="M5 20 V11 A7 7 0 0 1 19 11 V20" />
        <path d="M3 20 H21" />
        <path d="M12 7.5 C12 7.5, 9.6 5.7, 9.6 4.3 A1.35 1.35 0 0 1 12 3.5 A1.35 1.35 0 0 1 14.4 4.3 C14.4 5.7, 12 7.5, 12 7.5 Z" />
        <path d="M9 20 V13.5 A3 3 0 0 1 15 13.5 V20" />
      </svg>
    );
  }
  if (kind === 'banquet') {
    return (
      <svg {...shared}>
        <path d="M7 4 L5.8 10.2 A2.7 2.7 0 0 0 11 11.2 L9.5 4 Z" />
        <path d="M8.3 12.6 V19.5 M6.2 19.5 H10.4" />
        <path d="M17 4 L18.2 10.2 A2.7 2.7 0 0 1 13 11.2 L14.5 4 Z" />
        <path d="M15.7 12.6 V19.5 M13.6 19.5 H17.8" />
        <path d="M12 2.2 V3.6 M9.8 2.8 L10.4 3.8 M14.2 2.8 L13.6 3.8" />
      </svg>
    );
  }
  if (kind === 'calendar') {
    return (
      <svg {...shared}>
        <path d="M4.5 8.5 H19.5" />
        <path d="M7.5 3.5 V6 M16.5 3.5 V6" />
        <path d="M5 5.5 H19 A1.5 1.5 0 0 1 20.5 7 V18.5 A1.5 1.5 0 0 1 19 20 H5 A1.5 1.5 0 0 1 3.5 18.5 V7 A1.5 1.5 0 0 1 5 5.5 Z" />
        <path d="M12 16.5 C12 16.5, 9.2 14.5, 9.2 12.8 A1.6 1.6 0 0 1 12 11.8 A1.6 1.6 0 0 1 14.8 12.8 C14.8 14.5, 12 16.5, 12 16.5 Z" />
      </svg>
    );
  }
  if (kind === 'location') {
    return (
      <svg {...shared}>
        <path d="M12 20.5 C12 20.5, 6 14.8, 6 10 A6 6 0 1 1 18 10 C18 14.8, 12 20.5, 12 20.5 Z" />
        <circle cx="12" cy="10" r="2.2" />
      </svg>
    );
  }
  if (kind === 'camera') {
    return (
      <svg {...shared}>
        <path d="M4 8.5 A1.5 1.5 0 0 1 5.5 7 H8 L9.4 5 H14.6 L16 7 H18.5 A1.5 1.5 0 0 1 20 8.5 V17.5 A1.5 1.5 0 0 1 18.5 19 H5.5 A1.5 1.5 0 0 1 4 17.5 Z" />
        <circle cx="12" cy="13" r="3.2" />
      </svg>
    );
  }
  if (kind === 'rsvp') {
    return (
      <svg {...shared}>
        <path d="M4 7.5 L12 13 L20 7.5" />
        <path d="M4.5 6.5 H19.5 A1 1 0 0 1 20.5 7.5 V17 A1.5 1.5 0 0 1 19 18.5 H5 A1.5 1.5 0 0 1 3.5 17 V7.5 A1 1 0 0 1 4.5 6.5 Z" />
      </svg>
    );
  }
  if (kind === 'gift') {
    return (
      <svg {...shared}>
        <path d="M4.5 10 H19.5 V19 A1 1 0 0 1 18.5 20 H5.5 A1 1 0 0 1 4.5 19 Z" />
        <path d="M3.5 7.5 H20.5 V10 H3.5 Z" />
        <path d="M12 7.5 V20" />
        <path d="M12 7.5 C10 4.5, 6.8 4.2, 6.8 6 C6.8 7.2, 9 7.5, 12 7.5 C14 4.5, 17.2 4.2, 17.2 6 C17.2 7.2, 15 7.5, 12 7.5 Z" />
      </svg>
    );
  }
  return (
    <svg {...shared}>
      <path d="M12 19.5 C12 19.5, 4.5 14.5, 4.5 9.2 A4.1 4.1 0 0 1 12 6.8 A4.1 4.1 0 0 1 19.5 9.2 C19.5 14.5, 12 19.5, 12 19.5 Z" />
    </svg>
  );
};

/** 4-Point Diamond Prism Star Glint (Pure SVG, zero square box!) */
const DiamondStarGlintSvg: React.FC<{ className?: string }> = ({ className = 'h-7 w-7' }) => (
  <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className={className}>
    <path
      d="M16 1 L18.4 13.6 L31 16 L18.4 18.4 L16 31 L13.6 18.4 L1 16 L13.6 13.6 Z"
      fill="#FFFFFF"
    />
    <circle cx="16" cy="16" r="3.4" fill="#FFFDF4" />
  </svg>
);

const SilkSunDivider: React.FC<{ className?: string }> = ({ className = 'my-2' }) => (
  <div
    aria-hidden="true"
    className={`relative z-10 mx-auto flex max-w-[260px] items-center justify-center gap-3 px-4 text-[#B68D4A] ${className}`}
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C6A264]/45 to-[#C6A264]/65" />
    <svg viewBox="0 0 24 24" fill="none" className="h-3.5 w-3.5 shrink-0">
      <path
        d="M12 2 L14.2 9.8 L22 12 L14.2 14.2 L12 22 L9.8 14.2 L2 12 L9.8 9.8 Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C6A264]/45 to-[#C6A264]/65" />
  </div>
);

const LuaNangReveal: React.FC<{
  children: React.ReactNode;
  disabled?: boolean;
  scrollRootRef?: React.RefObject<HTMLDivElement | null>;
}> = ({ children, disabled, scrollRootRef }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(Boolean(disabled));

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
      { root: scrollRootRef?.current || null, threshold: 0.08 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [disabled, scrollRootRef]);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
        transition: disabled
          ? 'none'
          : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1), transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
};

/* ============================================================================
   MAIN COMPONENT — LỤA NẮNG & NHẪN KIM CƯƠNG DU HÀNH (T2T-001 FREE)
   ============================================================================ */
export const LuaNangRingCardView: React.FC<LuaNangRingCardViewProps> = React.memo(
  ({
    card,
    isPreview = false,
    isMobileFrame = false,
    envelopeOpenExternal,
    onEnvelopeOpenChange,
    canvasOverlay,
    blockControls,
    subElementControls,
    guestName,
    scrollContainerRef,
    onSelectImageAsset,
  }) => {
    const { submitRsvp, submitWish, getWishesBySlug } = useWedding();
    const rootRef = useRef<HTMLDivElement | null>(null);
    const travelingRingRef = useRef<HTMLDivElement | null>(null);
    const ringGlintRef = useRef<HTMLDivElement | null>(null);

    const [reducedMotion, setReducedMotion] = useState(false);
    useEffect(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReducedMotion(mq.matches);
      const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
      mq.addEventListener?.('change', onChange);
      return () => mq.removeEventListener?.('change', onChange);
    }, []);

    const isEditing = Boolean(
      isPreview &&
        (blockControls?.enabled ||
          subElementControls?.enabled ||
          canvasOverlay?.interactive ||
          onSelectImageAsset)
    );

    // 3-Stage Opening Ritual with Continuous Traveling Diamond Ring!
    const [openPhase, setOpenPhase] = useState<
      'sealed' | 'unsealing' | 'flying' | 'open'
    >(() => (envelopeOpenExternal ? 'open' : 'sealed'));
    const openTimersRef = useRef<number[]>([]);
    const isOpen = openPhase === 'open';
    const isUnsealing = openPhase === 'unsealing' || openPhase === 'flying';
    const isFlying = openPhase === 'flying';

    const clearOpenTimers = useCallback(() => {
      openTimersRef.current.forEach((id) => window.clearTimeout(id));
      openTimersRef.current = [];
    }, []);

    useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

    useEffect(() => {
      if (envelopeOpenExternal === undefined) return;
      clearOpenTimers();
      setOpenPhase(envelopeOpenExternal ? 'open' : 'sealed');
    }, [envelopeOpenExternal, clearOpenTimers]);

    // Fonts
    const customScriptFontId = card.customDesign?.scriptFontFamily || card.customDesign?.fontFamily;
    const customBodyFontId = card.customDesign?.bodyFontFamily;
    useEffect(() => {
      ensureCardFontLoaded(customScriptFontId);
      ensureCardFontLoaded(customBodyFontId);
    }, [customScriptFontId, customBodyFontId]);

    const serifFont =
      resolveCardFontCss(customBodyFontId) ||
      '"Cormorant Garamond", "Playfair Display", Georgia, serif';
    const scriptFont =
      resolveCardFontCss(customScriptFontId) ||
      '"Great Vibes", "Dancing Script", cursive';

    // Couple & Event Data
    const groomFull = card.groom?.fullName?.trim() || 'Nguyễn Hoàng Nam';
    const brideFull = card.bride?.fullName?.trim() || 'Trần Khánh Vy';
    const groomShort = card.groom?.shortName?.trim() || 'Hoàng Nam';
    const brideShort = card.bride?.shortName?.trim() || 'Khánh Vy';
    const effectiveGuestName = (guestName || '').trim();

    const featuredEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
    const ceremonyEvent = card.events?.[0] || featuredEvent;
    const banquetEvent =
      card.events && card.events.length > 1
        ? card.events[card.events.length - 1]
        : featuredEvent;

    const dateParts = useMemo(() => {
      const fallbackYmd =
        parseVietnameseDateToYmd(featuredEvent?.date || '') ||
        parseVietnameseDateToYmd(card.weddingDateDisplay) ||
        '2027-11-20';
      const parsed = extractYmdHmFromIso(
        card.targetIsoDate,
        fallbackYmd,
        card.weddingTimeDisplay || '18:00'
      );
      const [yrNum, moNum, dyNum] = parsed.ymd.split('-').map((n) => parseInt(n, 10));
      const year = yrNum || 2027;
      const month = moNum || 11;
      const day = dyNum || 20;
      const dt = new Date(year, month - 1, day);
      const weekdayNames = [
        'Chủ Nhật',
        'Thứ Hai',
        'Thứ Ba',
        'Thứ Tư',
        'Thứ Năm',
        'Thứ Sáu',
        'Thứ Bảy',
      ];
      return {
        year,
        month,
        day,
        dayPadded: String(day).padStart(2, '0'),
        monthPadded: String(month).padStart(2, '0'),
        weekday: weekdayNames[dt.getDay()] || 'Thứ Bảy',
        dotStamp: `${String(day).padStart(2, '0')} . ${String(month).padStart(2, '0')} . ${year}`,
      };
    }, [card.targetIsoDate, card.weddingDateDisplay, card.weddingTimeDisplay, featuredEvent?.date]);

    const calendarCells = useMemo(
      () => buildMonthGrid(dateParts.year, dateParts.month - 1),
      [dateParts.year, dateParts.month]
    );

    const banquetTime = banquetEvent?.time || card.weddingTimeDisplay || '18:00';
    const ceremonyTime = ceremonyEvent?.time || '09:00';
    const venueName = banquetEvent?.venueName || 'Villa Song Saigon — Sảnh Lụa Nắng';
    const venueAddress =
      banquetEvent?.address || '197/2 Nguyễn Văn Hưởng, Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh';
    const venueMapUrl = sanitizeExternalUrl(
      banquetEvent?.mapUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueName} ${venueAddress}`)}`
    );

    const heroPhoto = card.heroPhotoUrl || DEFAULT_LUA_NANG_GALLERY[0];
    const galleryPhotos = useMemo(() => {
      const src = Array.isArray(card.gallery)
        ? card.gallery.filter((u) => typeof u === 'string' && u.trim().length > 0)
        : [];
      const merged = [...src];
      for (const fallback of DEFAULT_LUA_NANG_GALLERY) {
        if (merged.length >= 6) break;
        if (!merged.includes(fallback)) merged.push(fallback);
      }
      return merged.slice(0, 6);
    }, [card.gallery]);

    // Countdown timer
    const [countdown, setCountdown] = useState({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: false,
    });

    useEffect(() => {
      const update = () => {
        const target = new Date(
          card.targetIsoDate ||
            `${dateParts.year}-${dateParts.monthPadded}-${dateParts.dayPadded}T18:00:00+07:00`
        ).getTime();
        const diff = target - Date.now();
        if (!Number.isFinite(diff) || diff <= 0) {
          setCountdown({ days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true });
          return;
        }
        const totalSec = Math.floor(diff / 1000);
        setCountdown({
          days: Math.floor(totalSec / 86400),
          hours: Math.floor((totalSec % 86400) / 3600),
          minutes: Math.floor((totalSec % 3600) / 60),
          seconds: totalSec % 60,
          isPast: false,
        });
      };
      update();
      const id = window.setInterval(update, 1000);
      return () => window.clearInterval(id);
    }, [card.targetIsoDate, dateParts.year, dateParts.monthPadded, dateParts.dayPadded]);

    // Music playback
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

    const startCardAudio = useCallback(() => {
      if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
        musicPlayer.start(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
          startSeconds: musicSpec.startSeconds,
          endSeconds: musicSpec.endSeconds,
        });
      }
    }, [isPreview, card.music?.enabled, musicSpec]);

    const toggleMusic = () => {
      if (isMusicPlaying) {
        musicPlayer.stop();
      } else {
        startCardAudio();
      }
    };

    // Lightbox & Gift Modal
    const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
    const [giftModalOpen, setGiftModalOpen] = useState(false);

    // Smooth Auto-Scroll (Watching the solitaire ring glide smoothly down with auto-scroll!)
    const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
      enabled: Boolean(isOpen && !isPreview && !isEditing),
      isPreview,
      isPaused: Boolean(lightboxIdx !== null || giftModalOpen),
      speed: card.customDesign?.autoScrollSpeed || 'gentle',
      scrollContainerRef,
      startDelayMs: 900,
    });

    // Opening Ritual: Ring Sparkles & Flies Smoothly Into Hero Dock!
    const handleOpenEnvelope = useCallback(() => {
      if (openPhase !== 'sealed') return;
      startCardAudio();
      if (reducedMotion) {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
        return;
      }
      setOpenPhase('unsealing');
      const t1 = window.setTimeout(() => setOpenPhase('flying'), 420);
      const t2 = window.setTimeout(() => {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
      }, 1520);
      openTimersRef.current = [t1, t2];
    }, [openPhase, reducedMotion, startCardAudio, onEnvelopeOpenChange]);

    const handleReplayEnvelope = () => {
      clearOpenTimers();
      if (scrollContainerRef?.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      } else if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }
      setOpenPhase('sealed');
      onEnvelopeOpenChange?.(false);
    };

    // =========================================================================
    // 120FPS SCROLL-CHOREOGRAPHED TRAVELING DIAMOND SOLITAIRE RING ENGINE
    // Smoothly tracks scroll across 8 semantic waypoints along a curved S-path!
    // =========================================================================
    const [silkTrailSvgPath, setSilkTrailSvgPath] = useState<string>('');
    const [cardHeightPx, setCardHeightPx] = useState<number>(3600);
    const [cardWidthPx, setCardWidthPx] = useState<number>(448);

    useEffect(() => {
      if (!isOpen) return;
      const rootEl = rootRef.current;
      const ringEl = travelingRingRef.current;
      if (!rootEl || !ringEl) return;

      let waypoints: MeasuredRingPoint[] = [];
      let rafId: number | null = null;
      let running = false;

      // Current damped spring state (initializes cleanly right at Hero Dock!)
      const cur = { x: 224, y: 120, rot: -6, scale: 1.04, initialized: false };
      const target = { x: 224, y: 120, rot: -6, scale: 1.04 };

      const getScrollContainer = (): HTMLElement | null => {
        const sc = scrollContainerRef?.current;
        if (sc && sc.scrollHeight > sc.clientHeight + 24) {
          return sc;
        }
        return null;
      };

      const measureWaypoints = () => {
        const rootRect = rootEl.getBoundingClientRect();
        if (rootRect.width <= 0) return;
        const measured: MeasuredRingPoint[] = [];
        for (const cfg of RING_WAYPOINT_CONFIGS) {
          const dock = rootEl.querySelector(`[data-ring-dock="${cfg.dockId}"]`) as HTMLElement | null;
          if (!dock) continue;
          const dr = dock.getBoundingClientRect();
          measured.push({
            dockId: cfg.dockId,
            x: dr.left - rootRect.left + dr.width / 2,
            y: dr.top - rootRect.top + dr.height / 2,
            rotDeg: cfg.rotDeg,
            scale: cfg.scale,
            swingDir: cfg.swingDir,
          });
        }
        waypoints = measured;
        setCardWidthPx(Math.round(rootRect.width));
        setCardHeightPx(Math.round(rootEl.scrollHeight || rootRect.height));

        // Build delicate background SVG golden silk thread connecting all measured waypoints!
        if (measured.length >= 2) {
          const swingAmp = Math.min(44, rootRect.width * 0.11);
          let d = `M ${measured[0].x.toFixed(1)} ${measured[0].y.toFixed(1)}`;
          for (let i = 0; i < measured.length - 1; i++) {
            const a = measured[i];
            const b = measured[i + 1];
            const midY = (a.y + b.y) * 0.5;
            const ctrlX = (a.x + b.x) * 0.5 + a.swingDir * swingAmp;
            d += ` Q ${ctrlX.toFixed(1)} ${midY.toFixed(1)} ${b.x.toFixed(1)} ${b.y.toFixed(1)}`;
          }
          setSilkTrailSvgPath(d);
        }
      };

      const computeTargetFromScroll = () => {
        if (waypoints.length === 0) return;
        const rootRect = rootEl.getBoundingClientRect();
        const sc = getScrollContainer();
        const viewportH = sc ? sc.clientHeight : window.innerHeight;
        const scTop = sc ? sc.getBoundingClientRect().top : 0;

        // Focal point: where the reader's eyes naturally look (~40% down the viewport)
        const focalInRootY = scTop - rootRect.top + viewportH * 0.4;

        // Clamp cleanly to first / last waypoint
        if (focalInRootY <= waypoints[0].y || waypoints.length === 1) {
          target.x = waypoints[0].x;
          target.y = waypoints[0].y;
          target.rot = waypoints[0].rotDeg;
          target.scale = waypoints[0].scale;
          return;
        }
        const last = waypoints[waypoints.length - 1];
        if (focalInRootY >= last.y) {
          target.x = last.x;
          target.y = last.y;
          target.rot = last.rotDeg;
          target.scale = last.scale;
          return;
        }

        // Find active segment [a, b]
        let segIdx = 0;
        for (let i = 0; i < waypoints.length - 1; i++) {
          if (focalInRootY >= waypoints[i].y && focalInRootY <= waypoints[i + 1].y) {
            segIdx = i;
            break;
          }
        }
        const a = waypoints[segIdx];
        const b = waypoints[segIdx + 1];
        const span = Math.max(1, b.y - a.y);
        const rawT = Math.max(0, Math.min(1, (focalInRootY - a.y) / span));
        // Smoothstep easing for graceful silk arrival & departure at each dock!
        const e = rawT * rawT * (3 - 2 * rawT);

        // Quadratic Bezier S-curve swing matching the faint golden silk thread!
        const swingAmp = Math.min(44, rootRect.width * 0.11);
        const arcOffset = Math.sin(e * Math.PI) * a.swingDir * swingAmp;
        const turnTilt = Math.sin(e * Math.PI) * a.swingDir * 14;

        target.x = a.x + (b.x - a.x) * e + arcOffset;
        target.y = a.y + (b.y - a.y) * e;
        target.rot = a.rotDeg + (b.rotDeg - a.rotDeg) * e + turnTilt;
        target.scale = a.scale + (b.scale - a.scale) * e;
      };

      const applyTransform = () => {
        ringEl.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0) translate(-50%, -50%) rotate(${cur.rot.toFixed(2)}deg) scale(${cur.scale.toFixed(3)})`;
        if (ringGlintRef.current) {
          const velocity = Math.min(1, Math.hypot(target.x - cur.x, target.y - cur.y) / 28);
          ringGlintRef.current.style.opacity = String(0.42 + velocity * 0.58);
        }
      };

      const tick = () => {
        rafId = null;
        computeTargetFromScroll();
        if (!cur.initialized || reducedMotion) {
          cur.x = target.x;
          cur.y = target.y;
          cur.rot = target.rot;
          cur.scale = target.scale;
          cur.initialized = true;
          applyTransform();
          running = false;
          return;
        }
        const damp = 0.135;
        cur.x += (target.x - cur.x) * damp;
        cur.y += (target.y - cur.y) * damp;
        cur.rot += (target.rot - cur.rot) * damp;
        cur.scale += (target.scale - cur.scale) * damp;
        applyTransform();

        const settled =
          Math.abs(target.x - cur.x) < 0.2 &&
          Math.abs(target.y - cur.y) < 0.2 &&
          Math.abs(target.rot - cur.rot) < 0.15 &&
          Math.abs(target.scale - cur.scale) < 0.004;

        if (!settled) {
          rafId = window.requestAnimationFrame(tick);
        } else {
          cur.x = target.x;
          cur.y = target.y;
          cur.rot = target.rot;
          cur.scale = target.scale;
          applyTransform();
          running = false;
        }
      };

      const wakeLoop = () => {
        if (!running) {
          running = true;
          rafId = window.requestAnimationFrame(tick);
        }
      };

      const onScroll = () => wakeLoop();
      const onResize = () => {
        measureWaypoints();
        wakeLoop();
      };

      // Initial measurement + delayed re-measure after images/fonts settle
      measureWaypoints();
      computeTargetFromScroll();
      cur.x = target.x;
      cur.y = target.y;
      cur.rot = target.rot;
      cur.scale = target.scale;
      cur.initialized = true;
      applyTransform();

      const settleTimer = window.setTimeout(() => {
        measureWaypoints();
        wakeLoop();
      }, 450);

      const sc = scrollContainerRef?.current;
      window.addEventListener('scroll', onScroll, { passive: true });
      window.addEventListener('resize', onResize, { passive: true });
      sc?.addEventListener('scroll', onScroll, { passive: true });

      let ro: ResizeObserver | null = null;
      if (typeof ResizeObserver !== 'undefined') {
        ro = new ResizeObserver(() => {
          measureWaypoints();
          wakeLoop();
        });
        ro.observe(rootEl);
      }

      return () => {
        window.clearTimeout(settleTimer);
        if (rafId !== null) window.cancelAnimationFrame(rafId);
        window.removeEventListener('scroll', onScroll);
        window.removeEventListener('resize', onResize);
        sc?.removeEventListener('scroll', onScroll);
        ro?.disconnect();
      };
    }, [isOpen, reducedMotion, scrollContainerRef, card.customDesign?.hiddenSections]);

    // Direct Studio Text Editing Sync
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

    const autoTextSyncKey = [
      'lua-nang-ring',
      card.slug,
      groomFull,
      groomShort,
      brideFull,
      brideShort,
      card.weddingDateDisplay,
      card.weddingTimeDisplay,
      venueName,
      venueAddress,
      card.events?.length || 0,
    ].join('|');
    useAutoTextSync(rootRef, resolvedSubControls.overrides, autoTextSyncKey);

    const wishes = getWishesBySlug(card.slug);

    useEffect(() => {
      if (lightboxIdx === null) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setLightboxIdx(null);
        if (e.key === 'ArrowRight')
          setLightboxIdx((i) => (i === null ? null : (i + 1) % galleryPhotos.length));
        if (e.key === 'ArrowLeft')
          setLightboxIdx((i) =>
            i === null ? null : (i - 1 + galleryPhotos.length) % galleryPhotos.length
          );
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [lightboxIdx, galleryPhotos.length]);

    // RSVP & Wish State
    const [rsvpName, setRsvpName] = useState(effectiveGuestName);
    const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
    const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
    const [rsvpCount, setRsvpCount] = useState(1);
    const [rsvpMessage, setRsvpMessage] = useState('');
    const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
    const [rsvpDone, setRsvpDone] = useState(false);
    const [rsvpError, setRsvpError] = useState<string | null>(null);
    const lastSubmitAtRef = useRef(0);

    const handleSubmitRsvp = async (e: React.FormEvent) => {
      e.preventDefault();
      if (rsvpSubmitting) return;
      const cleanName = rsvpName.trim();
      if (!cleanName) {
        setRsvpError('Vui lòng nhập họ và tên của bạn.');
        return;
      }
      if (Date.now() - lastSubmitAtRef.current < 4000) {
        setRsvpError('Bạn vừa gửi xác nhận, vui lòng đợi vài giây.');
        return;
      }
      setRsvpSubmitting(true);
      setRsvpError(null);
      try {
        await submitRsvp({
          slug: card.slug,
          guestName: cleanName,
          phone: '',
          side: rsvpSide,
          status: rsvpStatus,
          guestCount: rsvpStatus === 'attending' ? Math.max(1, Math.min(20, rsvpCount)) : 0,
          note: rsvpMessage.trim(),
        });
        if (rsvpMessage.trim()) {
          await submitWish({
            slug: card.slug,
            authorName: cleanName,
            relationship: rsvpSide === 'groom' ? 'Khách Nhà Trai' : 'Khách Nhà Gái',
            message: rsvpMessage.trim(),
          });
        }
        lastSubmitAtRef.current = Date.now();
        setRsvpDone(true);
        setRsvpMessage('');
      } catch (err) {
        setRsvpError(err instanceof Error ? err.message : 'Không thể gửi xác nhận lúc này.');
      } finally {
        setRsvpSubmitting(false);
      }
    };

    const handleAddCalendar = () => {
      downloadIcsFile(
        {
          title: `Lễ Thành Hôn ${groomShort} & ${brideShort}`,
          targetIsoDate:
            card.targetIsoDate ||
            `${dateParts.year}-${dateParts.monthPadded}-${dateParts.dayPadded}T18:00:00+07:00`,
          eventTime: banquetTime,
          venueName,
          address: venueAddress,
        },
        card.slug || 'le-thanh-hon'
      );
    };

    const hiddenSections = useMemo(
      () => new Set(card.customDesign?.hiddenSections || []),
      [card.customDesign?.hiddenSections]
    );
    const vipVideoEmbed = useMemo(
      () => parseEmbedVideoUrl(card.customDesign?.vipVideoUrl),
      [card.customDesign?.vipVideoUrl]
    );

    const renderSection = (key: CardSectionKey, label: string, content: React.ReactNode) => {
      if (hiddenSections.has(key) && !blockControls?.enabled) return null;
      return (
        <InteractiveSectionBlock
          key={key}
          blockId={key}
          label={label}
          transform={card.customDesign?.sectionTransforms?.[key]}
          controls={blockControls}
          allowReorder
        >
          {content}
        </InteractiveSectionBlock>
      );
    };

    const timelineItems = useMemo(() => {
      if (Array.isArray(card.timeline) && card.timeline.length > 0) {
        return card.timeline.slice(0, 4);
      }
      return [
        { id: 't1', time: '17:30', title: 'Đón Khách & Chụp Ảnh Lưu Niệm' },
        { id: 't2', time: '18:30', title: 'Nghi Lễ Trao Nhẫn & Hẹn Ước' },
        { id: 't3', time: '19:00', title: 'Khai Tiệc Rượu Chung Vui' },
        { id: 't4', time: '20:30', title: 'Âm Nhạc & Chúc Phúc Trăm Năm' },
      ];
    }, [card.timeline]);

    const timelineIconKinds: Array<'camera' | 'rings' | 'banquet' | 'heart'> = [
      'camera',
      'rings',
      'banquet',
      'heart',
    ];

    return (
      <div
        ref={rootRef}
        data-studio-card-root="true"
        style={{
          backgroundColor: '#FAF0E2',
          backgroundImage: `url("${LUA_NANG_SILK_BG}")`,
          backgroundSize: '100% auto',
          backgroundRepeat: 'repeat-y',
          backgroundPosition: 'top center',
          fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, sans-serif',
          color: '#463222',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? 'max-w-full'
            : 'max-w-[448px] shadow-[0_28px_72px_-24px_rgba(92,62,32,0.26)]'
        } ${!isOpen ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'}`}
      >
        <style>{LUA_NANG_KEYFRAMES}</style>

        {/* Studio Universal Direct Click-to-Edit Text Layer */}
        <UniversalTextEditLayer
          rootRef={rootRef}
          controls={resolvedSubControls}
          syncKey={autoTextSyncKey}
        />

        {/* ====================================================================
            OPENING RITUAL: SUNLIT SILK VEIL & THE TRAVELING SOLITAIRE DIAMOND RING
            (Zero fake 3D boxes — silk panels part smoothly while the diamond ring
             glides upward straight into the Hero dock!)
           ==================================================================== */}
        {!isOpen && (
          <div
            style={{
              opacity: isFlying ? 0 : 1,
              transition: reducedMotion
                ? 'none'
                : 'opacity 720ms cubic-bezier(0.22, 1, 0.36, 1) 360ms',
              backgroundColor: '#F6E8D4',
              backgroundImage: `url("${SUNLIT_DRAPE_BG}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
            className={`${
              isMobileFrame ? 'absolute' : 'fixed'
            } inset-0 z-50 mx-auto flex h-full w-full ${
              isMobileFrame ? 'max-w-full' : 'max-w-[448px]'
            } flex-col items-center justify-between overflow-hidden px-5 pb-[max(2.2rem,env(safe-area-inset-bottom))] pt-[max(2.5rem,env(safe-area-inset-top))]`}
          >
            {/* Warm Golden Sunlit Silk Tint Overlay */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse 84% 68% at 50% 44%, rgba(255,248,236,0.58) 0%, rgba(246,232,210,0.44) 55%, rgba(212,182,140,0.34) 100%)',
              }}
              className="pointer-events-none absolute inset-0"
            />

            {/* Two Translucent Sunlit Silk Veil Panels Parting Smoothly Left & Right */}
            <div
              aria-hidden="true"
              style={{
                transform: isFlying ? 'translate3d(-104%, 0, 0)' : 'translate3d(0, 0, 0)',
                transition: 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)',
                background:
                  'linear-gradient(90deg, rgba(250,240,226,0.92) 0%, rgba(252,245,235,0.72) 86%, rgba(235,214,182,0.52) 100%)',
                borderRight: '1px solid rgba(196, 158, 94, 0.35)',
              }}
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2"
            />
            <div
              aria-hidden="true"
              style={{
                transform: isFlying ? 'translate3d(104%, 0, 0)' : 'translate3d(0, 0, 0)',
                transition: 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)',
                background:
                  'linear-gradient(270deg, rgba(250,240,226,0.92) 0%, rgba(252,245,235,0.72) 86%, rgba(235,214,182,0.52) 100%)',
                borderLeft: '1px solid rgba(196, 158, 94, 0.35)',
              }}
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-1/2"
            />

            {/* Floating Sunlit Dust Motes */}
            {!reducedMotion && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20 overflow-hidden">
                {AMBIENT_SUN_DUST.map((d, i) => (
                  <span
                    key={i}
                    style={{
                      left: d.left,
                      top: d.top,
                      width: `${d.size}px`,
                      height: `${d.size}px`,
                      backgroundColor: '#D6AE68',
                      animation: `lnSunDust ${d.dur}s ease-in-out ${d.delay}s infinite`,
                    }}
                    className="absolute rounded-full opacity-55 blur-[0.5px]"
                  />
                ))}
              </div>
            )}

            {/* TOP EDITORIAL HEADER */}
            <div
              style={{
                opacity: isUnsealing ? 0 : 1,
                transform: isUnsealing ? 'translate3d(0, -12px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 380ms ease, transform 460ms ease',
              }}
              className="relative z-20 flex flex-col items-center text-center"
            >
              <div className="flex items-center gap-2 text-[#9C763B]">
                <LuaNangLineIcon kind="sun" className="h-4 w-4" />
                <p className="text-[10px] font-semibold uppercase tracking-[0.36em]">
                  LỤA NẮNG • WEDDING INVITATION
                </p>
              </div>
              <p
                style={{ fontFamily: scriptFont }}
                className="mt-2 text-[clamp(30px,8.2vw,40px)] leading-tight text-[#4A3423]"
              >
                <SmartCoupleNames
                  left={groomShort}
                  sep={<span className="text-[0.74em] text-[#B68D4A]">&amp;</span>}
                  right={brideShort}
                />
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-1 text-[12px] font-semibold tracking-[0.26em] text-[#8E6C3E]"
              >
                {dateParts.dotStamp}
              </p>
            </div>

            {/* CENTERPIECE: THE SOLITAIRE DIAMOND RING — FLIES UP INTO HERO ON OPEN! */}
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
              aria-label="Chạm vào chiếc nhẫn kim cương để mở thiệp cưới Lụa Nắng"
              className="group relative z-30 my-auto flex cursor-pointer flex-col items-center justify-center p-6 focus:outline-none"
            >
              {/* Soft Sunlit Champagne Aura Behind the Ring */}
              <div
                aria-hidden="true"
                style={{
                  opacity: isFlying ? 0 : 1,
                  transition: 'opacity 500ms ease',
                  background:
                    'radial-gradient(circle, rgba(255,253,246,0.92) 0%, rgba(236,204,152,0.34) 48%, transparent 74%)',
                }}
                className="pointer-events-none absolute h-52 w-52 rounded-full"
              />

              {/* Delicate Hairline Double Circle Halo Around the Ring */}
              <div
                aria-hidden="true"
                style={{
                  opacity: isUnsealing ? 0 : 0.72,
                  transform: isUnsealing ? 'scale(1.24)' : 'scale(1)',
                  transition: 'opacity 420ms ease, transform 520ms ease',
                }}
                className="pointer-events-none absolute h-40 w-40 rounded-full border border-[#C49D5C]/45"
              />
              <div
                aria-hidden="true"
                style={{
                  opacity: isUnsealing ? 0 : 0.42,
                  transform: isUnsealing ? 'scale(1.36)' : 'scale(1)',
                  transition: 'opacity 420ms ease, transform 520ms ease',
                }}
                className="pointer-events-none absolute h-48 w-48 rounded-full border border-dashed border-[#C49D5C]/40"
              />

              {/* THE SOLITAIRE DIAMOND RING — Glides smoothly upward into Hero Dock #1! */}
              <div
                style={{
                  transform: isFlying
                    ? 'translate3d(0, -168px, 0) scale(0.76) rotate(-6deg)'
                    : isUnsealing
                      ? 'translate3d(0, -14px, 0) scale(1.12) rotate(-14deg)'
                      : 'translate3d(0, 0, 0) scale(1) rotate(0deg)',
                  transition: isFlying
                    ? 'transform 1060ms cubic-bezier(0.22, 1, 0.36, 1)'
                    : 'transform 420ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
                className="relative z-20 h-[132px] w-[132px] sm:h-[144px] sm:w-[144px]"
              >
                <div
                  style={{
                    animation:
                      !reducedMotion && !isUnsealing
                        ? 'lnRingFloat 4.2s ease-in-out infinite'
                        : undefined,
                  }}
                  className="relative h-full w-full transition-transform duration-300 group-hover:scale-[1.06] group-active:scale-95"
                >
                  <img
                    src={SOLITAIRE_RING_RGBA}
                    alt="Nhẫn kim cương Lụa Nắng"
                    draggable={false}
                    style={{
                      filter: 'drop-shadow(0 16px 24px rgba(108, 76, 36, 0.28))',
                    }}
                    className="h-full w-full select-none object-contain"
                  />
                  {/* Living 4-Point Diamond Fire Sparkle on the Top Crown */}
                  {!reducedMotion && (
                    <div
                      aria-hidden="true"
                      style={{
                        animation: 'lnDiamondSparkle 2.8s ease-in-out infinite',
                      }}
                      className="pointer-events-none absolute left-[45%] top-[19%] -translate-x-1/2 -translate-y-1/2"
                    >
                      <DiamondStarGlintSvg className="h-7 w-7 drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]" />
                    </div>
                  )}
                </div>
              </div>

              {/* Prism Flare & Stardust Release on Tap */}
              {!reducedMotion && isUnsealing && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 top-1/2 z-30 h-0 w-0"
                >
                  <span
                    style={{ animation: 'lnPrismFlare 720ms ease-out forwards' }}
                    className="absolute -left-10 -top-10 h-20 w-20 rounded-full border border-[#D4AF6A]/70 bg-[#FFFDF4]/30"
                  />
                  {UNSEAL_SPARKS.map((sp, idx) => (
                    <span
                      key={idx}
                      style={
                        {
                          '--dx': sp.dx,
                          '--dy': sp.dy,
                          '--rot': sp.rot,
                          width: `${sp.w}px`,
                          height: `${sp.h}px`,
                          backgroundColor: sp.color,
                          borderRadius: '68% 24% 68% 24%',
                          boxShadow: '0 0 8px rgba(235, 200, 130, 0.55)',
                          animation: `lnSparkDrift 1080ms cubic-bezier(0.22, 1, 0.36, 1) ${sp.delay}ms forwards`,
                        } as React.CSSProperties
                      }
                      className="absolute -left-1 -top-1"
                    />
                  ))}
                </div>
              )}
            </div>

            {/* BOTTOM PERSONALIZED GUEST GREETING & CTA */}
            <div
              style={{
                opacity: isUnsealing ? 0 : 1,
                transform: isUnsealing ? 'translate3d(0, 10px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 360ms ease, transform 420ms ease',
              }}
              className="relative z-20 flex w-full max-w-[300px] flex-col items-center text-center"
            >
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#8E6C3E]">
                TRÂN TRỌNG KÍNH MỜI
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-0.5 text-[18px] font-semibold italic text-[#463222]"
              >
                {effectiveGuestName || 'Quý Khách & Gia Đình'}
              </p>
              <div className="mt-1 w-44 border-b border-dotted border-[#B68D4A]/50" />

              <button
                type="button"
                onClick={handleOpenEnvelope}
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-gradient-to-r from-[#7C5A2C] via-[#9C763B] to-[#7C5A2C] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FFFBF4] shadow-[0_12px_28px_-10px_rgba(124,90,44,0.52)] transition duration-300 hover:-translate-y-0.5 hover:brightness-105 active:scale-[0.98]"
              >
                <span>Chạm Chiếc Nhẫn Mở Thiệp</span>
              </button>
              <p className="mt-2 text-[9px] uppercase tracking-[0.22em] text-[#8E6C3E]">
                Chiếc nhẫn sẽ dẫn lối qua từng khoảnh khắc
              </p>
            </div>
          </div>
        )}

        {/* ====================================================================
            PERSISTENT SCROLL-CHOREOGRAPHED TRAVELING SOLITAIRE DIAMOND RING
            + DELICATE GOLDEN SILK THREAD TRAIL CONNECTING EVERY SECTION!
           ==================================================================== */}
        {isOpen && silkTrailSvgPath && (
          <svg
            aria-hidden="true"
            viewBox={`0 0 ${cardWidthPx} ${cardHeightPx}`}
            width={cardWidthPx}
            height={cardHeightPx}
            fill="none"
            className="pointer-events-none absolute left-0 top-0 z-[5] overflow-visible"
          >
            <path
              d={silkTrailSvgPath}
              stroke="#C59D58"
              strokeWidth="1.25"
              strokeOpacity="0.24"
              strokeDasharray="4 6"
              strokeLinecap="round"
            />
          </svg>
        )}

        {isOpen && (
          <div
            ref={travelingRingRef}
            data-studio-ignore="true"
            aria-hidden="true"
            style={{
              left: 0,
              top: 0,
              willChange: 'transform',
            }}
            className="pointer-events-none absolute z-30 h-[92px] w-[92px] select-none sm:h-[100px] sm:w-[100px]"
          >
            {/* Soft Warm Champagne Sunlight Halo Under the Floating Diamond Ring */}
            <div
              style={{
                background:
                  'radial-gradient(circle, rgba(255,252,242,0.72) 0%, rgba(232,198,142,0.22) 52%, transparent 74%)',
              }}
              className="pointer-events-none absolute -inset-3 rounded-full"
            />
            <img
              src={SOLITAIRE_RING_RGBA}
              alt=""
              draggable={false}
              style={{
                filter: 'drop-shadow(0 12px 18px rgba(102, 72, 34, 0.28))',
              }}
              className="relative z-10 h-full w-full object-contain"
            />
            {/* Live Reactive 4-Point Diamond Prism Sparkle Glint */}
            <div
              ref={ringGlintRef}
              style={{
                animation: reducedMotion ? 'none' : 'lnDiamondSparkle 2.9s ease-in-out infinite',
              }}
              className="pointer-events-none absolute left-[45%] top-[19%] z-20 -translate-x-1/2 -translate-y-1/2"
            >
              <DiamondStarGlintSvg className="h-6 w-6 drop-shadow-[0_0_8px_rgba(255,255,255,0.95)]" />
            </div>
          </div>
        )}

        {/* ====================================================================
            MAIN CONTINUOUS FRAMELESS LỤA NẮNG WEDDING INVITATION BODY
            100% directly on sunlit golden-cream silk paper — ZERO boxes!
           ==================================================================== */}
        <main
          aria-hidden={!isOpen}
          style={{
            opacity: isOpen || isFlying ? 1 : 0,
            transition: reducedMotion ? 'none' : 'opacity 640ms cubic-bezier(0.22, 1, 0.36, 1)',
          }}
          className={`relative z-10 pb-24 ${
            !isOpen && !isFlying
              ? 'pointer-events-none invisible select-none'
              : !isOpen
                ? 'pointer-events-none select-none'
                : 'visible'
          }`}
        >
          {/* ------------------------------------------------------------------
              ZONE 1: HERO COVER — DOCK #0 (RING LANDS DIRECTLY ABOVE COUPLE NAMES!)
             ------------------------------------------------------------------ */}
          <InteractiveSectionBlock
            blockId="hero"
            label="Bìa chính Lụa Nắng"
            controls={blockControls}
          >
            <header className="relative overflow-hidden px-6 pb-8 pt-10 text-center">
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

              <p className="relative z-10 text-[9.5px] font-semibold uppercase tracking-[0.36em] text-[#9C763B]">
                SAVE THE DATE · LỤA NẮNG
              </p>

              {/* RING DOCK #0 — Hero Landing Sanctuary (The Diamond Ring lands right here!) */}
              <div
                data-ring-dock="hero"
                aria-hidden="true"
                className="relative mx-auto my-3 flex h-[96px] w-[96px] items-center justify-center"
              >
                <span className="h-20 w-20 rounded-full border border-[#C6A264]/35" />
              </div>

              {/* Couple Calligraphy Names */}
              <h1
                style={{ fontFamily: scriptFont }}
                className="relative z-10 mt-1 text-[clamp(34px,9vw,44px)] font-normal leading-[1.15] text-[#463222]"
              >
                <SmartCoupleNames
                  left={groomShort}
                  sep={<span className="text-[0.72em] text-[#B68D4A]">&amp;</span>}
                  right={brideShort}
                />
              </h1>

              {/* Minimal Hairline Date Ribbon */}
              <div
                style={{ fontFamily: serifFont }}
                className="relative z-10 mx-auto mt-3 flex max-w-[270px] items-center justify-center gap-3 border-y border-[#C6A264]/45 py-1.5 text-[12px] font-semibold uppercase tracking-[0.22em] text-[#8A6633]"
              >
                <span>{banquetTime}</span>
                <span className="h-1 w-1 rotate-45 bg-[#C6A264]" />
                <span>{dateParts.dotStamp}</span>
              </div>

              {/* Always-Filled Personalized Guest Greeting */}
              <div className="relative z-10 mx-auto mt-5 max-w-[260px]">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6C3E]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-0.5 text-[18.5px] font-semibold italic text-[#463222]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>
                <div className="mx-auto mt-1.5 w-full border-b border-dotted border-[#C6A264]/50" />
              </div>

              {/* Arched Sunlit Couple Hero Portrait */}
              <div className="relative z-10 mx-auto mt-8 max-w-[296px]">
                <div
                  data-image-asset="hero"
                  role="button"
                  tabIndex={0}
                  onClick={() =>
                    isEditing && onSelectImageAsset
                      ? onSelectImageAsset('hero')
                      : setLightboxIdx(0)
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      if (isEditing && onSelectImageAsset) onSelectImageAsset('hero');
                      else setLightboxIdx(0);
                    }
                  }}
                  className="group relative aspect-[3/3.9] w-full cursor-pointer overflow-hidden rounded-t-[155px] rounded-b-[12px] border border-[#C6A264]/55 p-1.5 shadow-[0_22px_46px_-22px_rgba(112,78,34,0.34)]"
                >
                  <div className="h-full w-full overflow-hidden rounded-t-[147px] rounded-b-[8px] bg-[#EFE2CE]">
                    <img
                      src={heroPhoto}
                      alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                      style={{
                        objectPosition: card.customDesign?.heroImageFocalPoint
                          ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                          : '50% 22%',
                      }}
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                    />
                  </div>
                  {isEditing && onSelectImageAsset && (
                    <span
                      data-studio-chrome="true"
                      className="absolute right-4 top-4 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white"
                    >
                      <Camera className="h-3 w-3" /> Đổi ảnh bìa
                    </span>
                  )}
                </div>
              </div>
            </header>
          </InteractiveSectionBlock>

          <SilkSunDivider />

          {/* ------------------------------------------------------------------
              ZONE 2: GIA ĐÌNH HAI BÊN & BÁO TIN — DOCK #1 (BETWEEN GROOM & BRIDE!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'couple',
            'Gia Đình Hai Bên & Báo Tin',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <div className="flex items-center justify-center gap-2 text-[#9C763B]">
                  <LuaNangLineIcon kind="ceremony" className="h-4.5 w-4.5" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    TRÂN TRỌNG BÁO TIN
                  </p>
                </div>

                {/* Balanced 2-Column Parents Directly on Sunlit Silk */}
                <div className="mt-6 grid grid-cols-[1fr_1px_1fr] items-start gap-3">
                  <div className="px-1">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#9C763B]">
                      Nhà Trai
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#463222]"
                    >
                      {card.groom?.fatherName || 'Ông Nguyễn Văn Hùng'}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#463222]"
                    >
                      {card.groom?.motherName || 'Bà Phạm Thị Thanh'}
                    </p>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#7E664E]">
                      {card.groom?.familyAddress || 'Quận 1, TP. Hồ Chí Minh'}
                    </p>
                  </div>

                  <div className="mt-2 h-20 w-px bg-[#C6A264]/45" />

                  <div className="px-1">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#9C763B]">
                      Nhà Gái
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#463222]"
                    >
                      {card.bride?.fatherName || 'Ông Trần Quốc Bảo'}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-balance text-[clamp(12px,3.4vw,14.5px)] font-semibold leading-snug text-[#463222]"
                    >
                      {card.bride?.motherName || 'Bà Lê Ngọc Hân'}
                    </p>
                    <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#7E664E]">
                      {card.bride?.familyAddress || 'Thảo Điền, TP. Thủ Đức, TP. HCM'}
                    </p>
                  </div>
                </div>

                {/* Full Couple Names With RING DOCK #1 Right At Their Heart! */}
                <div className="mt-8">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#8E6C3E]">
                    LỄ THÀNH HÔN CỦA HAI CON CHÚNG TÔI
                  </p>
                  <h2
                    style={{ fontFamily: serifFont }}
                    className="mt-3 text-balance text-[clamp(22px,6.2vw,28px)] font-semibold uppercase leading-snug tracking-[0.08em] text-[#463222]"
                  >
                    {groomFull}
                  </h2>

                  {/* RING DOCK #1 — Ring glides right between Groom & Bride! */}
                  <div className="my-2 flex items-center justify-center gap-4">
                    <span className="text-[9.5px] uppercase tracking-[0.22em] text-[#8E6C3E]">
                      {card.groom?.roleTitle || 'Trưởng Nam'}
                    </span>
                    <div
                      data-ring-dock="couple"
                      aria-hidden="true"
                      className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[#C6A264]/35"
                    />
                    <span className="text-[9.5px] uppercase tracking-[0.22em] text-[#8E6C3E]">
                      {card.bride?.roleTitle || 'Ái Nữ'}
                    </span>
                  </div>

                  <h2
                    style={{ fontFamily: serifFont }}
                    className="text-balance text-[clamp(22px,6.2vw,28px)] font-semibold uppercase leading-snug tracking-[0.08em] text-[#463222]"
                  >
                    {brideFull}
                  </h2>
                </div>

                <div className="mt-6 space-y-1">
                  <p className="text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#8E6C3E]">
                    Nghi Lễ Gia Tiên · {ceremonyTime} · {dateParts.weekday}
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[20px] font-bold tracking-[0.18em] text-[#9C763B]"
                  >
                    {dateParts.dotStamp}
                  </p>
                  {card.lunarDateDisplay && (
                    <p className="text-[11.5px] italic text-[#7E664E]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}
                </div>
              </section>
            </LuaNangReveal>
          )}

          <SilkSunDivider />

          {/* ------------------------------------------------------------------
              ZONE 3: CHUYỆN TÌNH LỤA NẮNG — DOCK #2 (LEFT EDITORIAL MARGIN!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'story',
            'Câu Chuyện Tình Yêu',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7">
                <div className="grid grid-cols-[78px_1fr] items-center gap-3">
                  {/* RING DOCK #2 — Left Margin Companion */}
                  <div
                    data-ring-dock="story"
                    aria-hidden="true"
                    className="mx-auto flex h-[74px] w-[74px] items-center justify-center rounded-full border border-dashed border-[#C6A264]/35"
                  />
                  <div className="text-left">
                    <div className="flex items-center gap-1.5 text-[#9C763B]">
                      <LuaNangLineIcon kind="heart" className="h-4 w-4" />
                      <p className="text-[9.5px] font-semibold uppercase tracking-[0.28em]">
                        OUR LOVE STORY
                      </p>
                    </div>
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="mt-0.5 text-[30px] leading-snug text-[#463222]"
                    >
                      {card.loveStoryTitle || 'Dệt Nắng Thành Duyên'}
                    </p>
                    <blockquote className="mt-2 border-l-2 border-[#C6A264]/65 pl-3.5 text-[12.5px] italic leading-[1.82] text-[#634C38]">
                      {card.loveStoryText ||
                        'Như sợi nắng dịu nhẹ đan qua dải lụa mềm, tình yêu của chúng mình lớn lên từ những điều bình dị nhất để hôm nay trao nhau chiếc nhẫn hẹn ước trăm năm.'}
                    </blockquote>
                  </div>
                </div>

                {vipVideoEmbed && (
                  <div className="mx-auto mt-6 overflow-hidden rounded-lg border border-[#D8C4A6]">
                    <div className="aspect-video w-full">
                      <iframe
                        title="Video Pre-Wedding"
                        src={vipVideoEmbed}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="h-full w-full border-0"
                      />
                    </div>
                  </div>
                )}
              </section>
            </LuaNangReveal>
          )}

          <SilkSunDivider />

          {/* ------------------------------------------------------------------
              ZONE 4: ĐẾM NGƯỢC & LỊCH THÁNG — DOCK #3 (RIGHT CROWN!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'countdown',
            'Đếm Ngược & Lịch Ngày Cưới',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7 text-center">
                <div className="grid grid-cols-[1fr_76px] items-center gap-2">
                  <div className="text-left">
                    <div className="flex items-center gap-2 text-[#9C763B]">
                      <LuaNangLineIcon kind="calendar" className="h-4.5 w-4.5" />
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em]">
                        COUNTDOWN TO OUR DAY
                      </p>
                    </div>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1 text-[20px] font-semibold uppercase tracking-[0.18em] text-[#463222]"
                    >
                      Tháng {dateParts.monthPadded} · {dateParts.year}
                    </p>
                  </div>
                  {/* RING DOCK #3 — Right Side Above Calendar */}
                  <div
                    data-ring-dock="countdown"
                    aria-hidden="true"
                    className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border border-dashed border-[#C6A264]/35"
                  />
                </div>

                {/* Frameless Hairline Countdown Row */}
                {countdown.isPast ? (
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="mt-3 text-[28px] text-[#9C763B]"
                  >
                    Ngày hạnh phúc đã tới — Hân hạnh đón tiếp!
                  </p>
                ) : (
                  <div className="mx-auto mt-4 grid max-w-[330px] grid-cols-4 divide-x divide-[#C6A264]/35 border-y border-[#C6A264]/40 py-3">
                    {[
                      { val: countdown.days, label: 'Ngày' },
                      { val: countdown.hours, label: 'Giờ' },
                      { val: countdown.minutes, label: 'Phút' },
                      { val: countdown.seconds, label: 'Giây' },
                    ].map((c) => (
                      <div key={c.label} className="flex flex-col items-center px-1">
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-[28px] font-semibold tabular-nums leading-none text-[#463222]"
                        >
                          {String(c.val).padStart(2, '0')}
                        </span>
                        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#9C763B]">
                          {c.label}
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Frameless Open-Air Month Calendar Directly on Silk Paper */}
                <div className="mx-auto mt-6 max-w-[320px]">
                  <div className="grid grid-cols-7 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9C763B]">
                    {WEEKDAYS_VI.map((w) => (
                      <span key={w}>{w}</span>
                    ))}
                  </div>
                  <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-[12.5px] font-medium text-[#523D2B]">
                    {calendarCells.map((dayNum, idx) => {
                      const isWeddingDay = dayNum === dateParts.day;
                      return (
                        <div
                          key={idx}
                          className="relative flex h-8 items-center justify-center tabular-nums"
                        >
                          {dayNum !== null && (
                            <>
                              {isWeddingDay && (
                                <svg
                                  viewBox="0 0 36 36"
                                  fill="none"
                                  aria-hidden="true"
                                  className="pointer-events-none absolute inset-0 m-auto h-8 w-8"
                                >
                                  <path
                                    d="M19 4 C28 4, 33 10, 32 19 C31 27, 25 32, 16 32 C8 32, 4 26, 4 18 C4 10, 11 5, 21 5"
                                    stroke="#9C763B"
                                    strokeWidth="1.6"
                                    strokeLinecap="round"
                                  />
                                </svg>
                              )}
                              <span
                                className={
                                  isWeddingDay ? 'relative z-10 font-bold text-[#8E652B]' : ''
                                }
                              >
                                {dayNum}
                              </span>
                            </>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </section>
            </LuaNangReveal>
          )}

          <SilkSunDivider />

          {/* ------------------------------------------------------------------
              ZONE 5: ĐỊA ĐIỂM TIỆC CƯỚI & LỊCH TRÌNH — DOCK #4 (LEFT RAIL!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'events',
            'Địa Điểm & Lịch Trình Tiệc',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7">
                <div className="grid grid-cols-[74px_1fr] items-center gap-3">
                  {/* RING DOCK #4 — Left Rail Along Venue Spotlight */}
                  <div
                    data-ring-dock="events"
                    aria-hidden="true"
                    className="mx-auto flex h-[72px] w-[72px] items-center justify-center rounded-full border border-dashed border-[#C6A264]/35"
                  />
                  <div className="text-left">
                    <div className="flex items-center gap-2 text-[#9C763B]">
                      <LuaNangLineIcon kind="banquet" className="h-4.5 w-4.5" />
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em]">
                        TIỆC RƯỢU CHUNG VUI
                      </p>
                    </div>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-[15.5px] font-bold tracking-[0.18em] text-[#463222]"
                    >
                      {banquetTime} · {dateParts.dotStamp}
                    </p>
                    <h2
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-balance text-[clamp(20px,5.6vw,25px)] font-semibold italic leading-snug text-[#463222]"
                    >
                      {venueName}
                    </h2>
                    <div className="mt-1.5 flex items-start gap-1.5 text-[12px] leading-relaxed text-[#6E5641]">
                      <LuaNangLineIcon kind="location" className="mt-0.5 h-4 w-4 text-[#9C763B]" />
                      <p className="text-balance">{venueAddress}</p>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={venueMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#7C5A2C] px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#FFFBF4] shadow-xs transition hover:bg-[#654820]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Chỉ đường Google Maps</span>
                    <ExternalLink className="h-3 w-3 opacity-75" />
                  </a>
                  <button
                    type="button"
                    onClick={handleAddCalendar}
                    className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#9C763B]/55 bg-transparent px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#7C5A2C] transition hover:bg-[#9C763B]/10"
                  >
                    <LuaNangLineIcon kind="calendar" className="h-3.5 w-3.5" />
                    <span>Lưu Lịch</span>
                  </button>
                </div>

                {/* Frameless Vertical Timeline Rail */}
                <div className="relative mx-auto mt-8 max-w-[304px] border-t border-[#C6A264]/35 pt-6 text-left">
                  <p className="mb-4 text-center text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8E6C3E]">
                    CHƯƠNG TRÌNH HÔN LỄ
                  </p>
                  <div className="relative space-y-4 pl-7">
                    <span
                      aria-hidden="true"
                      className="absolute bottom-2 left-[11px] top-2 w-px bg-[#C6A264]/45"
                    />
                    {timelineItems.map((item, idx) => (
                      <div key={item.id || idx} className="relative flex items-start gap-3">
                        <span className="absolute -left-7 top-0.5 flex h-6 w-6 items-center justify-center rounded-full bg-[#FAF0E2] text-[#9C763B]">
                          <LuaNangLineIcon
                            kind={timelineIconKinds[idx % timelineIconKinds.length]}
                            className="h-4 w-4"
                          />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[14px] font-bold tracking-[0.14em] text-[#9C763B]"
                          >
                            {item.time}
                          </p>
                          <p className="text-[12.5px] font-medium leading-snug text-[#463222]">
                            {item.title}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </LuaNangReveal>
          )}

          <SilkSunDivider />

          {/* ------------------------------------------------------------------
              ZONE 6: ALBUM ẢNH CƯỚI — DOCK #5 (RIGHT FLOATING CROWN!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'gallery',
            'Album Ảnh Cưới',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 py-6">
                <div className="grid grid-cols-[1fr_74px] items-center gap-2 px-1">
                  <div className="text-left">
                    <div className="flex items-center gap-2 text-[#9C763B]">
                      <LuaNangLineIcon kind="camera" className="h-4 w-4" />
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em]">
                        ALBUM HẠNH PHÚC
                      </p>
                    </div>
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="mt-0.5 text-[28px] leading-tight text-[#463222]"
                    >
                      Khoảnh Khắc Chung Đôi
                    </p>
                  </div>
                  {/* RING DOCK #5 — Right Corner Above Album */}
                  <div
                    data-ring-dock="gallery"
                    aria-hidden="true"
                    className="mx-auto flex h-[70px] w-[70px] items-center justify-center rounded-full border border-dashed border-[#C6A264]/35"
                  />
                </div>

                {/* Gap-Free Balanced 6-Photo Editorial Grid */}
                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  {galleryPhotos.map((photoUrl, idx) => (
                    <div
                      key={`${photoUrl}-${idx}`}
                      data-image-asset={`gallery:${idx}`}
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        isEditing && onSelectImageAsset
                          ? onSelectImageAsset(`gallery:${idx}`)
                          : setLightboxIdx(idx)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (isEditing && onSelectImageAsset) onSelectImageAsset(`gallery:${idx}`);
                          else setLightboxIdx(idx);
                        }
                      }}
                      className={`group relative aspect-[3/3.9] cursor-pointer overflow-hidden bg-[#EFE2CE] ${
                        idx === 0 || idx === 1
                          ? 'rounded-t-[76px] rounded-b-[6px]'
                          : 'rounded-[6px]'
                      }`}
                    >
                      <img
                        loading="lazy"
                        decoding="async"
                        src={photoUrl}
                        alt={`Ảnh cưới ${idx + 1}`}
                        className="h-full w-full object-cover object-top transition duration-700 group-hover:scale-[1.04]"
                      />
                      {isEditing && onSelectImageAsset && (
                        <span
                          data-studio-chrome="true"
                          className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/70 px-2 py-0.5 text-[9px] font-semibold text-white"
                        >
                          <Camera className="h-2.5 w-2.5" /> Đổi
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </section>
            </LuaNangReveal>
          )}

          <SilkSunDivider />

          {/* ------------------------------------------------------------------
              ZONE 7: XÁC NHẬN THAM DỰ (RSVP) & LỜI CHÚC — DOCK #6 (LEFT!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'rsvp',
            'Xác Nhận Tham Dự & Lời Chúc',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-7">
                <div className="grid grid-cols-[74px_1fr] items-center gap-3">
                  {/* RING DOCK #6 — Left Companion Beside RSVP */}
                  <div
                    data-ring-dock="rsvp"
                    aria-hidden="true"
                    className="mx-auto flex h-[70px] w-[70px] items-center justify-center rounded-full border border-dashed border-[#C6A264]/35"
                  />
                  <div className="text-left">
                    <div className="flex items-center gap-2 text-[#9C763B]">
                      <LuaNangLineIcon kind="rsvp" className="h-4 w-4" />
                      <p className="text-[10px] font-semibold uppercase tracking-[0.28em]">
                        XÁC NHẬN THAM DỰ
                      </p>
                    </div>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1 text-[14.5px] italic text-[#6E5641]"
                    >
                      Gửi xác nhận &amp; lời chúc phúc tới đôi uyên ương.
                    </p>
                  </div>
                </div>

                {rsvpDone ? (
                  <div className="mx-auto mt-5 max-w-[330px] border-y border-[#C6A264]/45 py-4 text-center">
                    <CheckCircle2 className="mx-auto h-6 w-6 text-[#9C763B]" />
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-[16px] font-semibold text-[#463222]"
                    >
                      Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!
                    </p>
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="mt-2 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8E6C3E] underline underline-offset-4 hover:text-[#463222]"
                    >
                      Gửi thêm lời chúc khác
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmitRsvp}
                    className="mx-auto mt-5 max-w-[330px] space-y-4 text-left"
                  >
                    <div>
                      <input
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tên của bạn hoặc gia đình..."
                        className="w-full border-0 border-b border-[#C6A264]/55 bg-transparent px-1 py-2 text-[13px] text-[#463222] outline-none placeholder:text-[#9A8168] focus:border-[#7C5A2C]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpSide('groom')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'groom'
                            ? 'border-[#7C5A2C] bg-[#7C5A2C] text-white'
                            : 'border-[#C6A264]/55 text-[#6E5641] hover:border-[#7C5A2C]'
                        }`}
                      >
                        Khách Nhà Trai
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpSide('bride')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'bride'
                            ? 'border-[#7C5A2C] bg-[#7C5A2C] text-white'
                            : 'border-[#C6A264]/55 text-[#6E5641] hover:border-[#7C5A2C]'
                        }`}
                      >
                        Khách Nhà Gái
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('attending')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpStatus === 'attending'
                            ? 'border-[#9C763B] bg-[#9C763B]/15 text-[#6E4D1F]'
                            : 'border-[#C6A264]/40 text-[#7E664E]'
                        }`}
                      >
                        Sẽ Tham Dự
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#9C763B] bg-[#9C763B]/15 text-[#6E4D1F]'
                            : 'border-[#C6A264]/40 text-[#7E664E]'
                        }`}
                      >
                        Gửi Lời Chúc
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between border-b border-[#C6A264]/40 pb-2 text-[12px] text-[#6E5641]">
                        <span>Số lượng người tham dự:</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#9C763B]/55 text-sm font-bold text-[#7C5A2C]"
                          >
                            −
                          </button>
                          <span className="w-5 text-center font-bold tabular-nums text-[#463222]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#9C763B]/55 text-sm font-bold text-[#7C5A2C]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}

                    <div>
                      <textarea
                        rows={2}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Gửi lời chúc phúc tới cô dâu & chú rể..."
                        className="w-full resize-none border-0 border-b border-[#C6A264]/55 bg-transparent px-1 py-2 text-[13px] text-[#463222] outline-none placeholder:text-[#9A8168] focus:border-[#7C5A2C]"
                      />
                    </div>

                    {rsvpError && (
                      <p className="text-[11.5px] font-medium text-[#B91C1C]">{rsvpError}</p>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#7C5A2C] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FFFBF4] shadow-sm transition hover:bg-[#654820] disabled:opacity-60"
                    >
                      <PenLine className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>
                )}

                {wishes.length > 0 && (
                  <div className="mx-auto mt-7 max-w-[330px] divide-y divide-[#C6A264]/25 border-t border-[#C6A264]/35 text-left">
                    {wishes.slice(0, 6).map((w) => (
                      <div key={w.id} className="py-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[14px] font-bold text-[#7C5A2C]"
                          >
                            {w.authorName}
                          </p>
                          <span className="text-[10px] text-[#9A8168]">
                            {formatRelativeDateVi(w.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] leading-relaxed text-[#634C38]">
                          {w.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </LuaNangReveal>
          )}

          {/* ------------------------------------------------------------------
              ZONE 8: MỪNG CƯỚI & GRAND FINALE — DOCK #7 (DEAD CENTER FINALE!)
             ------------------------------------------------------------------ */}
          {renderSection(
            'gift',
            'Hộp Mừng Cưới (VietQR)',
            <LuaNangReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-6 text-center">
                <div className="flex items-center justify-center gap-2 text-[#9C763B]">
                  <LuaNangLineIcon kind="gift" className="h-4.5 w-4.5" />
                  <p className="text-[10px] font-semibold uppercase tracking-[0.3em]">
                    GỬI TÂM Ý MỪNG HỶ
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#9C763B]/65 px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#7C5A2C] transition hover:bg-[#7C5A2C] hover:text-white"
                >
                  <LuaNangLineIcon kind="gift" className="h-3.5 w-3.5" />
                  <span>Mở Mã QR Mừng Cưới</span>
                </button>
              </section>
            </LuaNangReveal>
          )}

          {/* FOOTER WITH GRAND CENTER FINALE RING DOCK #7 */}
          <footer className="relative z-10 mt-4 px-6 pb-10 pt-6 text-center">
            <SilkSunDivider className="mb-5" />

            {/* RING DOCK #7 — Grand Center Finale Above Thank You! */}
            <div
              data-ring-dock="footer"
              aria-hidden="true"
              className="mx-auto mb-3 flex h-[108px] w-[108px] items-center justify-center rounded-full border border-[#C6A264]/40"
            />

            <p
              style={{ fontFamily: scriptFont }}
              className="text-[36px] leading-tight text-[#7C5A2C]"
            >
              Thank You!
            </p>
            <p
              style={{ fontFamily: serifFont }}
              className="mt-1 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#634C38]"
            >
              {groomShort} &amp; {brideShort} · {dateParts.dotStamp}
            </p>

            {!isEditing && (
              <button
                type="button"
                onClick={handleReplayEnvelope}
                className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#8E6C3E] transition hover:text-[#463222]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại hành trình chiếc nhẫn</span>
              </button>
            )}

            {!card.hideBranding && (
              <p className="mt-4 text-[10px] tracking-[0.16em] text-[#9A8168]">
                Thiết kế bởi Thiệp 2T
              </p>
            )}
          </footer>
        </main>

        {/* FLOATING COMPACT MUSIC & AUTO-SCROLL CONTROLS */}
        {isOpen && !isEditing && (
          <div
            data-studio-ignore="true"
            className={`${
              isMobileFrame ? 'sticky bottom-4' : 'fixed bottom-5'
            } right-4 z-40 ml-auto mr-4 flex w-fit items-center gap-2`}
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
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C6A264]/55 bg-[#FAF0E2]/94 text-[#7C5A2C] shadow-md backdrop-blur-md transition hover:scale-105"
              >
                {isMusicPlaying ? (
                  <Music className="h-4 w-4 animate-pulse" />
                ) : (
                  <VolumeX className="h-4 w-4" />
                )}
              </button>
            )}
          </div>
        )}

        {/* FULLSCREEN PHOTO LIGHTBOX */}
        {lightboxIdx !== null && (
          <div
            role="dialog"
            aria-modal="true"
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Đóng ảnh"
              className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length);
              }}
              aria-label="Ảnh trước"
              className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <img
              src={galleryPhotos[lightboxIdx]}
              alt={`Ảnh cưới ${lightboxIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[84vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length);
              }}
              aria-label="Ảnh tiếp theo"
              className="absolute right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* DIGITAL GIFT / VIETQR MODAL */}
        {giftModalOpen && (
          <Suspense fallback={null}>
            <DigitalGiftModal
              isOpen={giftModalOpen}
              onClose={() => setGiftModalOpen(false)}
              bankGroom={card.bankGroom}
              bankBride={card.bankBride}
              groomShortName={groomShort}
              brideShortName={brideShort}
              themeId={card.themeId}
            />
          </Suspense>
        )}
      </div>
    );
  }
);

LuaNangRingCardView.displayName = 'LuaNangRingCardView';
