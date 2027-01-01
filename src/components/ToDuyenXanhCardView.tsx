import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Music,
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

export interface ToDuyenXanhCardViewProps {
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

const IVORY_COTTON_BG = '/images/to-duyen-xanh/ivory-cotton-seamless.webp';
const CALLA_PAIR_RGBA = '/images/to-duyen-xanh/white-calla-pair-rgba.webp';
const CALLA_SINGLE_RGBA = '/images/to-duyen-xanh/white-calla-single-rgba.webp';
const SAGE_RIBBON_RGBA = '/images/to-duyen-xanh/sage-silk-ribbon-rgba.webp';
const GIFT_ENVELOPES_RGBA = '/images/to-duyen-xanh/calla-gift-envelopes-rgba.webp';
const PEARL_WAX_SEAL_RGBA = '/images/to-duyen-xanh/pearl-celadon-wax-seal-rgba.webp';
const ENV_BODY_BACK_RGBA = '/images/to-duyen-xanh/sage-env-body-back-rgba.webp';
const ENV_OPEN_FLAP_RGBA = '/images/to-duyen-xanh/sage-env-open-flap-rgba.webp';
const ENV_FRONT_POCKET_RGBA = '/images/to-duyen-xanh/sage-env-front-pocket-rgba.webp';
const ENV_CLOSED_STAGE_RGBA = '/images/to-duyen-xanh/sage-env-closed-stage-rgba.webp';

const DEFAULT_TDX_GALLERY = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-aodai-red.webp',
  '/images/vn-wedding/couple-editorial-bw.webp',
];

const DEFAULT_TDX_DRESS_SWATCHES = ['#234425', '#7A9163', '#EFE2CE'];
const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

const DEFAULT_SECTION_ORDER: CardSectionKey[] = [
  'couple',
  'gallery',
  'story',
  'countdown',
  'events',
  'rsvp',
  'gift',
];

const TDX_KEYFRAMES = `
@keyframes tdxSealGleam {
  0%, 100% { transform: translate3d(-130%, 0, 0) rotate(24deg); opacity: 0; }
  38% { opacity: 0.55; }
  68% { transform: translate3d(170%, 0, 0) rotate(24deg); opacity: 0; }
}
@keyframes tdxDewMote {
  0% { transform: translate3d(0, 0, 0) scale(0.4) rotate(0deg); opacity: 0; }
  18% { opacity: 0.94; }
  100% { transform: translate3d(var(--dx), var(--dy), 0) scale(0.96) rotate(var(--rot)); opacity: 0; }
}
@keyframes tdxAmbientDew {
  0%, 100% { transform: translate3d(0, 0, 0) scale(0.92); opacity: 0.24; }
  50% { transform: translate3d(6px, -12px, 0) scale(1.08); opacity: 0.68; }
}
@keyframes tdxPulseHalo {
  0%, 100% { transform: scale(0.96); opacity: 0.32; }
  50% { transform: scale(1.13); opacity: 0.72; }
}
@keyframes tdxBreezeSway {
  0%, 100% { transform: rotate(0deg) translate3d(0, 0, 0); }
  50% { transform: rotate(1.6deg) translate3d(2px, -3px, 0); }
}
@keyframes tdxSilkBreath {
  0%, 100% { transform: translate3d(0, 0, 0) scaleX(1.02); }
  50% { transform: translate3d(3px, -2px, 0) scaleX(1.035); }
}
`;

const UNSEAL_DEW_MOTES = [
  { dx: '-96px', dy: '-62px', rot: '-34deg', w: 8, h: 4.5, color: '#FFFFFF', delay: 15 },
  { dx: '98px', dy: '-54px', rot: '40deg', w: 7, h: 4, color: '#DCE6CE', delay: 30 },
  { dx: '-112px', dy: '14px', rot: '-50deg', w: 8.5, h: 4, color: '#8CA375', delay: 50 },
  { dx: '108px', dy: '18px', rot: '46deg', w: 8, h: 4, color: '#EFE5CE', delay: 40 },
  { dx: '-66px', dy: '74px', rot: '-24deg', w: 6, h: 6, color: '#FBFDF8', delay: 75 },
  { dx: '70px', dy: '76px', rot: '30deg', w: 6, h: 6, color: '#A6BA91', delay: 85 },
  { dx: '-30px', dy: '-88px', rot: '-16deg', w: 5.5, h: 5.5, color: '#FFFFFF', delay: 25 },
  { dx: '32px', dy: '-84px', rot: '20deg', w: 5.5, h: 5.5, color: '#E2D4B5', delay: 45 },
  { dx: '-84px', dy: '-16px', rot: '-20deg', w: 7, h: 3.5, color: '#6E8559', delay: 95 },
  { dx: '86px', dy: '-14px', rot: '24deg', w: 7, h: 3.5, color: '#C8D6B9', delay: 105 },
];

const AMBIENT_DEW_POINTS = [
  { left: '11%', top: '15%', size: 4.5, dur: 5.6, delay: 0.2 },
  { left: '87%', top: '19%', size: 4, dur: 6.1, delay: 0.9 },
  { left: '15%', top: '74%', size: 4, dur: 5.2, delay: 1.2 },
  { left: '85%', top: '71%', size: 4.5, dur: 5.0, delay: 0.5 },
  { left: '24%', top: '34%', size: 3.5, dur: 6.4, delay: 1.5 },
  { left: '78%', top: '44%', size: 3.5, dur: 5.8, delay: 0.4 },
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
   BESPOKE PURE-SVG BOTANICAL & SILK WEDDING ICONS (100% FRAMELESS — ZERO BOXES!)
   Carefully crafted fine-line vector strokes directly on cotton paper.
   ============================================================================ */
type ToDuyenIconKind =
  | 'callaCrest'
  | 'silkKnot'
  | 'welcomeFlutes'
  | 'ceremonyBell'
  | 'cakeToast'
  | 'dinnerMusic'
  | 'eternalRings'
  | 'compassArrow'
  | 'calendarLeaf';

const ToDuyenBotanicalIcon: React.FC<{
  kind: ToDuyenIconKind;
  className?: string;
}> = ({ kind, className = 'h-6 w-6' }) => {
  switch (kind) {
    case 'callaCrest':
      return (
        <svg
          viewBox="0 0 36 36"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M18 32C18 24.5 18.8 19.2 21.5 14.5"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
          />
          <path
            d="M21.2 15.8C16.2 14.2 13.5 10.4 14.8 6.2C16 2.8 20.6 3.2 23.4 5.5C26.2 7.8 26.6 12.6 21.2 15.8Z"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinejoin="round"
          />
          <path
            d="M19.8 11.4L21.3 7.6"
            stroke="#B6985E"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M18 26.5C14.2 24.8 11.8 21.5 11.4 17.8C14.6 18.6 17.1 21.4 18 25.2"
            stroke="currentColor"
            strokeWidth="1.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'silkKnot':
      return (
        <svg
          viewBox="0 0 64 20"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M3 12C12 12 18 5 25 5C30 5 32 10 32 10C32 10 34 15 39 15C46 15 52 8 61 8"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M3 8C12 8 18 15 25 15C30 15 32 10 32 10C32 10 34 5 39 5C46 5 52 12 61 12"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeOpacity="0.65"
            strokeLinecap="round"
          />
          <circle cx="32" cy="10" r="2" fill="#B89B62" />
        </svg>
      );
    case 'welcomeFlutes':
      return (
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M9.5 5.5L7.8 13.2C7.5 14.8 8.7 16.2 10.3 16.2C11.9 16.2 13.1 14.8 12.8 13.2L11.5 5.5H9.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M16.5 5.5L15.2 13.2C14.9 14.8 16.1 16.2 17.7 16.2C19.3 16.2 20.5 14.8 20.2 13.2L18.5 5.5H16.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M10.3 16.2V22.5M7.8 22.5H12.8M17.7 16.2V22.5M15.2 22.5H20.2"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <circle cx="14" cy="3.6" r="0.9" fill="#B89B62" />
        </svg>
      );
    case 'ceremonyBell':
      return (
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M14 5.5C10.4 5.5 8.2 8.4 8.2 12.5V16.8L6.2 19.2H21.8L19.8 16.8V12.5C19.8 8.4 17.6 5.5 14 5.5Z"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinejoin="round"
          />
          <path
            d="M12 19.5C12.3 20.9 13.1 21.8 14 21.8C14.9 21.8 15.7 20.9 16 19.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
          <path
            d="M11.5 5.3C12.2 3.9 13.1 3.3 14 3.3C14.9 3.3 15.8 3.9 16.5 5.3"
            stroke="#B89B62"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case 'cakeToast':
      return (
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M6 21.5H22M7.5 21.5V16.2H20.5V21.5M9.5 16.2V11.5H18.5V16.2M11.5 11.5V8.2H16.5V11.5"
            stroke="currentColor"
            strokeWidth="1.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M7.5 18.4C9.2 19.4 10.8 19.4 12.5 18.4C14.2 19.4 15.8 19.4 17.5 18.4C18.6 19.1 19.6 19.2 20.5 18.6"
            stroke="#B89B62"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <path
            d="M14 5.2C14.7 6 14.7 6.9 14 7.6C13.3 6.9 13.3 6 14 5.2Z"
            stroke="#B89B62"
            strokeWidth="1.15"
          />
        </svg>
      );
    case 'dinnerMusic':
      return (
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M11 19.2V8.2L20.5 6.4V17.4"
            stroke="currentColor"
            strokeWidth="1.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11 11.4L20.5 9.6"
            stroke="#B89B62"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
          <circle cx="8.8" cy="19.5" r="2.3" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="18.3" cy="17.7" r="2.3" stroke="currentColor" strokeWidth="1.25" />
        </svg>
      );
    case 'eternalRings':
      return (
        <svg
          viewBox="0 0 28 28"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <circle cx="11.2" cy="15.8" r="5.3" stroke="currentColor" strokeWidth="1.25" />
          <circle cx="16.8" cy="15.8" r="5.3" stroke="currentColor" strokeWidth="1.25" />
          <path
            d="M15.2 9.2L16.8 7.2L18.4 9.2L16.8 10.5L15.2 9.2Z"
            stroke="#B89B62"
            strokeWidth="1.15"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'compassArrow':
      return (
        <svg
          viewBox="0 0 20 20"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M16.8 3.2L2.8 8.9L8.8 11.2L11.1 17.2L16.8 3.2Z"
            stroke="currentColor"
            strokeWidth="1.35"
            strokeLinejoin="round"
          />
        </svg>
      );
    case 'calendarLeaf':
      return (
        <svg
          viewBox="0 0 40 40"
          fill="none"
          aria-hidden="true"
          className={`bg-transparent ${className}`}
        >
          <path
            d="M20 33.8C19.2 33.8 7.2 26.2 7.2 16.4C7.2 11.8 10.7 8.5 14.9 8.5C17.4 8.5 19.2 9.8 20 11.5C20.8 9.8 22.6 8.5 25.1 8.5C29.3 8.5 32.8 11.8 32.8 16.4C32.8 26.2 20.8 33.8 20 33.8Z"
            fill="#6E8559"
          />
          <path
            d="M20 31.2C18.8 30.3 9.8 24.3 9.8 16.5C9.8 13.3 12.2 11 15.1 11C17.2 11 18.8 12.1 20 13.7C21.2 12.1 22.8 11 24.9 11C27.8 11 30.2 13.3 30.2 16.5C30.2 24.3 21.2 30.3 20 31.2Z"
            stroke="#FAFBF7"
            strokeOpacity="0.45"
            strokeWidth="0.9"
          />
        </svg>
      );
  }
};

/* ============================================================================
   FLOWING SAGE SATIN SILK RIBBON DIVIDER (FULL-BLEED, ZERO SQUARE BOXES)
   ============================================================================ */
const FlowingSageSilkDivider: React.FC<{
  flip?: boolean;
  reducedMotion?: boolean;
  className?: string;
}> = ({ flip = false, reducedMotion = false, className = 'my-2' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none relative -mx-6 select-none overflow-hidden ${className}`}
  >
    <img
      src={SAGE_RIBBON_RGBA}
      alt=""
      draggable={false}
      style={{
        transform: flip ? 'scaleX(-1.04)' : 'scaleX(1.04)',
        animation: reducedMotion ? undefined : 'tdxSilkBreath 7.5s ease-in-out infinite',
      }}
      className="h-auto w-full object-contain opacity-95 drop-shadow-[0_8px_14px_rgba(62,80,48,0.14)]"
    />
  </div>
);

/* ============================================================================
   SMOOTH VIEWPORT REVEAL WRAPPER (RESPECTS STUDIO SCROLL CONTAINER & REDUCED MOTION)
   ============================================================================ */
const SilkReveal: React.FC<{
  children: React.ReactNode;
  disabled?: boolean;
  scrollRootRef?: React.RefObject<HTMLDivElement | null>;
}> = ({ children, disabled = false, scrollRootRef }) => {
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
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          obs.disconnect();
        }
      },
      {
        root: scrollRootRef?.current ?? null,
        threshold: 0.08,
        rootMargin: '0px 0px -24px 0px',
      }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [disabled, scrollRootRef]);

  return (
    <div
      ref={ref}
      style={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
        transition: disabled
          ? 'none'
          : 'opacity 680ms cubic-bezier(0.22, 1, 0.36, 1), transform 780ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
    >
      {children}
    </div>
  );
};

/* ============================================================================
   MAIN COMPONENT — TƠ DUYÊN XANH (LỤA NGỌC BÍCH & HOA RUM TRẮNG VIP)
   ============================================================================ */
export const ToDuyenXanhCardView: React.FC<ToDuyenXanhCardViewProps> = React.memo(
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

    // 6-Beat Tactile Flat-Lay Celadon-Sage Cotton Envelope Ritual -> Reveals 2 Live Groom & Bride Portraits + Vellum Slip (ZERO 3D!)
    const [openPhase, setOpenPhase] = useState<
      'sealed' | 'untie' | 'unflap' | 'emerge' | 'dissolve' | 'open'
    >(() => (envelopeOpenExternal ? 'open' : 'sealed'));
    const openTimersRef = useRef<number[]>([]);
    const isOpen = openPhase === 'open';
    const isUntying = openPhase !== 'sealed';
    const isUnflapped =
      openPhase === 'unflap' ||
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
    const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Đặng Hoài Nam' : 'Chú Rể');
    const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Ngô Thanh Trúc' : 'Cô Dâu');
    const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Hoài Nam' : 'Chú Rể');
    const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Thanh Trúc' : 'Cô Dâu');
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
        '2026-12-19';
      const parsed = extractYmdHmFromIso(
        card.targetIsoDate,
        fallbackYmd,
        card.weddingTimeDisplay || '18:30'
      );
      const [yrNum, moNum, dyNum] = parsed.ymd.split('-').map((n) => parseInt(n, 10));
      const year = yrNum || 2026;
      const month = moNum || 12;
      const day = dyNum || 19;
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
        dotStamp: `${String(day).padStart(2, '0')}.${String(month).padStart(2, '0')}.${year}`,
      };
    }, [card.targetIsoDate, card.weddingDateDisplay, card.weddingTimeDisplay, featuredEvent?.date]);

    const calendarCells = useMemo(
      () => buildMonthGrid(dateParts.year, dateParts.month - 1),
      [dateParts.year, dateParts.month]
    );

    const banquetTime = banquetEvent?.time || card.weddingTimeDisplay || '18:30';
    const welcomeTime = useMemo(() => {
      if (Array.isArray(card.timeline) && card.timeline.length > 0 && card.timeline[0]?.time) {
        return card.timeline[0].time;
      }
      const [hh, mm] = banquetTime.split(':').map((n) => parseInt(n, 10));
      if (Number.isFinite(hh) && Number.isFinite(mm)) {
        const prevH = (hh + 23) % 24;
        return `${String(prevH).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
      }
      return '17:30';
    }, [card.timeline, banquetTime]);
    const ceremonyTime = ceremonyEvent?.time || '09:30';
    const ceremonyVenueTitle =
      ceremonyEvent?.venueName?.trim() || 'TƯ GIA HAI BÊN GIA ĐÌNH';
    const venueName =
      banquetEvent?.venueName?.trim() || (isDemo ? 'Nhà Hàng Tiệc Cưới Thảo Nguyên Xanh' : '');
    const venueAddress =
      banquetEvent?.address?.trim() ||
      (isDemo ? '27 Trần Phú, Phường 3, TP. Đà Lạt, Lâm Đồng' : '');
    const venueMapUrl = sanitizeExternalUrl(
      banquetEvent?.mapUrl ||
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${venueName} ${venueAddress}`)}`
    );
    const embedMapSrc = useMemo(() => {
      const q = encodeURIComponent(`${venueName}, ${venueAddress}`);
      return `https://maps.google.com/maps?q=${q}&t=&z=15&ie=UTF8&iwloc=&output=embed`;
    }, [venueName, venueAddress]);

    // Live-synced Photos (ZERO ghost demo padding when user clears photos on real cards!)
    const heroPhoto = card.heroPhotoUrl?.trim() || (isDemo ? DEFAULT_TDX_GALLERY[0] : '');
    const groomAvatar =
      card.groom?.avatarUrl?.trim() ||
      (isDemo ? '/images/vn-wedding/groom-vest-ivory.webp' : heroPhoto);
    const brideAvatar =
      card.bride?.avatarUrl?.trim() ||
      (isDemo ? '/images/vn-wedding/bride-gown-classic.webp' : heroPhoto);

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
      return isDemo ? DEFAULT_TDX_GALLERY.map((url, idx) => ({ url, rawIdx: idx })) : [];
    }, [card.gallery, isDemo]);

    const galleryPhotos = useMemo(
      () => galleryEntries.map((item) => item.url),
      [galleryEntries]
    );

    // Secondary overlapping duo photo in Hero (distinct from heroPhoto when gallery has multiple images)
    const secondHeroEntry = useMemo(() => {
      const distinct = galleryEntries.find((item) => item.url !== heroPhoto);
      return (
        distinct ||
        galleryEntries[0] ||
        (isDemo ? { url: DEFAULT_TDX_GALLERY[1], rawIdx: 0 } : { url: heroPhoto, rawIdx: 0 })
      );
    }, [galleryEntries, heroPhoto, isDemo]);

    const lightboxPhotos = useMemo(() => {
      const list: string[] = [];
      if (heroPhoto) list.push(heroPhoto);
      for (const url of galleryPhotos) {
        if (url && !list.includes(url)) list.push(url);
      }
      return list;
    }, [heroPhoto, galleryPhotos]);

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

    const dressSwatches = useMemo(() => {
      const custom = card.customDesign?.vipDressCode?.colors;
      if (Array.isArray(custom) && custom.length >= 2) {
        return custom.slice(0, 5);
      }
      return DEFAULT_TDX_DRESS_SWATCHES;
    }, [card.customDesign?.vipDressCode?.colors]);

    const dressCodeTitle =
      card.customDesign?.vipDressCode?.title?.trim() || 'Trang phục dự tiệc';
    const dressCodeNote =
      card.customDesign?.vipDressCode?.note?.trim() ||
      'Chúng mình rất hạnh phúc nếu Quý khách chọn trang phục theo sắc xanh rừng thông, xanh ngọc bích dịu nhẹ và kem lụa trang nhã.';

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
            `${dateParts.year}-${dateParts.monthPadded}-${dateParts.dayPadded}T18:30:00+07:00`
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

    // 6-Beat Smooth Tactile Flat-Lay Opening -> Vellum Slip + 2 Live Groom & Bride Prints Glide From Real Sage Cotton Pocket!
    const handleOpenEnvelope = useCallback(() => {
      if (openPhase !== 'sealed') return;
      startCardAudio();
      if (reducedMotion) {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
        return;
      }
      setOpenPhase('untie');
      const t1 = window.setTimeout(() => setOpenPhase('unflap'), 380);
      const t2 = window.setTimeout(() => setOpenPhase('emerge'), 880);
      const t3 = window.setTimeout(() => setOpenPhase('dissolve'), 2320);
      const t4 = window.setTimeout(() => {
        setOpenPhase('open');
        onEnvelopeOpenChange?.(true);
      }, 2940);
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
      'to-duyen-xanh',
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
        setRsvpError('Vui lòng nhập tên của bạn hoặc gia đình.');
        return;
      }
      if (Date.now() - lastSubmitAtRef.current < 4000) {
        setRsvpError('Bạn vừa gửi lời chúc, vui lòng đợi vài giây.');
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
            `${dateParts.year}-${dateParts.monthPadded}-${dateParts.dayPadded}T18:30:00+07:00`,
          eventTime: banquetTime,
          venueName,
          address: venueAddress,
        },
        card.slug || 'to-duyen-xanh'
      );
    };

    const scrollToRsvp = () => {
      rsvpSectionRef.current?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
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
        return card.timeline.slice(0, 7);
      }
      return [
        { id: 'tdx-1', time: '17:30', title: 'Đón khách' },
        { id: 'tdx-2', time: '18:30', title: 'Khai tiệc' },
        { id: 'tdx-3', time: '18:45', title: 'Rót rượu, cắt bánh' },
        { id: 'tdx-4', time: '19:00', title: 'Phục vụ món chính' },
        { id: 'tdx-5', time: '21:00', title: 'Kết thúc tiệc' },
      ];
    }, [card.timeline]);

    const timelineIcons: ToDuyenIconKind[] = [
      'welcomeFlutes',
      'ceremonyBell',
      'cakeToast',
      'dinnerMusic',
      'eternalRings',
    ];

    const seamlessCottonStyle: React.CSSProperties = {
      backgroundColor: '#FAFBF7',
      backgroundImage: `url("${IVORY_COTTON_BG}")`,
      backgroundSize: '384px 384px',
      backgroundRepeat: 'repeat',
      backgroundPosition: 'top center',
      fontFamily: '"Be Vietnam Pro", system-ui, -apple-system, sans-serif',
      color: '#2B3529',
      ...(fontScale !== 1 ? { fontSize: `${Math.round(fontScale * 100)}%` } : {}),
    };

    const renderSectionByKey = (key: CardSectionKey): React.ReactNode => {
      switch (key) {
        case 'couple':
          return renderSection(
            'couple',
            'Thông Tin Lễ Cưới & Hai Bên Gia Đình',
            <SilkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-6 pb-4 pt-5">
                {/* Real Photographed Fresh White Calla Lily Arching Softly from Right Edge */}
                <img
                  src={CALLA_SINGLE_RGBA}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  style={{
                    transform: 'rotate(-16deg)',
                    transformOrigin: '80% 90%',
                    animation: reducedMotion ? undefined : 'tdxBreezeSway 8.5s ease-in-out infinite',
                  }}
                  className="pointer-events-none absolute -right-7 top-32 z-0 w-[132px] object-contain opacity-95 drop-shadow-[0_10px_18px_rgba(44,60,38,0.12)]"
                />

                <h2
                  style={{ fontFamily: serifFont }}
                  className="relative z-10 text-left text-[15px] font-semibold uppercase tracking-[0.18em] text-[#283E27]"
                >
                  THÔNG TIN LỄ CƯỚI
                </h2>

                {/* 2-Column Parents Directly on Seamless Cotton Paper (ZERO Boxes!) */}
                <div className="relative z-10 mt-4 grid grid-cols-2 items-start gap-4 text-left">
                  <div>
                    <p className="text-[10px] font-medium text-[#6C7A65]">Ông Bà</p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-0.5 text-balance text-[13.5px] font-semibold leading-snug text-[#283E27]"
                    >
                      {card.groom?.fatherName || 'Đặng Văn Thành'}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-balance text-[13.5px] font-semibold leading-snug text-[#283E27]"
                    >
                      {card.groom?.motherName || 'Trịnh Thị Mai'}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[#6D7867]">
                      {card.groom?.familyAddress || 'Số 48, đường Hoàng Diệu, Phường 5, TP. Đà Lạt, Lâm Đồng'}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-medium text-[#6C7A65]">Ông Bà</p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-0.5 text-balance text-[13.5px] font-semibold leading-snug text-[#283E27]"
                    >
                      {card.bride?.fatherName || 'Ngô Quang Hải'}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-balance text-[13.5px] font-semibold leading-snug text-[#283E27]"
                    >
                      {card.bride?.motherName || 'Lý Thị Kim Chi'}
                    </p>
                    <p className="mt-1 text-[10.5px] leading-relaxed text-[#6D7867]">
                      {card.bride?.familyAddress || 'Số 112, đường Lê Thị Pha, Phường 1, TP. Bảo Lộc, Lâm Đồng'}
                    </p>
                  </div>
                </div>

                <div className="relative z-10 mt-6 text-left">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#5B6E52]">
                    TRÂN TRỌNG BÁO TIN
                  </p>
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#5B6E52]">
                    LỄ THÀNH HÔN CỦA CON CHÚNG TÔI
                  </p>
                </div>

                {/* Editorial Couple Names + Interactive Cameo Avatars (Synced with Envelope Portraits!) */}
                <div className="relative z-10 mt-4 pr-16 text-left">
                  <div className="flex items-center gap-3.5">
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
                      className="group relative h-[54px] w-[54px] shrink-0 cursor-pointer overflow-hidden rounded-full ring-1 ring-[#6E8559]/45 shadow-[0_8px_18px_-8px_rgba(40,62,39,0.28)]"
                    >
                      <img
                        src={groomAvatar}
                        alt={`Chú rể ${groomFull}`}
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                      {isEditing && onSelectImageAsset && (
                        <span
                          data-studio-chrome="true"
                          className="absolute inset-0 flex items-center justify-center bg-black/45 text-white"
                        >
                          <Camera className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3
                        style={{ fontFamily: scriptFont }}
                        className="text-[clamp(28px,7.8vw,35px)] font-normal leading-[1.15] text-[#283E27]"
                      >
                        {groomFull}
                      </h3>
                      <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#6B7A63]">
                        {card.groom?.roleTitle || 'Trưởng Nam'}
                      </p>
                    </div>
                  </div>

                  <p
                    style={{ fontFamily: scriptFont }}
                    className="my-1 pl-16 text-[24px] leading-none text-[#6E8559]"
                  >
                    &amp;
                  </p>

                  <div className="flex items-center gap-3.5">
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
                      className="group relative h-[54px] w-[54px] shrink-0 cursor-pointer overflow-hidden rounded-full ring-1 ring-[#6E8559]/45 shadow-[0_8px_18px_-8px_rgba(40,62,39,0.28)]"
                    >
                      <img
                        src={brideAvatar}
                        alt={`Cô dâu ${brideFull}`}
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-105"
                      />
                      {isEditing && onSelectImageAsset && (
                        <span
                          data-studio-chrome="true"
                          className="absolute inset-0 flex items-center justify-center bg-black/45 text-white"
                        >
                          <Camera className="h-3.5 w-3.5" />
                        </span>
                      )}
                    </div>
                    <div className="min-w-0">
                      <h3
                        style={{ fontFamily: scriptFont }}
                        className="text-[clamp(28px,7.8vw,35px)] font-normal leading-[1.15] text-[#283E27]"
                      >
                        {brideFull}
                      </h3>
                      <p className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#6B7A63]">
                        {card.bride?.roleTitle || 'Út Nữ'}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Frameless Editorial Ceremony Date Split Directly on Cotton Paper */}
                <div className="relative z-10 mt-6 text-left">
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.16em] text-[#5B6E52]">
                    LỄ THÀNH HÔN ĐƯỢC CỬ HÀNH TẠI {ceremonyVenueTitle}
                  </p>
                  <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#283E27]">
                    VÀO LÚC {ceremonyTime} &nbsp;·&nbsp; {dateParts.weekday}
                  </p>

                  <div className="mt-2.5 flex items-center gap-3">
                    <span
                      style={{ fontFamily: serifFont }}
                      className="text-[40px] font-medium leading-none tabular-nums text-[#283E27]"
                    >
                      {dateParts.dayPadded}
                    </span>
                    <span className="h-8 w-px bg-[#6E8559]/45" />
                    <div className="leading-tight">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#283E27]">
                        THÁNG {dateParts.monthPadded}
                      </p>
                      <p className="mt-0.5 text-[12px] font-medium tabular-nums tracking-[0.12em] text-[#5E6D56]">
                        {dateParts.year}
                      </p>
                    </div>
                  </div>

                  {card.lunarDateDisplay && (
                    <p className="mt-2 text-[10px] font-medium uppercase tracking-[0.1em] text-[#6C7A65]">
                      ({card.lunarDateDisplay})
                    </p>
                  )}
                </div>

                <FlowingSageSilkDivider reducedMotion={reducedMotion} className="mt-5" />
              </section>
            </SilkReveal>
          );

        case 'gallery':
          return renderSection(
            'gallery',
            'Album Ảnh Cưới',
            <SilkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-4">
                <div className="flex items-center justify-end gap-2">
                  <ToDuyenBotanicalIcon kind="callaCrest" className="h-5 w-5 text-[#6E8559]" />
                  <h2
                    style={{ fontFamily: serifFont }}
                    className="text-right text-[15px] font-semibold uppercase tracking-[0.2em] text-[#283E27]"
                  >
                    ALBUM ẢNH
                  </h2>
                </div>

                <div className="mx-auto mt-4 max-w-[356px]">
                  <WeddingGalleryCarousel
                    gallery={galleryPhotos}
                    focalPoints={card.customDesign?.galleryImageFocalPoints}
                    coverLayout="vn-to-duyen-xanh-hoa-rum-lua"
                    galleryStyleOverride={card.customDesign?.galleryStyle}
                    galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                    galleryTransitionOverride={card.customDesign?.galleryTransition}
                    tokens={resolveCardVisualTokens(
                      card.themeId,
                      'vn-to-duyen-xanh-hoa-rum-lua'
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
              </section>
            </SilkReveal>
          );

        case 'story':
          return renderSection(
            'story',
            'Chuyện Tình Yêu',
            <SilkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-4 text-center">
                <div className="flex justify-center text-[#6E8559]">
                  <ToDuyenBotanicalIcon kind="silkKnot" className="h-5 w-16" />
                </div>
                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 text-[32px] leading-tight text-[#283E27]"
                >
                  {card.loveStoryTitle || 'Sợi Tơ Duyên Định Mệnh'}
                </h2>
                <p className="mx-auto mt-2.5 max-w-[324px] text-pretty text-[12.5px] leading-[1.85] text-[#495745]">
                  {card.loveStoryText ||
                    'Giữa muôn vàn cuộc gặp gỡ, sợi tơ duyên dịu dàng đã đưa chúng mình đến bên nhau. Từ những buổi chiều Đà Lạt se lạnh đến ngày nắm tay chung một con đường, hạnh phúc của chúng mình trọn vẹn hơn khi có sự hiện diện và chúc phúc của bạn.'}
                </p>

                {vipVideoEmbed && (
                  <div className="mx-auto mt-5 aspect-video max-w-[332px] overflow-hidden rounded-2xl shadow-[0_16px_32px_-16px_rgba(40,62,39,0.28)]">
                    <iframe
                      src={vipVideoEmbed}
                      title="Video kỷ niệm cưới"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      className="h-full w-full border-0"
                    />
                  </div>
                )}
              </section>
            </SilkReveal>
          );

        case 'countdown':
          return renderSection(
            'countdown',
            'Thông Tin Tiệc Cưới, Đếm Ngược & Lịch Tháng Không Khung',
            <SilkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-6 pb-4 pt-5 text-center">
                {/* Fresh White Calla Lily Peeking Gently from Left Margin */}
                <img
                  src={CALLA_SINGLE_RGBA}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  style={{
                    transform: 'scaleX(-1) rotate(-18deg)',
                  }}
                  className="pointer-events-none absolute -left-8 top-10 z-0 w-[112px] object-contain opacity-95 drop-shadow-[0_8px_16px_rgba(44,60,38,0.12)]"
                />

                <h2
                  style={{ fontFamily: serifFont }}
                  className="relative z-10 text-[15px] font-semibold uppercase tracking-[0.2em] text-[#283E27]"
                >
                  THÔNG TIN TIỆC CƯỚI
                </h2>
                <p className="relative z-10 mt-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#4C5C47]">
                  TIỆC CƯỚI SẼ DIỄN RA VÀO LÚC:
                </p>
                <p className="relative z-10 mt-2 text-[11.5px] font-bold uppercase tracking-[0.2em] text-[#283E27]">
                  {dateParts.weekday} &nbsp;·&nbsp; {banquetTime}
                </p>

                {/* Frameless Editorial Banquet Date Split */}
                <div className="relative z-10 mt-3 flex items-center justify-center gap-3.5">
                  <span
                    style={{ fontFamily: serifFont }}
                    className="text-[44px] font-medium leading-none tabular-nums text-[#283E27]"
                  >
                    {dateParts.dayPadded}
                  </span>
                  <span className="h-9 w-px bg-[#6E8559]/50" />
                  <div className="text-left leading-tight">
                    <p className="text-[11.5px] font-semibold uppercase tracking-[0.18em] text-[#283E27]">
                      THÁNG {dateParts.monthPadded}
                    </p>
                    <p className="mt-0.5 text-[12.5px] font-medium tabular-nums tracking-[0.12em] text-[#5E6D56]">
                      {dateParts.year}
                    </p>
                  </div>
                </div>

                {card.lunarDateDisplay && (
                  <p className="relative z-10 mt-2.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-[#5A6A54]">
                    ({card.lunarDateDisplay})
                  </p>
                )}

                {/* Frameless Inline Countdown Directly on Cotton Paper (ZERO Boxes!) */}
                <div className="relative z-10 mt-7">
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[14px] font-semibold uppercase tracking-[0.22em] text-[#283E27]"
                  >
                    CÙNG ĐẾM NGƯỢC
                  </p>
                  {countdown.isPast ? (
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-2 text-[17px] font-semibold italic text-[#4D6342]"
                    >
                      Hạnh phúc viên mãn — Trăm năm tơ duyên
                    </p>
                  ) : (
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-2 text-[18px] font-semibold tabular-nums tracking-[0.04em] text-[#283E27]"
                    >
                      {countdown.days} ngày {String(countdown.hours).padStart(2, '0')} giờ{' '}
                      {String(countdown.minutes).padStart(2, '0')} phút{' '}
                      {String(countdown.seconds).padStart(2, '0')} giây
                    </p>
                  )}
                </div>

                {/* Frameless Welcome & Banquet Time Pair Directly on Background */}
                <div className="relative z-10 mx-auto mt-5 flex max-w-[230px] items-center justify-center gap-7">
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#6B7A63]">
                      ĐÓN KHÁCH
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-0.5 text-[21px] font-semibold tabular-nums text-[#283E27]"
                    >
                      {welcomeTime}
                    </p>
                  </div>
                  <span className="h-7 w-px bg-[#6E8559]/35" />
                  <div>
                    <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-[#6B7A63]">
                      KHAI TIỆC
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-0.5 text-[21px] font-semibold tabular-nums text-[#283E27]"
                    >
                      {banquetTime}
                    </p>
                  </div>
                </div>

                {/* 100% FRAMELESS MONTH CALENDAR DIRECTLY ON COTTON PAPER (NO OUTER BORDER BOX!) */}
                <div className="relative z-10 mx-auto mt-7 max-w-[308px]">
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="text-[28px] leading-none text-[#283E27]"
                  >
                    Tháng {dateParts.month} / {dateParts.year}
                  </p>
                  <div className="mx-auto mt-2.5 h-px w-48 bg-gradient-to-r from-transparent via-[#6E8559]/45 to-transparent" />

                  <div className="mt-3 grid grid-cols-7 text-center text-[10px] font-semibold uppercase tracking-[0.12em] text-[#6E8559]">
                    {WEEKDAYS_VI.map((wd) => (
                      <span key={wd} className="py-1">
                        {wd}
                      </span>
                    ))}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-[12px]">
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
                              ? 'cursor-pointer rounded-full hover:bg-[#6E8559]/15'
                              : 'cursor-default'
                          }`}
                        >
                          {isWeddingDay && (
                            <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                              <ToDuyenBotanicalIcon kind="calendarLeaf" className="h-8 w-8" />
                            </span>
                          )}
                          <span
                            className={`relative z-10 ${
                              isWeddingDay
                                ? 'font-bold text-[#FAFBF7]'
                                : dayNum
                                  ? 'font-medium text-[#374535]'
                                  : ''
                            }`}
                          >
                            {dayNum ?? ''}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Frameless Calendar Export Link & Sage Silk RSVP Pill */}
                <div className="relative z-10 mx-auto mt-4 flex max-w-[300px] flex-col items-center">
                  <button
                    type="button"
                    onClick={handleAddCalendar}
                    className="self-end cursor-pointer text-[11px] font-medium text-[#4A5D43] underline underline-offset-4 transition hover:text-[#234425]"
                  >
                    + Thêm vào lịch
                  </button>

                  <button
                    type="button"
                    onClick={scrollToRsvp}
                    className="mt-3.5 inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-full bg-[#5B7547] px-8 py-2 text-[10.5px] font-semibold uppercase tracking-[0.22em] text-[#FAFBF7] shadow-[0_12px_24px_-10px_rgba(68,94,48,0.48)] transition hover:-translate-y-0.5 hover:bg-[#496138]"
                  >
                    XÁC NHẬN THAM DỰ
                  </button>
                </div>

                <FlowingSageSilkDivider flip reducedMotion={reducedMotion} className="mt-6" />
              </section>
            </SilkReveal>
          );

        case 'events':
          return renderSection(
            'events',
            'Địa Điểm Tiệc Cưới, Dress Code & Lịch Trình',
            <SilkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <div>
                <section className="relative px-6 py-4 text-left">
                  <h2
                    style={{ fontFamily: serifFont }}
                    className="text-center text-[15px] font-semibold uppercase tracking-[0.2em] text-[#283E27]"
                  >
                    TIỆC CƯỚI SẼ TỔ CHỨC TẠI
                  </h2>

                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-3 text-center text-balance text-[16px] font-semibold text-[#283E27]"
                  >
                    {venueName}
                  </p>
                  <p className="mx-auto mt-1 max-w-[310px] text-center text-[11.5px] leading-relaxed text-[#5E6D57]">
                    {venueAddress}
                  </p>

                  {/* Soft Embedded Map Directly on Cotton Sheet */}
                  <div className="mx-auto mt-4 max-w-[330px] overflow-hidden rounded-xl shadow-[0_14px_28px_-16px_rgba(40,62,39,0.26)]">
                    <iframe
                      title={`Bản đồ ${venueName}`}
                      src={embedMapSrc}
                      loading="lazy"
                      referrerPolicy="no-referrer-when-downgrade"
                      className="h-[178px] w-full border-0"
                    />
                  </div>

                  <div className="mt-3 flex justify-center">
                    <a
                      href={venueMapUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 px-3 text-[12px] font-semibold text-[#283E27] transition hover:text-[#5B7547]"
                    >
                      <ToDuyenBotanicalIcon kind="compassArrow" className="h-3.5 w-3.5 text-[#5B7547]" />
                      <span>Chỉ đường</span>
                    </a>
                  </div>

                  {/* FRAMELESS DRESS CODE DIRECTLY ON PAPER */}
                  <div className="mt-6 pt-2">
                    <h3
                      style={{ fontFamily: serifFont }}
                      className="text-[14px] font-semibold uppercase tracking-[0.2em] text-[#283E27]"
                    >
                      DRESS CODE
                    </h3>
                    <p className="mt-1 text-[11.5px] font-medium text-[#5A6953]">
                      {dressCodeTitle}
                    </p>

                    <div className="mt-3 flex items-center gap-3">
                      {dressSwatches.map((hex, i) => (
                        <span
                          key={`${hex}-${i}`}
                          style={{ backgroundColor: hex }}
                          title={hex}
                          className="h-7 w-7 rounded-full ring-1 ring-[#283E27]/15 shadow-[0_4px_10px_-3px_rgba(40,62,39,0.22)]"
                        />
                      ))}
                    </div>

                    {dressCodeNote && (
                      <p className="mt-2.5 text-[11.5px] leading-relaxed text-[#64725E]">
                        {dressCodeNote}
                      </p>
                    )}
                  </div>
                </section>

                {/* LỊCH TRÌNH NGÀY CƯỚI — FRAMELESS VERTICAL BOTANICAL STEM TIMELINE */}
                <section className="relative overflow-hidden px-6 pb-4 pt-5">
                  <img
                    src={CALLA_SINGLE_RGBA}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{ transform: 'rotate(-14deg)' }}
                    className="pointer-events-none absolute -right-8 top-4 z-0 w-[112px] object-contain opacity-95 drop-shadow-[0_8px_16px_rgba(44,60,38,0.12)]"
                  />

                  <h2
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 text-center text-[15px] font-semibold uppercase tracking-[0.2em] text-[#283E27]"
                  >
                    LỊCH TRÌNH NGÀY CƯỚI
                  </h2>

                  <div className="relative z-10 mx-auto mt-6 max-w-[300px]">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute bottom-3 left-1/2 top-3 w-px -translate-x-1/2 bg-[#6E8559]/45"
                    />

                    <div className="space-y-5">
                      {timelineItems.map((item, idx) => {
                        const iconKind = timelineIcons[idx % timelineIcons.length];
                        return (
                          <div
                            key={item.id || idx}
                            className="grid grid-cols-[1fr_20px_1fr] items-center gap-3"
                          >
                            <div className="flex items-center justify-end gap-2.5 text-right">
                              <ToDuyenBotanicalIcon
                                kind={iconKind}
                                className="h-6 w-6 shrink-0 text-[#5B7547]"
                              />
                              <span
                                style={{ fontFamily: serifFont }}
                                className="text-[14px] font-semibold tabular-nums text-[#283E27]"
                              >
                                {item.time}
                              </span>
                            </div>

                            <div className="flex justify-center">
                              <span className="h-2.5 w-2.5 rounded-full bg-[#5B7547] ring-4 ring-[#FAFBF7]" />
                            </div>

                            <div className="text-left">
                              <p className="text-balance text-[12.5px] font-medium leading-snug text-[#2E3C2C]">
                                {item.title}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  <FlowingSageSilkDivider reducedMotion={reducedMotion} className="mt-6" />
                </section>
              </div>
            </SilkReveal>
          );

        case 'rsvp':
          return renderSection(
            'rsvp',
            'Sổ Lưu Bút & Xác Nhận Tham Dự',
            <SilkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section ref={rsvpSectionRef} className="relative px-6 py-4 text-center">
                <h2
                  style={{ fontFamily: serifFont }}
                  className="text-[15px] font-semibold uppercase tracking-[0.22em] text-[#283E27]"
                >
                  SỔ LƯU BÚT
                </h2>
                <p className="mt-1 text-[11.5px] italic text-[#62725B]">
                  Gửi lời chúc tốt đẹp &amp; xác nhận tham dự cùng {groomShort} &amp; {brideShort}
                </p>

                {rsvpDone ? (
                  <div className="mx-auto mt-5 max-w-[316px] border-y border-[#6E8559]/35 py-4 text-center">
                    <CheckCircle2 className="mx-auto h-6 w-6 text-[#5B7547]" />
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1.5 text-[16px] font-semibold text-[#283E27]"
                    >
                      Cảm ơn bạn đã gửi lời chúc &amp; xác nhận!
                    </p>
                    <button
                      type="button"
                      onClick={() => setRsvpDone(false)}
                      className="mt-2 cursor-pointer text-[11px] font-semibold uppercase tracking-[0.18em] text-[#5B7547] underline underline-offset-4 hover:text-[#283E27]"
                    >
                      Gửi thêm lời chúc khác
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={handleSubmitRsvp}
                    className="mx-auto mt-5 max-w-[320px] space-y-4 text-left"
                  >
                    <input
                      type="text"
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="Nhập tên của bạn hoặc gia đình*"
                      className="w-full border-0 border-b border-[#6E8559]/50 bg-transparent px-1 py-2 text-[13px] text-[#283E27] outline-none placeholder:text-[#889681] focus:border-[#283E27]"
                    />

                    <textarea
                      rows={2}
                      value={rsvpMessage}
                      onChange={(e) => setRsvpMessage(e.target.value)}
                      placeholder="Nhập lời chúc phúc tới cô dâu & chú rể*"
                      className="w-full resize-none border-0 border-b border-[#6E8559]/50 bg-transparent px-1 py-2 text-[13px] text-[#283E27] outline-none placeholder:text-[#889681] focus:border-[#283E27]"
                    />

                    <div className="grid grid-cols-2 gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setRsvpSide('groom')}
                        className={`min-h-[36px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'groom'
                            ? 'border-[#5B7547] bg-[#5B7547] text-white'
                            : 'border-[#6E8559]/40 text-[#52624C] hover:border-[#5B7547]'
                        }`}
                      >
                        Khách Nhà Trai
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpSide('bride')}
                        className={`min-h-[36px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpSide === 'bride'
                            ? 'border-[#5B7547] bg-[#5B7547] text-white'
                            : 'border-[#6E8559]/40 text-[#52624C] hover:border-[#5B7547]'
                        }`}
                      >
                        Khách Nhà Gái
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('attending')}
                        className={`min-h-[36px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpStatus === 'attending'
                            ? 'border-[#283E27] bg-[#283E27]/10 text-[#283E27]'
                            : 'border-[#6E8559]/35 text-[#667560]'
                        }`}
                      >
                        Sẽ Tham Dự
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[36px] cursor-pointer rounded-full border px-3 text-[11px] font-semibold transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#283E27] bg-[#283E27]/10 text-[#283E27]'
                            : 'border-[#6E8559]/35 text-[#667560]'
                        }`}
                      >
                        Gửi Lời Chúc Từ Xa
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between border-b border-[#6E8559]/30 pb-2 text-[12px] text-[#4E5E49]">
                        <span>Số người đi cùng:</span>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#6E8559]/55 text-sm font-bold text-[#4D6342]"
                          >
                            −
                          </button>
                          <span className="w-5 text-center font-bold tabular-nums text-[#283E27]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-[#6E8559]/55 text-sm font-bold text-[#4D6342]"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}

                    {rsvpError && (
                      <p className="text-[11.5px] font-medium text-[#B91C1C]">{rsvpError}</p>
                    )}

                    <div className="flex justify-end pt-1">
                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#5B7547] px-7 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#FAFBF7] shadow-[0_10px_22px_-10px_rgba(68,94,48,0.5)] transition hover:bg-[#496138] disabled:opacity-60"
                      >
                        <PenLine className="h-3.5 w-3.5" />
                        <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Lời Chúc'}</span>
                      </button>
                    </div>
                  </form>
                )}

                {/* Frameless Open-Air Wishes Stream Directly on Cotton Paper (ZERO Boxes!) */}
                {wishes.length > 0 && (
                  <div className="mx-auto mt-7 max-w-[320px] divide-y divide-[#6E8559]/22 border-t border-[#6E8559]/30 text-left">
                    {wishes.slice(0, 6).map((w) => (
                      <div key={w.id} className="py-3">
                        <div className="flex items-baseline justify-between gap-2">
                          <p
                            style={{ fontFamily: serifFont }}
                            className="text-[14px] font-bold text-[#283E27]"
                          >
                            {w.authorName}
                          </p>
                          <span className="text-[10px] text-[#7F8E78]">
                            {formatRelativeDateVi(w.createdAt)}
                          </span>
                        </div>
                        <p className="mt-0.5 text-[12px] leading-relaxed text-[#465442]">
                          {w.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </SilkReveal>
          );

        case 'gift':
          return renderSection(
            'gift',
            'Hộp Quà Mừng (VietQR)',
            <SilkReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-6 py-5 text-center">
                <h2
                  style={{ fontFamily: serifFont }}
                  className="text-[15px] font-semibold uppercase tracking-[0.22em] text-[#283E27]"
                >
                  HỘP QUÀ MỪNG
                </h2>

                {/* Fanned Pair of Photorealistic Calla Lily & Celadon-Sage Gift Envelopes */}
                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="group mx-auto mt-4 flex cursor-pointer flex-col items-center focus:outline-none"
                >
                  <img
                    src={GIFT_ENVELOPES_RGBA}
                    alt="Mở hộp quà mừng cưới"
                    draggable={false}
                    className="w-[184px] object-contain drop-shadow-[0_16px_26px_rgba(44,60,38,0.18)] transition duration-500 group-hover:-translate-y-1.5 group-hover:scale-[1.03]"
                  />
                  <span className="mt-2.5 text-[11px] font-medium italic tracking-[0.08em] text-[#5B7547] underline-offset-4 group-hover:underline">
                    Nhấn để mở mã QR mừng cưới
                  </span>
                </button>
              </section>
            </SilkReveal>
          );

        default:
          return null;
      }
    };

    return (
      <div
        className={
          isMobileFrame
            ? 'w-full'
            : 'min-h-[100dvh] w-full bg-gradient-to-b from-[#DCE6D4] via-[#E6EEE0] to-[#DAE4D1]'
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
          style={seamlessCottonStyle}
          className={`relative mx-auto w-full overflow-x-clip ${
            isMobileFrame
              ? 'max-w-full'
              : 'max-w-[448px] shadow-[0_32px_90px_-24px_rgba(40,62,39,0.24)]'
          } ${!isOpen ? 'h-[100dvh] max-h-[100dvh] overflow-hidden' : 'min-h-[100dvh]'}`}
        >
          <style>{TDX_KEYFRAMES}</style>

          {/* Studio Direct Text Editing Layer */}
          <UniversalTextEditLayer
            rootRef={rootRef}
            controls={resolvedSubControls}
            syncKey={autoTextSyncKey}
          />

          {/* ====================================================================
              PHOTOREALISTIC CELADON-SAGE COTTON ENVELOPE & CALLA LILY OPENING RITUAL
              - Real photographed handmade deckle-edge celadon-sage cotton envelope
              - Real fresh creamy-white Calla Lilies & flowing satin silk ribbon (ZERO peach flowers!)
              - Real embossed Pearl-Celadon Botanical Wax Seal lifting softly on tap
              - 2 live Groom & Bride portraits + vellum keepsake slip gliding smoothly out of pocket
              - Zero fake 3D polygons, 100% tactile flat-lay couture choreography!
             ==================================================================== */}
          {!isOpen && (
            <div
              style={{
                ...seamlessCottonStyle,
                opacity: isDissolving ? 0 : 1,
                transition: reducedMotion
                  ? 'none'
                  : 'opacity 620ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className={`${
                isMobileFrame ? 'absolute' : 'fixed'
              } inset-0 z-50 mx-auto flex h-full w-full ${
                isMobileFrame ? 'max-w-full' : 'max-w-[448px]'
              } flex-col items-center justify-between overflow-hidden px-5 pb-[max(1.9rem,env(safe-area-inset-bottom))] pt-[max(2.1rem,env(safe-area-inset-top))]`}
            >
              {/* Soft Morning Celadon Sunlight Aura */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'radial-gradient(ellipse 86% 64% at 50% 46%, rgba(255,255,252,0.65) 0%, rgba(235,242,229,0.28) 58%, rgba(214,226,204,0.36) 100%)',
                }}
                className="pointer-events-none absolute inset-0"
              />

              {/* Flowing Satin Silk Ribbon Drifting Across Upper-Left & Lower Edge */}
              <img
                src={SAGE_RIBBON_RGBA}
                alt=""
                aria-hidden="true"
                draggable={false}
                style={{
                  transform: isUnflapped
                    ? 'translate3d(0, 12px, 0) scaleX(1.06)'
                    : 'translate3d(0, 0, 0) scaleX(1.04)',
                  transition: 'transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="pointer-events-none absolute -left-3 bottom-[16%] z-[5] w-[108%] max-w-none object-contain opacity-80"
              />

              {/* Ambient Morning Dew & Pollen Motes */}
              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-10 overflow-hidden"
                >
                  {AMBIENT_DEW_POINTS.map((d, idx) => (
                    <span
                      key={idx}
                      style={{
                        left: d.left,
                        top: d.top,
                        width: `${d.size}px`,
                        height: `${d.size}px`,
                        backgroundColor: idx % 2 === 0 ? '#8CA375' : '#D5C39A',
                        animation: `tdxAmbientDew ${d.dur}s ease-in-out ${d.delay}s infinite`,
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
                  transform: isUnflapped ? 'translate3d(0, -6px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 420ms ease, transform 640ms cubic-bezier(0.22, 1, 0.36, 1)',
                }}
                className="relative z-20 flex w-full flex-col items-center text-center"
              >
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.34em] text-[#5B7547]">
                  TƠ DUYÊN TRĂM NĂM · THIỆP MỜI
                </p>
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 text-[clamp(32px,8.5vw,40px)] leading-[1.12] text-[#283E27]"
                >
                  <SmartCoupleNames
                    left={groomShort}
                    sep={<span className="text-[0.74em] text-[#6E8559]">&amp;</span>}
                    right={brideShort}
                  />
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-0.5 text-[11.5px] font-semibold tracking-[0.28em] text-[#5F7058]"
                >
                  {dateParts.dotStamp}
                </p>
              </div>

              {/* CENTER REAL PHOTOGRAPHED CELADON-SAGE DECKLE COTTON ENVELOPE STAGE */}
              <div
                role="button"
                tabIndex={0}
                aria-label="Chạm để mở phong bì thiệp cưới"
                onClick={handleOpenEnvelope}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleOpenEnvelope();
                  }
                }}
                className="group relative z-20 my-auto flex w-full max-w-[332px] cursor-pointer items-center justify-center select-none focus:outline-none"
              >
                {/* Shared 640x801 Photorealistic Envelope Stage (Hinge at y = 41.54%) */}
                <div className="relative aspect-[640/801] w-full">
                  {/* Soft Natural Paper Contact Shadow Under Lower Rectangular Body */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[6%] bottom-[3%] top-[43%] rounded-[10px] shadow-[0_26px_46px_-18px_rgba(38,56,34,0.38)]"
                  />

                  {/* LAYER 1 (z-10): Real Photographed Lower Envelope Body + Warm Cream Silk-Cotton Inner Cavity */}
                  <img
                    src={ENV_BODY_BACK_RGBA}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 z-10 h-full w-full object-contain"
                  />

                  {/* LAYER 2 (z-12): Real Photographed Unfolded Cream-Lined Top V-Flap (Unfolds Smoothly in 2D!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      top: 0,
                      left: 0,
                      right: 0,
                      height: '41.95%',
                      transformOrigin: '50% 100%',
                      transform: isUnflapped
                        ? 'translate3d(0, 0, 0) scaleY(1)'
                        : 'translate3d(0, 4px, 0) scaleY(0.08)',
                      opacity: isUnflapped ? 1 : 0,
                      transition:
                        'transform 640ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease',
                    }}
                    className="pointer-events-none absolute z-[12]"
                  >
                    <img
                      src={ENV_OPEN_FLAP_RGBA}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain drop-shadow-[0_-6px_14px_rgba(40,56,36,0.12)]"
                    />
                  </div>

                  {/* LAYER 3 (z-20): THREE TACTILE KEEPSAKES PHYSICALLY INSIDE THE POCKET (Behind z-30 Front V-Pocket!) */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-[7%] bottom-[6%] top-[10%] z-20 flex items-end justify-center"
                  >
                    {/* Center Translucent Cotton-Vellum Calligraphy Slip */}
                    <div
                      style={{
                        transform: isEmerging
                          ? 'translate3d(0, -68%, 0) scale(1)'
                          : isUnflapped
                            ? 'translate3d(0, -24%, 0) scale(0.96)'
                            : 'translate3d(0, 26%, 0) scale(0.92)',
                        opacity: isUnflapped ? 0.96 : 0,
                        transition:
                          'transform 1080ms cubic-bezier(0.19, 1, 0.22, 1), opacity 360ms ease 60ms',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute bottom-[12%] w-[52%] rounded-[4px] border border-[#DCE4D2] bg-[#FCFDF9]/95 px-3 py-3.5 text-center shadow-[0_14px_28px_-12px_rgba(38,54,34,0.24)] backdrop-blur-[1px]"
                    >
                      <p className="text-[7.5px] font-semibold uppercase tracking-[0.26em] text-[#6E8559]">
                        TRĂM NĂM HẠNH PHÚC
                      </p>
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="mt-1 truncate text-[18px] leading-tight text-[#283E27]"
                      >
                        {groomInitial} &amp; {brideInitial}
                      </p>
                      <div className="mx-auto mt-1 h-px w-12 bg-[#6E8559]/35" />
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-1 text-[9.5px] font-semibold tracking-[0.2em] text-[#5B7053]"
                      >
                        {dateParts.dotStamp}
                      </p>
                    </div>

                    {/* Left Fine-Art Portrait Print — Groom (Live Synced with groomAvatar & groomShort!) */}
                    <div
                      style={{
                        transform: isEmerging
                          ? 'translate3d(-38%, -44%, 0) rotate(-7.5deg) scale(1)'
                          : isUnflapped
                            ? 'translate3d(-16%, -12%, 0) rotate(-3deg) scale(0.95)'
                            : 'translate3d(-6%, 34%, 0) rotate(-1deg) scale(0.9)',
                        opacity: isUnflapped ? 1 : 0,
                        transition:
                          'transform 1060ms cubic-bezier(0.19, 1, 0.22, 1) 40ms, opacity 340ms ease 90ms',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute bottom-[9%] w-[43%] rounded-[3px] border border-[#DFD8C8] bg-[#FFFDF9] p-1.5 pb-3.5 shadow-[0_18px_32px_-12px_rgba(34,48,30,0.34)]"
                    >
                      <div className="aspect-[3/3.8] w-full overflow-hidden bg-[#ECEEE6]">
                        <img
                          src={groomAvatar}
                          alt={`Chú rể ${groomShort}`}
                          draggable={false}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="mt-1 truncate py-1 text-center text-[14.5px] leading-[1.35] text-[#283E27]"
                      >
                        {groomShort}
                      </p>
                    </div>

                    {/* Right Fine-Art Portrait Print — Bride (Live Synced with brideAvatar & brideShort!) */}
                    <div
                      style={{
                        transform: isEmerging
                          ? 'translate3d(38%, -44%, 0) rotate(7.5deg) scale(1)'
                          : isUnflapped
                            ? 'translate3d(16%, -12%, 0) rotate(3deg) scale(0.95)'
                            : 'translate3d(6%, 34%, 0) rotate(1deg) scale(0.9)',
                        opacity: isUnflapped ? 1 : 0,
                        transition:
                          'transform 1080ms cubic-bezier(0.19, 1, 0.22, 1) 95ms, opacity 340ms ease 120ms',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute bottom-[9%] w-[43%] rounded-[3px] border border-[#DFD8C8] bg-[#FFFDF9] p-1.5 pb-3.5 shadow-[0_18px_32px_-12px_rgba(34,48,30,0.34)]"
                    >
                      <div className="aspect-[3/3.8] w-full overflow-hidden bg-[#ECEEE6]">
                        <img
                          src={brideAvatar}
                          alt={`Cô dâu ${brideShort}`}
                          draggable={false}
                          className="h-full w-full object-cover object-top"
                        />
                      </div>
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="mt-1 truncate py-1 text-center text-[14.5px] leading-[1.35] text-[#5B7547]"
                      >
                        {brideShort}
                      </p>
                    </div>
                  </div>

                  {/* LAYER 4 (z-30): Real Photographed Celadon-Sage Deckle Front V-Pocket (Overlaps Lower Portraits!) */}
                  <img
                    src={ENV_FRONT_POCKET_RGBA}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 z-30 h-full w-full object-contain"
                  />

                  {/* LAYER 5 (z-35): Real Photographed Closed Deckle V-Flap (Lifts Smoothly Away on Unflap!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      transformOrigin: '50% 42%',
                      transform: isUnflapped
                        ? 'translate3d(0, -6%, 0) scaleY(0.12)'
                        : 'translate3d(0, 0, 0) scaleY(1)',
                      opacity: isUnflapped ? 0 : 1,
                      transition:
                        'transform 460ms cubic-bezier(0.32, 0, 0.24, 1), opacity 280ms ease 110ms',
                    }}
                    className="pointer-events-none absolute inset-0 z-[35]"
                  >
                    <img
                      src={ENV_CLOSED_STAGE_RGBA}
                      alt=""
                      draggable={false}
                      className="h-full w-full object-contain"
                    />
                    {/* Delicate Embossed Champagne-Ivory Monogram on Closed Cotton Flap */}
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="absolute inset-x-0 top-[51%] text-center text-[23px] leading-none text-[#FAFBF6]/90 drop-shadow-[0_1px_2px_rgba(38,54,32,0.32)]"
                    >
                      {groomInitial}
                      <span className="mx-0.5 text-[0.74em] text-[#EFE3C8]">&amp;</span>
                      {brideInitial}
                    </p>
                  </div>

                  {/* LAYER 6 (z-40): Real Photographed Fresh Creamy-White Calla Lilies Arching Gracefully */}
                  <img
                    src={CALLA_PAIR_RGBA}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    style={{
                      transform: isUnflapped
                        ? 'translate3d(16px, -10px, 0) rotate(22deg) scale(0.95)'
                        : 'translate3d(0, 0, 0) rotate(14deg) scale(1)',
                      opacity: isDissolving ? 0 : 1,
                      transition:
                        'transform 780ms cubic-bezier(0.22, 1, 0.36, 1), opacity 480ms ease',
                    }}
                    className="pointer-events-none absolute -right-5 top-[12%] z-40 w-[34%] object-contain drop-shadow-[0_10px_18px_rgba(36,52,32,0.22)]"
                  />

                  {/* LAYER 7 (z-50): REAL MACRO PEARL-CELADON BOTANICAL WAX SEAL AT V-FLAP APEX */}
                  <div
                    style={{
                      left: '50%',
                      top: '75.5%',
                      transform: isUntying
                        ? 'translate(-50%, -50%) translate3d(8px, -18px, 0) scale(1.08) rotate(8deg)'
                        : 'translate(-50%, -50%) scale(1)',
                      opacity: isUntying ? 0 : 1,
                      transition:
                        'transform 460ms cubic-bezier(0.22, 1, 0.36, 1), opacity 340ms ease 110ms',
                    }}
                    className="pointer-events-none absolute z-50 h-[70px] w-[70px] sm:h-[74px] sm:w-[74px]"
                  >
                    {!reducedMotion && !isUntying && (
                      <span
                        aria-hidden="true"
                        style={{ animation: 'tdxPulseHalo 3.2s ease-in-out infinite' }}
                        className="pointer-events-none absolute -inset-2 rounded-full border border-[#FAFBF7]/75"
                      />
                    )}
                    <div className="relative h-full w-full overflow-hidden rounded-full drop-shadow-[0_8px_14px_rgba(32,48,28,0.34)]">
                      <img
                        src={PEARL_WAX_SEAL_RGBA}
                        alt=""
                        draggable={false}
                        className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.06]"
                      />
                      {!reducedMotion && !isUntying && (
                        <span
                          aria-hidden="true"
                          style={{
                            background:
                              'linear-gradient(90deg, transparent 0%, rgba(255,255,250,0.62) 50%, transparent 100%)',
                            animation: 'tdxSealGleam 4.2s ease-in-out infinite',
                          }}
                          className="pointer-events-none absolute inset-y-0 w-1/2"
                        />
                      )}
                    </div>
                  </div>

                  {/* Delicate White Calla Petal & Celadon Dew Motes Released on Unseal */}
                  {!reducedMotion && isUntying && (
                    <div
                      aria-hidden="true"
                      style={{ left: '50%', top: '75.5%' }}
                      className="pointer-events-none absolute z-50 h-0 w-0"
                    >
                      {UNSEAL_DEW_MOTES.map((m, i) => (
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
                              animation: `tdxDewMote 980ms cubic-bezier(0.22, 1, 0.36, 1) ${m.delay}ms forwards`,
                            } as React.CSSProperties
                          }
                          className="absolute -left-1 -top-1"
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* BOTTOM VIP PERSONALIZED GUEST GREETING & TACTILE SILK CTA */}
              <div
                style={{
                  opacity: isUntying ? 0 : 1,
                  transform: isUntying ? 'translate3d(0, 10px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 340ms ease, transform 420ms ease',
                }}
                className="relative z-20 flex w-full max-w-[304px] flex-col items-center text-center"
              >
                <p className="text-[9px] font-semibold uppercase tracking-[0.3em] text-[#5B7547]">
                  TRÂN TRỌNG KÍNH MỜI
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[19px] font-semibold italic text-[#283E27]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>
                <div className="mt-1.5 h-px w-36 bg-gradient-to-r from-transparent via-[#6E8559]/55 to-transparent" />

                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="mt-3.5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full bg-[#5B7547] px-7 py-2.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#FAFBF7] shadow-[0_14px_28px_-10px_rgba(68,94,48,0.5)] transition duration-300 hover:-translate-y-0.5 hover:bg-[#496138] active:scale-[0.98]"
                >
                  <span>Chạm Mở Phong Bì</span>
                </button>
                <p className="mt-1.5 text-[9.5px] tracking-[0.14em] text-[#6D7C66]">
                  Chạm dấu sáp ngọc bích để mở thiệp mời
                </p>
              </div>
            </div>
          )}

          {/* ====================================================================
              MAIN CONTINUOUS FRAMELESS "TƠ DUYÊN - XANH" INVITATION SHEET
              100% unified seamless warm ivory cotton paper — ZERO calendar/time boxes!
             ==================================================================== */}
          <main
            aria-hidden={!isOpen}
            style={{
              opacity: isOpen || isDissolving ? 1 : 0,
              transition: reducedMotion ? 'none' : 'opacity 620ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
            className={`relative z-10 pb-10 ${
              !isOpen && !isDissolving
                ? 'pointer-events-none invisible select-none'
                : !isOpen
                  ? 'pointer-events-none select-none'
                  : 'visible'
            }`}
          >
            {/* ------------------------------------------------------------------
                1. HERO — FRESH WHITE CALLA LILIES, OVERLAPPING DUO PRINTS & SILK RIBBON
               ------------------------------------------------------------------ */}
            <InteractiveSectionBlock
              blockId="hero"
              label="Bìa chính Tơ Duyên Xanh"
              transform={card.customDesign?.heroTransform}
              controls={blockControls}
            >
              <header className="relative overflow-hidden px-6 pb-3 pt-9">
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

                {/* Graceful Blooming White Calla Lilies Arching From Upper-Right Corner */}
                <img
                  src={CALLA_PAIR_RGBA}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  style={{
                    transform: 'rotate(-24deg)',
                    transformOrigin: '80% 35%',
                    animation: reducedMotion ? undefined : 'tdxBreezeSway 9s ease-in-out infinite',
                  }}
                  className="pointer-events-none absolute -right-5 -top-4 z-10 w-[178px] object-contain drop-shadow-[0_12px_20px_rgba(44,60,38,0.14)]"
                />

                {/* Overlapping Duo Tilted Fine-Art Prints (Matches TƠ DUYÊN - XANH Reference & 100% Live Editable!) */}
                <div className="relative z-20 mx-auto mt-10 h-[318px] w-full max-w-[308px]">
                  {/* Upper-Left Fine-Art Print (Primary Hero Asset) */}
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
                    style={{ transform: 'rotate(-5.5deg)' }}
                    className="group absolute left-3 top-0 z-10 aspect-[3/3.85] w-[166px] cursor-pointer rounded-[4px] border border-[#D8E0CE] bg-[#FFFDF9] p-1.5 shadow-[0_18px_36px_-16px_rgba(38,56,34,0.32)] transition duration-500 hover:z-30 hover:scale-[1.02]"
                  >
                    <div className="h-full w-full overflow-hidden rounded-[2px] bg-[#ECEEE6]">
                      <img
                        src={heroPhoto}
                        alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                        style={{
                          objectPosition: resolveFocalPosition(heroPhoto, true),
                        }}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                    {isEditing && onSelectImageAsset && (
                      <span
                        data-studio-chrome="true"
                        className="absolute bottom-2.5 left-2.5 z-40 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9.5px] font-semibold text-white"
                      >
                        <Camera className="h-2.5 w-2.5" /> Ảnh bìa 1
                      </span>
                    )}
                  </div>

                  {/* Lower-Right Overlapping Fine-Art Print (Live Editable Secondary Photo!) */}
                  <div
                    data-image-asset={`gallery:${secondHeroEntry.rawIdx}`}
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      if (isEditing && onSelectImageAsset) {
                        e.stopPropagation();
                        onSelectImageAsset(`gallery:${secondHeroEntry.rawIdx}`);
                      } else {
                        const lb = lightboxPhotos.indexOf(secondHeroEntry.url);
                        setLightboxIdx(lb >= 0 ? lb : 0);
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (isEditing && onSelectImageAsset) {
                          onSelectImageAsset(`gallery:${secondHeroEntry.rawIdx}`);
                        } else {
                          const lb = lightboxPhotos.indexOf(secondHeroEntry.url);
                          setLightboxIdx(lb >= 0 ? lb : 0);
                        }
                      }
                    }}
                    style={{ transform: 'rotate(4.5deg)' }}
                    className="group absolute bottom-1 right-4 z-20 aspect-[3/3.85] w-[166px] cursor-pointer rounded-[4px] border border-[#D8E0CE] bg-[#FFFDF9] p-1.5 shadow-[0_22px_40px_-16px_rgba(38,56,34,0.36)] transition duration-500 hover:scale-[1.02]"
                  >
                    <div className="h-full w-full overflow-hidden rounded-[2px] bg-[#ECEEE6]">
                      <img
                        src={secondHeroEntry.url}
                        alt={`Khoảnh khắc ${groomShort} & ${brideShort}`}
                        style={{
                          objectPosition: resolveFocalPosition(secondHeroEntry.url, false),
                        }}
                        className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
                      />
                    </div>
                    {isEditing && onSelectImageAsset && (
                      <span
                        data-studio-chrome="true"
                        className="absolute bottom-2.5 right-2.5 z-40 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9.5px] font-semibold text-white"
                      >
                        <Camera className="h-2.5 w-2.5" /> Ảnh bìa 2
                      </span>
                    )}
                  </div>
                </div>

                {/* Couple Names With Ethereal Translucent "&" Watermark */}
                <div className="relative z-20 mx-auto mt-5 max-w-[310px] text-center">
                  <span
                    aria-hidden="true"
                    style={{ fontFamily: scriptFont }}
                    className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 select-none text-[84px] leading-none text-[#6E8559]/16"
                  >
                    &amp;
                  </span>

                  <h1
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 text-[clamp(22px,6.2vw,27px)] font-medium uppercase italic tracking-[0.14em] text-[#354E33]"
                  >
                    <span className="block pr-12">{groomShort}</span>
                    <span className="mt-1 block pl-12">{brideShort}</span>
                  </h1>
                </div>

                {/* VIP Personalized Guest Greeting Inside Card Hero */}
                <div className="relative z-20 mx-auto mt-5 max-w-[300px] text-center">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.28em] text-[#687962]">
                    TRÂN TRỌNG KÍNH MỜI
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-0.5 text-[19px] font-semibold italic text-[#283E27]"
                  >
                    {effectiveGuestName || 'Quý Khách & Gia Đình'}
                  </p>
                  <div className="mx-auto mt-1.5 h-px w-32 bg-gradient-to-r from-transparent via-[#6E8559]/45 to-transparent" />
                </div>

                <FlowingSageSilkDivider reducedMotion={reducedMotion} className="mt-5" />
              </header>
            </InteractiveSectionBlock>

            {/* DYNAMIC ORDERED SECTIONS (100% SYNCED WITH STUDIO REORDERING & VISIBILITY) */}
            {orderedSectionKeys.map((sectionKey) => (
              <React.Fragment key={sectionKey}>{renderSectionByKey(sectionKey)}</React.Fragment>
            ))}

            {/* FOOTER — SILK RIBBON & GRATITUDE */}
            <footer className="relative z-10 mt-2 overflow-hidden px-6 pb-10 pt-3 text-center">
              <p className="mx-auto max-w-[290px] text-[11px] italic leading-relaxed text-[#62725B]">
                Sự hiện diện của Quý khách là niềm vinh hạnh của gia đình chúng tôi!
              </p>

              <p
                style={{ fontFamily: scriptFont }}
                className="mt-3 text-[32px] leading-tight text-[#283E27]"
              >
                Thank You
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-0.5 text-[12px] font-semibold uppercase tracking-[0.22em] text-[#4E6148]"
              >
                {groomShort} &amp; {brideShort} · {dateParts.dotStamp}
              </p>

              {!isEditing && (
                <button
                  type="button"
                  onClick={handleReplayEnvelope}
                  className="mt-4 inline-flex cursor-pointer items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#5B7547] transition hover:text-[#283E27]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Xem lại mở phong bì</span>
                </button>
              )}

              {shouldShowWatermark(card) && (
                <p className="mt-3 text-[10px] tracking-[0.16em] text-[#889681]">
                  Thiết kế bởi Thiệp 2T
                </p>
              )}

              <FlowingSageSilkDivider flip reducedMotion={reducedMotion} className="mt-4 -mb-6" />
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
                  className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#6E8559]/55 bg-[#FAFBF7]/95 text-[#283E27] shadow-md backdrop-blur-md transition hover:scale-105"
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

ToDuyenXanhCardView.displayName = 'ToDuyenXanhCardView';
