import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lock,
  RotateCcw,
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

export interface OlivePaperEditorialCardViewProps {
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

const DEMO_GALLERY = [
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
];

// Real studio-photographed handmade olive cotton paper envelope & antique champagne wax seal layers
const OLIVE_ENV_CLOSED_IMG = '/images/italian-olive-velvet/olive-env-closed.webp';
const OLIVE_ENV_FLAP_CLOSED_IMG = '/images/italian-olive-velvet/olive-env-flap.webp';
const OLIVE_ENV_POCKET_IMG = '/images/italian-olive-velvet/olive-env-pocket.webp';
const OLIVE_CREAM_OPEN_FLAP_IMG = '/images/olive-editorial/olive-cream-open-flap-rgba.webp';
const OLIVE_CREAM_CAVITY_IMG = '/images/olive-editorial/olive-cream-cavity-rgba.webp';
const CHAMPAGNE_WAX_SEAL_IMG = '/images/champagne-classic/champagne-wax-seal-rgba.webp';

const OLIVE_ENVELOPE_KEYFRAMES = `
@keyframes opeSealGleam {
  0%, 100% { transform: translate3d(-135%, 0, 0) rotate(22deg); opacity: 0; }
  42% { opacity: 0.48; }
  72% { transform: translate3d(175%, 0, 0) rotate(22deg); opacity: 0; }
}
@keyframes opeSealHalo {
  0%, 100% { transform: scale(0.97); opacity: 0.26; }
  50% { transform: scale(1.1); opacity: 0.62; }
}
@keyframes opeMoteFloat {
  0% { transform: translate3d(0, 0, 0) scale(0.45) rotate(0deg); opacity: 0; }
  22% { opacity: 0.78; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.95) rotate(var(--rot)); opacity: 0; }
}
@keyframes opeAmbientDust {
  0%, 100% { transform: translate3d(0, 0, 0) scale(0.92); opacity: 0.2; }
  50% { transform: translate3d(5px, -10px, 0) scale(1.06); opacity: 0.52; }
}
`;

const UNSEAL_PAPER_MOTES = [
  { dx: '-78px', dy: '-54px', rot: '-26deg', w: 6.5, h: 4, color: '#D8C394', delay: 20 },
  { dx: '82px', dy: '-48px', rot: '32deg', w: 6, h: 3.5, color: '#848C61', delay: 40 },
  { dx: '-94px', dy: '12px', rot: '-42deg', w: 7, h: 3.5, color: '#EFE8D6', delay: 65 },
  { dx: '90px', dy: '16px', rot: '38deg', w: 6.5, h: 3.5, color: '#B89B5E', delay: 55 },
  { dx: '-46px', dy: '-76px', rot: '-18deg', w: 5, h: 5, color: '#F6F1E5', delay: 35 },
  { dx: '48px', dy: '-72px', rot: '22deg', w: 5, h: 5, color: '#9BA379', delay: 75 },
];

const AMBIENT_PAPER_DUST = [
  { left: '12%', top: '16%', size: 4, dur: 6.4, delay: 0.2 },
  { left: '86%', top: '20%', size: 3.5, dur: 6.8, delay: 1.1 },
  { left: '16%', top: '73%', size: 3.5, dur: 5.9, delay: 1.5 },
  { left: '84%', top: '70%', size: 4, dur: 6.2, delay: 0.6 },
  { left: '23%', top: '38%', size: 3, dur: 7.0, delay: 1.8 },
  { left: '77%', top: '44%', size: 3, dur: 6.5, delay: 0.9 },
];

const DEFAULT_OLIVE_DRESS_SWATCHES = ['#2C2E24', '#6E774A', '#B89B5E', '#EFEADF'];
const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const DEFAULT_SECTION_ORDER: CardSectionKey[] = [
  'couple',
  'events',
  'gallery',
  'story',
  'countdown',
  'rsvp',
  'gift',
];

// Subtle inline SVG fractal-noise cotton paper fiber (0 external asset requests, opacity 0.05)
const COTTON_PAPER_NOISE_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23p)' opacity='0.9'/%3E%3C/svg%3E\")";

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

function resolveSafeMapHref(
  rawMapUrl?: string,
  venueName?: string,
  address?: string
): string {
  const cleaned = sanitizeExternalUrl(rawMapUrl);
  if (cleaned && cleaned !== '#') {
    return cleaned;
  }
  const query = [venueName?.trim(), address?.trim()].filter(Boolean).join(', ');
  if (!query) return '';
  const built = sanitizeExternalUrl(
    `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`
  );
  return built && built !== '#' ? built : '';
}

function constantTimePinMatch(a: string, b: string): boolean {
  const left = a.trim().toLowerCase();
  const right = b.trim().toLowerCase();
  const len = Math.max(left.length, right.length);
  let diff = left.length ^ right.length;
  for (let i = 0; i < len; i += 1) {
    diff |= (left.charCodeAt(i) || 0) ^ (right.charCodeAt(i) || 0);
  }
  return diff === 0;
}

/* ============================================================================
   100% PURE INLINE <SVG> EDITORIAL LINE-ART ICONS (TRANSPARENT, ZERO BOXES!)
   No external PNGs, no icon-font glyphs, no emojis, no unwanted borders/boxes.
   ============================================================================ */
type OliveEditorialIconKind =
  | 'weddingRings'
  | 'ceremonyChapel'
  | 'receptionArch'
  | 'champagneFlutes'
  | 'musicNote'
  | 'dressCodeAttire'
  | 'giftEnvelope'
  | 'oliveDivider';

const OliveEditorialIcon: React.FC<{
  kind: OliveEditorialIconKind;
  className?: string;
}> = ({ kind, className = 'h-6 w-6' }) => {
  switch (kind) {
    case 'weddingRings':
      return (
        <svg
          viewBox="0 0 44 28"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <circle cx="16" cy="16" r="8.5" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="27.5" cy="16" r="8.5" stroke="currentColor" strokeWidth="1.25" />
          <path
            d="M27.5 4.2L30.2 6.8L27.5 9.2L24.8 6.8L27.5 4.2Z"
            stroke="#B89B5E"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M27.5 2V3.2M22.8 3.6L23.8 4.5M32.2 3.6L31.2 4.5"
            stroke="#B89B5E"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'ceremonyChapel':
      return (
        <svg
          viewBox="0 0 64 52"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          {/* Minimalist Editorial Ceremony Pavilion / Chapel Line Sketch */}
          <path
            d="M8 46H56"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
          />
          <path
            d="M16 46V27L32 16L48 27V46"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
          <path
            d="M26 19.8V11.5L32 7L38 11.5V19.8"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M32 3.5V7M29.8 5.2H34.2"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M27.5 46V35.5C27.5 33 29.5 31 32 31C34.5 31 36.5 33 36.5 35.5V46"
            stroke="currentColor"
            strokeWidth="1.15"
          />
          <circle cx="32" cy="23.5" r="2.3" stroke="currentColor" strokeWidth="1.05" />
          <path
            d="M20.5 33.5V39.5M43.5 33.5V39.5"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'receptionArch':
      return (
        <svg
          viewBox="0 0 72 54"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          {/* Grand Editorial Reception Archway & Draped Curtain Sketch */}
          <path
            d="M10 48H62"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M16 48V25C16 14 24.8 6.5 36 6.5C47.2 6.5 56 14 56 25V48"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M21.5 48V26C21.5 17.6 27.9 11.5 36 11.5C44.1 11.5 50.5 17.6 50.5 26V48"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeOpacity="0.82"
          />
          {/* Graceful Draped Reception Curtains */}
          <path
            d="M36 11.5C33 19.5 27.5 25.5 21.5 29.5M36 11.5C39 19.5 44.5 25.5 50.5 29.5"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <path
            d="M21.5 29.5C24.5 34.5 25.2 41 24.5 48M50.5 29.5C47.5 34.5 46.8 41 47.5 48"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          {/* Delicate Chandelier Drop */}
          <path
            d="M36 11.5V19.5M33.5 21.5L36 19L38.5 21.5L36 24L33.5 21.5Z"
            stroke="currentColor"
            strokeWidth="1.05"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'champagneFlutes':
      return (
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M11.5 7.5H17.2L15.8 18.2C15.5 20.1 13.7 21.3 12 20.9C10.3 20.5 9.4 18.8 9.8 16.9L11.5 7.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M12.5 21L10.8 29.5M8.2 29.5H13.6"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M19.2 7.5H24.9L26.6 16.9C27 18.8 26.1 20.5 24.4 20.9C22.7 21.3 20.9 20.1 20.6 18.2L19.2 7.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M23.9 21L25.6 29.5M22.8 29.5H28.2"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M18.2 3.5V5.5M15.4 4.6L16.4 5.8M21 4.6L20 5.8"
            stroke="#B89B5E"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'musicNote':
      return (
        <svg
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M9 17.5V6.5L19 4.5V15.5"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="6.5" cy="17.5" r="2.5" stroke="currentColor" strokeWidth="1.35" />
          <circle cx="16.5" cy="15.5" r="2.5" stroke="currentColor" strokeWidth="1.35" />
        </svg>
      );

    case 'dressCodeAttire':
      return (
        <svg
          viewBox="0 0 112 148"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          {/* Editorial Fashion Illustration: Tailored Tuxedo & Floor-Length Evening Gown Silhouette */}
          {/* Groom Silhouette */}
          <circle cx="35" cy="22" r="7.5" stroke="currentColor" strokeWidth="1.3" />
          <path
            d="M22 39C22 35.2 27.5 33 35 33C42.5 33 48 35.2 48 39L46.5 76H23.5L22 39Z"
            fill="currentColor"
            fillOpacity="0.88"
          />
          {/* Crisp White Shirt V-Lapel & Bowtie */}
          <path d="M31.2 33.5L35 49L38.8 33.5H31.2Z" fill="#FAF7F2" />
          <path d="M32.5 35.6L35 37L37.5 35.6L37.5 38.2L35 37L32.5 38.2V35.6Z" fill="currentColor" />
          {/* Tailored Trousers */}
          <path
            d="M25 76H45L43 134H36.6L35 92L33.4 134H27L25 76Z"
            fill="currentColor"
            fillOpacity="0.92"
          />
          {/* Groom Arms */}
          <path
            d="M22 39L18.5 73M48 39L51 69"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          />

          {/* Bride Evening Gown Silhouette */}
          <circle cx="74" cy="25" r="7" stroke="currentColor" strokeWidth="1.3" />
          <path
            d="M67 38.5C69 36.8 71.5 36 74 36C76.5 36 79 36.8 81 38.5L78.6 62H69.4L67 38.5Z"
            fill="currentColor"
            fillOpacity="0.88"
          />
          {/* Flowing A-Line Floor-Length Evening Gown Skirt */}
          <path
            d="M69.4 62H78.6C83.5 84 91 112 99 135C89 136.8 78.5 137 68 135.5C63.5 134.8 59.5 134 56.5 133C62 110 66.8 84 69.4 62Z"
            fill="currentColor"
            fillOpacity="0.92"
          />
          {/* Delicate Champagne Waist Belt & Neckline */}
          <path d="M69.3 62H78.7" stroke="#B89B5E" strokeWidth="1.5" strokeLinecap="round" />
          <path
            d="M66.8 39.5L60.5 63M81.2 39.5L86 64"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
          />
        </svg>
      );

    case 'giftEnvelope':
      return (
        <svg
          viewBox="0 0 48 36"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <rect
            x="4"
            y="6"
            width="40"
            height="25"
            rx="2.5"
            stroke="currentColor"
            strokeWidth="1.25"
          />
          <path
            d="M4.8 7L24 20.5L43.2 7"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <circle cx="24" cy="20" r="4.2" fill="#FAF7F2" stroke="#B89B5E" strokeWidth="1.25" />
          <circle cx="24" cy="20" r="1.6" fill="#B89B5E" />
        </svg>
      );

    case 'oliveDivider':
      return (
        <svg
          viewBox="0 0 180 14"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <line x1="6" y1="7" x2="77" y2="7" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.9" />
          <path
            d="M86 7L90 3.2L94 7L90 10.8L86 7Z"
            stroke="#B89B5E"
            strokeWidth="1.1"
          />
          <circle cx="81.5" cy="7" r="1.1" fill="currentColor" fillOpacity="0.5" />
          <circle cx="98.5" cy="7" r="1.1" fill="currentColor" fillOpacity="0.5" />
          <line x1="103" y1="7" x2="174" y2="7" stroke="currentColor" strokeOpacity="0.35" strokeWidth="0.9" />
        </svg>
      );
  }
};

/* ============================================================================
   GENTLE PAPER SCROLL REVEAL (ONLY TRANSFORM + OPACITY, REDUCED-MOTION SAFE)
   ============================================================================ */
const PaperScrollReveal: React.FC<{
  children: React.ReactNode;
  disabled?: boolean;
  scrollRootRef?: React.RefObject<HTMLDivElement | null>;
}> = ({ children, disabled = false, scrollRootRef }) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const [shown, setShown] = useState(disabled);

  useEffect(() => {
    if (disabled) {
      setShown(true);
      return;
    }
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          io.disconnect();
        }
      },
      {
        root: scrollRootRef?.current ?? null,
        threshold: 0.1,
        rootMargin: '0px 0px -24px 0px',
      }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [disabled, scrollRootRef]);

  return (
    <div
      ref={ref}
      style={{
        opacity: shown ? 1 : 0,
        transform: shown ? 'translate3d(0, 0, 0)' : 'translate3d(0, 16px, 0)',
        transition: disabled
          ? 'none'
          : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1), transform 680ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
};

/* ============================================================================
   MAIN COMPONENT: OLIVE PAPER EDITORIAL VIP WEDDING INVITATION
   ============================================================================ */
export const OlivePaperEditorialCardView: React.FC<OlivePaperEditorialCardViewProps> = React.memo(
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
    const rsvpSectionRef = useRef<HTMLElement | null>(null);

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

    // ------------------------------------------------------------------------
    // PHOTOREALISTIC 2D FLAT-LAY OLIVE COTTON ENVELOPE RITUAL (~3.58s, GENTLE & ZERO 3D!)
    // Phases: sealed -> unseal -> unfold -> emerge -> dissolve -> open
    // ------------------------------------------------------------------------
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

    // Optional local/owner VIP PIN check on envelope before opening or playing music
    const activePasscode =
      !isPreview && card.isVip && card.customDesign?.vipPasscode
        ? card.customDesign.vipPasscode.trim()
        : '';
    const [pinInput, setPinInput] = useState('');
    const [pinUnlocked, setPinUnlocked] = useState(false);
    const [pinError, setPinError] = useState(false);

    // Typography synced with Studio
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

    // Strict Demo vs Customer Data Boundary (ZERO demo leaks on customer cards!)
    const isDemo = isCatalogDemoCard(card, undefined, isPreview);
    const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Lê Minh Khang' : 'Chú Rể');
    const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Trần Thảo Nguyên' : 'Cô Dâu');
    const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Minh Khang' : 'Chú Rể');
    const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Thảo Nguyên' : 'Cô Dâu');
    const groomInitial = getInitial(groomShort, 'M');
    const brideInitial = getInitial(brideShort, 'T');
    const sealMonogram = `${groomInitial}·${brideInitial}`;

    // VIP personalized guest/group name (?khach= / ?nhom= on public view, vipGuestPreviewName only in Studio preview)
    const effectiveGuestName =
      (guestName || '').trim() ||
      (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');

    const featuredEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
    const ceremonyEvent = card.events?.[0] || featuredEvent;
    const banquetEvent =
      card.events && card.events.length > 1
        ? card.events[card.events.length - 1]
        : featuredEvent;
    const extraEvents = useMemo(
      () => (Array.isArray(card.events) && card.events.length > 2 ? card.events.slice(1, -1) : []),
      [card.events]
    );

    const dateParts = useMemo(() => {
      const fallbackYmd =
        parseVietnameseDateToYmd(featuredEvent?.date || '') ||
        parseVietnameseDateToYmd(card.weddingDateDisplay) ||
        '2027-05-16';
      const parsed = extractYmdHmFromIso(
        card.targetIsoDate,
        fallbackYmd,
        card.weddingTimeDisplay || '18:00'
      );
      const [yrNum, moNum, dyNum] = parsed.ymd.split('-').map((n) => parseInt(n, 10));
      const year = yrNum || 2027;
      const month = moNum || 5;
      const day = dyNum || 16;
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
        ymd: `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`,
        hm: parsed.hm || '18:00',
        dayPadded: String(day).padStart(2, '0'),
        monthPadded: String(month).padStart(2, '0'),
        weekday: weekdayNames[dt.getDay()] || 'Chủ Nhật',
        dotStamp: `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`,
      };
    }, [card.targetIsoDate, card.weddingDateDisplay, card.weddingTimeDisplay, featuredEvent?.date]);

    const calendarCells = useMemo(
      () => buildMonthGrid(dateParts.year, dateParts.month - 1),
      [dateParts.year, dateParts.month]
    );

    const ceremonyTitle =
      ceremonyEvent?.title?.trim() || (isDemo ? 'Lễ Thành Hôn & Gia Tiên' : 'Lễ Cưới');
    const ceremonyTime = ceremonyEvent?.time?.trim() || '15:00';
    const ceremonyVenue =
      ceremonyEvent?.venueName?.trim() || (isDemo ? 'Tư Gia Hai Bên Gia Đình' : '');
    const ceremonyAddress =
      ceremonyEvent?.address?.trim() ||
      (isDemo ? 'Phường Thảo Điền, TP. Thủ Đức, TP. Hồ Chí Minh' : '');
    const ceremonyMapHref = resolveSafeMapHref(
      ceremonyEvent?.mapUrl,
      ceremonyVenue,
      ceremonyAddress
    );

    const banquetTitle = banquetEvent?.title?.trim() || 'Tiệc Cưới';
    const banquetTime = banquetEvent?.time?.trim() || card.weddingTimeDisplay?.trim() || '18:00';
    const banquetVenue =
      banquetEvent?.venueName?.trim() || (isDemo ? 'The Reverie Garden — Sảnh Olive' : '');
    const banquetAddress =
      banquetEvent?.address?.trim() ||
      (isDemo ? '22–36 Nguyễn Huệ, Quận 1, TP. Hồ Chí Minh' : '');
    const banquetMapHref = resolveSafeMapHref(
      banquetEvent?.mapUrl,
      banquetVenue,
      banquetAddress
    );

    // Live Photos (no ghost demo stock photos when customer clears gallery!)
    const heroPhoto = card.heroPhotoUrl?.trim() || (isDemo ? DEMO_GALLERY[0] : '');

    const galleryEntries = useMemo(() => {
      const raw = Array.isArray(card.gallery) ? card.gallery : [];
      const userEntries: Array<{ url: string; rawIdx: number }> = [];
      raw.forEach((u, idx) => {
        if (typeof u === 'string' && u.trim().length > 0) {
          userEntries.push({ url: u.trim(), rawIdx: idx });
        }
      });
      if (userEntries.length > 0) return userEntries;
      return isDemo ? DEMO_GALLERY.map((url, idx) => ({ url, rawIdx: idx })) : [];
    }, [card.gallery, isDemo]);

    const galleryPhotos = useMemo(() => galleryEntries.map((e) => e.url), [galleryEntries]);

    // Live Groom & Bride Polaroid Portraits Inside Envelope:
    // - Always honor explicit custom groom/bride avatar uploads
    // - When customer replaces hero/gallery photos on 003 (which has no body avatar slots),
    //   automatically reflect their custom photos instead of staying stuck on stock avatars!
    const rawGroomAvatar = card.groom?.avatarUrl?.trim() || '';
    const rawBrideAvatar = card.bride?.avatarUrl?.trim() || '';
    const isStockGroomAvatar =
      !rawGroomAvatar ||
      rawGroomAvatar === '/images/vn-wedding/groom-vest-ivory.webp' ||
      rawGroomAvatar === '/images/vn-wedding/groom-vest-classic.webp';
    const isStockBrideAvatar =
      !rawBrideAvatar || rawBrideAvatar === '/images/vn-wedding/bride-gown-classic.webp';
    const hasCustomHeroPhoto = Boolean(heroPhoto && !DEMO_GALLERY.includes(heroPhoto));
    const customGalleryPhotos = galleryPhotos.filter((u) => !DEMO_GALLERY.includes(u));
    const hasCustomPhotos = hasCustomHeroPhoto || customGalleryPhotos.length > 0;

    const envelopeGroomPhoto =
      (!isStockGroomAvatar ? rawGroomAvatar : '') ||
      (hasCustomPhotos ? heroPhoto || customGalleryPhotos[0] : '') ||
      rawGroomAvatar ||
      heroPhoto ||
      galleryPhotos[0] ||
      (isDemo ? '/images/vn-wedding/groom-vest-ivory.webp' : '');
    const envelopeBridePhoto =
      (!isStockBrideAvatar ? rawBrideAvatar : '') ||
      (hasCustomPhotos
        ? customGalleryPhotos.find((u) => u !== envelopeGroomPhoto) ||
          customGalleryPhotos[0] ||
          heroPhoto
        : '') ||
      rawBrideAvatar ||
      galleryPhotos[1] ||
      galleryPhotos[0] ||
      heroPhoto ||
      (isDemo ? '/images/vn-wedding/bride-gown-classic.webp' : '');

    const lightboxPhotos = useMemo(() => {
      const list: string[] = [];
      if (heroPhoto) list.push(heroPhoto);
      for (const url of galleryPhotos) {
        if (!list.includes(url)) list.push(url);
      }
      return list;
    }, [heroPhoto, galleryPhotos]);

    const resolveFocalPosition = useCallback(
      (url: string, isHeroSlot = false) => {
        if (isHeroSlot) {
          const hp = card.customDesign?.heroImageFocalPoint;
          return hp ? `${hp.x}% ${hp.y}%` : '50% 22%';
        }
        const fp = card.customDesign?.galleryImageFocalPoints?.[url];
        return fp ? `${fp.x}% ${fp.y}%` : '50% 22%';
      },
      [card.customDesign?.galleryImageFocalPoints, card.customDesign?.heroImageFocalPoint]
    );

    // Dress Code synced with Studio VIP Dress Code panel
    const dressSwatches = useMemo(() => {
      const custom = card.customDesign?.vipDressCode?.colors;
      if (Array.isArray(custom) && custom.length > 0) {
        return custom.slice(0, 6);
      }
      return DEFAULT_OLIVE_DRESS_SWATCHES;
    }, [card.customDesign?.vipDressCode?.colors]);

    const dressCodeTitle =
      card.customDesign?.vipDressCode?.title?.trim() || 'Trang Phục Dự Tiệc';
    const dressCodeNote =
      card.customDesign?.vipDressCode?.note?.trim() ||
      'Chúng mình rất vinh hạnh nếu Quý khách lựa chọn trang phục lịch sự theo tông đen thanh lịch, xanh ô-liu, vàng champagne hoặc kem ngà.';

    // Live Countdown anchored strictly to Asia/Ho_Chi_Minh (+07:00)
    const [countdown, setCountdown] = useState({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      isPast: false,
    });

    useEffect(() => {
      const targetIsoVn = `${dateParts.ymd}T${dateParts.hm}:00+07:00`;
      const update = () => {
        const targetMs = Date.parse(targetIsoVn);
        const diff = targetMs - Date.now();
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
    }, [dateParts.ymd, dateParts.hm]);

    // Music Playback & Live Progress Bar (100% synced with Studio — ZERO duplicate music buttons!)
    const musicSpec = useMemo(() => resolveMusicPlaybackSpec(card.music), [card.music]);
    const [isMusicPlaying, setIsMusicPlaying] = useState(false);
    const [musicProgressRatio, setMusicProgressRatio] = useState(0);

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

    useEffect(() => {
      if (!isMusicPlaying) return;
      const timer = window.setInterval(() => {
        const { currentTime, duration } = musicPlayer.getPlaybackProgress();
        if (duration > 0) {
          setMusicProgressRatio(Math.min(1, Math.max(0, currentTime / duration)));
        } else {
          // Smooth indeterminate pulse progression for synth fallback
          setMusicProgressRatio((prev) => (prev >= 0.92 ? 0.15 : prev + 0.03));
        }
      }, 600);
      return () => window.clearInterval(timer);
    }, [isMusicPlaying]);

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

    const handleSeekRelative = (deltaSec: number) => {
      if (!isMusicPlaying) {
        startCardAudio();
        return;
      }
      const { currentTime, duration } = musicPlayer.getPlaybackProgress();
      if (duration > 0) {
        musicPlayer.seekTo(Math.max(0, Math.min(duration - 1, currentTime + deltaSec)));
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

    // ------------------------------------------------------------------------
    // GENTLE, UNHURRIED FLAT-LAY ENVELOPE OPENING (~3.58s, ZERO 3D, Reduced-Motion = 260ms)
    // ------------------------------------------------------------------------
    const handleOpenEnvelope = useCallback(() => {
      if (openPhase !== 'sealed') return;

      if (activePasscode && !pinUnlocked) {
        if (!constantTimePinMatch(pinInput, activePasscode)) {
          setPinError(true);
          return;
        }
        setPinUnlocked(true);
        setPinError(false);
      }

      // Start music synchronously inside user tap gesture (after PIN passes!)
      startCardAudio();

      if (reducedMotion) {
        setOpenPhase('dissolve');
        const tFast = window.setTimeout(() => {
          setOpenPhase('open');
          onEnvelopeOpenChange?.(true);
        }, 260);
        openTimersRef.current = [tFast];
        return;
      }

      // Beat 1 (0ms): Lift real champagne wax seal gently aside
      setOpenPhase('unseal');
      // Beat 2 (500ms): Unfold real cream-lined olive cotton V-flap in soft 2D flat-lay
      const t1 = window.setTimeout(() => setOpenPhase('unfold'), 500);
      // Beat 3 (1160ms): Glide Groom & Bride Polaroid prints + cotton letterpress slip unhurriedly out of pocket
      const t2 = window.setTimeout(() => setOpenPhase('emerge'), 1160);
      // Beat 4 (2820ms): After ~1.66s of calm visual enjoyment, cross-dissolve softly into main invitation sheet
      const t3 = window.setTimeout(() => setOpenPhase('dissolve'), 2820);
      // Beat 5 (3600ms): Unmount envelope overlay cleanly
      const t4 = window.setTimeout(() => {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
      }, 3600);
      openTimersRef.current = [t1, t2, t3, t4];
    }, [
      openPhase,
      activePasscode,
      pinUnlocked,
      pinInput,
      reducedMotion,
      startCardAudio,
      onEnvelopeOpenChange,
    ]);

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
      'olive-paper-editorial',
      card.slug,
      groomFull,
      groomShort,
      brideFull,
      brideShort,
      effectiveGuestName,
      card.weddingDateDisplay,
      card.weddingTimeDisplay,
      card.lunarDateDisplay,
      ceremonyVenue,
      banquetVenue,
      banquetAddress,
      card.loveStoryTitle,
      card.events?.length || 0,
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

    // RSVP & Wish State (useRef one-time seed so guest can freely backspace/edit name + 5s cooldown!)
    const [rsvpName, setRsvpName] = useState(effectiveGuestName);
    const seededGuestNameRef = useRef<string>(effectiveGuestName);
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
    const hasSubmittedRsvpRef = useRef(false);
    const lastSubmitAtRef = useRef(0);

    const handleSubmitRsvp = async (e: React.FormEvent) => {
      e.preventDefault();
      if (rsvpSubmitting) return;
      const cleanName = rsvpName.trim();
      if (!cleanName) {
        setRsvpError('Vui lòng nhập tên của bạn hoặc gia đình.');
        return;
      }
      if (
        hasSubmittedRsvpRef.current &&
        Date.now() - lastSubmitAtRef.current < 5000
      ) {
        setRsvpError('Bạn vừa gửi xác nhận, vui lòng đợi vài giây trước khi gửi lại.');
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
        hasSubmittedRsvpRef.current = true;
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
          title: `Lễ Cưới ${groomShort} & ${brideShort}`,
          targetIsoDate:
            card.targetIsoDate || `${dateParts.ymd}T${dateParts.hm}:00+07:00`,
          eventTime: banquetTime,
          venueName: banquetVenue,
          address: banquetAddress,
        },
        card.slug || 'olive-paper-editorial'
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

    const orderedSectionKeys = useMemo(() => {
      const customOrder = card.customDesign?.sectionOrder;
      if (!Array.isArray(customOrder) || customOrder.length === 0) {
        return DEFAULT_SECTION_ORDER;
      }
      const seen = new Set<CardSectionKey>();
      const result: CardSectionKey[] = [];
      for (const k of customOrder) {
        if (DEFAULT_SECTION_ORDER.includes(k) && !seen.has(k)) {
          seen.add(k);
          result.push(k);
        }
      }
      for (const k of DEFAULT_SECTION_ORDER) {
        if (!seen.has(k)) {
          seen.add(k);
          result.push(k);
        }
      }
      return result;
    }, [card.customDesign?.sectionOrder]);

    const renderSection = (key: CardSectionKey, label: string, content: React.ReactNode) => {
      if (hiddenSections.has(key) && !blockControls?.enabled) return null;
      return (
        <div
          key={key}
          data-card-section={key}
          className={hiddenSections.has(key) ? 'opacity-40' : undefined}
        >
          <InteractiveSectionBlock
            blockId={key}
            label={label}
            transform={card.customDesign?.sectionTransforms?.[key]}
            controls={blockControls}
          >
            {content}
          </InteractiveSectionBlock>
        </div>
      );
    };

    const hasGroomFamily = Boolean(
      card.groom?.fatherName?.trim() ||
        card.groom?.motherName?.trim() ||
        card.groom?.familyAddress?.trim()
    );
    const hasBrideFamily = Boolean(
      card.bride?.fatherName?.trim() ||
        card.bride?.motherName?.trim() ||
        card.bride?.familyAddress?.trim()
    );

    const heroQuote =
      card.loveStoryTitle?.trim() ||
      (isDemo ? 'Từ duyên lành gặp gỡ đến may mắn có nhau trọn đời' : '');

    // ------------------------------------------------------------------------
    // RENDER INDIVIDUAL BODY SECTIONS ON CONTINUOUS MATTE IVORY PAPER
    // ------------------------------------------------------------------------
    const renderSectionByKey = (sectionKey: CardSectionKey) => {
      switch (sectionKey) {
        case 'couple':
          return renderSection(
            'couple',
            'Lời Trân Trọng Kính Mời & Hai Bên Gia Đình',
            <PaperScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-5 text-center">
                {/* Optional Two-Family Parent Row Directly on Cotton Paper */}
                {(hasGroomFamily || hasBrideFamily) && (
                  <div className="mx-auto mb-6 grid max-w-[348px] grid-cols-2 gap-4 text-center text-[#2C2E24]">
                    <div className="min-w-0">
                      <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#6E774A]">
                        Nhà Trai
                      </p>
                      {card.groom?.fatherName?.trim() && (
                        <p
                          style={{ fontFamily: serifFont }}
                          className="mt-1 text-[13px] font-semibold leading-[1.4]"
                        >
                          {card.groom.fatherName}
                        </p>
                      )}
                      {card.groom?.motherName?.trim() && (
                        <p
                          style={{ fontFamily: serifFont }}
                          className="text-[13px] font-semibold leading-[1.4]"
                        >
                          {card.groom.motherName}
                        </p>
                      )}
                      {card.groom?.familyAddress?.trim() && (
                        <p className="mt-1 text-[10.5px] leading-[1.45] text-[#686B5B]">
                          {card.groom.familyAddress}
                        </p>
                      )}
                    </div>

                    <div className="min-w-0">
                      <p className="text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#6E774A]">
                        Nhà Gái
                      </p>
                      {card.bride?.fatherName?.trim() && (
                        <p
                          style={{ fontFamily: serifFont }}
                          className="mt-1 text-[13px] font-semibold leading-[1.4]"
                        >
                          {card.bride.fatherName}
                        </p>
                      )}
                      {card.bride?.motherName?.trim() && (
                        <p
                          style={{ fontFamily: serifFont }}
                          className="text-[13px] font-semibold leading-[1.4]"
                        >
                          {card.bride.motherName}
                        </p>
                      )}
                      {card.bride?.familyAddress?.trim() && (
                        <p className="mt-1 text-[10.5px] leading-[1.45] text-[#686B5B]">
                          {card.bride.familyAddress}
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Vintage Double-Hairline Letterpress Frame Printed Flat on Paper */}
                <div className="relative mx-auto max-w-[276px] px-6 py-8">
                  {/* Outer 1px olive hairline */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 border border-[#6E774A]/55"
                  />
                  {/* Inner scalloped-corner SVG hairline (transparent fill, zero box!) */}
                  <svg
                    viewBox="0 0 240 310"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[6px] h-[calc(100%-12px)] w-[calc(100%-12px)] bg-transparent text-[#848C61]"
                  >
                    <path
                      d="M16 1H224A15 15 0 0 0 239 16V294A15 15 0 0 0 224 309H16A15 15 0 0 0 1 294V16A15 15 0 0 0 16 1Z"
                      stroke="currentColor"
                      strokeWidth="1.05"
                    />
                    <path
                      d="M20 5H220A15 15 0 0 0 235 20V290A15 15 0 0 0 220 305H20A15 15 0 0 0 5 290V20A15 15 0 0 0 20 5Z"
                      stroke="#B89B5E"
                      strokeOpacity="0.65"
                      strokeWidth="0.75"
                    />
                  </svg>

                  <p
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 text-[12px] italic leading-[1.45] text-[#45483A]"
                  >
                    Trân trọng kính mời
                  </p>
                  {effectiveGuestName && (
                    <p
                      style={{ fontFamily: serifFont }}
                      className="relative z-10 mt-1 text-[15px] font-semibold leading-[1.4] text-[#5C653C]"
                    >
                      {effectiveGuestName}
                    </p>
                  )}
                  <p
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 mt-0.5 text-[11.5px] italic leading-[1.45] text-[#555849]"
                  >
                    tới dự buổi lễ thành hôn của hai chúng tôi
                  </p>

                  <div className="relative z-10 my-5 space-y-1 text-[#2C2E24]">
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="py-0.5 text-[33px] leading-[1.32]"
                    >
                      {groomFull}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-[16px] italic text-[#6E774A]"
                    >
                      &amp;
                    </p>
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="py-0.5 text-[33px] leading-[1.32]"
                    >
                      {brideFull}
                    </p>
                  </div>

                  <p
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 text-[13px] font-semibold tracking-[0.18em] text-[#2C2E24]"
                  >
                    {dateParts.dotStamp}
                  </p>
                  {card.lunarDateDisplay?.trim() && (
                    <p className="relative z-10 mt-1 text-[10.5px] leading-[1.4] text-[#6E7160]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}
                </div>
              </section>
            </PaperScrollReveal>
          );

        case 'events':
          return renderSection(
            'events',
            'Lễ Thành Hôn & Tiệc Cưới Chung Vui',
            <PaperScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 py-6">
                {/* 1. CEREMONY: REAL PHOTOGRAPHED MATTE OLIVE ENVELOPE + CHAMPAGNE WAX SEAL + PAPER SLIP */}
                <div className="relative mx-auto max-w-[356px] pt-16">
                  {/* Real Studio-Photographed Matte Olive Cotton Sealed Envelope Backing */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute left-0 top-0 w-[216px]"
                  >
                    <div className="relative aspect-[656/472] w-full drop-shadow-[0_14px_24px_rgba(38,44,24,0.28)]">
                      <img
                        src={OLIVE_ENV_CLOSED_IMG}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="h-full w-full object-contain"
                      />
                      <img
                        src={CHAMPAGNE_WAX_SEAL_IMG}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        draggable={false}
                        className="absolute left-1/2 top-[67%] h-11 w-11 -translate-x-1/2 -translate-y-1/2 object-contain drop-shadow-[0_5px_10px_rgba(38,30,14,0.34)]"
                      />
                    </div>
                  </div>

                  {/* Flat Ceremony Paper Note Overlapping Envelope */}
                  <div className="relative z-10 ml-auto w-[86%] bg-[#FCFBF7] px-5 py-6 text-center shadow-[0_18px_36px_-18px_rgba(44,46,36,0.22)]">
                    <h2
                      style={{ fontFamily: serifFont }}
                      className="text-[14px] font-semibold uppercase leading-[1.4] tracking-[0.16em] text-[#2C2E24]"
                    >
                      {ceremonyTitle}
                    </h2>

                    {ceremonyVenue && (
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-1.5 text-[13.5px] font-medium leading-[1.4] text-[#4A4D3E]"
                      >
                        {ceremonyVenue}
                      </p>
                    )}

                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1 text-[14px] font-semibold tracking-[0.08em] text-[#2C2E24]"
                    >
                      {ceremonyTime} · {dateParts.dotStamp}
                    </p>

                    {ceremonyAddress && (
                      <p className="mx-auto mt-1 max-w-[240px] text-[11px] leading-[1.45] text-[#66695A]">
                        {ceremonyAddress}
                      </p>
                    )}

                    <div className="my-3 flex justify-center text-[#6E774A]">
                      <OliveEditorialIcon kind="ceremonyChapel" className="h-11 w-14" />
                    </div>

                    {ceremonyMapHref && (
                      <a
                        href={ceremonyMapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[30px] cursor-pointer items-center justify-center rounded-full border border-[#5C653C]/70 px-4 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#2C2E24] transition hover:bg-[#6E774A] hover:text-[#FAF7F2]"
                      >
                        Xem chỉ đường
                      </a>
                    )}
                  </div>
                </div>

                {/* 2. RECEPTION: SIGNATURE MATTE OLIVE MEDALLION + OVERLAPPING POLAROID PREVIEW */}
                <div className="relative mx-auto mt-9 flex max-w-[356px] flex-col items-center">
                  <div
                    style={{
                      background:
                        'radial-gradient(circle at 35% 28%, #858E62 0%, #6E774A 68%, #5F683E 100%)',
                    }}
                    className="relative flex min-h-[252px] w-[252px] flex-col items-center justify-center rounded-full px-6 py-6 text-center text-[#FAF7F2] shadow-[0_20px_38px_-18px_rgba(52,58,34,0.42)]"
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[7px] rounded-full border border-[#FAF7F2]/30"
                    />

                    <p
                      style={{ fontFamily: serifFont }}
                      className="relative z-10 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#FAF7F2]"
                    >
                      {banquetTitle}
                    </p>

                    {banquetVenue && (
                      <p
                        style={{ fontFamily: serifFont }}
                        className="relative z-10 mt-1.5 line-clamp-2 text-[12px] uppercase leading-[1.38] tracking-[0.1em] text-[#F2EEE4]"
                      >
                        {banquetVenue}
                      </p>
                    )}

                    <p
                      style={{ fontFamily: serifFont }}
                      className="relative z-10 mt-1 text-[16px] font-semibold tracking-[0.06em] text-white"
                    >
                      {banquetTime}
                    </p>

                    <div className="relative z-10 my-2.5 flex justify-center text-[#FAF7F2]/92">
                      <OliveEditorialIcon kind="receptionArch" className="h-11 w-16" />
                    </div>

                    {banquetMapHref && (
                      <a
                        href={banquetMapHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="relative z-10 inline-flex min-h-[28px] cursor-pointer items-center justify-center rounded-full border border-[#FAF7F2]/75 px-4 py-1 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#FAF7F2] transition hover:bg-[#FAF7F2] hover:text-[#5C653C]"
                      >
                        Xem chỉ đường
                      </a>
                    )}
                  </div>

                  {banquetAddress && (
                    <p className="mx-auto mt-3 max-w-[290px] text-center text-[11.5px] leading-[1.5] text-[#535646]">
                      {banquetAddress}
                    </p>
                  )}

                  <button
                    type="button"
                    onClick={handleAddCalendar}
                    className="mt-2 inline-flex cursor-pointer items-center gap-1.5 border-b border-[#6E774A]/60 pb-0.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#5C653C] transition hover:text-[#2C2E24]"
                  >
                    <span>Lưu ngày cưới vào lịch (.ics)</span>
                  </button>
                </div>

                {/* Extra Studio Events (if user added >2 events) */}
                {extraEvents.length > 0 && (
                  <div className="mx-auto mt-6 max-w-[330px] space-y-4 border-t border-[#6E774A]/25 pt-5 text-center">
                    {extraEvents.map((ev) => {
                      const mapHref = resolveSafeMapHref(ev.mapUrl, ev.venueName, ev.address);
                      return (
                        <div key={ev.id} className="space-y-1">
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[13px] font-semibold uppercase tracking-[0.16em] text-[#2C2E24]"
                          >
                            {ev.title} · {ev.time}
                          </p>
                          {ev.venueName && (
                            <p className="text-[12px] font-medium text-[#4A4D3E]">{ev.venueName}</p>
                          )}
                          {ev.address && (
                            <p className="text-[11px] leading-[1.45] text-[#66695A]">{ev.address}</p>
                          )}
                          {mapHref && (
                            <a
                              href={mapHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex rounded-full border border-[#6E774A]/60 px-3.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#5C653C]"
                            >
                              Xem chỉ đường
                            </a>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </PaperScrollReveal>
          );

        case 'gallery': {
          if (galleryEntries.length === 0 && !isEditing) return null;
          const polaroidEntries = galleryEntries.slice(0, 4);
          const showExtendedCarousel =
            Boolean(card.customDesign?.galleryStyle) || galleryEntries.length > 4;

          return renderSection(
            'gallery',
            'Album Ảnh Cưới Polaroid',
            <PaperScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-5 py-5">
                <div className="mb-4 flex flex-col items-center text-center">
                  <OliveEditorialIcon
                    kind="oliveDivider"
                    className="h-3.5 w-40 text-[#6E774A]"
                  />
                  <h2
                    style={{ fontFamily: serifFont }}
                    className="mt-2 text-[14px] font-semibold uppercase tracking-[0.22em] text-[#2C2E24]"
                  >
                    Khoảnh Khắc Chung Đôi
                  </h2>
                </div>

                {/* Tilted Editorial Polaroid Prints Resting Directly on Paper */}
                {polaroidEntries.length > 0 && (
                  <div className="mx-auto grid max-w-[356px] grid-cols-2 gap-4 pt-1">
                    {polaroidEntries.map((entry, idx) => {
                      const tiltAngles = ['-3.2deg', '3.4deg', '2.4deg', '-2.8deg'];
                      const caption =
                        idx % 2 === 0
                          ? `${groomShort} & ${brideShort}`
                          : dateParts.dotStamp;
                      return (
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
                              const lb = lightboxPhotos.indexOf(entry.url);
                              setLightboxIdx(lb >= 0 ? lb : 0);
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              if (isEditing && onSelectImageAsset) {
                                onSelectImageAsset(`gallery:${entry.rawIdx}`);
                              } else {
                                const lb = lightboxPhotos.indexOf(entry.url);
                                setLightboxIdx(lb >= 0 ? lb : 0);
                              }
                            }
                          }}
                          style={{
                            transform: `rotate(${tiltAngles[idx % tiltAngles.length]})`,
                          }}
                          className={`group relative cursor-pointer bg-[#FFFDF9] p-2 pb-5 shadow-[0_16px_32px_-16px_rgba(38,42,28,0.32)] transition duration-300 hover:z-20 hover:scale-[1.02] ${
                            idx % 2 === 1 ? 'mt-5' : ''
                          }`}
                        >
                          <div className="aspect-square w-full overflow-hidden bg-[#ECE9DF]">
                            <img
                              src={entry.url}
                              alt={`Ảnh cưới ${idx + 1} ${groomShort} & ${brideShort}`}
                              loading="lazy"
                              decoding="async"
                              style={{
                                objectPosition: resolveFocalPosition(entry.url, false),
                              }}
                              className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                            />
                          </div>
                          <p
                            style={{ fontFamily: serifFont }}
                            className="mt-2.5 text-center text-[10px] uppercase leading-[1.35] tracking-[0.14em] text-[#555849]"
                          >
                            {caption}
                          </p>
                          {isEditing && onSelectImageAsset && (
                            <span
                              data-studio-chrome="true"
                              className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9px] font-semibold text-white"
                            >
                              <Camera className="h-2.5 w-2.5" /> Ảnh {idx + 1}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Full Studio-Synced 3D/Editorial Gallery Carousel when user picks custom album style or >4 photos */}
                {showExtendedCarousel && galleryPhotos.length > 0 && (
                  <div className="mx-auto mt-7 max-w-[356px]">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-phong-bi-o-liu-giay-kem-editorial"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(
                        card.themeId,
                        'vn-phong-bi-o-liu-giay-kem-editorial'
                      )}
                      isPreview={isPreview}
                      isMobileFrame
                      pauseAutoPlay={lightboxIdx !== null || !isOpen}
                      onSelectPhoto={(idx) => {
                        const entry = galleryEntries[idx];
                        if (isEditing && onSelectImageAsset && entry) {
                          onSelectImageAsset(`gallery:${entry.rawIdx}`);
                        } else if (entry) {
                          const lb = lightboxPhotos.indexOf(entry.url);
                          setLightboxIdx(lb >= 0 ? lb : 0);
                        }
                      }}
                    />
                  </div>
                )}
              </section>
            </PaperScrollReveal>
          );
        }

        case 'story': {
          const storyBody =
            card.loveStoryText?.trim() ||
            (isDemo
              ? 'Giữa nhịp sống vội vã, chúng mình tìm thấy ở nhau sự bình yên dịu dàng nhất. Hôm nay, trên trang giấy nhỏ màu nắng ấm, chúng mình mong được đón bạn tới nâng ly chúc phúc cho chương mới trọn vẹn yêu thương.'
              : '');

          return renderSection(
            'story',
            'Chuyện Tình Yêu, Video VIP & Quy Định Trang Phục',
            <PaperScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-5">
                {/* Love Story Narrative + Optional VIP Video */}
                {(storyBody || vipVideoEmbed) && (
                  <div className="mb-8 text-center">
                    <div className="flex justify-center text-[#6E774A]">
                      <OliveEditorialIcon kind="champagneFlutes" className="h-7 w-7" />
                    </div>
                    {storyBody && (
                      <p className="mx-auto mt-3 max-w-[324px] text-pretty text-[12.5px] leading-[1.75] text-[#45483A]">
                        {storyBody}
                      </p>
                    )}

                    {vipVideoEmbed && (
                      <div className="mx-auto mt-5 aspect-video max-w-[336px] overflow-hidden rounded-xl shadow-[0_16px_32px_-16px_rgba(44,46,36,0.28)]">
                        <iframe
                          src={vipVideoEmbed}
                          title="Video Pre-Wedding"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          className="h-full w-full border-0"
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* EDITORIAL DRESS CODE: SCALLOPED OLIVE BADGE + FRAMELESS INLINE SVG ATTIRE SILHOUETTE */}
                <div className="mx-auto max-w-[352px] pt-1">
                  <div className="grid grid-cols-12 items-center gap-3">
                    <div className="col-span-7 text-center">
                      <h3
                        style={{ fontFamily: serifFont }}
                        className="text-[13px] font-semibold uppercase leading-[1.4] tracking-[0.16em] text-[#2C2E24]"
                      >
                        {dressCodeTitle}
                      </h3>
                      <p className="mt-2 text-[11px] leading-[1.58] text-[#4E5142]">
                        {dressCodeNote}
                      </p>

                      {/* Color Swatch Dots */}
                      <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                        {dressSwatches.map((hex, i) => (
                          <span
                            key={`${hex}-${i}`}
                            title={hex}
                            style={{ backgroundColor: hex }}
                            className="h-5 w-5 rounded-full border border-[#2C2E24]/20 shadow-2xs"
                          />
                        ))}
                      </div>

                      {/* Scalloped-Edge Matte Olive "Dress code" Crest */}
                      <div className="mt-4 inline-flex items-center justify-center">
                        <div className="relative flex h-[62px] w-[114px] items-center justify-center">
                          <svg
                            viewBox="0 0 120 66"
                            fill="none"
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 h-full w-full bg-transparent"
                          >
                            <path
                              d="M22 4C28 1 36 1 42 4C48 1 72 1 78 4C84 1 92 1 98 4C109 8 116 18 116 33C116 48 109 58 98 62C92 65 84 65 78 62C72 65 48 65 42 62C36 65 28 65 22 62C11 58 4 48 4 33C4 18 11 8 22 4Z"
                              fill="#848C61"
                            />
                            <path
                              d="M24 8C30 5.5 36 5.5 42 8C48 5.5 72 5.5 78 8C84 5.5 90 5.5 96 8C105 11.5 111 20 111 33C111 46 105 54.5 96 58C90 60.5 84 60.5 78 58C72 60.5 48 60.5 42 58C36 60.5 30 60.5 24 58C15 54.5 9 46 9 33C9 20 15 11.5 24 8Z"
                              stroke="#FAF7F2"
                              strokeOpacity="0.6"
                              strokeWidth="1"
                            />
                          </svg>
                          <span
                            style={{ fontFamily: scriptFont }}
                            className="relative z-10 py-0.5 text-[22px] leading-[1.15] text-[#FAF7F2]"
                          >
                            Dress code
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Pure Inline <svg> Groom & Bride Evening Attire Illustration (100% Frameless!) */}
                    <div className="col-span-5 flex items-center justify-center text-[#2C2E24]">
                      <OliveEditorialIcon
                        kind="dressCodeAttire"
                        className="h-[146px] w-[110px]"
                      />
                    </div>
                  </div>
                </div>
              </section>
            </PaperScrollReveal>
          );
        }

        case 'countdown':
          return renderSection(
            'countdown',
            'Đếm Ngược & Lịch Tháng Không Khung',
            <PaperScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-6 text-center">
                <p
                  style={{ fontFamily: scriptFont }}
                  className="py-1 text-[30px] leading-[1.35] text-[#2C2E24]"
                >
                  Đếm ngược tới ngày chung đôi
                </p>

                {/* Large Editorial Serif Numerals Directly on Paper (Zero Boxes!) */}
                <div className="mx-auto mt-2 flex max-w-[336px] items-baseline justify-center gap-2 text-[#2C2E24] sm:gap-3">
                  {[
                    { value: countdown.days, label: 'NGÀY' },
                    { value: String(countdown.hours).padStart(2, '0'), label: 'GIỜ' },
                    { value: String(countdown.minutes).padStart(2, '0'), label: 'PHÚT' },
                    { value: String(countdown.seconds).padStart(2, '0'), label: 'GIÂY' },
                  ].map((unit, idx) => (
                    <React.Fragment key={unit.label}>
                      {idx > 0 && (
                        <span
                          style={{ fontFamily: serifFont }}
                          className="-translate-y-3 text-[28px] font-light text-[#6E774A]"
                        >
                          :
                        </span>
                      )}
                      <div className="flex min-w-[56px] flex-col items-center">
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-[36px] font-normal leading-[1.15] tabular-nums tracking-tight sm:text-[40px]"
                        >
                          {unit.value}
                        </span>
                        <span className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#5C653C]">
                          {unit.label}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                {/* Frameless Monthly Calendar Printed Directly on Cotton Paper */}
                <div className="mx-auto mt-7 max-w-[296px] pt-2">
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[13px] font-semibold uppercase tracking-[0.24em] text-[#5C653C]"
                  >
                    Tháng {dateParts.monthPadded} · {dateParts.year}
                  </p>

                  <div className="mt-3 grid grid-cols-7 gap-y-1.5 text-center text-[10px] font-semibold tracking-[0.12em] text-[#7A7D6C]">
                    {WEEKDAYS_VI.map((wd) => (
                      <span key={wd}>{wd}</span>
                    ))}
                  </div>

                  <div className="mt-2 grid grid-cols-7 gap-y-1 text-center">
                    {calendarCells.map((dayNum, idx) => {
                      if (!dayNum) {
                        return <span key={`empty-${idx}`} className="h-8" />;
                      }
                      const isWeddingDay = dayNum === dateParts.day;
                      const isClickable = Boolean(isEditing && onCalendarDateChange);
                      return (
                        <button
                          key={`day-${dayNum}`}
                          type="button"
                          disabled={!isClickable}
                          onClick={() => {
                            if (!isClickable || !onCalendarDateChange) return;
                            onCalendarDateChange({
                              year: dateParts.year,
                              month: dateParts.month,
                              day: dayNum,
                            });
                          }}
                          className={`relative mx-auto flex h-8 w-8 items-center justify-center text-[12px] tabular-nums ${
                            isClickable ? 'cursor-pointer hover:text-[#5C653C]' : 'cursor-default'
                          } ${
                            isWeddingDay
                              ? 'font-bold text-[#2C2E24]'
                              : 'font-normal text-[#4E5142]'
                          }`}
                        >
                          {isWeddingDay && (
                            <svg
                              viewBox="0 0 36 36"
                              fill="none"
                              aria-hidden="true"
                              className="pointer-events-none absolute inset-0 h-full w-full bg-transparent text-[#6E774A]"
                            >
                              <circle
                                cx="18"
                                cy="18"
                                r="14.5"
                                stroke="currentColor"
                                strokeWidth="1.4"
                              />
                              <circle
                                cx="18"
                                cy="3.5"
                                r="1.8"
                                fill="#B89B5E"
                              />
                            </svg>
                          )}
                          <span className="relative z-10">{dayNum}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </section>
            </PaperScrollReveal>
          );

        case 'rsvp':
          return renderSection(
            'rsvp',
            'Xác Nhận Tham Dự & Sổ Lưu Bút',
            <PaperScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section ref={rsvpSectionRef} className="relative px-5 py-6">
                {/* BOTTOM REAL PHOTOGRAPHED OPEN OLIVE COTTON ENVELOPE WITH RISING COTTON RSVP SHEET */}
                <div className="relative mx-auto max-w-[344px] pt-16">
                  {/* Back Cream-Lined Open Olive Cotton Top Flap */}
                  <img
                    src={OLIVE_CREAM_OPEN_FLAP_IMG}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    decoding="async"
                    draggable={false}
                    className="pointer-events-none absolute inset-x-3 top-0 z-[5] w-[calc(100%-24px)] object-contain drop-shadow-[0_-6px_14px_rgba(38,44,24,0.12)]"
                  />

                  {/* Rising Flat White-Ivory RSVP Card Inside Real Olive Cotton Pocket */}
                  <div className="relative z-10 mx-auto w-[84%] rounded-[2px] border border-[#E6DFCF] bg-[#FFFDF9] px-5 pb-12 pt-6 text-center shadow-[0_16px_34px_-16px_rgba(38,42,28,0.28)]">
                    <h2
                      style={{ fontFamily: serifFont }}
                      className="text-[16px] font-semibold uppercase leading-[1.35] tracking-[0.16em] text-[#2C2E24]"
                    >
                      Xác Nhận Tham Dự
                    </h2>
                    <p className="mt-1.5 text-[11px] leading-[1.5] text-[#555849]">
                      Sự hiện diện của bạn là niềm hạnh phúc lớn nhất của chúng mình. Vui lòng xác nhận để gia đình chu đáo đón tiếp.
                    </p>

                    {rsvpDone ? (
                      <div className="mt-4 py-3 text-center">
                        <CheckCircle2 className="mx-auto h-7 w-7 text-[#6E774A]" />
                        <p
                          style={{ fontFamily: serifFont }}
                          className="mt-2 text-[15px] font-semibold text-[#2C2E24]"
                        >
                          Cảm ơn bạn đã gửi lời xác nhận!
                        </p>
                        <button
                          type="button"
                          onClick={() => setRsvpDone(false)}
                          className="mt-2 cursor-pointer text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6E774A] underline underline-offset-4"
                        >
                          Cập nhật thông tin
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitRsvp} className="mt-4 space-y-3 text-left">
                        <div>
                          <input
                            type="text"
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Tên của bạn hoặc gia đình *"
                            maxLength={100}
                            className="w-full border-b border-[#6E774A]/45 bg-transparent px-1 py-1.5 text-[12.5px] text-[#2C2E24] outline-none transition placeholder:text-[#8B8E7E] focus:border-[#5C653C]"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2 pt-0.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setRsvpStatus('attending')}
                            className={`min-h-[32px] cursor-pointer rounded-full border px-2.5 py-1 font-semibold transition ${
                              rsvpStatus === 'attending'
                                ? 'border-[#6E774A] bg-[#6E774A] text-[#FAF7F2]'
                                : 'border-[#6E774A]/40 bg-transparent text-[#4E5142]'
                            }`}
                          >
                            Sẽ tham dự
                          </button>
                          <button
                            type="button"
                            onClick={() => setRsvpStatus('declined')}
                            className={`min-h-[32px] cursor-pointer rounded-full border px-2.5 py-1 font-semibold transition ${
                              rsvpStatus === 'declined'
                                ? 'border-[#5C653C] bg-[#5C653C] text-[#FAF7F2]'
                                : 'border-[#6E774A]/40 bg-transparent text-[#4E5142]'
                            }`}
                          >
                            Xin hẹn dịp khác
                          </button>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                          <select
                            aria-label="Khách nhà trai hoặc nhà gái"
                            value={rsvpSide}
                            onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                            className="border-b border-[#6E774A]/40 bg-transparent py-1.5 text-[#2C2E24] outline-none"
                          >
                            <option value="groom">Khách Nhà Trai</option>
                            <option value="bride">Khách Nhà Gái</option>
                          </select>

                          {rsvpStatus === 'attending' && (
                            <select
                              aria-label="Số người tham dự"
                              value={rsvpCount}
                              onChange={(e) => setRsvpCount(Number(e.target.value) || 1)}
                              className="border-b border-[#6E774A]/40 bg-transparent py-1.5 text-[#2C2E24] outline-none"
                            >
                              {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n} value={n}>
                                  Đi {n} người
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        <div>
                          <textarea
                            rows={2}
                            value={rsvpMessage}
                            onChange={(e) => setRsvpMessage(e.target.value)}
                            placeholder="Gửi lời chúc tốt đẹp tới cô dâu chú rể..."
                            maxLength={500}
                            className="w-full resize-none border-b border-[#6E774A]/45 bg-transparent px-1 py-1.5 text-[12px] leading-[1.45] text-[#2C2E24] outline-none transition placeholder:text-[#8B8E7E] focus:border-[#5C653C]"
                          />
                        </div>

                        {rsvpError && (
                          <p className="text-center text-[11px] font-medium text-[#8B2635]">
                            {rsvpError}
                          </p>
                        )}

                        <div className="pt-1 text-center">
                          <button
                            type="submit"
                            disabled={rsvpSubmitting}
                            className="inline-flex min-h-[36px] cursor-pointer items-center justify-center rounded-full border border-[#5C653C] bg-[#FAF7F2] px-7 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#2C2E24] transition hover:bg-[#6E774A] hover:text-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-55"
                          >
                            {rsvpSubmitting ? 'Đang gửi...' : 'Gửi xác nhận'}
                          </button>
                        </div>
                      </form>
                    )}
                  </div>

                  {/* Real Photographed Matte Olive Cotton Front Pocket Overlapping Bottom of RSVP Sheet */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none relative z-20 mx-3 -mt-20 aspect-[656/472] w-[calc(100%-24px)] drop-shadow-[0_18px_30px_rgba(34,40,22,0.34)]"
                  >
                    <img
                      src={OLIVE_ENV_POCKET_IMG}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      draggable={false}
                      className="h-full w-full object-contain"
                    />
                  </div>
                </div>

                {/* Frameless Guestbook Wishes Stream Directly on Cotton Paper */}
                {wishes.length > 0 && (
                  <div className="mx-auto mt-8 max-w-[332px] space-y-3.5 pt-2">
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-center text-[12px] font-semibold uppercase tracking-[0.22em] text-[#5C653C]"
                    >
                      Sổ Lưu Bút ({wishes.length})
                    </p>
                    <div className="max-h-[250px] divide-y divide-[#6E774A]/20 overflow-y-auto pr-1">
                      {wishes.slice(0, 20).map((w) => (
                        <div key={w.id} className="py-2.5 text-left">
                          <div className="flex items-baseline justify-between gap-2">
                            <span
                              style={{ fontFamily: serifFont }}
                              className="text-[13.5px] font-semibold text-[#2C2E24]"
                            >
                              {w.authorName}
                            </span>
                            <span className="shrink-0 text-[9.5px] text-[#7B7E6E]">
                              {formatRelativeDateVi(w.createdAt)}
                            </span>
                          </div>
                          <p className="mt-0.5 text-[12px] leading-[1.55] text-[#4A4D3E]">
                            {w.message}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </section>
            </PaperScrollReveal>
          );

        case 'gift':
          return renderSection(
            'gift',
            'Hộp Mừng Cưới VietQR',
            <PaperScrollReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-5 text-center">
                <div className="flex justify-center text-[#6E774A]">
                  <OliveEditorialIcon kind="giftEnvelope" className="h-9 w-12" />
                </div>
                <h2
                  style={{ fontFamily: serifFont }}
                  className="mt-2 text-[14px] font-semibold uppercase tracking-[0.2em] text-[#2C2E24]"
                >
                  Hộp Quà Mừng Cưới
                </h2>
                <p className="mx-auto mt-1 max-w-[280px] text-[11.5px] leading-[1.55] text-[#555849]">
                  Gửi lời chúc phúc và quà mừng trực tuyến tới hai bên gia đình qua mã VietQR.
                </p>
                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="mt-3.5 inline-flex min-h-[38px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#6E774A] bg-transparent px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#2C2E24] transition hover:bg-[#6E774A] hover:text-[#FAF7F2]"
                >
                  <span>Mở Hộp Mừng Cưới</span>
                </button>
              </section>
            </PaperScrollReveal>
          );
      }
    };

    return (
      <div
        className={`relative w-full ${
          isMobileFrame ? 'min-h-full' : 'min-h-[100dvh]'
        } bg-[#E5E5DB] text-[#2C2E24]`}
      >
        {/* ====================================================================
            UNIFIED CONTINUOUS MATTE IVORY COTTON SHEET (MAX 440PX MOBILE COLUMN)
           ==================================================================== */}
        <div
          ref={rootRef}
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
            fontSize: `${fontScale * 100}%`,
            background: 'linear-gradient(180deg, #FAF7F2 0%, #F7F3EC 52%, #F5F1E9 100%)',
          }}
          className={`relative mx-auto w-full max-w-[440px] overflow-x-hidden ${
            isMobileFrame ? 'min-h-[640px]' : 'min-h-[100dvh]'
          } shadow-[0_24px_60px_-24px_rgba(38,42,28,0.28)]`}
        >
          {/* Continuous Subtle Cotton Paper Fiber Grain (opacity 0.05, pointer-events: none) */}
          <div
            aria-hidden="true"
            style={{
              backgroundImage: COTTON_PAPER_NOISE_DATA_URI,
              backgroundRepeat: 'repeat',
              opacity: 0.055,
            }}
            className="pointer-events-none absolute inset-0 z-[1]"
          />

          <style>{OLIVE_ENVELOPE_KEYFRAMES}</style>

          {/* Universal Studio Direct Text Editing & Guest Override Layer */}
          <UniversalTextEditLayer
            rootRef={rootRef}
            controls={resolvedSubControls}
            syncKey={autoTextSyncKey}
          />

          {/* ==================================================================
              PHOTOREALISTIC FLAT-LAY HANDMADE OLIVE COTTON ENVELOPE STAGE (~3.58s)
              - 100% real studio-photographed olive cotton paper & antique champagne wax seal
              - Zero CSS 3D perspective/rotateX geometric polygons!
              - Gentle, unhurried 5-beat choreography: unseal -> 2D cream-lined flap unfold
                -> Groom & Bride Polaroid portraits + cotton letterpress slip glide out -> soft dissolve
             ================================================================== */}
          {!isOpen && (
            <div
              role="region"
              aria-label="Mở phong bì thiệp cưới"
              style={{
                background: 'linear-gradient(180deg, #FAF7F2 0%, #F7F3EC 52%, #F4EFE6 100%)',
                opacity: isDissolving ? 0 : 1,
                transform:
                  isDissolving && !reducedMotion
                    ? 'translate3d(0, -8px, 0) scale(1.012)'
                    : 'translate3d(0, 0, 0) scale(1)',
                transition: reducedMotion
                  ? 'opacity 260ms ease-out'
                  : 'opacity 780ms cubic-bezier(0.22, 1, 0.36, 1), transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`${
                isMobileFrame ? 'absolute' : 'fixed'
              } inset-0 z-50 mx-auto flex h-full w-full ${
                isMobileFrame ? 'max-w-full' : 'max-w-[440px]'
              } flex-col items-center justify-between overflow-hidden px-5 pb-[max(1.6rem,env(safe-area-inset-bottom))] pt-[max(1.8rem,env(safe-area-inset-top))]`}
            >
              {/* Subtle Cotton Paper Fiber Grain & Soft Sunlight Vignette */}
              <div
                aria-hidden="true"
                style={{
                  backgroundImage: COTTON_PAPER_NOISE_DATA_URI,
                  backgroundRepeat: 'repeat',
                  opacity: 0.055,
                }}
                className="pointer-events-none absolute inset-0"
              />
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(ellipse 86% 64% at 50% 48%, rgba(255,253,248,0.72) 0%, rgba(238,233,220,0.28) 62%, rgba(219,216,198,0.34) 100%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Delicate Ambient Warm Sunlight & Olive Paper Dust */}
              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                >
                  {AMBIENT_PAPER_DUST.map((d, idx) => (
                    <span
                      key={idx}
                      style={{
                        left: d.left,
                        top: d.top,
                        width: `${d.size}px`,
                        height: `${d.size}px`,
                        backgroundColor: idx % 2 === 0 ? '#848C61' : '#C9B17E',
                        animation: `opeAmbientDust ${d.dur}s ease-in-out ${d.delay}s infinite`,
                      }}
                      className="absolute rounded-full"
                    />
                  ))}
                </div>
              )}

              {/* TOP EDITORIAL COUPLE HEADER ABOVE ENVELOPE */}
              <div
                style={{
                  opacity: isDissolving ? 0 : 1,
                  transform: isUnfolded ? 'translate3d(0, -6px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 480ms ease, transform 860ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative z-20 flex w-full flex-col items-center text-center"
              >
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#6E774A]">
                  THIỆP MỜI LỄ CƯỚI
                </p>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 py-0.5 text-[clamp(31px,8.2vw,39px)] leading-[1.24] text-[#2C2E24]"
                >
                  <SmartCoupleNames
                    left={groomShort}
                    sep={<span className="text-[0.74em] text-[#6E774A]">&amp;</span>}
                    right={brideShort}
                  />
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-0.5 text-[11.5px] font-medium tracking-[0.26em] text-[#626554]"
                >
                  {dateParts.dotStamp}
                </p>
              </div>

              {/* CENTERPIECE: REAL PHOTOGRAPHED HANDMADE OLIVE COTTON ENVELOPE (656x816 STAGE, ZERO 3D!) */}
              <div
                role="button"
                tabIndex={0}
                aria-label="Chạm dấu sáp vàng đồng để mở phong bì thiệp cưới"
                onClick={handleOpenEnvelope}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenEnvelope();
                  }
                }}
                className="group relative z-20 my-auto flex w-full max-w-[330px] cursor-pointer items-center justify-center select-none focus:outline-none"
              >
                <div
                  style={{
                    transform: isEmerging
                      ? 'translate3d(0, 14px, 0)'
                      : isUnfolded
                        ? 'translate3d(0, 6px, 0)'
                        : 'translate3d(0, -18px, 0)',
                    transition: reducedMotion
                      ? 'none'
                      : 'transform 1150ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="relative aspect-[656/816] w-full"
                >
                  {/* Natural Tabletop Contact Shadow Under Lower Rectangular Envelope Body */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[4%] bottom-[2%] top-[44%] rounded-[10px] bg-[#2D311E]/22 blur-[15px]"
                  />

                  {/* LAYER 1 (z-10, bottom 57.84%): Real Photographed Olive Cotton Back + Warm Cream Cotton Inner Liner */}
                  <img
                    src={OLIVE_CREAM_CAVITY_IMG}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{ height: '57.84%' }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-10 w-full object-contain"
                  />

                  {/* LAYER 2 (z-12, top 43.14%): Real Photographed Cream-Lined Olive Top V-Flap (Unfolds Gently in Pure 2D!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '43.14%',
                      transformOrigin: '50% 100%',
                      transform: isUnfolded
                        ? 'translate3d(0, 0, 0) scaleY(1)'
                        : 'translate3d(0, 4px, 0) scaleY(0.06)',
                      opacity: isUnfolded ? 1 : 0,
                      transition: reducedMotion
                        ? 'none'
                        : 'transform 920ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease',
                    }}
                    className="pointer-events-none absolute z-[12]"
                  >
                    <img
                      src={OLIVE_CREAM_OPEN_FLAP_IMG}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain drop-shadow-[0_-6px_14px_rgba(40,46,26,0.13)]"
                    />
                  </div>

                  {/* LAYER 3 (z-20): THREE REAL COTTON KEEPSAKES GLIDING GENTLY OUT OF THE POCKET */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[6%] bottom-[5%] top-[8%] z-20 flex items-end justify-center"
                  >
                    {/* Center Cotton Letterpress Invitation Slip */}
                    <div
                      style={{
                        transform: isEmerging
                          ? 'translate3d(0, -66%, 0) scale(1)'
                          : isUnfolded
                            ? 'translate3d(0, -20%, 0) scale(0.96)'
                            : 'translate3d(0, 28%, 0) scale(0.92)',
                        opacity: isUnfolded ? 0.98 : 0,
                        transition: reducedMotion
                          ? 'none'
                          : 'transform 1460ms cubic-bezier(0.16, 1, 0.3, 1), opacity 480ms ease 80ms',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute bottom-[12%] w-[54%] rounded-[3px] border border-[#DDD6C5] bg-[#FAF7F2]/96 px-3 py-3.5 text-center shadow-[0_14px_28px_-12px_rgba(38,44,26,0.26)]"
                    >
                      <div className="pointer-events-none absolute inset-[4px] border border-[#B89B5E]/40" />
                      <p
                        style={{ mixBlendMode: 'multiply' }}
                        className="text-[7px] font-semibold uppercase tracking-[0.24em] text-[#6E774A]"
                      >
                        TRÂN TRỌNG KÍNH MỜI
                      </p>
                      <p
                        style={{ fontFamily: scriptFont, mixBlendMode: 'multiply' }}
                        className="mt-1 truncate py-0.5 text-[18px] leading-[1.3] text-[#2C2E24]"
                      >
                        {groomInitial} &amp; {brideInitial}
                      </p>
                      <div className="mx-auto mt-0.5 h-px w-12 bg-[#6E774A]/35" />
                      <p
                        style={{ fontFamily: serifFont, mixBlendMode: 'multiply' }}
                        className="mt-1 text-[9px] font-semibold tracking-[0.2em] text-[#555849]"
                      >
                        {dateParts.dotStamp}
                      </p>
                    </div>

                    {/* Left Fine-Art Polaroid Portrait — Groom */}
                    {envelopeGroomPhoto && (
                      <div
                        style={{
                          transform: isEmerging
                            ? 'translate3d(-37%, -43%, 0) rotate(-6.5deg) scale(1)'
                            : isUnfolded
                              ? 'translate3d(-15%, -10%, 0) rotate(-2.8deg) scale(0.95)'
                              : 'translate3d(-6%, 34%, 0) rotate(-1deg) scale(0.9)',
                          opacity: isUnfolded ? 1 : 0,
                          transition: reducedMotion
                            ? 'none'
                            : 'transform 1420ms cubic-bezier(0.16, 1, 0.3, 1) 50ms, opacity 460ms ease 110ms',
                          willChange: 'transform, opacity',
                        }}
                        className="absolute bottom-[9%] w-[43%] rounded-[3px] border border-[#E2DAC8] bg-[#FFFDF9] p-1.5 pb-3 shadow-[0_18px_32px_-12px_rgba(34,40,24,0.34)]"
                      >
                        <div className="aspect-[3/3.75] w-full overflow-hidden bg-[#EAE6DC]">
                          <img
                            src={envelopeGroomPhoto}
                            alt={`Chú rể ${groomShort}`}
                            draggable={false}
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <p
                          style={{ fontFamily: scriptFont }}
                          className="mt-1 truncate py-0.5 text-center text-[14.5px] leading-[1.32] text-[#2C2E24]"
                        >
                          {groomShort}
                        </p>
                      </div>
                    )}

                    {/* Right Fine-Art Polaroid Portrait — Bride */}
                    {envelopeBridePhoto && (
                      <div
                        style={{
                          transform: isEmerging
                            ? 'translate3d(37%, -43%, 0) rotate(6.5deg) scale(1)'
                            : isUnfolded
                              ? 'translate3d(15%, -10%, 0) rotate(2.8deg) scale(0.95)'
                              : 'translate3d(6%, 34%, 0) rotate(1deg) scale(0.9)',
                          opacity: isUnfolded ? 1 : 0,
                          transition: reducedMotion
                            ? 'none'
                            : 'transform 1480ms cubic-bezier(0.16, 1, 0.3, 1) 120ms, opacity 460ms ease 150ms',
                          willChange: 'transform, opacity',
                        }}
                        className="absolute bottom-[9%] w-[43%] rounded-[3px] border border-[#E2DAC8] bg-[#FFFDF9] p-1.5 pb-3 shadow-[0_18px_32px_-12px_rgba(34,40,24,0.34)]"
                      >
                        <div className="aspect-[3/3.75] w-full overflow-hidden bg-[#EAE6DC]">
                          <img
                            src={envelopeBridePhoto}
                            alt={`Cô dâu ${brideShort}`}
                            draggable={false}
                            className="h-full w-full object-cover object-top"
                          />
                        </div>
                        <p
                          style={{ fontFamily: scriptFont }}
                          className="mt-1 truncate py-0.5 text-center text-[14.5px] leading-[1.32] text-[#5C653C]"
                        >
                          {brideShort}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* LAYER 4 (z-30, bottom 57.84%): Real Photographed Olive Cotton Front V-Pocket */}
                  <img
                    src={OLIVE_ENV_POCKET_IMG}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{ height: '57.84%' }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-30 w-full object-contain"
                  />

                  {/* LAYER 5 (z-35, bottom 57.84%): Real Photographed Closed Olive Top V-Flap (Lifts Softly in 2D!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      height: '57.84%',
                      transformOrigin: '50% 2%',
                      transform: isUnfolded
                        ? 'translate3d(0, -8%, 0) scaleY(0.12)'
                        : 'translate3d(0, 0, 0) scaleY(1)',
                      opacity: isUnfolded ? 0 : 1,
                      transition: reducedMotion
                        ? 'none'
                        : 'transform 680ms cubic-bezier(0.32, 0, 0.24, 1), opacity 420ms ease 140ms',
                    }}
                    className="pointer-events-none absolute inset-x-0 bottom-0 z-[35]"
                  >
                    <img
                      src={OLIVE_ENV_FLAP_CLOSED_IMG}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain drop-shadow-[0_4px_7px_rgba(26,30,16,0.26)]"
                    />
                    {/* Flat Letterpress Warm Ivory Monogram on Olive Cotton Flap */}
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="absolute inset-x-0 top-[21%] text-center text-[24px] leading-none text-[#F4EFE3]/90 drop-shadow-[0_1px_2px_rgba(26,30,14,0.38)]"
                    >
                      {groomInitial}
                      <span className="mx-0.5 text-[0.74em] text-[#E4CFA0]">&amp;</span>
                      {brideInitial}
                    </p>
                  </div>

                  {/* LAYER 6 (z-50): REAL MACRO ANTIQUE CHAMPAGNE-GOLD WAX SEAL AT V-FLAP APEX */}
                  <div
                    style={{
                      left: '50%',
                      top: '81.5%',
                      transform: isUnsealing
                        ? 'translate(-50%, -50%) translate3d(10px, -18px, 0) scale(1.06) rotate(7deg)'
                        : 'translate(-50%, -50%) scale(1)',
                      opacity: isUnsealing ? 0 : 1,
                      transition: reducedMotion
                        ? 'none'
                        : 'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 460ms ease 140ms',
                    }}
                    className="pointer-events-none absolute z-50 h-[70px] w-[70px] sm:h-[74px] sm:w-[74px]"
                  >
                    {!reducedMotion && !isUnsealing && (
                      <span
                        aria-hidden="true"
                        style={{ animation: 'opeSealHalo 3.6s ease-in-out infinite' }}
                        className="pointer-events-none absolute -inset-2 rounded-full border border-[#E6D5AE]/70"
                      />
                    )}
                    <div className="relative h-full w-full overflow-hidden rounded-full drop-shadow-[0_8px_14px_rgba(40,32,14,0.4)]">
                      <img
                        src={CHAMPAGNE_WAX_SEAL_IMG}
                        alt=""
                        draggable={false}
                        className="h-full w-full object-contain transition-transform duration-500 group-hover:scale-[1.05]"
                      />
                      {!reducedMotion && !isUnsealing && (
                        <span
                          aria-hidden="true"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent 0%, rgba(255,250,236,0.52) 50%, transparent 100%)',
                            animation: 'opeSealGleam 4.6s ease-in-out infinite',
                          }}
                          className="pointer-events-none absolute inset-y-0 w-1/2"
                        />
                      )}
                    </div>
                  </div>

                  {/* Delicate Champagne & Olive Paper Motes Released on Unseal */}
                  {!reducedMotion && isUnsealing && (
                    <div
                      aria-hidden="true"
                      style={{ left: '50%', top: '81.5%' }}
                      className="pointer-events-none absolute z-50 h-0 w-0"
                    >
                      {UNSEAL_PAPER_MOTES.map((m, i) => (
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
                              borderRadius: '68% 26% 68% 26%',
                              animation: `opeMoteFloat 1250ms cubic-bezier(0.22, 1, 0.36, 1) ${m.delay}ms forwards`,
                            } as React.CSSProperties
                          }
                          className="absolute -left-1 -top-1"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* BOTTOM VIP GUEST NAME, OPTIONAL PIN INPUT & SAFE-AREA OPEN CTA */}
              <div
                style={{
                  opacity: isUnsealing ? 0 : 1,
                  transform: isUnsealing ? 'translate3d(0, 8px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 420ms ease, transform 520ms ease',
                }}
                className="relative z-20 flex w-full max-w-[304px] flex-col items-center text-center"
              >
                <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#6E774A]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[18px] font-semibold italic leading-[1.38] text-[#2C2E24]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>
                <div className="mt-1.5 h-px w-36 bg-gradient-to-r from-transparent via-[#6E774A]/45 to-transparent" />

                {activePasscode && !pinUnlocked && (
                  <div className="mt-3 w-full max-w-[230px]">
                    <div
                      className={`flex items-center gap-2 rounded-full border bg-[#FFFDF9] px-3.5 py-1.5 ${
                        pinError ? 'border-[#8B2635]' : 'border-[#6E774A]/55'
                      }`}
                    >
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[#6E774A]" />
                      <input
                        type="password"
                        value={pinInput}
                        onChange={(e) => {
                          setPinInput(e.target.value);
                          if (pinError) setPinError(false);
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleOpenEnvelope();
                          }
                        }}
                        placeholder="Nhập mã PIN mở thiệp..."
                        className="w-full bg-transparent text-[12px] text-[#2C2E24] outline-none placeholder:text-[#8E9181]"
                      />
                    </div>
                    {pinError && (
                      <p className="mt-1 text-[10.5px] font-medium text-[#8B2635]">
                        Mã PIN chưa chính xác, vui lòng kiểm tra lại.
                      </p>
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="mt-3.5 inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#6E774A] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FAF7F2] shadow-[0_14px_28px_-10px_rgba(52,58,34,0.48)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#5C653C] active:scale-[0.98]"
                >
                  <span>Chạm Mở Phong Bì</span>
                </button>
                <p className="mt-1.5 text-[10px] tracking-[0.12em] text-[#727564]">
                  Chạm dấu sáp vàng đồng để mở thiệp mời
                </p>
              </div>
            </div>
          )}

          {/* ==================================================================
              CONTINUOUS FRAMELESS MATTE IVORY INVITATION BODY
              (Rendered cleanly underneath fixed envelope overlay so cross-dissolve is 100% seamless!)
             ================================================================== */}
          <main
            aria-hidden={!isOpen}
            style={{
              opacity: isOpen || isUnfolded ? 1 : 0,
              transition: reducedMotion
                ? 'opacity 220ms ease-out'
                : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`relative z-10 pb-12 ${
              !isOpen ? 'pointer-events-none select-none' : 'visible'
            }`}
          >
            {/* ----------------------------------------------------------------
                1. HERO: CALLIGRAPHIC COUPLE HEADER + OPEN OLIVE ENVELOPE PHOTO + PAPER MUSIC BAR
               ---------------------------------------------------------------- */}
            <InteractiveSectionBlock
              blockId="hero"
              label="Đầu trang Phong Bì Ô-Liu & Thanh Nhạc"
              transform={card.customDesign?.heroTransform}
              controls={blockControls}
            >
              <header className="relative px-6 pb-4 pt-9 text-center">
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

                {/* Editorial Couple Names & Dot-Separated Date */}
                <h1
                  style={{ fontFamily: serifFont }}
                  className="mx-auto max-w-[368px] text-[clamp(22px,6.3vw,29px)] font-normal uppercase leading-[1.36] tracking-[0.1em] text-[#2C2E24]"
                >
                  <span>{groomShort}</span>{' '}
                  <span
                    style={{ fontFamily: scriptFont }}
                    className="mx-0.5 inline-block px-0.5 text-[1.18em] font-normal lowercase text-[#6E774A]"
                  >
                    &amp;
                  </span>{' '}
                  <span>{brideShort}</span>
                </h1>

                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[14.5px] font-normal tracking-[0.2em] text-[#45483A]"
                >
                  {dateParts.dotStamp}
                </p>

                {effectiveGuestName && (
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-2 text-[13px] italic leading-[1.4] text-[#5C653C]"
                  >
                    Trân trọng kính mời:{' '}
                    <strong className="font-semibold not-italic text-[#2C2E24]">
                      {effectiveGuestName}
                    </strong>
                  </p>
                )}

                {/* Real Studio-Photographed Open Olive Cotton Paper Envelope with Couple Hero Photo Peeking Out */}
                <div className="relative mx-auto mt-7 w-full max-w-[300px]">
                  {/* Fine-Line Intertwined Rings Accent (Pure Inline SVG — Zero Flowers, Zero Boxes!) */}
                  <div className="pointer-events-none absolute right-2 top-3 z-40 text-[#6E774A]">
                    <OliveEditorialIcon kind="weddingRings" className="h-7 w-11" />
                  </div>

                  <div className="relative aspect-[656/816] w-full">
                    {/* Soft Natural Tabletop Contact Shadow */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-[5%] bottom-[2%] top-[45%] rounded-[10px] bg-[#2D311E]/22 blur-[14px]"
                    />

                    {/* Back Open Cream-Lined Olive Top Flap */}
                    <img
                      src={OLIVE_CREAM_OPEN_FLAP_IMG}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      style={{ height: '43.14%' }}
                      className="pointer-events-none absolute inset-x-0 top-0 z-10 w-full object-contain drop-shadow-[0_-5px_12px_rgba(38,44,24,0.12)]"
                    />

                    {/* Lower Cream-Lined Olive Envelope Cavity */}
                    <img
                      src={OLIVE_CREAM_CAVITY_IMG}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      style={{ height: '57.84%' }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-10 w-full object-contain"
                    />

                    {/* Couple Main Photo Print Emerging From Real Olive Cotton Pocket */}
                    <div
                      data-image-asset="hero"
                      role="button"
                      tabIndex={0}
                      onClick={(e) => {
                        if (isEditing && onSelectImageAsset) {
                          e.stopPropagation();
                          onSelectImageAsset('hero');
                        } else if (heroPhoto) {
                          setLightboxIdx(0);
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          if (isEditing && onSelectImageAsset) onSelectImageAsset('hero');
                          else if (heroPhoto) setLightboxIdx(0);
                        }
                      }}
                      className="group absolute left-1/2 top-[16%] z-20 aspect-square w-[61%] -translate-x-1/2 cursor-pointer rounded-[2px] bg-[#FFFDF9] p-1.5 shadow-[0_16px_30px_-12px_rgba(34,38,24,0.36)] transition duration-300 hover:scale-[1.02]"
                    >
                      {heroPhoto ? (
                        <div className="h-full w-full overflow-hidden bg-[#EAE6DC]">
                          <img
                            src={heroPhoto}
                            alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                            style={{
                              objectPosition: resolveFocalPosition(heroPhoto, true),
                            }}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                          />
                        </div>
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center border border-[#6E774A]/30 bg-[#F7F3EC] text-[#6E774A]">
                          <OliveEditorialIcon kind="weddingRings" className="h-8 w-12" />
                          <span
                            style={{ fontFamily: serifFont }}
                            className="mt-1 text-[11px] uppercase tracking-[0.18em]"
                          >
                            {sealMonogram}
                          </span>
                        </div>
                      )}

                      {isEditing && onSelectImageAsset && (
                        <span
                          data-studio-chrome="true"
                          className="absolute right-2 top-2 z-40 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9.5px] font-semibold text-white"
                        >
                          <Camera className="h-2.5 w-2.5" /> Đổi ảnh bìa
                        </span>
                      )}
                    </div>

                    {/* Front Real Photographed Olive Cotton Pocket Overlapping Lower Edge of Photo */}
                    <img
                      src={OLIVE_ENV_POCKET_IMG}
                      alt=""
                      aria-hidden="true"
                      draggable={false}
                      style={{ height: '57.84%' }}
                      className="pointer-events-none absolute inset-x-0 bottom-0 z-30 w-full object-contain"
                    />
                  </div>
                </div>

                {/* Romantic Quote Directly on Paper */}
                {heroQuote && (
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mx-auto mt-6 max-w-[324px] text-[13px] italic leading-[1.55] text-[#3F4234]"
                  >
                    &ldquo;{heroQuote}&rdquo;
                  </p>
                )}

                {/* 2. MINIMALIST PAPER-INTEGRATED MUSIC BAR (Single Music Control — Zero Duplication!) */}
                {card.music?.enabled && musicSpec.source !== 'spotify' && (
                  <div
                    data-studio-ignore="true"
                    className="mx-auto mt-5 max-w-[236px] select-none pt-1"
                  >
                    {card.music.trackTitle?.trim() && (
                      <div className="mb-2 flex items-center justify-center gap-1.5 text-[10px] tracking-[0.08em] text-[#66695A]">
                        <OliveEditorialIcon kind="musicNote" className="h-3 w-3 text-[#6E774A]" />
                        <span className="truncate">{card.music.trackTitle}</span>
                      </div>
                    )}

                    {/* Hairline Progress Track */}
                    <div className="relative h-[2px] w-full bg-[#2C2E24]/18">
                      <div
                        style={{
                          width: `${Math.max(isMusicPlaying ? 12 : 18, Math.round(musicProgressRatio * 100))}%`,
                        }}
                        className="h-full bg-[#2C2E24] transition-all duration-300"
                      />
                      <span
                        style={{
                          left: `${Math.max(isMusicPlaying ? 12 : 18, Math.round(musicProgressRatio * 100))}%`,
                        }}
                        className=" absolute top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#2C2E24] transition-all duration-300"
                      />
                    </div>

                    {/* Minimalist Inline Vector Transport Controls */}
                    <div className="mt-3 flex items-center justify-between px-2 text-[#2C2E24]">
                      {/* Decorative Shuffle SVG */}
                      <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                        className="h-3.5 w-3.5 bg-transparent opacity-65"
                      >
                        <path
                          d="M3 6H6.5L13.5 14H17M17 6H13.5L6.5 14H3M15 4L17 6L15 8M15 12L17 14L15 16"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>

                      {/* Rewind -10s */}
                      <button
                        type="button"
                        onClick={() => handleSeekRelative(-10)}
                        aria-label="Tua lùi nhạc 10 giây"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center bg-transparent text-[#2C2E24] transition hover:text-[#6E774A]"
                      >
                        <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5 bg-transparent">
                          <path d="M5 5V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                          <polygon points="15,5 8,10 15,15" fill="currentColor" />
                        </svg>
                      </button>

                      {/* Play / Pause Primary Ink Circle */}
                      <button
                        type="button"
                        onClick={toggleMusic}
                        aria-label={isMusicPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
                        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#2C2E24] text-[#FAF7F2] transition hover:scale-105 hover:bg-[#5C653C]"
                      >
                        {isMusicPlaying ? (
                          <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5 bg-transparent">
                            <rect x="5.5" y="4.5" width="3" height="11" rx="0.8" fill="currentColor" />
                            <rect x="11.5" y="4.5" width="3" height="11" rx="0.8" fill="currentColor" />
                          </svg>
                        ) : (
                          <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5 translate-x-[1px] bg-transparent">
                            <polygon points="6,4.5 15.5,10 6,15.5" fill="currentColor" />
                          </svg>
                        )}
                      </button>

                      {/* Forward +10s */}
                      <button
                        type="button"
                        onClick={() => handleSeekRelative(10)}
                        aria-label="Tua tới nhạc 10 giây"
                        className="flex h-7 w-7 cursor-pointer items-center justify-center bg-transparent text-[#2C2E24] transition hover:text-[#6E774A]"
                      >
                        <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5 bg-transparent">
                          <polygon points="5,5 12,10 5,15" fill="currentColor" />
                          <path d="M15 5V15" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        </svg>
                      </button>

                      {/* Decorative Loop SVG */}
                      <svg
                        viewBox="0 0 20 20"
                        fill="none"
                        aria-hidden="true"
                        className="h-3.5 w-3.5 bg-transparent opacity-65"
                      >
                        <path
                          d="M4 9V7C4 5.9 4.9 5 6 5H15M13 3L15.5 5L13 7M16 11V13C16 14.1 15.1 15 14 15H5M7 13L4.5 15L7 17"
                          stroke="currentColor"
                          strokeWidth="1.3"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </div>
                  </div>
                )}
              </header>
            </InteractiveSectionBlock>

            {/* DYNAMIC ORDERED SECTIONS (100% SYNCED WITH STUDIO REORDERING & VISIBILITY) */}
            {orderedSectionKeys.map((sectionKey) => (
              <React.Fragment key={sectionKey}>{renderSectionByKey(sectionKey)}</React.Fragment>
            ))}

            {/* FOOTER — GRATITUDE, REPLAY ENVELOPE & VIP WATERMARK HELPER */}
            <footer className="relative z-10 mt-3 px-6 pb-8 pt-4 text-center">
              <div className="flex justify-center text-[#6E774A]">
                <OliveEditorialIcon kind="oliveDivider" className="h-3.5 w-36" />
              </div>

              <p
                style={{ fontFamily: scriptFont }}
                className="mt-3 py-0.5 text-[32px] leading-[1.3] text-[#2C2E24]"
              >
                Trân Trọng Cảm Ơn
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-0.5 text-[12px] font-semibold uppercase tracking-[0.2em] text-[#5C653C]"
              >
                {groomShort} &amp; {brideShort} · {dateParts.dotStamp}
              </p>

              {!isEditing && (
                <button
                  type="button"
                  onClick={handleReplayEnvelope}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#6E774A] transition hover:text-[#2C2E24]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Xem lại hiệu ứng mở phong bì</span>
                </button>
              )}

              {shouldShowWatermark(card) && (
                <p className="mt-3 text-[10px] tracking-[0.16em] text-[#858877]">
                  Thiết kế bởi Thiệp 2T
                </p>
              )}
            </footer>
          </main>

          {/* FLOATING AUTO-SCROLL ONLY (Single music bar sits cleanly on paper — zero duplicate music buttons!) */}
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
            </div>
          )}

          {/* OFFICIAL SPOTIFY MINI-PLAYER DOCK (Shown ONLY when Spotify is selected) */}
          <OfficialSpotifyDock
            visible={Boolean(
              isOpen && !isPreview && card.music?.enabled && musicSpec.source === 'spotify'
            )}
            spotifyTrackId={musicSpec.spotifyTrackId}
            trackTitle={card.music?.trackTitle}
            contained={isMobileFrame}
          />

          {/* FULLSCREEN PHOTO LIGHTBOX (Safe-area top aware) */}
          {lightboxIdx !== null && lightboxPhotos.length > 0 && (
            <div
              role="dialog"
              aria-modal="true"
              aria-label="Xem ảnh cưới phóng to"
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
              {lightboxPhotos.length > 1 && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx(
                      (lightboxIdx - 1 + lightboxPhotos.length) % lightboxPhotos.length
                    );
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
              )}
              <img
                src={lightboxPhotos[lightboxIdx] || heroPhoto}
                alt={`Ảnh cưới ${lightboxIdx + 1}`}
                onClick={(e) => e.stopPropagation()}
                className="max-h-[84dvh] max-w-[92vw] rounded-lg object-contain shadow-2xl"
              />
              {lightboxPhotos.length > 1 && (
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
              )}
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

OlivePaperEditorialCardView.displayName = 'OlivePaperEditorialCardView';
