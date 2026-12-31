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
import { isCatalogDemoCard, shouldShowWatermark } from '../utils/vipRules';
import {
  extractYmdHmFromIso,
  parseVietnameseDateToYmd,
  resolveFeaturedWeddingEvent,
} from '../utils/weddingDateSync';
import { useCardAutoScroll } from '../hooks/useCardAutoScroll';
import { CanvasElementsLayer } from './CanvasElementsLayer';
import { HeroCanvasOverlayProps } from './CardHeroSection';
import { CompactAutoScrollButton } from './CompactAutoScrollButton';
import { SubElementControls } from './EditableSlot';
import { CalendarDateSelection } from './EventCalendarCard';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { OfficialSpotifyDock } from './OfficialSpotifyDock';
import { SmartCoupleNames } from './SmartCoupleNames';
import { resolveCardVisualTokens } from './ThemeTokens';
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';
import { WeddingGalleryCarousel } from './WeddingGalleryCarousel';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface ItalianOliveVelvetCardViewProps {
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

const TOILE_PAPER_BG = '/images/italian-olive-velvet/italian-toile-seamless.webp';
const OLIVE_ENV_CAVITY = '/images/italian-olive-velvet/olive-env-cavity.webp';
const OLIVE_ENV_POCKET = '/images/italian-olive-velvet/olive-env-pocket.webp';
const OLIVE_ENV_FLAP = '/images/italian-olive-velvet/olive-env-flap.webp';
const BURGUNDY_WAX_SEAL = '/images/italian-olive-velvet/burgundy-wax-seal-rgba.webp';
const BURGUNDY_CALLA_NOSEGAY = '/images/italian-olive-velvet/burgundy-calla-nosegay-rgba.webp';

const DEFAULT_ITALIAN_GALLERY = [
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
];

const DEFAULT_ITALIAN_DRESS_SWATCHES = ['#6F1224', '#667346', '#D5BE97', '#F5EFE2'];
const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const ITALIAN_KEYFRAMES = `
@keyframes itvSealGleam {
  0%, 100% { transform: translate3d(-125%, 0, 0) rotate(24deg); opacity: 0; }
  36% { opacity: 0.45; }
  66% { transform: translate3d(165%, 0, 0) rotate(24deg); opacity: 0; }
}
@keyframes itvMoteDrift {
  0% { transform: translate3d(0, 0, 0) scale(0.45) rotate(0deg); opacity: 0; }
  18% { opacity: 0.92; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.95) rotate(var(--rot)); opacity: 0; }
}
@keyframes itvAmbientDust {
  0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.22; }
  50% { transform: translate3d(4px, -10px, 0); opacity: 0.64; }
}
@keyframes itvPulseHalo {
  0%, 100% { transform: scale(0.96); opacity: 0.34; }
  50% { transform: scale(1.12); opacity: 0.68; }
}
`;

const UNSEAL_MOTES = [
  { dx: '-94px', dy: '-58px', rot: '-36deg', w: 7, h: 4, color: '#F5EFE2', delay: 20 },
  { dx: '96px', dy: '-52px', rot: '42deg', w: 6, h: 4, color: '#D8C299', delay: 35 },
  { dx: '-108px', dy: '12px', rot: '-54deg', w: 8, h: 4, color: '#7D8A5A', delay: 55 },
  { dx: '106px', dy: '16px', rot: '48deg', w: 8, h: 4, color: '#8A2236', delay: 45 },
  { dx: '-64px', dy: '72px', rot: '-26deg', w: 6, h: 6, color: '#EFE5CE', delay: 80 },
  { dx: '68px', dy: '74px', rot: '32deg', w: 6, h: 6, color: '#C8B082', delay: 90 },
  { dx: '-28px', dy: '-86px', rot: '-18deg', w: 5, h: 5, color: '#FFFFFF', delay: 30 },
  { dx: '30px', dy: '-82px', rot: '22deg', w: 5, h: 5, color: '#E8D5B0', delay: 50 },
  { dx: '-82px', dy: '-14px', rot: '-22deg', w: 7, h: 3.5, color: '#6E7C4C', delay: 100 },
  { dx: '84px', dy: '-12px', rot: '26deg', w: 7, h: 3.5, color: '#9E3144', delay: 110 },
];

const AMBIENT_DUST = [
  { left: '12%', top: '16%', size: 4, dur: 5.4, delay: 0.2 },
  { left: '86%', top: '20%', size: 4, dur: 5.9, delay: 0.8 },
  { left: '16%', top: '76%', size: 3.5, dur: 5.1, delay: 1.1 },
  { left: '84%', top: '74%', size: 4, dur: 4.9, delay: 0.5 },
];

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

function getInitial(name: string, fallback: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  const last = parts[parts.length - 1] || fallback;
  return (last.charAt(0) || fallback).toUpperCase();
}

/* ============================================================================
   BESPOKE PURE-SVG ITALIAN OLD MONEY ICONS (ZERO SQUARE BOXES, 100% VECTOR!)
   ============================================================================ */
type ItalianIconKind =
  | 'swans'
  | 'arch'
  | 'rings'
  | 'champagne'
  | 'cutlery'
  | 'dance'
  | 'cake'
  | 'car'
  | 'calendar'
  | 'mapPin'
  | 'camera'
  | 'rsvp'
  | 'gift'
  | 'oliveSprig'
  | 'bow';

const ItalianVillaIcon: React.FC<{ kind: ItalianIconKind; className?: string }> = ({
  kind,
  className = 'h-5 w-5',
}) => {
  const shared = {
    viewBox: '0 0 32 32',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.35,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    className: `shrink-0 ${className}`,
  };

  if (kind === 'swans') {
    return (
      <svg viewBox="0 0 72 34" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
        {/* Twin Graceful Facing Italian Swans Forming a Heart */}
        <path
          d="M36 16 C33 9, 26 6, 23 10 C20 14, 24 20, 21 24 C16 25, 11 22, 10 27 C15 30, 27 30, 34 26"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M36 16 C39 9, 46 6, 49 10 C52 14, 48 20, 51 24 C56 25, 61 22, 62 27 C57 30, 45 30, 38 26"
          stroke="currentColor"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M15 24 C18 21, 23 20, 26 22 M57 24 C54 21, 49 20, 46 22"
          stroke="currentColor"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M28 29 Q36 32 44 29"
          stroke="currentColor"
          strokeWidth="1"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>
    );
  }

  if (kind === 'bow') {
    return (
      <svg viewBox="0 0 40 24" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
        <path
          d="M20 12 C14 5, 6 5, 6 11 C6 16, 14 15, 20 12 C26 15, 34 16, 34 11 C34 5, 26 5, 20 12 Z"
          fill="currentColor"
          fillOpacity="0.16"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinejoin="round"
        />
        <path
          d="M18 13 L12 22 M22 13 L28 22"
          stroke="currentColor"
          strokeWidth="1.3"
          strokeLinecap="round"
        />
        <circle cx="20" cy="12" r="2.2" fill="currentColor" />
      </svg>
    );
  }

  if (kind === 'oliveSprig') {
    return (
      <svg viewBox="0 0 120 20" fill="none" aria-hidden="true" className={`shrink-0 ${className}`}>
        <path d="M8 10 Q38 10 52 10 M68 10 Q82 10 112 10" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
        <path
          d="M52 10 C55 6, 58 6, 60 10 C62 6, 65 6, 68 10 C65 14, 62 14, 60 10 C58 14, 55 14, 52 10 Z"
          stroke="currentColor"
          strokeWidth="1.15"
        />
        <circle cx="60" cy="10" r="1.6" fill="currentColor" />
        <path d="M40 10 C42 6, 46 5, 48 8 M72 8 C74 5, 78 6, 80 10" stroke="currentColor" strokeWidth="1" strokeLinecap="round" opacity="0.7" />
      </svg>
    );
  }

  if (kind === 'arch') {
    return (
      <svg {...shared}>
        <path d="M7 27 V14 A9 9 0 0 1 25 14 V27" />
        <path d="M4 27 H28" />
        <path d="M11 27 V16 A5 5 0 0 1 21 16 V27" />
        <path d="M16 5 V8 M13.5 6.5 L16 8 L18.5 6.5" />
      </svg>
    );
  }

  if (kind === 'rings') {
    return (
      <svg {...shared}>
        <circle cx="12.5" cy="18" r="6.5" />
        <circle cx="20" cy="18" r="6.5" />
        <path d="M12.5 11.5 L10.2 8.2 L12.5 5.8 L14.8 8.2 Z" />
      </svg>
    );
  }

  if (kind === 'champagne') {
    return (
      <svg {...shared}>
        <path d="M9.5 6 L8.2 14.2 A3.3 3.3 0 0 0 14.5 15.2 L12.8 6 Z" />
        <path d="M11.2 17 V26 M8.6 26 H13.8" />
        <path d="M22.5 6 L23.8 14.2 A3.3 3.3 0 0 1 17.5 15.2 L19.2 6 Z" />
        <path d="M20.8 17 V26 M18.2 26 H23.4" />
        <path d="M16 3.5 V5.5 M13.5 4.2 L14.5 5.6 M18.5 4.2 L17.5 5.6" />
      </svg>
    );
  }

  if (kind === 'cutlery') {
    return (
      <svg {...shared}>
        <circle cx="16" cy="16" r="6.5" />
        <circle cx="16" cy="16" r="3.8" strokeOpacity="0.55" />
        <path d="M6 7 V13 A2 2 0 0 0 8 15 V25 M8 7 V13" />
        <path d="M26 7 V25 M26 7 C24.2 9, 24.2 13, 26 15" />
      </svg>
    );
  }

  if (kind === 'dance') {
    return (
      <svg {...shared}>
        <circle cx="12" cy="7.5" r="2.2" />
        <circle cx="20.5" cy="8.5" r="2.1" />
        <path d="M12 10 V19 L9.5 26 M12 19 L14.8 26 M12 12.5 L17 14" />
        <path d="M20.5 11 L17 14 L23 23.5 H16.5 L19.5 16" />
        <path d="M25.5 6 L27 4.5 M26.5 8.5 H28.5" />
      </svg>
    );
  }

  if (kind === 'cake') {
    return (
      <svg {...shared}>
        <path d="M6 26 H26" />
        <rect x="8" y="20" width="16" height="6" rx="1.2" />
        <rect x="10.5" y="14.5" width="11" height="5.5" rx="1" />
        <rect x="13" y="10" width="6" height="4.5" rx="0.8" />
        <path d="M16 9.5 C16 9.5, 13.8 7.6, 13.8 6.4 A1.2 1.2 0 0 1 16 5.8 A1.2 1.2 0 0 1 18.2 6.4 C18.2 7.6, 16 9.5, 16 9.5 Z" />
      </svg>
    );
  }

  if (kind === 'car') {
    return (
      <svg {...shared}>
        <path d="M6 21 V17 L9.5 12 H22.5 L26 17 V21 H6 Z" />
        <circle cx="10.5" cy="22" r="2.4" />
        <circle cx="21.5" cy="22" r="2.4" />
        <path d="M13 12 V17 M19 12 V17" />
        <path d="M16 9.5 C16 9.5, 14 7.8, 14 6.6 A1.1 1.1 0 0 1 16 6 A1.1 1.1 0 0 1 18 6.6 C18 7.8, 16 9.5, 16 9.5 Z" />
      </svg>
    );
  }

  if (kind === 'calendar') {
    return (
      <svg {...shared}>
        <rect x="5" y="7" width="22" height="20" rx="2.5" />
        <path d="M5 12.5 H27 M10.5 4.5 V8.5 M21.5 4.5 V8.5" />
        <path d="M16 22.5 C16 22.5, 12.5 19.8, 12.5 17.6 A1.9 1.9 0 0 1 16 16.5 A1.9 1.9 0 0 1 19.5 17.6 C19.5 19.8, 16 22.5, 16 22.5 Z" />
      </svg>
    );
  }

  if (kind === 'mapPin') {
    return (
      <svg {...shared}>
        <path d="M16 27 C16 27, 8 19.5, 8 13.5 A8 8 0 1 1 24 13.5 C24 19.5, 16 27, 16 27 Z" />
        <circle cx="16" cy="13.5" r="2.8" />
      </svg>
    );
  }

  if (kind === 'camera') {
    return (
      <svg {...shared}>
        <path d="M5.5 11.5 A2 2 0 0 1 7.5 9.5 H10.5 L12.2 7 H19.8 L21.5 9.5 H24.5 A2 2 0 0 1 26.5 11.5 V23 A2 2 0 0 1 24.5 25 H7.5 A2 2 0 0 1 5.5 23 Z" />
        <circle cx="16" cy="17.2" r="4" />
      </svg>
    );
  }

  if (kind === 'rsvp') {
    return (
      <svg {...shared}>
        <rect x="5" y="8" width="22" height="16" rx="2" />
        <path d="M5.5 9 L16 17 L26.5 9" />
      </svg>
    );
  }

  return (
    <svg {...shared}>
      <rect x="6" y="13" width="20" height="13" rx="1.5" />
      <rect x="4.5" y="9.5" width="23" height="3.5" rx="1" />
      <path d="M16 9.5 V26" />
      <path d="M16 9.5 C13.5 5.8, 9.8 5.6, 9.8 7.8 C9.8 9.2, 12.6 9.5, 16 9.5 C18.5 5.8, 22.2 5.6, 22.2 7.8 C22.2 9.2, 19.4 9.5, 16 9.5 Z" />
    </svg>
  );
};

/** Organic Scalloped Italian Baroque Crest Silhouette (Pure SVG Backdrop — NOT a rigid square box!) */
const ScallopedCrestBackdrop: React.FC<{ fill: string; stroke: string; className?: string }> = ({
  fill,
  stroke,
  className = 'absolute inset-0 h-full w-full',
}) => (
  <svg viewBox="0 0 180 216" preserveAspectRatio="none" aria-hidden="true" className={className}>
    <path
      d="M90 6 C103 6, 110 15, 124 14 C138 13, 149 20, 154 33 C166 39, 173 51, 170 66 C175 80, 175 136, 170 150 C173 165, 166 177, 154 183 C149 196, 138 203, 124 202 C110 201, 103 210, 90 210 C77 210, 70 201, 56 202 C42 203, 31 196, 26 183 C14 177, 7 165, 10 150 C5 136, 5 80, 10 66 C7 51, 14 39, 26 33 C31 20, 42 13, 56 14 C70 15, 77 6, 90 6 Z"
      fill={fill}
    />
    <path
      d="M90 15 C101 15, 107 22, 120 21 C132 20, 141 26, 146 38 C156 43, 162 54, 160 67 C164 80, 164 136, 160 149 C162 162, 156 173, 146 178 C141 190, 132 196, 120 195 C107 194, 101 201, 90 201 C79 201, 73 194, 60 195 C48 196, 39 190, 34 178 C24 173, 18 162, 20 149 C16 136, 16 80, 20 67 C18 54, 24 43, 34 38 C39 26, 48 20, 60 21 C73 22, 79 15, 90 15 Z"
      fill="none"
      stroke={stroke}
      strokeWidth="1.2"
      strokeOpacity="0.58"
    />
  </svg>
);

const ItalianReveal: React.FC<{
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
   MAIN COMPONENT — HƯƠNG LỤA Ô-LIU & DẤU SÁP ĐỎ RƯỢU (ITALIAN OLD MONEY VIP)
   ============================================================================ */
export const ItalianOliveVelvetCardView: React.FC<ItalianOliveVelvetCardViewProps> = React.memo(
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
    animationReplayNonce = 0,
    scrollContainerRef,
    onCalendarDateChange,
    onSelectImageAsset,
  }) => {
    const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();
    useEffect(() => {
      if (!isPreview && card.slug) {
        void syncCardFeedback(card.slug);
      }
    }, [isPreview, card.slug, syncCardFeedback]);
    const rootRef = useRef<HTMLDivElement | null>(null);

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

    // 5-Beat Tactile Flat-Lay Olive Silk Envelope Opening -> Reveals 2 Live Groom & Bride Portraits (ZERO 3D!)
    const [openPhase, setOpenPhase] = useState<
      'sealed' | 'unseal' | 'unfold' | 'emerge' | 'dissolve' | 'open'
    >(() => (envelopeOpenExternal ? 'open' : 'sealed'));
    const openTimersRef = useRef<number[]>([]);
    const isOpen = openPhase === 'open';
    const isUnsealing = openPhase !== 'sealed';
    const isUnfolded =
      openPhase === 'unfold' ||
      openPhase === 'emerge' ||
      openPhase === 'dissolve' ||
      openPhase === 'open';
    const isEmerging = openPhase === 'emerge' || openPhase === 'dissolve';
    const isDissolving = openPhase === 'dissolve';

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

    const prevReplayRef = useRef(animationReplayNonce);
    useEffect(() => {
      if (animationReplayNonce !== prevReplayRef.current) {
        prevReplayRef.current = animationReplayNonce;
        clearOpenTimers();
        setOpenPhase('sealed');
        onEnvelopeOpenChange?.(false);
      }
    }, [animationReplayNonce, clearOpenTimers, onEnvelopeOpenChange]);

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
      resolveCardFontCss(customScriptFontId) || '"Great Vibes", "Dancing Script", cursive';
    const fontScale =
      typeof card.customDesign?.fontSizeScale === 'number'
        ? Math.max(0.85, Math.min(1.25, card.customDesign.fontSizeScale))
        : 1;

    const isDemo = isCatalogDemoCard(card, undefined, isPreview);
    // Live-synced Couple, VIP Guest & Schedule Data (neutral fallback on customer cards)
    const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Nguyễn Gia Hưng' : 'Chú Rể');
    const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Lê Bảo Châu' : 'Cô Dâu');
    const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Gia Hưng' : 'Chú Rể');
    const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Bảo Châu' : 'Cô Dâu');
    const groomInitial = getInitial(groomShort, 'C');
    const brideInitial = getInitial(brideShort, 'D');

    // VIP personalized guest/group sync — NEVER leaks Studio preview onto published public links!
    const effectiveGuestName =
      (guestName || '').trim() ||
      (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');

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
        '2027-07-17';
      const parsed = extractYmdHmFromIso(
        card.targetIsoDate,
        fallbackYmd,
        card.weddingTimeDisplay || '17:30'
      );
      const [yrNum, moNum, dyNum] = parsed.ymd.split('-').map((n) => parseInt(n, 10));
      const year = yrNum || 2027;
      const month = moNum || 7;
      const day = dyNum || 17;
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
      const monthNamesVi = [
        'Tháng Một',
        'Tháng Hai',
        'Tháng Ba',
        'Tháng Tư',
        'Tháng Năm',
        'Tháng Sáu',
        'Tháng Bảy',
        'Tháng Tám',
        'Tháng Chín',
        'Tháng Mười',
        'Tháng Mười Một',
        'Tháng Mười Hai',
      ];
      return {
        year,
        month,
        day,
        dayPadded: String(day).padStart(2, '0'),
        monthPadded: String(month).padStart(2, '0'),
        monthNameVi: monthNamesVi[(month - 1) % 12] || `Tháng ${month}`,
        weekday: weekdayNames[dt.getDay()] || 'Thứ Bảy',
        dotStamp: `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`,
      };
    }, [card.targetIsoDate, card.weddingDateDisplay, card.weddingTimeDisplay, featuredEvent?.date]);

    const calendarCells = useMemo(
      () => buildMonthGrid(dateParts.year, dateParts.month - 1),
      [dateParts.year, dateParts.month]
    );

    const banquetTime = banquetEvent?.time || card.weddingTimeDisplay || '17:30';
    const ceremonyTime = ceremonyEvent?.time || '09:30';
    const venueName =
      banquetEvent?.venueName?.trim() || (isDemo ? 'VILLA ROSECLIFF — Sảnh Vườn Ô-Liu' : '');
    const venueAddress =
      banquetEvent?.address?.trim() ||
      (isDemo ? '28 Thảo Điền, Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh' : '');
    const venueMapUrl = sanitizeExternalUrl(
      banquetEvent?.mapUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueName} ${venueAddress}`)}`
    );

    // Live-synced Photos (ZERO ghost demo padding when user has photos, ZERO 6-photo VIP cap!)
    const heroPhoto = card.heroPhotoUrl?.trim() || DEFAULT_ITALIAN_GALLERY[0];
    const groomAvatar =
      card.groom?.avatarUrl?.trim() || '/images/vn-wedding/groom-vest-classic.webp';
    const brideAvatar =
      card.bride?.avatarUrl?.trim() || '/images/vn-wedding/bride-gown-classic.webp';

    const galleryEntries = useMemo(() => {
      const raw = Array.isArray(card.gallery) ? card.gallery : [];
      const userEntries: Array<{ url: string; rawIdx: number }> = [];
      raw.forEach((u, idx) => {
        if (typeof u === 'string' && u.trim().length > 0) {
          userEntries.push({ url: u.trim(), rawIdx: idx });
        }
      });
      if (userEntries.length > 0) {
        return userEntries;
      }
      return isDemo ? DEFAULT_ITALIAN_GALLERY.map((url, idx) => ({ url, rawIdx: idx })) : [];
    }, [card.gallery, isDemo]);

    const galleryPhotos = useMemo(
      () => galleryEntries.map((item) => item.url),
      [galleryEntries]
    );

    const lightboxPhotos = useMemo(() => {
      const list = [heroPhoto];
      for (const url of galleryPhotos) {
        if (!list.includes(url)) list.push(url);
      }
      return list;
    }, [heroPhoto, galleryPhotos]);

    const storyPhotoSlots = useMemo(() => {
      if (galleryEntries.length >= 3) {
        return [
          {
            key: 'st-1',
            url: galleryEntries[1].url,
            asset: `gallery:${galleryEntries[1].rawIdx}` as const,
            alt: 'Khoảnh khắc tình yêu 1',
          },
          {
            key: 'st-2',
            url: galleryEntries[2].url,
            asset: `gallery:${galleryEntries[2].rawIdx}` as const,
            alt: 'Khoảnh khắc tình yêu 2',
          },
        ];
      }
      if (galleryEntries.length === 2) {
        return [
          {
            key: 'st-1',
            url: galleryEntries[0].url,
            asset: `gallery:${galleryEntries[0].rawIdx}` as const,
            alt: 'Khoảnh khắc tình yêu 1',
          },
          {
            key: 'st-2',
            url: galleryEntries[1].url,
            asset: `gallery:${galleryEntries[1].rawIdx}` as const,
            alt: 'Khoảnh khắc tình yêu 2',
          },
        ];
      }
      const first = galleryEntries[0];
      return [
        {
          key: 'st-1',
          url: first ? first.url : heroPhoto,
          asset: first ? (`gallery:${first.rawIdx}` as const) : ('hero' as const),
          alt: 'Khoảnh khắc tình yêu 1',
        },
        {
          key: 'st-2',
          url: heroPhoto,
          asset: 'hero' as const,
          alt: 'Khoảnh khắc tình yêu 2',
        },
      ];
    }, [galleryEntries, heroPhoto]);

    const resolveFocalPosition = useCallback(
      (url: string, isHeroSlot = false) => {
        if (isHeroSlot) {
          const hp = card.customDesign?.heroImageFocalPoint;
          return hp ? `${hp.x}% ${hp.y}%` : '50% 20%';
        }
        const fp = card.customDesign?.galleryImageFocalPoints?.[url];
        return fp ? `${fp.x}% ${fp.y}%` : '50% 20%';
      },
      [card.customDesign?.galleryImageFocalPoints, card.customDesign?.heroImageFocalPoint]
    );

    const hasCustomGalleryDesign = Boolean(
      (card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto') ||
        (card.customDesign?.galleryPhotoShape && card.customDesign.galleryPhotoShape !== 'auto') ||
        (card.customDesign?.galleryTransition && card.customDesign.galleryTransition !== 'auto')
    );

    const dressSwatches = useMemo(() => {
      const custom = card.customDesign?.vipDressCode?.colors;
      if (Array.isArray(custom) && custom.length >= 2) {
        return custom.slice(0, 5);
      }
      return DEFAULT_ITALIAN_DRESS_SWATCHES;
    }, [card.customDesign?.vipDressCode?.colors]);

    const dressCodeTitle =
      card.customDesign?.vipDressCode?.title?.trim() || 'ITALIAN OLD MONEY';
    const dressCodeNote =
      card.customDesign?.vipDressCode?.note?.trim() ||
      'Chúng mình rất trân quý nếu Quý khách chọn trang phục thanh lịch theo bảng sắc đỏ rượu vang, xanh ô-liu, kem ngà và vàng champagne cổ điển.';

    // Live Countdown Ticker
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
            `${dateParts.year}-${dateParts.monthPadded}-${dateParts.dayPadded}T17:30:00+07:00`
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

    // Music Playback (100% synced with Studio — Builtin, Custom MP3, YouTube Clip & Spotify!)
    const musicSpec = useMemo(() => resolveMusicPlaybackSpec(card.music), [card.music]);
    const [isMusicPlaying, setIsMusicPlaying] = useState(false);

    useEffect(() => {
      const unsub = musicPlayer.subscribe((playing) => setIsMusicPlaying(playing));
      if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
        musicPlayer.prepare(
          musicSpec.trackId,
          musicSpec.customAudioUrl,
          musicSpec.youtubeVideoId,
          {
            startSeconds: musicSpec.startSeconds,
            endSeconds: musicSpec.endSeconds,
          }
        );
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
      musicSpec.customAudioUrl,
      musicSpec.youtubeVideoId,
      musicSpec.startSeconds,
      musicSpec.endSeconds,
    ]);

    const startCardAudio = useCallback(() => {
      if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
        musicPlayer.unlockAudioContext();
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

    const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
      enabled: Boolean(isOpen && !isPreview && !isEditing),
      isPreview,
      isPaused: Boolean(lightboxIdx !== null || giftModalOpen),
      speed: card.customDesign?.autoScrollSpeed || 'gentle',
      scrollContainerRef,
      startDelayMs: 950,
    });

    // Smooth Tactile Flat-Lay Opening -> Two Real Groom & Bride Prints Emerge From Inside Olive Pocket!
    const handleOpenEnvelope = useCallback(() => {
      if (openPhase !== 'sealed') return;
      startCardAudio();
      if (reducedMotion) {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
        return;
      }
      setOpenPhase('unseal');
      const t1 = window.setTimeout(() => setOpenPhase('unfold'), 400);
      const t2 = window.setTimeout(() => setOpenPhase('emerge'), 920);
      const t3 = window.setTimeout(() => setOpenPhase('dissolve'), 2280);
      const t4 = window.setTimeout(() => {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
      }, 2880);
      openTimersRef.current = [t1, t2, t3, t4];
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

    // Studio Direct Text Editing Sync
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
      'italian-olive-velvet',
      card.slug,
      groomFull,
      groomShort,
      brideFull,
      brideShort,
      effectiveGuestName,
      card.weddingDateDisplay,
      card.weddingTimeDisplay,
      venueName,
      venueAddress,
      card.events?.length || 0,
      card.timeline?.length || 0,
    ].join('|');
    useAutoTextSync(rootRef, resolvedSubControls.overrides, autoTextSyncKey);

    const wishes = getWishesBySlug(card.slug);

    useEffect(() => {
      if (lightboxIdx === null) return;
      const onKey = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setLightboxIdx(null);
        if (e.key === 'ArrowRight')
          setLightboxIdx((i) => (i === null ? null : (i + 1) % lightboxPhotos.length));
        if (e.key === 'ArrowLeft')
          setLightboxIdx((i) =>
            i === null ? null : (i - 1 + lightboxPhotos.length) % lightboxPhotos.length
          );
      };
      window.addEventListener('keydown', onKey);
      return () => window.removeEventListener('keydown', onKey);
    }, [lightboxIdx, lightboxPhotos.length]);

    // RSVP & Wish State (live synced with VIP guest/group name!)
    const [rsvpName, setRsvpName] = useState(effectiveGuestName);
    const seededGuestNameRef = useRef(effectiveGuestName);
    useEffect(() => {
      if (effectiveGuestName && effectiveGuestName !== seededGuestNameRef.current) {
        seededGuestNameRef.current = effectiveGuestName;
        setRsvpName((prev) => (prev.trim() ? prev : effectiveGuestName));
      }
    }, [effectiveGuestName]);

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
            `${dateParts.year}-${dateParts.monthPadded}-${dateParts.dayPadded}T17:30:00+07:00`,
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
      () => (card.isVip ? parseEmbedVideoUrl(card.customDesign?.vipVideoUrl) : null),
      [card.isVip, card.customDesign?.vipVideoUrl]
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
        return card.timeline.slice(0, 6);
      }
      return [
        { id: 'itv-1', time: '16:30', title: 'Đón Khách & Chụp Ảnh Sân Vườn' },
        { id: 'itv-2', time: '17:30', title: 'Nghi Thức Lễ Thành Hôn & Trao Nhẫn' },
        { id: 'itv-3', time: '18:00', title: 'Tiệc Rượu Champagne Khai Vị' },
        { id: 'itv-4', time: '18:45', title: 'Dạ Tiệc Tối Thân Mật' },
        { id: 'itv-5', time: '19:45', title: 'Khiêu Vũ Đầu Tiên & Cắt Bánh Cưới' },
        { id: 'itv-6', time: '21:30', title: 'Tiễn Khách & Lưu Giữ Kỷ Niệm' },
      ];
    }, [card.timeline]);

    const timelineIconOrder: ItalianIconKind[] = [
      'arch',
      'rings',
      'champagne',
      'cutlery',
      'dance',
      'cake',
      'car',
    ];

    const seamlessToileStyle: React.CSSProperties = {
      backgroundColor: '#F6F3EB',
      backgroundImage: `url("${TOILE_PAPER_BG}")`,
      backgroundSize: '420px 420px',
      backgroundRepeat: 'repeat',
      backgroundPosition: 'top center',
      fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, sans-serif',
      color: '#342F27',
      ...(fontScale !== 1 ? { fontSize: `${Math.round(fontScale * 100)}%` } : {}),
    };

    return (
      <div
        className={
          isMobileFrame
            ? 'w-full'
            : 'min-h-[100dvh] w-full bg-gradient-to-b from-[#E5E2D7] via-[#ECE9DF] to-[#E3DFD3]'
        }
      >
        <div
          ref={rootRef}
          data-studio-card-root="true"
          onClickCapture={(e) => {
            if (!isEditing || !onSelectImageAsset) return;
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
          style={seamlessToileStyle}
          className={`relative mx-auto w-full overflow-x-clip ${
            isMobileFrame
              ? 'max-w-full'
              : 'max-w-[448px] shadow-[0_32px_90px_-24px_rgba(52,47,39,0.28)]'
          } ${!isOpen ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'}`}
        >
          <style>{ITALIAN_KEYFRAMES}</style>

          {/* Subtle Continuous Inner Hairline Registration Border (Fine Italian Stationery — ZERO card boxes!) */}
          {isOpen && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-2.5 z-[3] border border-[#6E7A4D]/22"
            />
          )}

          {/* Studio Direct Text Editing Layer */}
          <UniversalTextEditLayer
            rootRef={rootRef}
            controls={resolvedSubControls}
            syncKey={autoTextSyncKey}
          />

          {/* ====================================================================
              PHOTOREALISTIC OLIVE SILK ENVELOPE & BURGUNDY WAX SEAL OPENING RITUAL
              - Real photographed deep moss-olive silk paper layers (cavity + V-pocket + flap)
              - Real burgundy rose & white calla lily nosegays (ZERO peach watercolor flowers!)
              - Real embossed Venetian burgundy wax seal lifting cleanly on tap
              - Zero fake 3D hinges, 100% tactile flat-lay paper choreography!
             ==================================================================== */}
          {!isOpen && (
            <div
              style={{
                ...seamlessToileStyle,
                opacity: isDissolving ? 0 : 1,
                transition: reducedMotion
                  ? 'none'
                  : 'opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`${
                isMobileFrame ? 'absolute' : 'fixed'
              } inset-0 z-50 mx-auto flex h-full w-full ${
                isMobileFrame ? 'max-w-full' : 'max-w-[448px]'
              } flex-col items-center justify-between overflow-hidden px-5 pb-[max(2.1rem,env(safe-area-inset-bottom))] pt-[max(2.3rem,env(safe-area-inset-top))]`}
            >
              {/* Soft Ivory Sunlight Vignette Over Chinoiserie Toile */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(ellipse 84% 66% at 50% 48%, rgba(252,249,242,0.58) 0%, rgba(246,243,235,0.22) 60%, rgba(226,222,208,0.34) 100%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Ambient Sunlit Motes */}
              {!reducedMotion && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                  {AMBIENT_DUST.map((d, idx) => (
                    <span
                      key={idx}
                      style={{
                        left: d.left,
                        top: d.top,
                        width: `${d.size}px`,
                        height: `${d.size}px`,
                        backgroundColor: idx % 2 === 0 ? '#C5A46A' : '#7D8A5A',
                        animation: `itvAmbientDust ${d.dur}s ease-in-out ${d.delay}s infinite`,
                      }}
                      className="absolute rounded-full opacity-55 blur-[0.4px]"
                    />
                  ))}
                </div>
              )}

              {/* TOP EDITORIAL HEADER (Live-synced couple names & VIP guest greeting!) */}
              <div
                style={{
                  opacity: isUnfolded ? 0 : 1,
                  transform: isUnfolded ? 'translate3d(0, -12px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 420ms ease, transform 480ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative z-20 flex flex-col items-center text-center"
              >
                <p
                  style={{ fontFamily: serifFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#5B663D]"
                >
                  We&apos;re Getting Married!
                </p>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-1.5 text-[clamp(32px,8.6vw,44px)] leading-[1.12] text-[#2F2A22]"
                >
                  <SmartCoupleNames
                    left={groomShort}
                    sep={<span className="text-[0.74em] text-[#6F1224]">&amp;</span>}
                    right={brideShort}
                  />
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-0.5 text-[11.5px] font-semibold tracking-[0.28em] text-[#6E6859]"
                >
                  {dateParts.dotStamp}
                </p>
              </div>

              {/* CENTERPIECE: REAL PHOTOGRAPHED MOSS-OLIVE SILK ENVELOPE WITH BURGUNDY WAX SEAL */}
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
                aria-label="Chạm vào dấu sáp đỏ rượu để mở phong bì lụa ô-liu"
                className="group relative z-30 my-auto w-full max-w-[336px] cursor-pointer select-none px-2 focus:outline-none"
              >
                <div
                  style={{
                    transform: isEmerging
                      ? 'translate3d(0, 48px, 0)'
                      : isUnfolded
                        ? 'translate3d(0, 22px, 0)'
                        : 'translate3d(0, 0, 0)',
                    transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="relative aspect-[1.39/1] w-full"
                >
                  {/* Soft Realistic Tabletop Drop Shadow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -inset-x-1 -bottom-3 top-4 rounded-[8px] bg-[#2B261C]/26 blur-[14px]"
                  />

                  {/* LAYER 1 (z-10): Real Darkened Olive Interior Throat Cavity */}
                  <img
                    src={OLIVE_ENV_CAVITY}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain"
                  />

                  {/* LAYER 2 (z-12): Smooth Flat-Lay Open Olive V-Flap Resting Behind Emerging Portraits */}
                  <div
                    aria-hidden="true"
                    style={{
                      transformOrigin: '50% 4%',
                      transform: isUnfolded
                        ? 'translate3d(0, 0, 0) scaleY(-0.86)'
                        : 'translate3d(0, 0, 0) scaleY(-0.12)',
                      opacity: isUnfolded ? 0.94 : 0,
                      transition:
                        'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease',
                    }}
                    className="pointer-events-none absolute inset-0 z-[12]"
                  >
                    <img
                      src={OLIVE_ENV_FLAP}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain brightness-[0.86] contrast-[1.04]"
                    />
                  </div>

                  {/* LAYER 3 (z-20): TWO LIVE STUDIO-SYNCED GROOM & BRIDE PORTRAIT PRINTS EMERGING OUT OF THE REAL OLIVE V-POCKET! */}
                  <div
                    aria-hidden="true"
                    style={{ clipPath: 'inset(-240% -35% 3% -35%)' }}
                    className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center"
                  >
                    {/* Left Portrait Print — Groom (Live synced with card.groom.avatarUrl & groomShort!) */}
                    <div
                      style={{
                        transform: isEmerging
                          ? 'translate3d(-35%, -54%, 0) rotate(-7.5deg) scale(1)'
                          : isUnfolded
                            ? 'translate3d(-18%, -16%, 0) rotate(-3.5deg) scale(0.95)'
                            : 'translate3d(-8%, 36%, 0) rotate(-1deg) scale(0.9)',
                        opacity: isUnfolded ? 1 : 0,
                        transition:
                          'transform 960ms cubic-bezier(0.22, 1, 0.36, 1), opacity 360ms ease 80ms',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute bottom-[10%] w-[45%] rounded-[3px] border border-[#DDD1BC] bg-[#FFFDF8] p-1.5 pb-4 shadow-[0_18px_34px_-12px_rgba(32,26,18,0.42)]"
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-[#EAE4D6]">
                        <img
                          src={groomAvatar}
                          alt={`Chú rể ${groomShort}`}
                          draggable={false}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="mt-1.5 truncate py-1 text-center text-[15px] leading-[1.35] text-[#2F2A22]"
                      >
                        {groomShort}
                      </p>
                    </div>

                    {/* Right Portrait Print — Bride (Live synced with card.bride.avatarUrl & brideShort!) */}
                    <div
                      style={{
                        transform: isEmerging
                          ? 'translate3d(35%, -50%, 0) rotate(7.5deg) scale(1)'
                          : isUnfolded
                            ? 'translate3d(18%, -14%, 0) rotate(3.5deg) scale(0.95)'
                            : 'translate3d(8%, 36%, 0) rotate(1deg) scale(0.9)',
                        opacity: isUnfolded ? 1 : 0,
                        transition:
                          'transform 1020ms cubic-bezier(0.22, 1, 0.36, 1) 70ms, opacity 360ms ease 120ms',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute bottom-[10%] w-[45%] rounded-[3px] border border-[#DDD1BC] bg-[#FFFDF8] p-1.5 pb-4 shadow-[0_18px_34px_-12px_rgba(32,26,18,0.42)]"
                    >
                      <div className="aspect-[3/4] w-full overflow-hidden bg-[#EAE4D6]">
                        <img
                          src={brideAvatar}
                          alt={`Cô dâu ${brideShort}`}
                          draggable={false}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="mt-1.5 truncate py-1 text-center text-[15px] leading-[1.35] text-[#6F1224]"
                      >
                        {brideShort}
                      </p>
                    </div>
                  </div>

                  {/* LAYER 4 (z-30): Real Photographed Olive Front V-Pocket (Physically overlaps the bottom of BOTH portraits!) */}
                  <img
                    src={OLIVE_ENV_POCKET}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 z-30 h-full w-full object-contain"
                  />

                  {/* LAYER 5 (z-35): Real Closed Top Olive Silk V-Flap (Glides softly away on unfold — ZERO cartoon 3D!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      transformOrigin: '50% 4%',
                      transform: isUnfolded ? 'translate3d(0, -10%, 0) scaleY(0.18)' : 'translate3d(0, 0, 0) scaleY(1)',
                      opacity: isUnfolded ? 0 : 1,
                      transition:
                        'transform 420ms cubic-bezier(0.32, 0, 0.25, 1), opacity 280ms ease 120ms',
                    }}
                    className="pointer-events-none absolute inset-0 z-[35]"
                  >
                    <img
                      src={OLIVE_ENV_FLAP}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain drop-shadow-[0_4px_6px_rgba(24,28,14,0.28)]"
                    />
                    {/* Gold Foil Monogram Stamped Directly on Olive Silk Flap */}
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="absolute inset-x-0 top-[21%] text-center text-[25px] leading-none text-[#EFE4CB]/92 drop-shadow-[0_1px_2px_rgba(22,26,12,0.45)]"
                    >
                      {groomInitial}
                      <span className="mx-0.5 text-[0.72em] text-[#DFC48D]">&amp;</span>
                      {brideInitial}
                    </p>
                  </div>

                  {/* LAYER 6 (z-40): Real Photographed Burgundy Rose & White Calla Lily Corner Nosegays */}
                  <img
                    src={BURGUNDY_CALLA_NOSEGAY}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      transform: isUnfolded
                        ? 'translate3d(-10px, 6px, 0) scale(0.95)'
                        : 'translate3d(0, 0, 0)',
                      opacity: isDissolving ? 0 : 1,
                      transition: 'transform 620ms ease, opacity 480ms ease',
                    }}
                    className="pointer-events-none absolute -left-5 -top-5 z-40 w-[34%] object-contain drop-shadow-[0_6px_12px_rgba(32,22,16,0.28)]"
                  />
                  <img
                    src={BURGUNDY_CALLA_NOSEGAY}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      transform: isUnfolded
                        ? 'rotate(180deg) translate3d(-10px, -6px, 0) scale(0.95)'
                        : 'rotate(180deg)',
                      opacity: isDissolving ? 0 : 1,
                      transition: 'transform 620ms ease, opacity 480ms ease',
                    }}
                    className="pointer-events-none absolute -bottom-5 -right-5 z-40 w-[32%] object-contain drop-shadow-[0_6px_12px_rgba(32,22,16,0.28)]"
                  />

                  {/* LAYER 7 (z-50): REAL EMBOSSED VENETIAN BURGUNDY WAX SEAL AT V-FLAP APEX */}
                  <div
                    style={{
                      left: '50%',
                      top: '67%',
                      transform: isUnsealing
                        ? 'translate(-50%, -50%) translate3d(10px, -18px, 0) scale(1.09) rotate(8deg)'
                        : 'translate(-50%, -50%) scale(1)',
                      opacity: isUnsealing ? 0 : 1,
                      transition:
                        'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease 120ms',
                    }}
                    className="pointer-events-none absolute z-50 h-[72px] w-[72px] sm:h-[78px] sm:w-[78px]"
                  >
                    {!reducedMotion && !isUnsealing && (
                      <span
                        aria-hidden="true"
                        style={{ animation: 'itvPulseHalo 3.2s ease-in-out infinite' }}
                        className="pointer-events-none absolute -inset-2 rounded-full border border-[#EFE2C6]/65"
                      />
                    )}
                    <div className="relative h-full w-full overflow-hidden rounded-full drop-shadow-[0_8px_14px_rgba(36,8,14,0.48)]">
                      <img
                        src={BURGUNDY_WAX_SEAL}
                        alt=""
                        draggable={false}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.06]"
                      />
                      {!reducedMotion && !isUnsealing && (
                        <span
                          aria-hidden="true"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent 0%, rgba(255,244,230,0.58) 50%, transparent 100%)',
                            animation: 'itvSealGleam 4.4s ease-in-out infinite',
                          }}
                          className="pointer-events-none absolute inset-y-0 w-1/2"
                        />
                      )}
                    </div>
                  </div>

                  {/* Subtle Champagne & Olive Unseal Motes */}
                  {!reducedMotion && isUnsealing && (
                    <div
                      aria-hidden="true"
                      style={{ left: '50%', top: '67%' }}
                      className="pointer-events-none absolute z-50 h-0 w-0"
                    >
                      {UNSEAL_MOTES.map((m, i) => (
                        <span
                          key={i}
                          style={
                            {
                              '--dx': m.dx,
                              '--dy': m.dy,
                              '--rot': m.rot,
                              width: `${m.w}px`,
                              height: `${m.h}px`,
                              backgroundColor: m.color,
                              borderRadius: '65% 28% 65% 28%',
                              animation: `itvMoteDrift 980ms cubic-bezier(0.22, 1, 0.36, 1) ${m.delay}ms forwards`,
                            } as React.CSSProperties
                          }
                          className="absolute -left-1 -top-1"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* BOTTOM VIP PERSONALIZED GUEST GREETING & OPEN CTA */}
              <div
                style={{
                  opacity: isUnsealing ? 0 : 1,
                  transform: isUnsealing ? 'translate3d(0, 10px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 360ms ease, transform 420ms ease',
                }}
                className="relative z-20 flex w-full max-w-[300px] flex-col items-center text-center"
              >
                <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#5B663D]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[19px] font-semibold italic text-[#6F1224]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>
                <div className="mt-1.5 h-px w-36 bg-gradient-to-r from-transparent via-[#6E7A4D]/55 to-transparent" />

                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#6F1224] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#FAF6ED] shadow-[0_14px_28px_-10px_rgba(111,18,36,0.52)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#5B0E1D] active:scale-[0.98]"
                >
                  <span>Chạm Mở Phong Bì</span>
                </button>
                <p className="mt-1.5 text-[9.5px] tracking-[0.16em] text-[#6D685B]">
                  Chạm dấu sáp đỏ rượu để mở thiệp mời
                </p>
              </div>
            </div>
          )}

          {/* ====================================================================
              MAIN CONTINUOUS FRAMELESS ITALIAN OLD MONEY TOILE INVITATION BODY
              100% unified seamless ivory Chinoiserie toile paper — ZERO white boxes!
             ==================================================================== */}
          <main
            aria-hidden={!isOpen}
            style={{
              opacity: isOpen || isDissolving ? 1 : 0,
              transition: reducedMotion ? 'none' : 'opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`relative z-10 pb-12 ${
              !isOpen && !isDissolving
                ? 'pointer-events-none invisible select-none'
                : !isOpen
                  ? 'pointer-events-none select-none'
                  : 'visible'
            }`}
          >
            {/* ------------------------------------------------------------------
                1. HERO — ITALIAN VILLA ARCHED PORTRAIT & SCALLOPED CRESTS
               ------------------------------------------------------------------ */}
            <InteractiveSectionBlock
              blockId="hero"
              label="Bìa chính Italian Old Money"
              transform={card.customDesign?.heroTransform}
              controls={blockControls}
            >
              <header className="relative overflow-hidden px-6 pb-8 pt-9 text-center">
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

                <p className="relative z-10 text-[9.5px] font-semibold uppercase tracking-[0.34em] text-[#5B663D]">
                  THE WEDDING INVITATION OF
                </p>

                <h1
                  style={{ fontFamily: scriptFont }}
                  className="relative z-10 mt-1.5 text-[clamp(36px,9.6vw,48px)] font-normal leading-[1.12] text-[#2F2A22]"
                >
                  <SmartCoupleNames
                    left={groomShort}
                    sep={<span className="text-[0.72em] text-[#6F1224]">&amp;</span>}
                    right={brideShort}
                  />
                </h1>

                <div className="relative z-10 mt-1.5 flex items-center justify-center gap-2 text-[#6F1224]">
                  <ItalianVillaIcon kind="bow" className="h-4 w-7" />
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[12px] font-semibold uppercase tracking-[0.26em] text-[#5B663D]"
                  >
                    {dateParts.weekday} · {dateParts.dotStamp}
                  </p>
                  <ItalianVillaIcon kind="bow" className="h-4 w-7" />
                </div>

                {/* VIP Personalized Guest Greeting Inside Card Hero */}
                <div className="relative z-10 mx-auto mt-4 max-w-[300px]">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#6C6658]">
                    TRÂN TRỌNG KÍNH MỜI
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-0.5 text-[20px] font-semibold italic text-[#6F1224]"
                  >
                    {effectiveGuestName || 'Quý Khách & Gia Đình'}
                  </p>
                  <div className="mx-auto mt-1.5 h-px w-36 bg-gradient-to-r from-transparent via-[#6E7A4D]/55 to-transparent" />
                </div>

                {/* Airy Italian Villa Cathedral Arch Portrait Floating Directly on Toile Paper */}
                <div className="relative z-10 mx-auto mt-6 w-full max-w-[286px]">
                  <div
                    data-image-asset="hero"
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      if (isEditing && onSelectImageAsset) {
                        e.stopPropagation();
                        onSelectImageAsset('hero');
                      } else {
                        setLightboxIdx(0);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isEditing && onSelectImageAsset) onSelectImageAsset('hero');
                        else setLightboxIdx(0);
                      }
                    }}
                    className="group relative aspect-[3/3.88] w-full cursor-pointer"
                  >
                    {/* Delicate Floating Champagne-Gold Outer Arch Hairline */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-[8px] z-10 rounded-t-[166px] rounded-b-[18px] border border-[#C5A46A]/65 transition duration-500 group-hover:border-[#6F7A4D]/65"
                    />
                    {/* Fine Apex Botanical Diamond Accent */}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-1/2 -top-[12px] z-20 h-[7px] w-[7px] -translate-x-1/2 rotate-45 border border-[#C5A46A] bg-[#FAF7F0]"
                    />

                    {/* Live Hero Photo Inside Graceful Tuscan Villa Arch Window */}
                    <div className="relative z-10 h-full w-full overflow-hidden rounded-t-[158px] rounded-b-[12px] bg-[#EAE4D6] ring-1 ring-[#6F7A4D]/35 shadow-[0_24px_48px_-22px_rgba(68,78,44,0.34)]">
                      <img
                        src={heroPhoto}
                        alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                        style={{
                          objectPosition: resolveFocalPosition(heroPhoto, true),
                        }}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.03]"
                      />
                      {/* Soft Warm Ivory Inner Hairline Highlight */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[6px] rounded-t-[152px] rounded-b-[8px] border border-[#FFFDF7]/55"
                      />
                      {/* Subtle Golden-Hour Atmospheric Bottom Feather */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#3E3528]/18 via-transparent to-transparent"
                      />
                    </div>

                    {/* Photorealistic Burgundy Rose & White Calla Lily Botanical Nosegays */}
                    <img
                      src={BURGUNDY_CALLA_NOSEGAY}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      style={{ transform: 'rotate(-14deg)' }}
                      className="pointer-events-none absolute -bottom-5 -left-5 z-30 w-[34%] object-contain drop-shadow-[0_8px_14px_rgba(44,24,18,0.24)]"
                    />
                    <img
                      src={BURGUNDY_CALLA_NOSEGAY}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      style={{ transform: 'rotate(162deg)' }}
                      className="pointer-events-none absolute -right-4 top-7 z-30 w-[28%] object-contain drop-shadow-[0_6px_12px_rgba(44,24,18,0.22)]"
                    />

                    {isEditing && onSelectImageAsset && (
                      <span
                        data-studio-chrome="true"
                        className="absolute bottom-3 right-3 z-40 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-white"
                      >
                        <Camera className="h-3 w-3" /> Đổi ảnh bìa
                      </span>
                    )}
                  </div>
                </div>

                {/* Couture Italian Old Money Arched Letterpress Diptych (Save The Date & Wedding Date) */}
                <div className="relative z-10 mx-auto mt-8 max-w-[348px] px-1">
                  <div className="grid grid-cols-[1fr_auto_1fr] items-stretch gap-2.5">
                    {/* Left: Venetian Burgundy Double-Hairline Arch — Couple Names */}
                    <div className="relative flex min-h-[164px] flex-col items-center justify-center rounded-t-[82px] rounded-b-[6px] border border-[#6F1224]/45 bg-[#FAF6EE]/78 px-3.5 pb-4 pt-6 text-center shadow-[0_14px_30px_-20px_rgba(68,18,28,0.34)] backdrop-blur-[2px]">
                      {/* Inner delicate gold hairline arch */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[5px] rounded-t-[77px] rounded-b-[3px] border border-[#C5A362]/55"
                      />
                      {/* Top crown diamond dot */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-[4px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border border-[#C5A362] bg-[#6F1224]"
                      />
                      <p className="relative z-10 text-[8.5px] font-semibold uppercase tracking-[0.26em] text-[#8E6F3A]">
                        SAVE THE DATE
                      </p>
                      <span
                        aria-hidden="true"
                        className="relative z-10 my-1.5 h-px w-10 bg-gradient-to-r from-transparent via-[#C5A362]/75 to-transparent"
                      />
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="relative z-10 py-0.5 text-[24px] leading-[1.34] text-[#6F1224]"
                      >
                        {groomShort}
                        <span
                          style={{ fontFamily: serifFont }}
                          className="my-0.5 block text-[13px] italic leading-none text-[#9B7E46]"
                        >
                          &amp;
                        </span>
                        {brideShort}
                      </p>
                    </div>

                    {/* Center Connector: Vertical Hairline + Minimalist Gold Rings */}
                    <div className="flex flex-col items-center justify-center py-4" aria-hidden="true">
                      <span className="w-px flex-1 bg-gradient-to-b from-transparent via-[#C5A362]/65 to-[#C5A362]/40" />
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        className="my-1.5 h-4 w-4 shrink-0 bg-transparent text-[#9B7E46]"
                      >
                        <circle cx="9.5" cy="12" r="4.8" stroke="currentColor" strokeWidth="1.2" />
                        <circle cx="14.5" cy="12" r="4.8" stroke="currentColor" strokeWidth="1.2" />
                      </svg>
                      <span className="w-px flex-1 bg-gradient-to-t from-transparent via-[#C5A362]/65 to-[#C5A362]/40" />
                    </div>

                    {/* Right: Italian Olive Double-Hairline Arch — Wedding Date */}
                    <div className="relative flex min-h-[164px] flex-col items-center justify-center rounded-t-[82px] rounded-b-[6px] border border-[#6F7A4D]/50 bg-[#FAF6EE]/78 px-3.5 pb-4 pt-6 text-center shadow-[0_14px_30px_-20px_rgba(56,66,38,0.3)] backdrop-blur-[2px]">
                      {/* Inner delicate gold hairline arch */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-[5px] rounded-t-[77px] rounded-b-[3px] border border-[#C5A362]/55"
                      />
                      {/* Top olive diamond dot */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-[4px] left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 border border-[#C5A362] bg-[#6F7A4D]"
                      />
                      <p className="relative z-10 text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#5D683F]">
                        Ngày chung đôi
                      </p>
                      <div className="relative z-10 mt-1.5 flex items-center justify-center gap-2">
                        <span aria-hidden="true" className="h-px w-4 bg-[#6F7A4D]/45" />
                        <p
                          style={{ fontFamily: serifFont }}
                          className="text-[31px] font-semibold leading-none tracking-tight text-[#2F2A22]"
                        >
                          {dateParts.dayPadded}
                        </p>
                        <span aria-hidden="true" className="h-px w-4 bg-[#6F7A4D]/45" />
                      </div>
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="relative z-10 mt-1 py-0.5 text-[21px] leading-[1.34] text-[#5B663D]"
                      >
                        {dateParts.monthNameVi}
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="relative z-10 mt-0.5 text-[12.5px] font-semibold tracking-[0.26em] text-[#6F1224]"
                      >
                        {dateParts.year}
                      </p>
                    </div>
                  </div>
                </div>
              </header>
            </InteractiveSectionBlock>

            <div className="flex justify-center py-1 text-[#6F7A4D]">
              <ItalianVillaIcon kind="oliveSprig" className="h-5 w-32" />
            </div>

            {/* ------------------------------------------------------------------
                2. GIA ĐÌNH HAI BÊN & CHÂN DUNG UYÊN ƯƠNG
               ------------------------------------------------------------------ */}
            {renderSection(
              'couple',
              'Gia Đình Hai Bên & Uyên Ương',
              <ItalianReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-6 text-center">
                  <div className="flex justify-center text-[#6F1224]">
                    <ItalianVillaIcon kind="swans" className="h-8 w-16" />
                  </div>
                  <p className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.32em] text-[#5B663D]">
                    TRÂN TRỌNG BÁO TIN HỶ SỰ
                  </p>

                  {/* 2-Column Parents Directly on Seamless Toile Paper */}
                  <div className="mt-5 grid grid-cols-[1fr_1px_1fr] items-start gap-3">
                    <div className="px-1">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#6F1224]">
                        Nhà Trai
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-2 text-balance text-[clamp(12.5px,3.5vw,14.5px)] font-semibold leading-snug text-[#2F2A22]"
                      >
                        {card.groom?.fatherName || 'Ông Nguyễn Quang Minh'}
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-balance text-[clamp(12.5px,3.5vw,14.5px)] font-semibold leading-snug text-[#2F2A22]"
                      >
                        {card.groom?.motherName || 'Bà Trần Thị Thu Hằng'}
                      </p>
                      <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#676154]">
                        {card.groom?.familyAddress || 'Phường Thảo Điền, TP. Thủ Đức, TP. HCM'}
                      </p>
                    </div>

                    <div className="mt-2 h-20 w-px bg-[#6E7A4D]/35" />

                    <div className="px-1">
                      <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#6F1224]">
                        Nhà Gái
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-2 text-balance text-[clamp(12.5px,3.5vw,14.5px)] font-semibold leading-snug text-[#2F2A22]"
                      >
                        {card.bride?.fatherName || 'Ông Lê Hoàng Sơn'}
                      </p>
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-balance text-[clamp(12.5px,3.5vw,14.5px)] font-semibold leading-snug text-[#2F2A22]"
                      >
                        {card.bride?.motherName || 'Bà Phạm Ngọc Lan'}
                      </p>
                      <p className="mt-1.5 text-[10.5px] leading-relaxed text-[#676154]">
                        {card.bride?.familyAddress || 'Phường Bến Nghé, Quận 1, TP. HCM'}
                      </p>
                    </div>
                  </div>

                  {/* Groom & Bride Oval Cameo Portraits (Live Editable in Studio!) */}
                  <div className="mx-auto mt-7 grid max-w-[324px] grid-cols-2 gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        data-image-asset="groom-avatar"
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          if (isEditing && onSelectImageAsset) {
                            e.stopPropagation();
                            onSelectImageAsset('groom-avatar');
                          }
                        }}
                        onKeyDown={(e) => {
                          if ((e.key === 'Enter' || e.key === ' ') && isEditing && onSelectImageAsset) {
                            e.preventDefault();
                            onSelectImageAsset('groom-avatar');
                          }
                        }}
                        className="group relative aspect-[3/3.6] w-[126px] cursor-pointer overflow-hidden rounded-full border-2 border-[#6F7A4D]/75 p-1 shadow-[0_14px_26px_-14px_rgba(44,38,28,0.34)]"
                      >
                        <div className="h-full w-full overflow-hidden rounded-full bg-[#E8E2D4]">
                          <img
                            src={groomAvatar}
                            alt={`Chú rể ${groomFull}`}
                            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                          />
                        </div>
                        {isEditing && onSelectImageAsset && (
                          <span
                            data-studio-chrome="true"
                            className="absolute bottom-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold text-white"
                          >
                            <Camera className="h-2.5 w-2.5" /> Đổi
                          </span>
                        )}
                      </div>
                      <p className="mt-2.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#5B663D]">
                        {card.groom?.roleTitle || 'Chú Rể'}
                      </p>
                      <h2
                        style={{ fontFamily: serifFont }}
                        className="mt-0.5 text-balance text-[16px] font-semibold uppercase tracking-[0.06em] text-[#2F2A22]"
                      >
                        {groomFull}
                      </h2>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        data-image-asset="bride-avatar"
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          if (isEditing && onSelectImageAsset) {
                            e.stopPropagation();
                            onSelectImageAsset('bride-avatar');
                          }
                        }}
                        onKeyDown={(e) => {
                          if ((e.key === 'Enter' || e.key === ' ') && isEditing && onSelectImageAsset) {
                            e.preventDefault();
                            onSelectImageAsset('bride-avatar');
                          }
                        }}
                        className="group relative aspect-[3/3.6] w-[126px] cursor-pointer overflow-hidden rounded-full border-2 border-[#6F1224]/70 p-1 shadow-[0_14px_26px_-14px_rgba(82,12,24,0.3)]"
                      >
                        <div className="h-full w-full overflow-hidden rounded-full bg-[#E8E2D4]">
                          <img
                            src={brideAvatar}
                            alt={`Cô dâu ${brideFull}`}
                            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                          />
                        </div>
                        {isEditing && onSelectImageAsset && (
                          <span
                            data-studio-chrome="true"
                            className="absolute bottom-2 left-1/2 -translate-x-1/2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold text-white"
                          >
                            <Camera className="h-2.5 w-2.5" /> Đổi
                          </span>
                        )}
                      </div>
                      <p className="mt-2.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#6F1224]">
                        {card.bride?.roleTitle || 'Cô Dâu'}
                      </p>
                      <h2
                        style={{ fontFamily: serifFont }}
                        className="mt-0.5 text-balance text-[16px] font-semibold uppercase tracking-[0.06em] text-[#2F2A22]"
                      >
                        {brideFull}
                      </h2>
                    </div>
                  </div>

                  <div className="mt-6 space-y-1">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#5B663D]">
                      Nghi Lễ Gia Tiên · {ceremonyTime} · {dateParts.weekday}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-[18px] font-bold tracking-[0.18em] text-[#6F1224]"
                    >
                      {dateParts.dotStamp}
                    </p>
                    {card.lunarDateDisplay && (
                      <p className="text-[11.5px] italic text-[#6D675B]">
                        ({card.lunarDateDisplay})
                      </p>
                    )}
                  </div>
                </section>
              </ItalianReveal>
            )}

            <div className="flex justify-center py-1 text-[#6F7A4D]">
              <ItalianVillaIcon kind="oliveSprig" className="h-5 w-32" />
            </div>

            {/* ------------------------------------------------------------------
                3. CÂU CHUYỆN TÌNH YÊU (OUR STORY — DIRECTLY ON TOILE PAPER)
               ------------------------------------------------------------------ */}
            {renderSection(
              'story',
              'Câu Chuyện Tình Yêu',
              <ItalianReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-6 text-center">
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="text-[38px] leading-tight text-[#5B663D]"
                  >
                    Our Story
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-0.5 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#6F1224]"
                  >
                    {card.loveStoryTitle || 'Khởi Đầu Từ Những Điều Bình Dị'}
                  </p>

                  <blockquote
                    style={{ fontFamily: serifFont }}
                    className="mx-auto mt-3.5 max-w-[334px] text-[15.5px] italic leading-[1.78] text-[#4C463B]"
                  >
                    “
                    {card.loveStoryText ||
                      'Khởi đầu từ một lời chào nhẹ nhàng, hành trình bên nhau đã trở thành chương đẹp nhất của thanh xuân. Hôm nay, với trái tim tràn ngập yêu thương và biết ơn, chúng mình hạnh phúc mời bạn chung vui trong ngày trọng đại.'}
                    ”
                  </blockquote>

                  {/* Editorial Tilted Polaroid Pair Directly on Toile Canvas (Live Studio Editable!) */}
                  <div className="mx-auto mt-6 grid max-w-[316px] grid-cols-2 gap-3.5">
                    {storyPhotoSlots.map((slot, i) => (
                      <div
                        key={slot.key}
                        data-image-asset={slot.asset}
                        role="button"
                        tabIndex={0}
                        onClick={(e) => {
                          if (isEditing && onSelectImageAsset) {
                            e.stopPropagation();
                            onSelectImageAsset(slot.asset);
                          } else {
                            const lbIdx = lightboxPhotos.indexOf(slot.url);
                            setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            if (isEditing && onSelectImageAsset) onSelectImageAsset(slot.asset);
                            else {
                              const lbIdx = lightboxPhotos.indexOf(slot.url);
                              setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                            }
                          }
                        }}
                        className={`group relative cursor-pointer bg-[#FFFDF9] p-1.5 pb-4 shadow-[0_14px_26px_-14px_rgba(44,38,28,0.34)] transition duration-500 hover:rotate-0 ${
                          i === 0 ? '-rotate-[2.2deg]' : 'rotate-[2.2deg]'
                        }`}
                      >
                        <div className="aspect-[3/4] w-full overflow-hidden bg-[#E8E2D4]">
                          <img
                            loading="lazy"
                            decoding="async"
                            src={slot.url}
                            alt={slot.alt}
                            style={{
                              objectPosition: resolveFocalPosition(slot.url, slot.asset === 'hero'),
                            }}
                            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                          />
                        </div>
                        {isEditing && onSelectImageAsset && (
                          <span
                            data-studio-chrome="true"
                            className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold text-white"
                          >
                            <Camera className="h-2.5 w-2.5" /> Đổi
                          </span>
                        )}
                      </div>
                    ))}
                  </div>

                  {vipVideoEmbed && (
                    <div className="mx-auto mt-6 overflow-hidden rounded-lg border border-[#6E7A4D]/35">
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
              </ItalianReveal>
            )}

            {/* ------------------------------------------------------------------
                4. ĐẾM NGƯỢC DẢI LỤA Ô-LIU & LỊCH KHÔNG KHUNG TRÊN NỀN TOILE
               ------------------------------------------------------------------ */}
            {renderSection(
              'countdown',
              'Đếm Ngược & Lịch Ngày Cưới',
              <ItalianReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative py-6 text-center">
                  {/* Signature Moss-Olive Silk Ribbon Countdown Banner (Exact Image 1 Style!) */}
                  <div className="relative bg-gradient-to-r from-[#5D693E] via-[#6F7B4E] to-[#5D693E] px-5 py-6 text-[#FAF7EE] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),inset_0_-1px_0_rgba(32,38,18,0.24)]">
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="text-[23px] leading-snug text-[#F7F1E2]"
                    >
                      Từng khoảnh khắc đưa chúng mình đến gần ngày chung đôi
                    </p>
                    {countdown.isPast ? (
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-2 text-[19px] font-semibold italic text-[#FFFDF7]"
                      >
                        Ngày hạnh phúc đã tới — Hân hạnh đón tiếp!
                      </p>
                    ) : (
                      <div className="mx-auto mt-3.5 flex max-w-[330px] items-center justify-center gap-3">
                        {[
                          { val: countdown.days, label: 'ngày' },
                          { val: countdown.hours, label: 'giờ' },
                          { val: countdown.minutes, label: 'phút' },
                          { val: countdown.seconds, label: 'giây' },
                        ].map((c, idx) => (
                          <React.Fragment key={c.label}>
                            {idx > 0 && (
                              <span
                                style={{ fontFamily: serifFont }}
                                className="-mt-4 text-[22px] text-[#E6D9BC]/70"
                              >
                                :
                              </span>
                            )}
                            <div className="flex min-w-[52px] flex-col items-center">
                              <span
                                style={{ fontFamily: serifFont }}
                                className="text-[30px] font-medium tabular-nums leading-none text-[#FFFDF7]"
                              >
                                {String(c.val).padStart(2, '0')}
                              </span>
                              <span className="mt-1 text-[9.5px] tracking-[0.14em] text-[#EAE2CE]/88">
                                {c.label}
                              </span>
                            </div>
                          </React.Fragment>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Open-Air Frameless Calendar Grid Directly on Chinoiserie Toile Paper */}
                  <div className="mx-auto mt-7 max-w-[314px] px-4">
                    <div className="flex items-center justify-center gap-2 text-[#6F1224]">
                      <ItalianVillaIcon kind="calendar" className="h-4.5 w-4.5" />
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-[19px] font-semibold uppercase tracking-[0.18em] text-[#2F2A22]"
                      >
                        Tháng {dateParts.monthPadded} · {dateParts.year}
                      </p>
                    </div>

                    <div className="mt-4 grid grid-cols-7 gap-y-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#5B663D]">
                      {WEEKDAYS_VI.map((w) => (
                        <span key={w}>{w}</span>
                      ))}
                    </div>

                    <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-[13px] font-medium text-[#474137]">
                      {calendarCells.map((dayNum, idx) => {
                        const isWeddingDay = dayNum === dateParts.day;
                        const canEditDay = Boolean(
                          isEditing && onCalendarDateChange && dayNum !== null
                        );
                        return (
                          <button
                            key={idx}
                            type="button"
                            disabled={!canEditDay}
                            onClick={() => {
                              if (canEditDay && dayNum !== null) {
                                onCalendarDateChange?.({
                                  year: dateParts.year,
                                  month: dateParts.month,
                                  day: dayNum,
                                });
                              }
                            }}
                            className={`relative flex h-9 items-center justify-center tabular-nums ${
                              canEditDay
                                ? 'cursor-pointer rounded-full hover:bg-[#6F1224]/10'
                                : 'cursor-default'
                            }`}
                          >
                            {isWeddingDay && (
                              <svg
                                viewBox="0 0 40 40"
                                fill="none"
                                aria-hidden="true"
                                className="pointer-events-none absolute inset-0 m-auto h-9 w-9 text-[#6F1224]"
                              >
                                <path
                                  d="M20 35 C20 35, 6 26.2, 6 15.8 C6 10.6, 10.2 7.2, 14.6 7.8 C17.5 8.2, 19.3 10.4, 20 12.2 C20.7 10.4, 22.5 8.2, 25.4 7.8 C29.8 7.2, 34 10.6, 34 15.8 C34 26.2, 20 35, 20 35 Z"
                                  fill="#6F1224"
                                  fillOpacity="0.11"
                                  stroke="currentColor"
                                  strokeWidth="1.5"
                                />
                              </svg>
                            )}
                            {dayNum !== null && (
                              <span
                                className={
                                  isWeddingDay
                                    ? 'relative z-10 text-[13.5px] font-bold text-[#6F1224]'
                                    : ''
                                }
                              >
                                {dayNum}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </ItalianReveal>
            )}

            <div className="flex justify-center py-1 text-[#6F7A4D]">
              <ItalianVillaIcon kind="oliveSprig" className="h-5 w-32" />
            </div>

            {/* ------------------------------------------------------------------
                5. ĐỊA ĐIỂM & LỊCH TRÌNH UỐN LƯỢN NÉT ĐỎ RƯỢU (THE DETAILS & TIMELINE)
               ------------------------------------------------------------------ */}
            {renderSection(
              'events',
              'Địa Điểm & Lịch Trình Tiệc',
              <ItalianReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-6 text-center">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.34em] text-[#5B663D]">
                    THE DETAILS
                  </p>
                  <div className="mt-1 flex items-center justify-center gap-2 text-[#6F1224]">
                    <span style={{ fontFamily: scriptFont }} className="text-[32px] leading-none">
                      Venue
                    </span>
                    <ItalianVillaIcon kind="bow" className="h-5 w-8" />
                    <span style={{ fontFamily: scriptFont }} className="text-[32px] leading-none">
                      Time
                    </span>
                  </div>

                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-3 text-[15px] font-bold tracking-[0.2em] text-[#6F1224]"
                  >
                    {banquetTime} · {dateParts.dotStamp}
                  </p>

                  <h2
                    style={{ fontFamily: serifFont }}
                    className="mx-auto mt-1.5 max-w-[330px] text-balance text-[clamp(21px,5.8vw,26px)] font-semibold italic leading-snug text-[#2F2A22]"
                  >
                    {venueName}
                  </h2>

                  <div className="mx-auto mt-2 flex max-w-[310px] items-start justify-center gap-1.5 text-[12px] leading-relaxed text-[#5E584C]">
                    <ItalianVillaIcon
                      kind="mapPin"
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#5B663D]"
                    />
                    <p className="text-balance">{venueAddress}</p>
                  </div>

                  {/* Action Pills */}
                  <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                    <a
                      href={venueMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#667346] px-5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FAF7EE] shadow-xs transition hover:bg-[#535F36]"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      <span>Xem bản đồ Maps</span>
                      <ExternalLink className="h-3 w-3 opacity-80" />
                    </a>
                    <button
                      type="button"
                      onClick={handleAddCalendar}
                      className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#6F1224]/55 bg-transparent px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6F1224] transition hover:bg-[#6F1224]/10"
                    >
                      <ItalianVillaIcon kind="calendar" className="h-3.5 w-3.5" />
                      <span>Lưu Lịch</span>
                    </button>
                  </div>

                  {/* Signature Alternating Left/Right Burgundy Line-Art Wedding Timeline (Directly on Toile Paper!) */}
                  <div className="relative mx-auto mt-9 max-w-[336px] border-t border-[#6E7A4D]/30 pt-6">
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#5B663D]"
                    >
                      WEDDING
                    </p>
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="-mt-1 text-[34px] leading-tight text-[#6F1224]"
                    >
                      Timeline
                    </p>

                    <div className="relative mt-6 space-y-5">
                      {/* Delicate Center Dotted Stem Connecting Alternating Stops */}
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-4 left-1/2 top-4 w-px -translate-x-1/2 border-l border-dashed border-[#6F1224]/35"
                      />

                      {timelineItems.map((item, idx) => {
                        const isLeft = idx % 2 === 0;
                        const iconKind = timelineIconOrder[idx % timelineIconOrder.length];
                        return (
                          <div
                            key={item.id || idx}
                            className="relative grid grid-cols-[1fr_24px_1fr] items-center gap-2"
                          >
                            {isLeft ? (
                              <>
                                <div className="flex flex-col items-end pr-1 text-right">
                                  <span className="text-[#6F1224]">
                                    <ItalianVillaIcon kind={iconKind} className="h-8 w-8" />
                                  </span>
                                  <p
                                    style={{ fontFamily: serifFont }}
                                    className="mt-1 text-[13.5px] font-bold tracking-[0.14em] text-[#6F1224]"
                                  >
                                    {item.time}
                                  </p>
                                  <p className="text-[11.5px] font-medium leading-snug text-[#3A352C]">
                                    {item.title}
                                  </p>
                                </div>
                                <span className="mx-auto h-2.5 w-2.5 rounded-full border border-[#6F1224] bg-[#F6F3EB]" />
                                <div />
                              </>
                            ) : (
                              <>
                                <div />
                                <span className="mx-auto h-2.5 w-2.5 rounded-full border border-[#667346] bg-[#F6F3EB]" />
                                <div className="flex flex-col items-start pl-1 text-left">
                                  <span className="text-[#6F1224]">
                                    <ItalianVillaIcon kind={iconKind} className="h-8 w-8" />
                                  </span>
                                  <p
                                    style={{ fontFamily: serifFont }}
                                    className="mt-1 text-[13.5px] font-bold tracking-[0.14em] text-[#6F1224]"
                                  >
                                    {item.time}
                                  </p>
                                  <p className="text-[11.5px] font-medium leading-snug text-[#3A352C]">
                                    {item.title}
                                  </p>
                                </div>
                              </>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              </ItalianReveal>
            )}

            <div className="flex justify-center py-1 text-[#6F7A4D]">
              <ItalianVillaIcon kind="oliveSprig" className="h-5 w-32" />
            </div>

            {/* ------------------------------------------------------------------
                6. ALBUM ẢNH CƯỚI (100% SYNCED WITH STUDIO GALLERY STYLE PICKER!)
               ------------------------------------------------------------------ */}
            {renderSection(
              'gallery',
              'Album Ảnh Cưới',
              <ItalianReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-5 py-6 text-center">
                  <div className="flex items-center justify-center gap-2 text-[#5B663D]">
                    <ItalianVillaIcon kind="camera" className="h-4.5 w-4.5" />
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                      OUR MEMORIES
                    </p>
                  </div>
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="mt-0.5 text-[34px] leading-tight text-[#2F2A22]"
                  >
                    Album Khoảnh Khắc
                  </p>

                  {hasCustomGalleryDesign ? (
                    <div className="mx-auto mt-5 max-w-[348px]">
                      <WeddingGalleryCarousel
                        gallery={galleryPhotos}
                        focalPoints={card.customDesign?.galleryImageFocalPoints}
                        coverLayout="vn-o-liu-nhung-do-italian-old-money"
                        galleryStyleOverride={card.customDesign?.galleryStyle}
                        galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                        galleryTransitionOverride={card.customDesign?.galleryTransition}
                        tokens={resolveCardVisualTokens(
                          card.themeId,
                          'vn-o-liu-nhung-do-italian-old-money'
                        )}
                        isPreview={isPreview}
                        isMobileFrame
                        pauseAutoPlay={lightboxIdx !== null || !isOpen}
                        onSelectPhoto={(idx) => {
                          const entry = galleryEntries[idx];
                          if (isEditing && onSelectImageAsset) {
                            onSelectImageAsset(`gallery:${entry?.rawIdx ?? idx}`);
                          } else {
                            const lbIdx = entry ? lightboxPhotos.indexOf(entry.url) : idx;
                            setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                          }
                        }}
                      />
                    </div>
                  ) : (
                    <div className="mx-auto mt-5 grid max-w-[336px] grid-cols-2 gap-3">
                      {galleryEntries.map((entry, idx) => (
                        <div
                          key={`${entry.url}-${entry.rawIdx}`}
                          data-image-asset={`gallery:${entry.rawIdx}`}
                          role="button"
                          tabIndex={0}
                          onClick={(e) => {
                            if (isEditing && onSelectImageAsset) {
                              e.stopPropagation();
                              onSelectImageAsset(`gallery:${entry.rawIdx}`);
                            } else {
                              const lbIdx = lightboxPhotos.indexOf(entry.url);
                              setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              if (isEditing && onSelectImageAsset) {
                                onSelectImageAsset(`gallery:${entry.rawIdx}`);
                              } else {
                                const lbIdx = lightboxPhotos.indexOf(entry.url);
                                setLightboxIdx(lbIdx >= 0 ? lbIdx : 0);
                              }
                            }
                          }}
                          className="group relative aspect-[3/4] cursor-pointer overflow-hidden rounded-[4px] border border-[#6F7A4D]/35 bg-[#FFFDF8] p-1 shadow-[0_12px_24px_-16px_rgba(44,38,28,0.3)]"
                        >
                          <div className="h-full w-full overflow-hidden bg-[#EAE4D6]">
                            <img
                              loading="lazy"
                              decoding="async"
                              src={entry.url}
                              alt={`Ảnh cưới ${idx + 1}`}
                              style={{
                                objectPosition: resolveFocalPosition(entry.url),
                              }}
                              className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                            />
                          </div>
                          {isEditing && onSelectImageAsset && (
                            <span
                              data-studio-chrome="true"
                              className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold text-white"
                            >
                              <Camera className="h-2.5 w-2.5" /> Đổi
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </ItalianReveal>
            )}

            {/* ------------------------------------------------------------------
                7. DRESS CODE — ITALIAN OLD MONEY SCALLOPED VENETIAN CREST
               ------------------------------------------------------------------ */}
            <ItalianReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-6 text-center">
                <div className="flex justify-center text-[#6F1224]">
                  <ItalianVillaIcon kind="swans" className="h-8 w-16" />
                </div>

                <div className="relative mx-auto -mt-1.5 flex min-h-[218px] max-w-[310px] flex-col items-center justify-center px-8 py-7 text-center text-[#FAF6ED] drop-shadow-[0_16px_28px_rgba(82,12,24,0.28)]">
                  <ScallopedCrestBackdrop fill="#6F1224" stroke="#E8D2AA" />
                  <p className="relative z-10 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#EAD4AA]">
                    DRESS CODE
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 mt-1 text-[16px] font-semibold uppercase tracking-[0.16em] text-[#FFFDF7]"
                  >
                    {dressCodeTitle}
                  </p>

                  <div className="relative z-10 mt-3.5 flex items-center justify-center gap-2.5">
                    {dressSwatches.map((hex, i) => (
                      <span
                        key={`${hex}-${i}`}
                        style={{ backgroundColor: hex }}
                        className="h-7 w-7 rounded-full border border-[#F4E6C8]/80 shadow-sm"
                      />
                    ))}
                  </div>

                  <p className="relative z-10 mt-3.5 max-w-[230px] text-[10.5px] leading-relaxed text-[#F5EAD5]/92">
                    {dressCodeNote}
                  </p>
                </div>
              </section>
            </ItalianReveal>

            <div className="flex justify-center py-1 text-[#6F7A4D]">
              <ItalianVillaIcon kind="oliveSprig" className="h-5 w-32" />
            </div>

            {/* ------------------------------------------------------------------
                8. XÁC NHẬN THAM DỰ (RSVP) & LỜI CHÚC — OPEN-AIR DIRECTLY ON TOILE
               ------------------------------------------------------------------ */}
            {renderSection(
              'rsvp',
              'Xác Nhận Tham Dự & Lời Chúc',
              <ItalianReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-6 text-center">
                  <div className="flex items-center justify-center gap-2 text-[#6F1224]">
                    <ItalianVillaIcon kind="rsvp" className="h-4.5 w-4.5" />
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                      XÁC NHẬN THAM DỰ · RSVP
                    </p>
                  </div>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-1.5 text-[15px] italic text-[#5A5448]"
                  >
                    Rất mong nhận được hồi âm của Quý khách trước ngày {dateParts.dotStamp}.
                  </p>

                  {rsvpDone ? (
                    <div className="mx-auto mt-6 max-w-[320px] border-y border-[#6F7A4D]/40 py-4 text-center">
                      <CheckCircle2 className="mx-auto h-6 w-6 text-[#5B663D]" />
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-1.5 text-[16px] font-semibold text-[#2F2A22]"
                      >
                        Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!
                      </p>
                      <button
                        type="button"
                        onClick={() => setRsvpDone(false)}
                        className="mt-2 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6F1224] underline underline-offset-4 hover:text-[#4F0C19]"
                      >
                        Gửi thêm lời chúc khác
                      </button>
                    </div>
                  ) : (
                    <form
                      onSubmit={handleSubmitRsvp}
                      className="mx-auto mt-6 max-w-[324px] space-y-4 text-left"
                    >
                      <input
                        type="text"
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Tên của bạn hoặc gia đình..."
                        className="w-full border-0 border-b border-[#6E7A4D]/55 bg-transparent px-1 py-2 text-[13px] text-[#2F2A22] outline-none placeholder:text-[#8E8779] focus:border-[#6F1224]"
                      />

                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => setRsvpSide('groom')}
                          className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                            rsvpSide === 'groom'
                              ? 'border-[#667346] bg-[#667346] text-white'
                              : 'border-[#6E7A4D]/50 text-[#555044] hover:border-[#667346]'
                          }`}
                        >
                          Khách Nhà Trai
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpSide('bride')}
                          className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                            rsvpSide === 'bride'
                              ? 'border-[#667346] bg-[#667346] text-white'
                              : 'border-[#6E7A4D]/50 text-[#555044] hover:border-[#667346]'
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
                              ? 'border-[#6F1224] bg-[#6F1224]/12 text-[#6F1224]'
                              : 'border-[#6E7A4D]/35 text-[#686256]'
                          }`}
                        >
                          Hân Hạnh Tham Dự
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('declined')}
                          className={`min-h-[38px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                            rsvpStatus === 'declined'
                              ? 'border-[#6F1224] bg-[#6F1224]/12 text-[#6F1224]'
                              : 'border-[#6E7A4D]/35 text-[#686256]'
                          }`}
                        >
                          Gửi Lời Chúc
                        </button>
                      </div>

                      {rsvpStatus === 'attending' && (
                        <div className="flex items-center justify-between border-b border-[#6E7A4D]/35 pb-2 text-[12px] text-[#575145]">
                          <span>Số lượng người tham dự:</span>
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#6E7A4D]/55 text-sm font-bold text-[#5B663D]"
                            >
                              −
                            </button>
                            <span className="w-5 text-center font-bold tabular-nums text-[#2F2A22]">
                              {rsvpCount}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#6E7A4D]/55 text-sm font-bold text-[#5B663D]"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )}

                      <textarea
                        rows={2}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Gửi lời chúc phúc tới cô dâu & chú rể..."
                        className="w-full resize-none border-0 border-b border-[#6E7A4D]/55 bg-transparent px-1 py-2 text-[13px] text-[#2F2A22] outline-none placeholder:text-[#8E8779] focus:border-[#6F1224]"
                      />

                      {rsvpError && (
                        <p className="text-[11.5px] font-medium text-[#B91C1C]">{rsvpError}</p>
                      )}

                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#6F1224] px-6 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FAF6ED] shadow-sm transition hover:bg-[#580E1C] disabled:opacity-60"
                      >
                        <PenLine className="h-3.5 w-3.5" />
                        <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                      </button>
                    </form>
                  )}

                  {wishes.length > 0 && (
                    <div className="mx-auto mt-7 max-w-[324px] divide-y divide-[#6E7A4D]/25 border-t border-[#6E7A4D]/35 text-left">
                      {wishes.slice(0, 6).map((w) => (
                        <div key={w.id} className="py-3">
                          <div className="flex items-baseline justify-between gap-2">
                            <p
                              style={{ fontFamily: serifFont }}
                              className="text-[14px] font-bold text-[#6F1224]"
                            >
                              {w.authorName}
                            </p>
                            <span className="text-[10px] text-[#8A8375]">
                              {formatRelativeDateVi(w.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] leading-relaxed text-[#4D473C]">
                            {w.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </ItalianReveal>
            )}

            {/* ------------------------------------------------------------------
                9. MỪNG CƯỚI (VIETQR) & FOOTER MONOGRAM
               ------------------------------------------------------------------ */}
            {renderSection(
              'gift',
              'Hộp Mừng Cưới (VietQR)',
              <ItalianReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="relative px-6 py-5 text-center">
                  <div className="flex items-center justify-center gap-2 text-[#5B663D]">
                    <ItalianVillaIcon kind="gift" className="h-4.5 w-4.5" />
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em]">
                      HỘP MỪNG CƯỚI
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setGiftModalOpen(true)}
                    className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center gap-2 rounded-full border border-[#6F1224]/60 px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#6F1224] transition hover:bg-[#6F1224] hover:text-white"
                  >
                    <ItalianVillaIcon kind="gift" className="h-4 w-4" />
                    <span>Mở Mã QR Mừng Cưới</span>
                  </button>
                </section>
              </ItalianReveal>
            )}

            {/* FOOTER MONOGRAM CREST */}
            <footer className="relative z-10 mt-3 px-6 pb-12 pt-5 text-center">
              <div className="flex justify-center text-[#6F7A4D]">
                <ItalianVillaIcon kind="oliveSprig" className="h-5 w-32" />
              </div>

              <p
                style={{ fontFamily: serifFont }}
                className="mt-4 text-[34px] font-medium tracking-[0.12em] text-[#5B663D]"
              >
                {groomInitial}
                <span style={{ fontFamily: scriptFont }} className="mx-1 text-[30px] text-[#6F1224]">
                  &amp;
                </span>
                {brideInitial}
              </p>

              <p
                style={{ fontFamily: scriptFont }}
                className="mt-1 text-[34px] leading-tight text-[#6F1224]"
              >
                With All Our Love
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-1 text-[12.5px] font-semibold uppercase tracking-[0.22em] text-[#4C463B]"
              >
                {groomShort} &amp; {brideShort} · {dateParts.dotStamp}
              </p>

              {!isEditing && (
                <button
                  type="button"
                  onClick={handleReplayEnvelope}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5B663D] transition hover:text-[#6F1224]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Xem lại mở phong bì</span>
                </button>
              )}

              {shouldShowWatermark(card) && (
                <p className="mt-4 text-[10px] tracking-[0.16em] text-[#8E8779]">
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
                isMobileFrame
                ? 'sticky bottom-4'
                : 'fixed bottom-[max(1.25rem,calc(0.75rem+env(safe-area-inset-bottom)))]'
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
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#6F7A4D]/55 bg-[#F6F3EB]/95 text-[#6F1224] shadow-md backdrop-blur-md transition hover:scale-105"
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

          {/* OFFICIAL SPOTIFY MINI-PLAYER DOCK */}
          <OfficialSpotifyDock
            visible={Boolean(
              isOpen && !isPreview && card.music?.enabled && musicSpec.source === 'spotify'
            )}
            spotifyTrackId={musicSpec.spotifyTrackId}
            trackTitle={card.music?.trackTitle}
            contained={isMobileFrame}
          />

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
                className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <X className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + lightboxPhotos.length) % lightboxPhotos.length);
                }}
                aria-label="Ảnh trước"
                className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <img
                src={lightboxPhotos[lightboxIdx] || heroPhoto}
                alt={`Ảnh cưới ${lightboxIdx + 1}`}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[84vh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
              />
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % lightboxPhotos.length);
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
      </div>
    );
  }
);

ItalianOliveVelvetCardView.displayName = 'ItalianOliveVelvetCardView';
