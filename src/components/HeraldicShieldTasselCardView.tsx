import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Music,
  Navigation,
  PenLine,
  RotateCcw,
  Sparkles,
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

export interface HeraldicShieldTasselCardViewProps {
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

/** Bespoke verified RGBA transparent & seamless WebP assets (zero white/cream boxes!) */
const SHIELD_COTTON_BG = '/images/vn-wedding/shield-ivory-cotton-bg.webp';
const SHIELD_TASSEL_RGBA = '/images/vn-wedding/shield-crimson-tassel-rgba.webp';
const SHIELD_TULIP_RGBA = '/images/vn-wedding/shield-cream-tulip-rgba.webp';
const SHIELD_GIFT_RGBA = '/images/vn-wedding/shield-gift-pouch-rgba.webp';

const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-aodai-ivory.webp';
const DEFAULT_GROOM_AVATAR = '/images/vn-wedding/groom-vest-ivory.webp';
const DEFAULT_BRIDE_AVATAR = '/images/vn-wedding/bride-gown-classic.webp';
const DEFAULT_GALLERY_FALLBACK = [
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/bride-gown-classic.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/bride-gown-garden.webp',
];

const SHIELD_CHRONICLE_SCHEDULE: Array<{
  id: string;
  time: string;
  title: string;
  note: string;
  icon: string;
}> = [
  {
    id: 'shc-1',
    time: '09:00',
    title: 'Nghi Lễ Gia Tiên & Trao Duyên',
    note: 'Cử hành trang trọng tại tư gia hai họ',
    icon: 'rings',
  },
  {
    id: 'shc-2',
    time: '17:30',
    title: 'Đón Khách & Tiệc Trà Khai Vị',
    note: 'Check-in sảnh Pollux và chụp hình lưu niệm',
    icon: 'camera',
  },
  {
    id: 'shc-3',
    time: '18:30',
    title: 'Nghi Thức Thành Hôn & Nâng Ly',
    note: 'Chứng kiến lời hẹn ước và khai tiệc tối',
    icon: 'wine',
  },
  {
    id: 'shc-4',
    time: '20:15',
    title: 'Đêm Nhạc Acoustic & Chung Vui',
    note: 'Hòa nhịp âm nhạc cùng gia đình và bạn bè',
    icon: 'star',
  },
];

const SHIELD_DRESSCODE_RIBBONS = [
  { hex: '#F8F6F1', label: 'Trắng Ngọc Trai' },
  { hex: '#961822', label: 'Đỏ Ruby' },
  { hex: '#C6A262', label: 'Vàng Champagne' },
  { hex: '#2F2420', label: 'Nâu Gỗ Ấm' },
] as const;

/** Shimmering champagne gold sparks & ivory tulip petals released when extracting the card */
const SHIELD_EXTRACT_MOTES = [
  { dx: -112, dy: -88, rot: -34, w: 7, h: 11, color: '#FAF5EA', delayMs: 0, durMs: 920, isMote: false },
  { dx: 116, dy: -82, rot: 38, w: 7, h: 11, color: '#E2C383', delayMs: 35, durMs: 960, isMote: false },
  { dx: -82, dy: -130, rot: -20, w: 4.5, h: 4.5, color: '#EAD196', delayMs: 20, durMs: 880, isMote: true },
  { dx: 88, dy: -124, rot: 26, w: 5, h: 5, color: '#FFF7E6', delayMs: 55, durMs: 900, isMote: true },
  { dx: -128, dy: 14, rot: -48, w: 6.5, h: 10, color: '#C6A262', delayMs: 65, durMs: 980, isMote: false },
  { dx: 126, dy: 20, rot: 46, w: 6.5, h: 10, color: '#F6EEE0', delayMs: 80, durMs: 980, isMote: false },
  { dx: -40, dy: -140, rot: -14, w: 4, h: 4, color: '#D8B46C', delayMs: 30, durMs: 860, isMote: true },
  { dx: 46, dy: -136, rot: 16, w: 4, h: 4, color: '#FFF9EC', delayMs: 60, durMs: 870, isMote: true },
  { dx: -88, dy: 72, rot: -30, w: 4.5, h: 4.5, color: '#961822', delayMs: 95, durMs: 940, isMote: true },
  { dx: 92, dy: 68, rot: 32, w: 4.5, h: 4.5, color: '#DFBE7E', delayMs: 105, durMs: 940, isMote: true },
] as const;

/* ============================================================================
   BESPOKE ROYAL HERALDIC & TULIP SVG ICON SUITE (ZERO PINK ROSE WREATHS!)
   ============================================================================ */

/** Sculpted Heraldic Shield Crest with blind-embossed champagne filigree, bow & monogram */
const HeraldicShieldCrest: React.FC<{
  groomInitial: string;
  brideInitial: string;
  dateStamp?: string;
  size?: 'sm' | 'md';
  serifFont: string;
  scriptFont: string;
  className?: string;
}> = ({
  groomInitial,
  brideInitial,
  dateStamp,
  size = 'md',
  serifFont,
  scriptFont,
  className = '',
}) => {
  const dims = size === 'sm' ? 'h-[96px] w-[86px]' : 'h-[126px] w-[112px]';
  const monogramSize = size === 'sm' ? 'text-[21px]' : 'text-[27px]';
  const ampSize = size === 'sm' ? 'text-[14px]' : 'text-[18px]';

  return (
    <div className={`relative inline-flex items-center justify-center ${dims} ${className}`}>
      <svg
        viewBox="0 0 180 205"
        fill="none"
        aria-hidden="true"
        className="h-full w-full drop-shadow-[0_6px_12px_rgba(88,20,26,0.16)]"
      >
        <defs>
          <linearGradient id="crestRubyGrad" x1="25" y1="22" x2="155" y2="162" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A91D28" />
            <stop offset="52%" stopColor="#8A141E" />
            <stop offset="100%" stopColor="#6B0E16" />
          </linearGradient>
          <linearGradient id="crestGoldGrad" x1="15" y1="10" x2="165" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DFC285" />
            <stop offset="50%" stopColor="#B9924A" />
            <stop offset="100%" stopColor="#D7B776" />
          </linearGradient>
        </defs>

        <path
          d="M90 12 C84 18, 76 22, 62 22 C44 22, 34 32, 32 48 C26 62, 24 88, 30 112 C36 136, 56 156, 90 172 C124 156, 144 136, 150 112 C156 88, 154 62, 148 48 C146 32, 136 22, 118 22 C104 22, 96 18, 90 12 Z"
          stroke="url(#crestGoldGrad)"
          strokeWidth="1.25"
        />
        <path
          d="M74 16 C80 7, 86 6, 90 11 C94 6, 100 7, 106 16"
          stroke="url(#crestGoldGrad)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="90" cy="6" r="2.2" fill="#C6A262" />
        <path
          d="M28 66 C18 64, 15 74, 22 80 C15 86, 18 98, 28 98 M29 108 C20 112, 22 124, 34 126"
          stroke="url(#crestGoldGrad)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M152 66 C162 64, 165 74, 158 80 C165 86, 162 98, 152 98 M151 108 C160 112, 158 124, 146 126"
          stroke="url(#crestGoldGrad)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M42 36 C56 36, 74 34, 90 28 C106 34, 124 36, 138 36 L138 96 C138 128, 118 148, 90 162 C62 148, 42 128, 42 96 Z"
          fill="url(#crestRubyGrad)"
          stroke="#F8F6F1"
          strokeWidth="2.4"
        />
        <path
          d="M47 41 C60 41, 76 39, 90 34 C104 39, 120 41, 133 41 L133 95 C133 123, 115 142, 90 155 C65 142, 47 123, 47 95 Z"
          stroke="#E5C88B"
          strokeWidth="0.9"
          strokeOpacity="0.68"
        />
        <path
          d="M90 174 C78 164, 60 166, 58 176 C56 184, 74 186, 90 177 C106 186, 124 184, 122 176 C120 166, 102 164, 90 174 Z"
          stroke="url(#crestGoldGrad)"
          strokeWidth="1.25"
          fill="#F8F6F1"
          fillOpacity="0.72"
        />
        <path
          d="M86 177 C76 188, 64 195, 52 199 M94 177 C104 188, 116 195, 128 199"
          stroke="url(#crestGoldGrad)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="90" cy="175" r="3" fill="#C6A262" />
      </svg>

      <div className="pointer-events-none absolute inset-x-0 top-[21%] flex flex-col items-center justify-center text-center text-[#FBF7EE]">
        <div className="flex items-baseline justify-center leading-none">
          <span style={{ fontFamily: serifFont }} className={`${monogramSize} font-medium tracking-tight`}>
            {groomInitial}
          </span>
          <span style={{ fontFamily: scriptFont }} className={`${ampSize} -mx-0.5 text-[#EAD196]`}>
            &amp;
          </span>
          <span style={{ fontFamily: serifFont }} className={`${monogramSize} font-medium tracking-tight`}>
            {brideInitial}
          </span>
        </div>
        {dateStamp && size !== 'sm' && (
          <span
            style={{ fontFamily: serifFont }}
            className="mt-1 text-[8px] font-semibold tracking-[0.2em] text-[#EAD196]/95"
          >
            {dateStamp}
          </span>
        )}
      </div>
    </div>
  );
};

/** Fine-Line Cream Tulip Bud & Leaf Icon */
const FineLineTulipIcon: React.FC<{ className?: string; stroke?: string }> = ({
  className = 'h-6 w-6',
  stroke = '#B9924A',
}) => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
    <path d="M20 35 V19" stroke={stroke} strokeWidth="1.2" strokeLinecap="round" />
    <path
      d="M20 29 C15 26, 12 22, 11 17 C14 19, 17 22, 20 26"
      stroke={stroke}
      strokeWidth="1.05"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M20 19 C14.5 18.5, 13.5 12, 16.5 7.5 C18.2 9.5, 19.2 12, 20 14.5 C20.8 12, 21.8 9.5, 23.5 7.5 C26.5 12, 25.5 18.5, 20 19 Z"
      stroke={stroke}
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
  </svg>
);

/** Bespoke Couture Fine-Line Icons for Chronicle Milestones & Ceremony */
const BespokeCoutureIcon: React.FC<{ kind: string; className?: string }> = ({
  kind,
  className = 'h-4 w-4',
}) => {
  if (kind === 'rings') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <circle cx="9.2" cy="14" r="5" stroke="currentColor" strokeWidth="1.35" />
        <circle cx="14.8" cy="14" r="5" stroke="currentColor" strokeWidth="1.35" />
        <path d="M12 4.5 L13.2 6.8 L12 8.4 L10.8 6.8 Z" stroke="#B9924A" strokeWidth="1.15" />
      </svg>
    );
  }
  if (kind === 'camera') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <rect x="3.5" y="7" width="17" height="11.5" rx="2.5" stroke="currentColor" strokeWidth="1.35" />
        <path d="M8.5 7 L10 4.8 H14 L15.5 7" stroke="currentColor" strokeWidth="1.25" strokeLinejoin="round" />
        <circle cx="12" cy="12.8" r="3.2" stroke="#B9924A" strokeWidth="1.3" />
      </svg>
    );
  }
  if (kind === 'wine') {
    return (
      <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
        <path d="M7.5 4.5 H11 L10.2 11.2 C10 12.6, 8.8 13.5, 7.6 13.5 C6.4 13.5, 5.5 12.4, 5.7 11 L7.5 4.5 Z" stroke="currentColor" strokeWidth="1.25" />
        <path d="M7.8 13.5 L7.2 19.5 M5.4 19.5 H9.2" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M16.5 4.5 H13 L13.8 11.2 C14 12.6, 15.2 13.5, 16.4 13.5 C17.6 13.5, 18.5 12.4, 18.3 11 L16.5 4.5 Z" stroke="currentColor" strokeWidth="1.25" />
        <path d="M16.2 13.5 L16.8 19.5 M14.8 19.5 H18.6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
        <path d="M12 2.2 V3.8 M10.2 3 L11 3.8 M13.8 3 L13 3.8" stroke="#B9924A" strokeWidth="1.15" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M12 3.5 L13.9 9.6 L20 11.5 L13.9 13.4 L12 19.5 L10.1 13.4 L4 11.5 L10.1 9.6 Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11.5" r="1.5" fill="#B9924A" />
    </svg>
  );
};

/** Miniature Heraldic Shield Ring Used to Highlight the Wedding Day on the Frameless Calendar */
const MiniShieldDayOutline: React.FC = () => (
  <svg
    viewBox="0 0 36 40"
    fill="none"
    aria-hidden="true"
    className="pointer-events-none absolute -inset-0.5 h-[calc(100%+4px)] w-[calc(100%+4px)]"
  >
    <path
      d="M5 7 C11 7, 15 5.5, 18 3.5 C21 5.5, 25 7, 31 7 L31 20 C31 28, 25.5 34, 18 37.5 C10.5 34, 5 28, 5 20 Z"
      fill="#961822"
      fillOpacity="0.10"
      stroke="#961822"
      strokeWidth="1.5"
    />
  </svg>
);

/** Subtle Royal Editorial Divider (Different from 002's Botanical Sprig!) */
const ImperialFiligreeRule: React.FC<{ numeral?: string }> = ({ numeral }) => (
  <div aria-hidden="true" className="mx-auto my-4 flex max-w-[280px] items-center justify-center gap-3">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C6A262]/55 to-[#C6A262]/85" />
    {numeral ? (
      <span className="font-serif text-[10px] font-semibold tracking-[0.26em] text-[#961822]/80">
        {numeral}
      </span>
    ) : (
      <FineLineTulipIcon className="h-5 w-5" stroke="#B68E45" />
    )}
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C6A262]/55 to-[#C6A262]/85" />
  </div>
);

function getCountdownParts(targetIso?: string) {
  const target = targetIso ? new Date(targetIso).getTime() : NaN;
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);
  return { days, hours, minutes, seconds, isPast: false };
}

function getInitialLetter(name: string, fallback: string): string {
  const cleaned = (name || '').trim();
  if (!cleaned) return fallback;
  const parts = cleaned.split(/\s+/).filter(Boolean);
  const lastWord = parts[parts.length - 1] || cleaned;
  return lastWord.charAt(0).toUpperCase();
}

function buildCalendarGrid(year: number, month1To12: number): Array<number | null> {
  const firstDay = new Date(year, month1To12 - 1, 1);
  const daysInMonth = new Date(year, month1To12, 0).getDate();
  const mondayOffset = (firstDay.getDay() + 6) % 7;
  const cells: Array<number | null> = [];
  for (let i = 0; i < mondayOffset; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}

function resolveVideoEmbedUrl(raw?: string): string | null {
  if (!raw || !raw.trim()) return null;
  const trimmed = raw.trim();
  const ytMatch = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
  );
  if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`;
  const vimeoMatch = trimmed.match(/vimeo\.com\/(\d+)/);
  if (vimeoMatch) return `https://player.vimeo.com/video/${vimeoMatch[1]}`;
  return null;
}

export const HeraldicShieldTasselCardView: React.FC<HeraldicShieldTasselCardViewProps> = React.memo(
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
    animationReplayNonce,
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

    const visualTokens = useMemo(
      () => resolveCardVisualTokens(card.themeId, 'vn-khien-hoang-gia-tua-rua-lua'),
      [card.themeId]
    );

    const [reducedMotion, setReducedMotion] = useState(false);
    useEffect(() => {
      if (typeof window === 'undefined' || !window.matchMedia) return;
      const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      const update = () => setReducedMotion(mq.matches);
      update();
      mq.addEventListener?.('change', update);
      return () => mq.removeEventListener?.('change', update);
    }, []);

    // Typography synced with Studio customDesign font pickers
    const serifFont = useMemo(
      () =>
        resolveCardFontCss(card.customDesign?.fontFamily) ||
        '"Cormorant Infant", "Cormorant Garamond", Georgia, serif',
      [card.customDesign?.fontFamily]
    );
    const scriptFont = useMemo(
      () =>
        resolveCardFontCss(card.customDesign?.scriptFontFamily) ||
        '"Great Vibes", "Alex Brush", "Dancing Script", cursive',
      [card.customDesign?.scriptFontFamily]
    );
    const bodyFont = useMemo(
      () =>
        resolveCardFontCss(card.customDesign?.bodyFontFamily) ||
        '"Be Vietnam Pro", "Montserrat", sans-serif',
      [card.customDesign?.bodyFontFamily]
    );

    useEffect(() => {
      ensureCardFontLoaded(card.customDesign?.fontFamily || 'cormorant');
      ensureCardFontLoaded(card.customDesign?.scriptFontFamily || 'great-vibes');
      ensureCardFontLoaded(card.customDesign?.bodyFontFamily);
    }, [
      card.customDesign?.fontFamily,
      card.customDesign?.scriptFontFamily,
      card.customDesign?.bodyFontFamily,
    ]);

    const autoTextSyncKey = `${card.slug}-${card.templateName}-${card.groom?.fullName || ''}-${card.groom?.shortName || ''}-${card.bride?.fullName || ''}-${card.bride?.shortName || ''}-${card.customDesign?.fontFamily || ''}-${card.customDesign?.scriptFontFamily || ''}`;
    useAutoTextSync(rootRef, subElementControls?.overrides, autoTextSyncKey);

    // TRUE PHYSICAL DIE-CUT EXTRACTION STATE MACHINE:
    // 'sealed' -> 'tug' (tassel lifts) -> 'extract' (card glides up THROUGH real die-cut shield window while sleeve glides down) -> 'settle' (seamless 1:1 reveal) -> 'open'
    const [internalOpen, setInternalOpen] = useState(isPreview);
    const [openPhase, setOpenPhase] = useState<'sealed' | 'tug' | 'extract' | 'settle' | 'open'>(
      isPreview ? 'open' : 'sealed'
    );
    const openTimersRef = useRef<number[]>([]);

    const clearOpenTimers = useCallback(() => {
      openTimersRef.current.forEach((id) => window.clearTimeout(id));
      openTimersRef.current = [];
    }, []);

    useEffect(() => clearOpenTimers, [clearOpenTimers]);

    useEffect(() => {
      if (!isPreview) {
        clearOpenTimers();
        setInternalOpen(false);
        setOpenPhase('sealed');
      }
    }, [card.slug, isPreview, clearOpenTimers]);

    useEffect(() => {
      if (envelopeOpenExternal === true) {
        clearOpenTimers();
        setOpenPhase('open');
      } else if (envelopeOpenExternal === false) {
        clearOpenTimers();
        setOpenPhase('sealed');
      }
    }, [envelopeOpenExternal, clearOpenTimers]);

    const prevReplayRef = useRef(animationReplayNonce);
    useEffect(() => {
      if (animationReplayNonce !== prevReplayRef.current) {
        prevReplayRef.current = animationReplayNonce;
        clearOpenTimers();
        setOpenPhase('sealed');
        if (envelopeOpenExternal === undefined) {
          setInternalOpen(false);
        }
      }
    }, [animationReplayNonce, envelopeOpenExternal, clearOpenTimers]);

    const isOpen = envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalOpen;

    // Lock background scroll completely while sealed on live view (zero iOS Safari footer peek!)
    useEffect(() => {
      if (isPreview || isMobileFrame || typeof window === 'undefined') return;
      if (isOpen) return;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const blockWheel = (e: WheelEvent) => {
        if (e.cancelable) e.preventDefault();
      };
      const blockTouch = (e: TouchEvent) => {
        if (e.cancelable) e.preventDefault();
      };
      window.addEventListener('wheel', blockWheel, { passive: false });
      window.addEventListener('touchmove', blockTouch, { passive: false });
      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('wheel', blockWheel);
        window.removeEventListener('touchmove', blockTouch);
      };
    }, [isOpen, isPreview, isMobileFrame]);

    // Music playback (iOS-safe synchronous start inside tap gesture)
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

    const handleExtractInvitation = () => {
      if (openPhase !== 'sealed' || isOpen) return;
      clearOpenTimers();
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(14);
        }
      } catch {
        // Ignore unsupported vibration API
      }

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
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' });
      }

      if (reducedMotion) {
        setOpenPhase('open');
        if (onEnvelopeOpenChange) onEnvelopeOpenChange(true);
        else setInternalOpen(true);
        return;
      }

      // Stage 1: Silk tassel tugs gently upward — monogram visibly nudges up behind the die-cut window
      setOpenPhase('tug');
      const t1 = window.setTimeout(() => {
        // Stage 2: Inner invitation card extracts smoothly UPWARD while empty die-cut sleeve glides DOWNWARD!
        setOpenPhase('extract');
      }, 320);
      const t2 = window.setTimeout(() => {
        // Stage 3: Extracted invitation card settles cleanly to center as walnut backdrop dissolves into 1:1 cotton sheet
        setOpenPhase('settle');
      }, 1180);
      const t3 = window.setTimeout(() => {
        // Stage 4: Full seamless pearl-ivory cotton invitation unlocked
        setOpenPhase('open');
        if (onEnvelopeOpenChange) onEnvelopeOpenChange(true);
        else setInternalOpen(true);
      }, 1760);
      openTimersRef.current = [t1, t2, t3];
    };

    const handleReplayEnvelope = () => {
      clearOpenTimers();
      setOpenPhase('sealed');
      if (onEnvelopeOpenChange) onEnvelopeOpenChange(false);
      else setInternalOpen(false);
      if (scrollContainerRef?.current) {
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
      } else if (typeof window !== 'undefined') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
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

    // Gallery, Lightbox, Gift Modal & Inline Map state
    const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
    const [giftModalOpen, setGiftModalOpen] = useState(false);
    const [giftInitialTab, setGiftInitialTab] = useState<'groom' | 'bride'>('groom');
    const [inlineMapOpen, setInlineMapOpen] = useState(false);

    const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
      enabled: Boolean(isOpen && !isPreview),
      isPreview,
      isPaused: Boolean(lightboxIdx !== null || giftModalOpen),
      speed: card.customDesign?.autoScrollSpeed || 'gentle',
      scrollContainerRef,
      startDelayMs: 950,
    });

    // Synchronized Wedding Date / Time / Lunar / Events
    const featuredEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
    const fallbackYmd = useMemo(
      () =>
        parseVietnameseDateToYmd(featuredEvent?.date || '') ||
        parseVietnameseDateToYmd(card.weddingDateDisplay) ||
        '2027-10-18',
      [featuredEvent?.date, card.weddingDateDisplay]
    );
    const parsedDate = useMemo(
      () =>
        extractYmdHmFromIso(
          card.targetIsoDate,
          fallbackYmd,
          featuredEvent?.time || card.weddingTimeDisplay || '18:00'
        ),
      [card.targetIsoDate, fallbackYmd, featuredEvent?.time, card.weddingTimeDisplay]
    );

    const [yrNum, moNum, dyNum] = parsedDate.ymd.split('-').map((n) => parseInt(n, 10));
    const dayPadded = String(dyNum || 18).padStart(2, '0');
    const monthPadded = String(moNum || 10).padStart(2, '0');
    const yearStr = String(yrNum || 2027);
    const dateDotStamp = `${dayPadded}.${monthPadded}.${yearStr}`;

    const calendarCells = useMemo(
      () => buildCalendarGrid(yrNum || 2027, moNum || 10),
      [yrNum, moNum]
    );

    const [countdown, setCountdown] = useState(() => getCountdownParts(card.targetIsoDate));
    useEffect(() => {
      setCountdown(getCountdownParts(card.targetIsoDate));
      if (isPreview) return;
      const iv = window.setInterval(() => {
        setCountdown(getCountdownParts(card.targetIsoDate));
      }, 1000);
      return () => window.clearInterval(iv);
    }, [card.targetIsoDate, isPreview]);

    const isDemo = isCatalogDemoCard(card, undefined, isPreview);
    const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Nguyễn Anh Khoa' : 'Chú Rể');
    const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Trần Phương Anh' : 'Cô Dâu');
    const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Anh Khoa' : 'Chú Rể');
    const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Phương Anh' : 'Cô Dâu');
    const groomInitial = getInitialLetter(groomShort, 'K');
    const brideInitial = getInitialLetter(brideShort, 'A');
    const groomAvatar = card.groom?.avatarUrl?.trim() || DEFAULT_GROOM_AVATAR;
    const brideAvatar = card.bride?.avatarUrl?.trim() || DEFAULT_BRIDE_AVATAR;

    const ceremonyEvent = card.events?.[0];
    const banquetEvent = featuredEvent || card.events?.[card.events.length - 1] || card.events?.[0];
    const ceremonyTime = ceremonyEvent?.time || '09:00';
    const ceremonyVenue = ceremonyEvent?.venueName || 'Tư Gia Hai Họ';
    const banquetTime = banquetEvent?.time || card.weddingTimeDisplay || '18:00';
    const banquetVenue = banquetEvent?.venueName || 'GEM CENTER SAIGON — Sảnh Pollux';
    const banquetAddress =
      banquetEvent?.address || '08 Nguyễn Bỉnh Khiêm, Phường Đa Kao, Quận 1, TP. Hồ Chí Minh';
    const lunarDisplay =
      banquetEvent?.lunarDate || card.lunarDateDisplay || 'Nhằm ngày 18 Tháng Chín năm Đinh Mùi';

    const venueMapUrl = useMemo(() => {
      const explicit = sanitizeExternalUrl(banquetEvent?.mapUrl || '');
      if (explicit) return explicit;
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${banquetVenue} ${banquetAddress}`
      )}`;
    }, [banquetEvent?.mapUrl, banquetVenue, banquetAddress]);

    const venueMapEmbedUrl = useMemo(
      () =>
        `https://maps.google.com/maps?q=${encodeURIComponent(
          `${banquetVenue} ${banquetAddress}`
        )}&output=embed`,
      [banquetVenue, banquetAddress]
    );

    const chronicleItems = useMemo(() => {
      if (Array.isArray(card.timeline) && card.timeline.length > 0) {
        return card.timeline.map((item, idx) => ({
          id: item.id || `tl-${idx}`,
          time: item.time,
          title: item.title,
          note: SHIELD_CHRONICLE_SCHEDULE[idx]?.note || '',
          icon: item.icon || (idx === 0 ? 'rings' : idx === 1 ? 'camera' : idx === 2 ? 'wine' : 'star'),
        }));
      }
      return SHIELD_CHRONICLE_SCHEDULE;
    }, [card.timeline]);

    const galleryPhotos = useMemo(() => {
      const cleaned = (card.gallery || []).filter((u) => typeof u === 'string' && u.trim().length > 0);
      return cleaned.length > 0 ? cleaned : isDemo ? DEFAULT_GALLERY_FALLBACK : [];
    }, [card.gallery]);

    const dressCodeRibbons = useMemo(() => {
      const custom = card.customDesign?.vipDressCode?.colors;
      if (Array.isArray(custom) && custom.length > 0) {
        return custom.slice(0, 5).map((hex, i) => ({
          hex,
          label: ['Sắc 1', 'Sắc 2', 'Sắc 3', 'Sắc 4', 'Sắc 5'][i] || 'Tông màu',
        }));
      }
      return SHIELD_DRESSCODE_RIBBONS;
    }, [card.customDesign?.vipDressCode?.colors]);

    const vipVideoEmbed = useMemo(
      () => (card.isVip ? resolveVideoEmbedUrl(card.customDesign?.vipVideoUrl) : null),
      [card.isVip, card.customDesign?.vipVideoUrl]
    );

    const handleSaveCalendar = () => {
      downloadIcsFile(
        {
          title: `Lễ Thành Hôn ${groomShort} & ${brideShort}`,
          targetIsoDate: card.targetIsoDate,
          eventTime: banquetTime,
          venueName: banquetVenue,
          address: banquetAddress,
        },
        card.slug || 'le-thanh-hon'
      );
    };

    const handleCalendarPickDay = (day: number) => {
      if (!onCalendarDateChange) return;
      onCalendarDateChange({
        year: yrNum || 2027,
        month: moNum || 10,
        day,
      });
    };

    // Personalized Guest Name & Correspondence RSVP / Quoted Guestbook
    const effectiveGuestName = useMemo(() => {
      const trimmed =
        (guestName || '').trim() ||
        (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');
      return trimmed.length > 0 ? trimmed : '';
    }, [guestName, isPreview, card.customDesign?.vipGuestPreviewName]);

    const [rsvpName, setRsvpName] = useState(effectiveGuestName);
    const [rsvpPhone, setRsvpPhone] = useState('');
    const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
    const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
    const [rsvpCount, setRsvpCount] = useState(1);
    const [rsvpWish, setRsvpWish] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const seededGuestNameRef = useRef(effectiveGuestName);
    const hasSubmittedRsvpRef = useRef(false);
    const lastSubmitAtRef = useRef(0);

    useEffect(() => {
      if (effectiveGuestName && seededGuestNameRef.current !== effectiveGuestName) {
        seededGuestNameRef.current = effectiveGuestName;
        setRsvpName(effectiveGuestName);
      }
    }, [effectiveGuestName]);

    const wishes = getWishesBySlug(card.slug);

    const handleSubmitRsvpAndWish = async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitting) return;
      const nowMs = Date.now();
      if (nowMs - lastSubmitAtRef.current < 5000) {
        setSubmitError('Quý khách vừa gửi hồi âm. Vui lòng đợi 5 giây trước khi gửi tiếp.');
        return;
      }
      const cleanName = rsvpName.trim();
      const cleanWish = rsvpWish.trim();
      if (!cleanName) {
        setSubmitError('Quý khách vui lòng điền họ tên trước khi gửi hồi âm.');
        return;
      }
      if (hasSubmittedRsvpRef.current && !cleanWish) {
        setSubmitError('Xác nhận tham dự của quý khách đã được ghi nhận. Quý khách có thể nhập thêm lời chúc mới nếu muốn.');
        return;
      }
      setSubmitting(true);
      setSubmitError(null);
      try {
        if (!hasSubmittedRsvpRef.current) {
          await submitRsvp({
            slug: card.slug,
            guestName: cleanName,
            phone: rsvpPhone.trim() || 'Chưa cung cấp',
            status: rsvpStatus,
            guestCount: rsvpStatus === 'attending' ? rsvpCount : 0,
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
        setSubmitSuccess(true);
        setRsvpWish('');
      } catch (err) {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'Chưa thể ghi nhận hồi âm lúc này. Quý khách vui lòng thử lại sau giây lát.'
        );
      } finally {
        setSubmitting(false);
      }
    };

    const heroPhoto = card.heroPhotoUrl?.trim() || DEFAULT_HERO_PHOTO;

    const renderSection = (key: CardSectionKey, label: string, content: React.ReactNode) => {
      if (card.customDesign?.hiddenSections?.includes(key)) return null;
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

    const isTug = openPhase === 'tug' || openPhase === 'extract' || openPhase === 'settle';
    const isExtract = openPhase === 'extract' || openPhase === 'settle';
    const isSettle = openPhase === 'settle';

    return (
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
          fontFamily: bodyFont,
          backgroundColor: '#EFECE6',
        }}
        className={`relative w-full overflow-x-clip text-[#2F2420] ${
          isMobileFrame
            ? 'h-full'
            : !isOpen && !isPreview
              ? 'h-[100dvh] overflow-hidden'
              : 'min-h-[100dvh] sm:py-6'
        }`}
      >
        <style>{`
          @keyframes shieldTasselBreeze {
            0%, 100% { transform: rotate(13deg); }
            50% { transform: rotate(19deg); }
          }
          @keyframes shieldExtractMote {
            0% {
              opacity: 0;
              transform: translate3d(0, 0, 0) scale(0.55) rotate(0deg);
            }
            18% { opacity: 0.94; }
            100% {
              opacity: 0;
              transform: translate3d(var(--dx), var(--dy), 0) scale(1.06) rotate(var(--rot));
            }
          }
          @keyframes shieldWindowRay {
            0%, 100% { opacity: 0.10; transform: translate3d(-18%, -5%, 0); }
            50% { opacity: 0.28; transform: translate3d(18%, 5%, 0); }
          }
          @keyframes shieldDustDrift {
            0%, 100% { transform: translate3d(0, 0, 0); opacity: 0.34; }
            50% { transform: translate3d(5px, -12px, 0); opacity: 0.76; }
          }
        `}</style>

        {/* ========================================================================
            TRUE PHYSICAL DIE-CUT SHIELD POCKET SLEEVE EXTRACTION STAGE
            - Real SVG even-odd punched die-cut shield window + top semicircular notch!
            - Watch the deep ruby-velvet inner card + silk tassel literally glide UPWARD
              THROUGH the punched die-cut window as the empty ivory sleeve slides down!
           ======================================================================== */}
        {!isOpen && (
          <div
            role="dialog"
            aria-label="Kéo dây tua rua lụa rút thiệp cưới ra khỏi bao cắt khuôn"
            onClick={handleExtractInvitation}
            className={`${
              isMobileFrame ? 'absolute inset-0' : 'fixed inset-0 h-[100dvh] pb-[env(safe-area-inset-bottom)]'
            } z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden px-4 py-6 select-none`}
            style={{
              backgroundColor: '#291E18',
              backgroundImage:
                'radial-gradient(ellipse 84% 64% at 50% 42%, rgba(82,56,42,0.74) 0%, rgba(42,30,23,0.92) 64%, rgba(26,18,14,0.98) 100%)',
              opacity: isSettle ? 0 : 1,
              transition: 'opacity 600ms cubic-bezier(0.22, 1, 0.36, 1)',
              pointerEvents: isSettle ? 'none' : 'auto',
            }}
          >
            {/* Soft Sunlit Window Glow Across Warm Walnut Desk */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(122deg, transparent 22%, rgba(255,244,226,0.16) 47%, transparent 72%)',
                  animation: 'shieldWindowRay 9.5s ease-in-out infinite',
                }}
                className="pointer-events-none absolute inset-0"
              />
            )}

            {/* Real Photographed RGBA Cream Tulip Resting on Left Desk Edge */}
            <img
              src={SHIELD_TULIP_RGBA}
              alt=""
              aria-hidden="true"
              style={{
                opacity: isExtract ? 0.15 : 0.88,
                transform: isExtract ? 'translate3d(-24px, 18px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 520ms ease, transform 720ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-none absolute -bottom-3 -left-6 z-10 w-36 drop-shadow-[0_14px_24px_rgba(0,0,0,0.44)] sm:left-3 sm:w-44"
            />

            {/* Ambient Floating Golden Dust Motes */}
            {!reducedMotion && !isTug && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                {[
                  { top: '12%', left: '16%', size: 4, dur: '5.8s', delay: '0s' },
                  { top: '20%', left: '84%', size: 4.5, dur: '6.6s', delay: '1.1s' },
                  { top: '72%', left: '82%', size: 4, dur: '6.0s', delay: '0.6s' },
                  { top: '84%', left: '22%', size: 3.5, dur: '7.0s', delay: '1.8s' },
                ].map((dot, idx) => (
                  <span
                    key={idx}
                    style={{
                      top: dot.top,
                      left: dot.left,
                      width: `${dot.size}px`,
                      height: `${dot.size}px`,
                      backgroundColor: '#F3DFB4',
                      boxShadow: '0 0 10px rgba(243,223,180,0.85)',
                      animation: `shieldDustDrift ${dot.dur} ease-in-out ${dot.delay} infinite`,
                    }}
                    className="absolute rounded-full"
                  />
                ))}
              </div>
            )}

            {/* CENTERPIECE: REAL DIE-CUT POCKET SLEEVE + EXTRACTING INNER INVITATION SHEET */}
            <div className="relative z-20 flex w-full max-w-[336px] flex-col items-center sm:max-w-[356px]">
              <div className="relative h-[446px] w-full sm:h-[472px]">
                {/* LAYER 0: BACK WALL OF THE IVORY SLEEVE (Moves downward WITH front sleeve!) */}
                <div
                  style={{
                    backgroundColor: '#E8E2D7',
                    transform: isExtract
                      ? 'translate3d(0, 210px, 0) rotate(-1.5deg)'
                      : 'translate3d(0, 0, 0)',
                    opacity: isExtract ? 0 : 1,
                    transition:
                      'transform 860ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms ease 240ms',
                  }}
                  className="absolute inset-0 z-0 rounded-[7px] shadow-[0_32px_66px_-18px_rgba(0,0,0,0.65)]"
                />

                {/* LAYER 1: REAL INNER INVITATION CARD (Slides UPWARD right behind the punched die-cut shield window!) */}
                <div
                  style={{
                    transform: isSettle
                      ? 'translate3d(0, -18px, 0)'
                      : isExtract
                        ? 'translate3d(0, -112px, 0)'
                        : isTug
                          ? 'translate3d(0, -16px, 0)'
                          : 'translate3d(0, 0, 0)',
                    transition: isSettle
                      ? 'transform 560ms cubic-bezier(0.22, 1, 0.36, 1)'
                      : isExtract
                        ? 'transform 840ms cubic-bezier(0.22, 1, 0.36, 1)'
                        : 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="absolute inset-x-[7px] bottom-[8px] top-[5px] z-10 overflow-hidden rounded-[6px] shadow-[0_18px_42px_-12px_rgba(24,6,8,0.52)]"
                >
                  {/* UPPER 60% OF INNER CARD: Deep Ruby-Crimson Velvet Backing Visible Through Notch & Die-Cut Shield! */}
                  <div
                    style={{
                      background:
                        'linear-gradient(162deg, #A81D28 0%, #86131C 52%, #640C14 100%)',
                    }}
                    className="relative flex h-[60%] w-full flex-col items-center px-5 pt-3.5 text-center text-[#FBF7EE]"
                  >
                    {/* Tiny Antique Brass Grommet Visible Through Top Semicircular Thumb-Notch */}
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border-2 border-[#DFC285] bg-[#2D1F18] shadow-inner"
                    />

                    {/* Monogram Positioned EXACTLY Center-Aligned With the Die-Cut Shield Cutout Window! */}
                    <div className="mt-[92px] flex flex-col items-center sm:mt-[100px]">
                      <div className="flex items-baseline justify-center leading-none">
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-[36px] font-medium tracking-tight text-[#FFF9EE] drop-shadow-[0_2px_6px_rgba(32,4,8,0.55)]"
                        >
                          {groomInitial}
                        </span>
                        <span
                          style={{ fontFamily: scriptFont }}
                          className="-mx-0.5 text-[23px] text-[#EAD196]"
                        >
                          &amp;
                        </span>
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-[36px] font-medium tracking-tight text-[#FFF9EE] drop-shadow-[0_2px_6px_rgba(32,4,8,0.55)]"
                        >
                          {brideInitial}
                        </span>
                      </div>
                      <span
                        style={{ fontFamily: serifFont }}
                        className="mt-1.5 text-[9px] font-semibold tracking-[0.24em] text-[#EAD196]"
                      >
                        {dateDotStamp}
                      </span>
                    </div>
                  </div>

                  {/* LOWER 40% OF INNER CARD: Real Pearl-Ivory Cotton Invitation Sheet Emerging From the Sleeve! */}
                  <div
                    style={{
                      backgroundColor: '#F8F6F1',
                      backgroundImage: `url("${SHIELD_COTTON_BG}")`,
                      backgroundSize: 'cover',
                    }}
                    className="flex h-[40%] w-full flex-col items-center justify-center border-t-2 border-[#DFC285]/70 px-5 text-center text-[#2F2420]"
                  >
                    <p
                      style={{ fontFamily: serifFont }}
                      className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#961822]"
                    >
                      LỄ THÀNH HÔN
                    </p>
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="mt-1.5 whitespace-nowrap text-[clamp(22px,6.2vw,28px)] leading-none text-[#281E1A]"
                    >
                      {groomShort} &amp; {brideShort}
                    </p>
                    <div className="my-2 h-px w-20 bg-[#C6A262]/65" />
                    <p className="text-[10px] tracking-[0.18em] text-[#7A6454]">
                      {banquetTime} · {dateDotStamp}
                    </p>
                  </div>
                </div>

                {/* LAYER 2: REAL EVEN-ODD PUNCHED PEARL-IVORY DIE-CUT POCKET SLEEVE (Slides DOWNWARD cleanly!) */}
                <div
                  style={{
                    transform: isExtract
                      ? 'translate3d(0, 215px, 0) rotate(-1.5deg)'
                      : 'translate3d(0, 0, 0)',
                    opacity: isExtract ? 0 : 1,
                    transition:
                      'transform 860ms cubic-bezier(0.22, 1, 0.36, 1), opacity 620ms ease 240ms',
                  }}
                  className="pointer-events-none absolute inset-0 z-20"
                >
                  <svg
                    viewBox="0 0 340 456"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="h-full w-full drop-shadow-[0_24px_42px_rgba(0,0,0,0.45)]"
                  >
                    <defs>
                      <pattern
                        id="dieCutIvoryCottonPat"
                        patternUnits="userSpaceOnUse"
                        width="340"
                        height="340"
                      >
                        <rect width="340" height="340" fill="#F8F6F1" />
                        <image
                          href={SHIELD_COTTON_BG}
                          width="340"
                          height="340"
                          preserveAspectRatio="xMidYMid slice"
                          opacity="0.9"
                        />
                      </pattern>
                      <linearGradient id="sleeveFiligreeGold" x1="60" y1="80" x2="280" y2="300" gradientUnits="userSpaceOnUse">
                        <stop offset="0%" stopColor="#DFC285" />
                        <stop offset="50%" stopColor="#B68F47" />
                        <stop offset="100%" stopColor="#D7B776" />
                      </linearGradient>
                    </defs>

                    {/* REAL DIE-CUT IVORY SLEEVE WITH TWO ACTUAL PUNCHED HOLES (Top Notch + Center Heraldic Shield!) */}
                    <path
                      fill="url(#dieCutIvoryCottonPat)"
                      fillRule="evenodd"
                      d="M 6 0 L 142 0 A 28 28 0 0 0 198 0 L 334 0 Q 340 0 340 6 L 340 450 Q 340 456 334 456 L 6 456 Q 0 456 0 450 L 0 6 Q 0 0 6 0 Z M 114 114 C 134 114, 152 110, 170 101 C 188 110, 206 114, 226 114 L 226 188 C 226 226, 203 250, 170 268 C 137 250, 114 226, 114 188 Z"
                    />

                    {/* Subtle Paper Cut Thickness Shadow Along Both Die-Cut Openings */}
                    <path
                      d="M 142 0 A 28 28 0 0 0 198 0"
                      fill="none"
                      stroke="#CBBBA4"
                      strokeWidth="1.4"
                    />
                    <path
                      d="M 114 114 C 134 114, 152 110, 170 101 C 188 110, 206 114, 226 114 L 226 188 C 226 226, 203 250, 170 268 C 137 250, 114 226, 114 188 Z"
                      fill="none"
                      stroke="#C7B293"
                      strokeWidth="2.2"
                    />

                    {/* Blind-Embossed Baroque Gold Scrollwork Framing the Punched Shield Window */}
                    <path
                      d="M170 86 C162 93, 152 97, 136 97 C114 97, 102 108, 100 128 C93 146, 91 176, 98 204 C105 234, 129 258, 170 278 C211 258, 235 234, 242 204 C249 176, 247 146, 240 128 C238 108, 226 97, 204 97 C188 97, 178 93, 170 86 Z"
                      fill="none"
                      stroke="url(#sleeveFiligreeGold)"
                      strokeWidth="1.3"
                    />
                    <path
                      d="M150 90 C158 79, 165 78, 170 84 C175 78, 182 79, 190 90"
                      fill="none"
                      stroke="url(#sleeveFiligreeGold)"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <circle cx="170" cy="78" r="2.4" fill="#C6A262" />
                    {/* Left & Right Baroque Scroll Flourishes */}
                    <path
                      d="M95 148 C83 146, 79 158, 88 166 C79 174, 83 188, 95 188 M97 200 C86 205, 88 219, 103 222"
                      fill="none"
                      stroke="url(#sleeveFiligreeGold)"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                    />
                    <path
                      d="M245 148 C257 146, 261 158, 252 166 C261 174, 257 188, 245 188 M243 200 C254 205, 252 219, 237 222"
                      fill="none"
                      stroke="url(#sleeveFiligreeGold)"
                      strokeWidth="1.15"
                      strokeLinecap="round"
                    />
                    {/* Fine-Line Hand-Tied Silk Ribbon Bow Beneath Shield Window */}
                    <path
                      d="M170 280 C156 269, 134 271, 132 282 C130 291, 151 293, 170 283 C189 293, 210 291, 208 282 C206 271, 184 269, 170 280 Z"
                      fill="#F8F6F1"
                      fillOpacity="0.82"
                      stroke="url(#sleeveFiligreeGold)"
                      strokeWidth="1.25"
                    />
                    <path
                      d="M165 284 C153 297, 139 305, 124 310 M175 284 C187 297, 201 305, 216 310"
                      fill="none"
                      stroke="url(#sleeveFiligreeGold)"
                      strokeWidth="1.2"
                      strokeLinecap="round"
                    />
                    <circle cx="170" cy="281" r="3.2" fill="#C6A262" />

                    {/* Delicate Inner Margin Registration Hairline */}
                    <rect
                      x="10"
                      y="10"
                      width="320"
                      height="436"
                      rx="4"
                      fill="none"
                      stroke="#DFD5C5"
                      strokeWidth="0.9"
                    />
                  </svg>

                  {/* Printed Letterpress Text Directly on the Front Ivory Sleeve */}
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="absolute inset-x-0 top-[42px] text-center text-[25px] leading-none text-[#7E6550] sm:top-[46px] sm:text-[27px]"
                  >
                    Wedding Invitation
                  </p>

                  <div className="absolute inset-x-6 bottom-[28px] text-center sm:bottom-[32px]">
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="text-[28px] leading-tight text-[#5E493A]"
                    >
                      Thiệp Mời
                    </p>
                    <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.28em] text-[#8E735D]">
                      TRÂN TRỌNG KÍNH MỜI
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1 text-[17px] font-semibold text-[#2E211A]"
                    >
                      {effectiveGuestName || 'Quý Khách & Gia Đình'}
                    </p>
                    <div className="mx-auto mt-1.5 w-[72%] border-b border-dotted border-[#B8A28B]" />
                  </div>
                </div>

                {/* LAYER 3: REAL PHOTOGRAPHED RGBA CRIMSON SILK TASSEL (Attached to inner card — pulls UPWARD with it!) */}
                <img
                  src={SHIELD_TASSEL_RGBA}
                  alt=""
                  aria-hidden="true"
                  style={{
                    transformOrigin: 'top center',
                    transform: isSettle
                      ? 'translate3d(-14px, -220px, 0) rotate(4deg)'
                      : isExtract
                        ? 'translate3d(-10px, -112px, 0) rotate(7deg)'
                        : isTug
                          ? 'translate3d(-4px, -16px, 0) rotate(10deg)'
                          : undefined,
                    opacity: isSettle ? 0 : 1,
                    animation:
                      !reducedMotion && !isTug
                        ? 'shieldTasselBreeze 4.8s ease-in-out infinite'
                        : 'none',
                    transition:
                      'transform 820ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
                  }}
                  className="pointer-events-none absolute left-[28%] top-[-4px] z-30 w-[82px] drop-shadow-[0_10px_14px_rgba(32,6,10,0.36)] sm:w-[90px]"
                />

                {/* Outward-Drifting Champagne Gold Sparks & Ivory Tulip Petals on Extraction */}
                {!reducedMotion && isTug && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
                  >
                    {SHIELD_EXTRACT_MOTES.map((m, i) => (
                      <span
                        key={i}
                        style={
                          {
                            width: `${m.w}px`,
                            height: `${m.h}px`,
                            backgroundColor: m.color,
                            borderRadius: m.isMote ? '9999px' : '62% 38% 60% 40%',
                            boxShadow: m.isMote
                              ? `0 0 8px ${m.color}`
                              : '0 2px 6px rgba(42,20,16,0.18)',
                            '--dx': `${m.dx}px`,
                            '--dy': `${m.dy}px`,
                            '--rot': `${m.rot}deg`,
                            animation: `shieldExtractMote ${m.durMs}ms cubic-bezier(0.18, 0.85, 0.32, 1) ${m.delayMs}ms forwards`,
                          } as React.CSSProperties
                        }
                        className="absolute"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Tactile Extraction CTA Below Sleeve */}
              <div
                style={{
                  opacity: isExtract ? 0 : 1,
                  transform: isExtract ? 'translate3d(0, 16px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 360ms ease, transform 460ms ease',
                }}
                className="mt-5 flex flex-col items-center text-center"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleExtractInvitation();
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#DFC285]/60 bg-[#961822] px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FBF7EE] shadow-[0_14px_28px_-10px_rgba(120,16,24,0.68)] transition hover:bg-[#7E121B] active:scale-95"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#EAD196]" />
                  <span>Kéo dây tua rua rút thiệp</span>
                </button>
                <p className="mt-2 text-[10px] tracking-[0.14em] text-[#E6D9C9]/80">
                  Chạm để rút ruột thiệp qua cửa sổ huy hiệu
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================
            UNIFIED SEAMLESS PEARL-IVORY COTTON SHEET (#F8F6F1) — 100% DISTINCT FROM 002!
            Order: Editorial Hero -> Medallion Countdown -> Asymmetric Couple & Letter ->
                   Stacked Heritage Family -> Calendar & Chronicle Timeline ->
                   Editorial Collage Album -> Silk Dress Code & Gift Envelopes ->
                   Correspondence RSVP & Quoted Wishes -> Sculptural Tulip Footer
           ======================================================================== */}
        <article
          style={{
            backgroundColor: '#F8F6F1',
            backgroundImage: `url("${SHIELD_COTTON_BG}")`,
            backgroundSize: '100% auto',
            backgroundRepeat: 'repeat-y',
            opacity: isOpen || isSettle ? 1 : 0,
            transition: 'opacity 540ms ease-out',
          }}
          className={`relative mx-auto w-full max-w-[460px] overflow-x-clip text-[#2F2420] ${
            isMobileFrame
              ? 'min-h-full'
              : 'min-h-[100dvh] sm:rounded-[20px] sm:shadow-[0_28px_72px_-24px_rgba(44,31,24,0.28)]'
          }`}
        >
          {/* Thin Royal Ruby-Gold Top Edge Bookmark */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-[#C6A262] via-[#961822] to-[#C6A262]"
          />

          {/* Interactive DIY Canvas Layer (Studio) */}
          {canvasOverlay && <CanvasElementsLayer {...canvasOverlay} />}

          {/* --------------------------------------------------------------------
              1. EDITORIAL ASYMMETRIC HERO (CHAMFERED CINEMA PHOTO + SPLIT NAME LOCKUP)
             -------------------------------------------------------------------- */}
          <InteractiveSectionBlock
            blockId="hero"
            label="Bìa Huy Hiệu Hoàng Gia"
            transform={card.customDesign?.heroTransform}
            controls={blockControls}
          >
            <header className="relative z-10 overflow-hidden px-5 pb-7 pt-9 text-center">
              {/* Crimson Silk Tassel Bookmark Draped Gracefully at Top-Left */}
              <img
                src={SHIELD_TASSEL_RGBA}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-0 z-10 w-12 -rotate-[8deg] opacity-92 drop-shadow-[0_6px_10px_rgba(88,16,22,0.22)] sm:w-14"
              />

              {/* Centered Imperial Crest & Script Masthead */}
              <div className="relative z-10 flex flex-col items-center">
                <p
                  style={{ fontFamily: scriptFont }}
                  className="text-[26px] leading-none text-[#7E6550]"
                >
                  Wedding Invitation
                </p>

                <HeraldicShieldCrest
                  groomInitial={groomInitial}
                  brideInitial={brideInitial}
                  dateStamp={dateDotStamp}
                  size="md"
                  serifFont={serifFont}
                  scriptFont={scriptFont}
                  className="mt-1.5"
                />
              </div>

              {/* CHAMFERED HERO PORTRAIT (3:4 portrait aspect matches wedding photos 1:1 with zero crop!) */}
              <div
                data-image-asset="hero"
                onClick={() => onSelectImageAsset?.('hero')}
                style={{
                  clipPath:
                    'polygon(16px 0, calc(100% - 16px) 0, 100% 16px, 100% calc(100% - 16px), calc(100% - 16px) 100%, 16px 100%, 0 calc(100% - 16px), 0 16px)',
                }}
                className={`relative z-10 mx-auto mt-4 w-full max-w-[308px] overflow-hidden shadow-[0_18px_38px_-18px_rgba(44,24,18,0.34)] ${
                  onSelectImageAsset
                    ? 'cursor-pointer ring-offset-2 hover:ring-2 hover:ring-[#961822]'
                    : ''
                }`}
              >
                <div className="aspect-[3/4] w-full overflow-hidden">
                  <img
                    src={heroPhoto}
                    alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                    style={{
                      objectPosition: card.customDesign?.heroImageFocalPoint
                        ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                        : '50% 20%',
                    }}
                    className="h-full w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              </div>

              {/* SPLIT TWO-COLUMN EDITORIAL NAME LOCKUP WITH GIANT RUBY AMPERSAND */}
              <div className="relative z-10 mt-6 grid grid-cols-[1fr_auto_1fr] items-center gap-1.5 px-1">
                <div className="min-w-0 text-right">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#8A6D42]">
                    Chú Rể
                  </p>
                  <h1
                    style={{ fontFamily: serifFont }}
                    className="mt-0.5 whitespace-nowrap text-[clamp(14.5px,4.3vw,21px)] font-semibold uppercase leading-tight tracking-[0.05em] text-[#281E1A]"
                  >
                    {groomShort}
                  </h1>
                </div>

                <span
                  style={{ fontFamily: scriptFont }}
                  className="shrink-0 px-1.5 text-[clamp(30px,8vw,40px)] leading-none text-[#961822]"
                >
                  &amp;
                </span>

                <div className="min-w-0 text-left">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.24em] text-[#8A6D42]">
                    Cô Dâu
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-0.5 whitespace-nowrap text-[clamp(14.5px,4.3vw,21px)] font-semibold uppercase leading-tight tracking-[0.05em] text-[#281E1A]"
                  >
                    {brideShort}
                  </p>
                </div>
              </div>

              {/* Horizontal Date Ribbon & Personalized Guest Salutation */}
              <div className="relative z-10 mx-auto mt-4 flex max-w-[320px] items-center justify-center gap-3 border-y border-[#C6A262]/55 py-2 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#961822]">
                <span>{banquetTime}</span>
                <span className="h-1 w-1 rotate-45 bg-[#C6A262]" />
                <span>{dateDotStamp}</span>
              </div>

              <div className="relative z-10 mt-4">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8B735E]">
                  Hân Hạnh Kính Mời
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-0.5 text-[18px] font-semibold italic text-[#281E1A]"
                >
                  {effectiveGuestName || 'Quý Khách & Gia Đình'}
                </p>
              </div>
            </header>
          </InteractiveSectionBlock>

          {/* --------------------------------------------------------------------
              2. COUNTDOWN FIRST — 4 OPEN HAIRLINE MEDALLION RINGS ON PAPER
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            'Đếm Ngược Ngày Chung Đôi',
            <section className="relative z-10 px-6 py-4 text-center">
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em] text-[#8A6D42]">
                CÒN LẠI TRƯỚC GIỜ KHAI TIỆC
              </p>
              {countdown.isPast ? (
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-2 text-[26px] text-[#961822]"
                >
                  Khúc ca chung đôi đã ngân vang — Trân trọng đón tiếp!
                </p>
              ) : (
                <div className="mx-auto mt-4 flex max-w-[340px] items-center justify-between gap-2">
                  {[
                    { val: countdown.days, label: 'Ngày' },
                    { val: countdown.hours, label: 'Giờ' },
                    { val: countdown.minutes, label: 'Phút' },
                    { val: countdown.seconds, label: 'Giây' },
                  ].map((c) => (
                    <div
                      key={c.label}
                      className="flex h-[74px] w-[74px] flex-col items-center justify-center rounded-full border border-[#C6A262]/75"
                    >
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-[26px] font-semibold tabular-nums leading-none text-[#961822]"
                      >
                        {String(c.val).padStart(2, '0')}
                      </p>
                      <p className="mt-1 text-[8.5px] font-semibold uppercase tracking-[0.18em] text-[#7D6654]">
                        {c.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <ImperialFiligreeRule numeral="I" />

          {/* --------------------------------------------------------------------
              3. ASYMMETRIC COUPLE CAMEO PORTRAITS & HANDWRITTEN LOVE LETTER
                 (Unique to 001 — showcases individual Groom & Bride oval portraits!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            'Nhân Vật Chính & Thư Ngỏ',
            <section className="relative z-10 px-6 py-5">
              <div className="text-center">
                <p
                  style={{ fontFamily: scriptFont }}
                  className="text-[30px] leading-tight text-[#961822]"
                >
                  {card.loveStoryTitle || 'Chuyện Tình Nơi Giao Mùa'}
                </p>
                <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8A6D42]">
                  THE GROOM &amp; THE BRIDE
                </p>
              </div>

              {/* Asymmetric Zigzag Oval Cameo Portraits Directly on Cotton Paper */}
              <div className="mt-6 space-y-6">
                {/* Row 1: Groom Cameo Left + Editorial Intro Right */}
                <div className="grid grid-cols-[106px_1fr] items-center gap-4">
                  <div
                    data-image-asset="groom-avatar"
                    onClick={() => onSelectImageAsset?.('groom-avatar')}
                    className={`h-[132px] w-[106px] overflow-hidden rounded-full border border-[#C6A262]/85 p-1 ${
                      onSelectImageAsset ? 'cursor-pointer hover:ring-2 hover:ring-[#961822]' : ''
                    }`}
                  >
                    <img
                      loading="lazy"
                      decoding="async"
                      src={groomAvatar}
                      alt={groomFull}
                      className="h-full w-full rounded-full object-cover object-top"
                    />
                  </div>
                  <div className="text-left">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#961822]">
                      {card.groom?.roleTitle || 'Trưởng Nam'} · Nhà Trai
                    </p>
                    <h2
                      style={{ fontFamily: serifFont }}
                      className="mt-0.5 text-balance text-[clamp(17px,4.8vw,21px)] font-semibold leading-snug text-[#281E1A]"
                    >
                      {groomFull}
                    </h2>
                    <p className="mt-1 text-[11.5px] italic leading-relaxed text-[#645146]">
                      “Cảm ơn em đã đến bên anh bằng nụ cười dịu dàng nhất để mỗi ngày bình thường đều hóa thành ngày hạnh phúc.”
                    </p>
                  </div>
                </div>

                {/* Row 2: Editorial Intro Left + Bride Cameo Right */}
                <div className="grid grid-cols-[1fr_106px] items-center gap-4">
                  <div className="text-right">
                    <p className="text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#961822]">
                      {card.bride?.roleTitle || 'Ái Nữ'} · Nhà Gái
                    </p>
                    <h2
                      style={{ fontFamily: serifFont }}
                      className="mt-0.5 text-balance text-[clamp(17px,4.8vw,21px)] font-semibold leading-snug text-[#281E1A]"
                    >
                      {brideFull}
                    </h2>
                    <p className="mt-1 text-[11.5px] italic leading-relaxed text-[#645146]">
                      “Giữa thế giới rộng lớn, bình yên nhất là được nắm tay anh đi qua từng mùa nắng mới.”
                    </p>
                  </div>
                  <div
                    data-image-asset="bride-avatar"
                    onClick={() => onSelectImageAsset?.('bride-avatar')}
                    className={`h-[132px] w-[106px] overflow-hidden rounded-full border border-[#C6A262]/85 p-1 ${
                      onSelectImageAsset ? 'cursor-pointer hover:ring-2 hover:ring-[#961822]' : ''
                    }`}
                  >
                    <img
                      loading="lazy"
                      decoding="async"
                      src={brideAvatar}
                      alt={brideFull}
                      className="h-full w-full rounded-full object-cover object-top"
                    />
                  </div>
                </div>
              </div>

              {/* Handwritten Editorial Note With Left Gold Quote Accent (Frameless!) */}
              <blockquote className="mx-auto mt-7 max-w-[360px] border-l-2 border-[#961822]/70 pl-4 text-left text-[12.5px] italic leading-[1.85] text-[#4E3D33]">
                {card.loveStoryText ||
                  'Từ những buổi hẹn dịu dàng giữa lòng phố thị, chúng mình chọn nắm tay nhau viết tiếp hành trình trọn đời. Sự góp mặt của bạn là mảnh ghép hoàn hảo cho ngày chung đôi của Anh Khoa & Phương Anh.'}
              </blockquote>

              {vipVideoEmbed && (
                <div className="mx-auto mt-6 overflow-hidden rounded-xl border border-[#D8CBB8]">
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
          )}

          <ImperialFiligreeRule numeral="II" />

          {/* --------------------------------------------------------------------
              4. STACKED HERITAGE FAMILY ANNOUNCEMENT (BÁO HỶ XẾP TẦNG CỔ ĐIỂN)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            'Báo Hỷ Hai Gia Đình',
            <section className="relative z-10 px-6 py-5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#961822]">
                TRÂN TRỌNG BÁO HỶ
              </p>
              <p
                style={{ fontFamily: scriptFont }}
                className="mt-1 text-[30px] leading-tight text-[#281E1A]"
              >
                Lễ Thành Hôn Của Hai Con
              </p>

              {/* Stacked Horizontal Parent Dossier Rows (Distinct from 002's 2-column vertical split!) */}
              <div className="mx-auto mt-5 max-w-[350px] space-y-3 border-y border-[#C6A262]/50 py-4">
                <div>
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#8A6D42]">
                    Gia Đình Nhà Trai
                  </p>
                  <p style={{ fontFamily: serifFont }} className="mt-0.5 text-balance text-[clamp(13.5px,3.8vw,15px)] font-semibold leading-snug text-[#281E1A]">
                    <span className="inline-block">{card.groom?.fatherName || 'Ông Nguyễn Văn Minh'}</span>{' '}
                    <span className="text-[#961822]">&amp;</span>{' '}
                    <span className="inline-block">{card.groom?.motherName || 'Bà Phạm Thị Lan Anh'}</span>
                  </p>
                  <p className="text-[11px] text-[#725F53]">
                    {card.groom?.familyAddress || 'Quận 1, TP. Hồ Chí Minh'}
                  </p>
                </div>

                <div className="flex items-center justify-center text-[#961822]">
                  <BespokeCoutureIcon kind="rings" className="h-5 w-5" />
                </div>

                <div>
                  <p className="text-[9.5px] font-semibold uppercase tracking-[0.26em] text-[#8A6D42]">
                    Gia Đình Nhà Gái
                  </p>
                  <p style={{ fontFamily: serifFont }} className="mt-0.5 text-balance text-[clamp(13.5px,3.8vw,15px)] font-semibold leading-snug text-[#281E1A]">
                    <span className="inline-block">{card.bride?.fatherName || 'Ông Trần Quốc Hùng'}</span>{' '}
                    <span className="text-[#961822]">&amp;</span>{' '}
                    <span className="inline-block">{card.bride?.motherName || 'Bà Lê Ngọc Bích'}</span>
                  </p>
                  <p className="text-[11px] text-[#725F53]">
                    {card.bride?.familyAddress || 'Quận 3, TP. Hồ Chí Minh'}
                  </p>
                </div>
              </div>

              {/* Ceremony Timestamp Directly on Paper */}
              <div className="mt-5 space-y-1">
                <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-[#8A6D42]">
                  Nghi Lễ Gia Tiên · {ceremonyTime} Tại {ceremonyVenue}
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="text-[28px] font-semibold tracking-[0.14em] text-[#961822]"
                >
                  {dateDotStamp}
                </p>
                <p className="text-[11.5px] italic text-[#7B6556]">({lunarDisplay})</p>
              </div>
            </section>
          )}

          <ImperialFiligreeRule numeral="III" />

          {/* --------------------------------------------------------------------
              5. EDITORIAL SHIELD CALENDAR, VENUE DOSSIER & LEFT-RAIL CHRONICLE
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            'Tiệc Cưới, Lịch Tháng & Nghi Thức',
            <section className="relative z-10 px-6 py-5">
              {/* FRAMELESS EDITORIAL CALENDAR WITH MINI SHIELD MARKER */}
              <div className="mx-auto max-w-[330px] text-center">
                <div className="flex items-baseline justify-between border-b border-[#961822]/35 pb-2">
                  <span
                    style={{ fontFamily: scriptFont }}
                    className="text-[26px] leading-none text-[#961822]"
                  >
                    Save the Date
                  </span>
                  <span
                    style={{ fontFamily: serifFont }}
                    className="text-[15px] font-semibold uppercase tracking-[0.2em] text-[#281E1A]"
                  >
                    Tháng {monthPadded} / {yearStr}
                  </span>
                </div>

                <div className="mt-2.5 grid grid-cols-7 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A6D42]">
                  {WEEKDAYS_VI.map((w, i) => (
                    <span key={w} className={i === 6 ? 'text-[#961822]' : ''}>
                      {w}
                    </span>
                  ))}
                </div>

                <div className="mt-2 grid grid-cols-7 gap-y-2 text-[12.5px]">
                  {calendarCells.map((day, idx) => {
                    if (day === null) return <span key={`b-${idx}`} />;
                    const isWeddingDay = day === (dyNum || 18);
                    const isSunday = idx % 7 === 6;
                    return (
                      <button
                        key={`d-${day}`}
                        type="button"
                        disabled={!onCalendarDateChange}
                        onClick={() => handleCalendarPickDay(day)}
                        className={`relative mx-auto flex h-8 w-8 items-center justify-center transition ${
                          onCalendarDateChange ? 'cursor-pointer hover:text-[#961822]' : 'cursor-default'
                        } ${
                          isWeddingDay
                            ? 'font-bold text-[#961822]'
                            : isSunday
                              ? 'font-semibold text-[#961822]/80'
                              : 'font-medium text-[#4E3D33]'
                        }`}
                      >
                        {isWeddingDay && <MiniShieldDayOutline />}
                        <span className="relative z-10">{day}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* LEFT-ALIGNED EDITORIAL RECEPTION VENUE DOSSIER */}
              <div className="mx-auto mt-9 max-w-[350px] border-l-2 border-[#C6A262] pl-4 text-left">
                <p className="text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8A6D42]">
                  TIỆC CƯỚI CHUNG VUI · {banquetTime}
                </p>
                <h3
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[22px] font-bold uppercase tracking-[0.08em] text-[#961822]"
                >
                  {banquetVenue}
                </h3>
                <p className="mt-1 text-[12px] leading-relaxed text-[#5A483E]">{banquetAddress}</p>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setInlineMapOpen((v) => !v)}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full bg-[#961822] px-4 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#FBF7EE] transition hover:bg-[#7D121A]"
                  >
                    <MapPin className="h-3.5 w-3.5 text-[#EAD196]" />
                    <span>{inlineMapOpen ? 'Đóng Bản Đồ' : 'Bản Đồ Sảnh'}</span>
                  </button>

                  <a
                    href={venueMapUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#C6A262]/85 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4C382A] transition hover:bg-[#C6A262]/12"
                  >
                    <Navigation className="h-3.5 w-3.5 text-[#961822]" />
                    <span>Chỉ Đường</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleSaveCalendar}
                    className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C6A262]/85 px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4C382A] transition hover:bg-[#C6A262]/12"
                  >
                    <CalendarPlus className="h-3.5 w-3.5 text-[#961822]" />
                    <span>Thêm Lịch</span>
                  </button>
                </div>
              </div>

              {inlineMapOpen && (
                <div className="mx-auto mt-4 max-w-[350px] overflow-hidden rounded-xl border border-[#D8CBB8]">
                  <iframe
                    title={`Bản đồ ${banquetVenue}`}
                    src={venueMapEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-52 w-full border-0"
                  />
                </div>
              )}

              {/* LEFT-RAIL CHRONICLE TIMELINE (100% Distinct From 002's Centered Axis!) */}
              <div className="mx-auto mt-9 max-w-[350px]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8A6D42]">
                  BIÊN NIÊN SỬ NGÀY VUI
                </p>
                <div className="relative mt-4 space-y-5 pl-2">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-3 left-[21px] top-3 w-px bg-[#C6A262]/60"
                  />
                  {chronicleItems.map((item) => (
                    <div key={item.id} className="relative flex items-start gap-3.5 text-left">
                      <span className="relative z-10 mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#C6A262] bg-[#F8F6F1] text-[#961822]">
                        <BespokeCoutureIcon kind={item.icon} className="h-3.5 w-3.5" />
                      </span>
                      <div className="flex-1">
                        <div className="flex items-baseline gap-2.5">
                          <span
                            style={{ fontFamily: serifFont }}
                            className="text-[16px] font-bold tracking-[0.06em] text-[#961822]"
                          >
                            {item.time}
                          </span>
                          <span className="text-[12.5px] font-semibold text-[#281E1A]">
                            {item.title}
                          </span>
                        </div>
                        {item.note && (
                          <p className="mt-0.5 text-[11px] leading-relaxed text-[#725F53]">
                            {item.note}
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          <ImperialFiligreeRule numeral="IV" />

          {/* --------------------------------------------------------------------
              6. EDITORIAL ASYMMETRIC COLLAGE ALBUM (NOT A UNIFORM 2-COL GRID!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            'Album Ảnh Cưới',
            <section className="relative z-10 px-5 py-5 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[30px] leading-tight text-[#961822]"
              >
                Dấu Ấn Hạnh Phúc
              </p>
              <p className="mt-1 text-[9.5px] font-semibold uppercase tracking-[0.3em] text-[#8A6D42]">
                EDITORIAL WEDDING GALLERY
              </p>

              <div className="mt-5">
                {(card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto') ||
                (card.customDesign?.galleryPhotoShape && card.customDesign.galleryPhotoShape !== 'auto') ||
                (card.customDesign?.galleryTransition && card.customDesign.galleryTransition !== 'auto') ? (
                  <WeddingGalleryCarousel
                    gallery={galleryPhotos}
                    focalPoints={card.customDesign?.galleryImageFocalPoints}
                    coverLayout="vn-khien-hoang-gia-tua-rua-lua"
                    galleryStyleOverride={card.customDesign?.galleryStyle}
                    galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                    galleryTransitionOverride={card.customDesign?.galleryTransition}
                    tokens={visualTokens}
                    isPreview={isPreview}
                    isMobileFrame={isMobileFrame}
                    onSelectPhoto={(idx) => {
                      if (onSelectImageAsset) onSelectImageAsset(`gallery:${idx}`);
                      else setLightboxIdx(idx);
                    }}
                  />
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    {galleryPhotos.map((src, idx) => {
                      // Uniform 3:4 portrait frames match wedding photos natively (zero chopped heads or bodies!)
                      const isOddLead = galleryPhotos.length % 2 === 1 && idx === 0;
                      const fp = card.customDesign?.galleryImageFocalPoints?.[src];
                      return (
                        <button
                          key={`${src}-${idx}`}
                          type="button"
                          data-image-asset={`gallery:${idx}`}
                          onClick={() => {
                            if (onSelectImageAsset) onSelectImageAsset(`gallery:${idx}`);
                            else setLightboxIdx(idx);
                          }}
                          className={`group relative cursor-pointer overflow-hidden rounded-[6px] bg-[#EFECE6] ${
                            isOddLead
                              ? 'col-span-2 mx-auto aspect-[3/4] w-full max-w-[300px]'
                              : 'aspect-[3/4]'
                          }`}
                        >
                          <img
                            loading="lazy"
                            decoding="async"
                            src={src}
                            alt={`Ảnh cưới ${idx + 1}`}
                            style={{
                              objectPosition: fp ? `${fp.x}% ${fp.y}%` : '50% 20%',
                            }}
                            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          <ImperialFiligreeRule numeral="V" />

          {/* --------------------------------------------------------------------
              7. SILK RIBBON DRESS CODE & CONCEALED RUBY-IVORY GIFT ENVELOPES
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            'Trang Phục & Hộp Mừng Cưới',
            <section className="relative z-10 px-6 py-5 text-center">
              {/* Silk Ribbon Dress Code Palette (Distinct Elongated Swatches!) */}
              <p className="text-[9.5px] font-semibold uppercase tracking-[0.32em] text-[#8A6D42]">
                GỢI Ý SẮC MÀU TRANG PHỤC
              </p>
              <div className="mx-auto mt-3 flex max-w-[330px] items-center justify-center gap-2">
                {dressCodeRibbons.map((sw) => (
                  <div key={sw.hex} className="flex flex-1 flex-col items-center gap-1.5">
                    <span
                      style={{ backgroundColor: sw.hex }}
                      className="h-3.5 w-full rounded-full border border-[#B9924A]/50 shadow-2xs"
                    />
                    <span className="text-[8.5px] font-medium text-[#6C574B]">{sw.label}</span>
                  </div>
                ))}
              </div>

              <div className="mx-auto my-7 h-px w-24 bg-[#C6A262]/45" />

              {/* Concealed Ruby Velvet & Ivory Gift Envelopes (Zero Exposed QR!) */}
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[30px] leading-tight text-[#961822]"
              >
                Hộp Quà Chúc Phúc
              </p>
              <p className="mx-auto mt-1.5 max-w-[300px] text-[11.5px] leading-relaxed text-[#645146]">
                Nếu ở xa chưa thể kịp chung vui trực tiếp, Quý khách có thể chạm vào phong bì bên dưới để gửi lời chúc phúc tới đôi uyên ương.
              </p>

              <button
                type="button"
                onClick={() => {
                  setGiftInitialTab('groom');
                  setGiftModalOpen(true);
                }}
                className="group relative mx-auto mt-5 block w-[236px] cursor-pointer transition duration-300 hover:-translate-y-1 active:scale-[0.98]"
                aria-label="Mở phong bì mừng cưới VietQR"
              >
                <img
                  loading="lazy"
                  decoding="async"
                  src={SHIELD_GIFT_RGBA}
                  alt="Phong bì mừng cưới"
                  className="w-full object-contain drop-shadow-[0_14px_24px_rgba(68,20,24,0.20)] transition duration-500 group-hover:scale-[1.03]"
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  setGiftInitialTab('groom');
                  setGiftModalOpen(true);
                }}
                className="mt-4 inline-flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border border-[#961822]/70 px-6 py-2 text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#961822] transition hover:bg-[#961822] hover:text-[#FBF7EE]"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span>Mở Phong Bì Mừng Cưới</span>
              </button>
            </section>
          )}

          <ImperialFiligreeRule numeral="VI" />

          {/* --------------------------------------------------------------------
              8. CORRESPONDENCE R.S.V.P. & QUOTED EDITORIAL GUESTBOOK
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            'Hồi Âm Tham Dự & Lời Chúc',
            <section className="relative z-10 px-6 py-5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.34em] text-[#8A6D42]">
                R. S. V. P.
              </p>
              <p
                style={{ fontFamily: scriptFont }}
                className="mt-1 text-[30px] leading-tight text-[#961822]"
              >
                Hồi Âm Tham Dự &amp; Sổ Chúc Phúc
              </p>

              <form onSubmit={handleSubmitRsvpAndWish} className="mx-auto mt-5 max-w-[340px] space-y-4 text-left">
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('attending')}
                    className={`min-h-[38px] cursor-pointer rounded-[6px] border text-[11px] font-semibold tracking-wide transition ${
                      rsvpStatus === 'attending'
                        ? 'border-[#961822] bg-[#961822] text-[#FBF7EE]'
                        : 'border-[#C6A262]/85 text-[#5D493D] hover:border-[#961822]'
                    }`}
                  >
                    Hân hạnh góp mặt
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('declined')}
                    className={`min-h-[38px] cursor-pointer rounded-[6px] border text-[11px] font-semibold tracking-wide transition ${
                      rsvpStatus === 'declined'
                        ? 'border-[#961822] bg-[#961822] text-[#FBF7EE]'
                        : 'border-[#C6A262]/85 text-[#5D493D] hover:border-[#961822]'
                    }`}
                  >
                    Tiếc rằng vắng mặt
                  </button>
                </div>

                <input
                  type="text"
                  required
                  value={rsvpName}
                  onChange={(e) => setRsvpName(e.target.value)}
                  placeholder="Họ tên Quý khách hoặc Gia đình *"
                  className="w-full border-b border-[#C6A262]/80 bg-transparent px-1 py-2 text-[13px] text-[#281E1A] placeholder:text-[#968173] outline-none focus:border-[#961822]"
                />

                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="tel"
                    value={rsvpPhone}
                    onChange={(e) => setRsvpPhone(e.target.value)}
                    placeholder="Số điện thoại"
                    className="w-full border-b border-[#C6A262]/80 bg-transparent px-1 py-2 text-[12.5px] text-[#281E1A] placeholder:text-[#968173] outline-none focus:border-[#961822]"
                  />

                  <select
                    aria-label="Khách mời phía"
                    value={rsvpSide}
                    onChange={(e) => setRsvpSide(e.target.value === 'bride' ? 'bride' : 'groom')}
                    className="w-full border-b border-[#C6A262]/80 bg-transparent py-2 text-[12px] font-medium text-[#2F2420] outline-none focus:border-[#961822]"
                  >
                    <option value="groom">Khách Nhà Trai</option>
                    <option value="bride">Khách Nhà Gái</option>
                  </select>
                </div>

                {rsvpStatus === 'attending' && (
                  <select
                    aria-label="Số người tham dự"
                    value={rsvpCount}
                    onChange={(e) => setRsvpCount(Number(e.target.value) || 1)}
                    className="w-full border-b border-[#C6A262]/80 bg-transparent py-2 text-[12px] font-medium text-[#2F2420] outline-none focus:border-[#961822]"
                  >
                    {[1, 2, 3, 4, 5].map((n) => (
                      <option key={n} value={n}>
                        Tham dự cùng {n} khách
                      </option>
                    ))}
                  </select>
                )}

                <textarea
                  rows={3}
                  value={rsvpWish}
                  onChange={(e) => setRsvpWish(e.target.value)}
                  placeholder="Viết đôi dòng chúc phúc gửi tặng Anh Khoa & Phương Anh..."
                  className="w-full resize-none border-b border-[#C6A262]/80 bg-transparent px-1 py-2 text-[13px] text-[#281E1A] placeholder:text-[#968173] outline-none focus:border-[#961822]"
                />

                {submitError && <p className="text-xs font-medium text-[#A42525]">{submitError}</p>}

                {submitSuccess && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#3F6B43]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Đã ghi nhận hồi âm và lời chúc phúc của Quý khách!</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#961822] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FBF7EE] shadow-[0_12px_24px_-10px_rgba(128,18,28,0.48)] transition hover:bg-[#7D121A] disabled:opacity-60"
                >
                  <PenLine className="h-3.5 w-3.5 text-[#EAD196]" />
                  <span>{submitting ? 'Đang gửi hồi âm...' : 'Gửi Hồi Âm & Lời Chúc'}</span>
                </button>
              </form>

              {/* Editorial Pull-Quote Guestbook Directly on Cotton Paper */}
              {wishes.length > 0 && (
                <div className="mx-auto mt-8 max-w-[340px] space-y-5 border-t border-[#C6A262]/45 pt-5 text-left">
                  {wishes.slice(0, 8).map((w) => (
                    <div key={w.id} className="relative pl-5">
                      <span
                        aria-hidden="true"
                        style={{ fontFamily: serifFont }}
                        className="absolute left-0 top-[-6px] text-[28px] leading-none text-[#C6A262]"
                      >
                        “
                      </span>
                      <p className="text-[12px] italic leading-relaxed text-[#4E3D33]">{w.message}</p>
                      <div className="mt-1.5 flex items-baseline justify-between text-[10.5px]">
                        <span style={{ fontFamily: serifFont }} className="font-bold text-[#961822]">
                          — {w.authorName}
                        </span>
                        <span className="text-[#8E7A6B]">{formatRelativeDateVi(w.createdAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* --------------------------------------------------------------------
              9. SCULPTURAL CREAM TULIP & HERALDIC SIGN-OFF FOOTER
             -------------------------------------------------------------------- */}
          <footer className="relative z-10 overflow-hidden px-6 pb-20 pt-8 text-center">
            <img
              src={SHIELD_TULIP_RGBA}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -right-4 z-0 w-24 scale-x-[-1] opacity-78"
            />
            <div className="relative z-10">
              <HeraldicShieldCrest
                groomInitial={groomInitial}
                brideInitial={brideInitial}
                size="sm"
                serifFont={serifFont}
                scriptFont={scriptFont}
                className="mx-auto"
              />
              <p
                style={{ fontFamily: scriptFont }}
                className="mt-2 text-[34px] leading-none text-[#961822]"
              >
                Hẹn Gặp Trong Ngày Vui!
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-2.5 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#281E1A]"
              >
                {groomShort} &amp; {brideShort} · {dateDotStamp}
              </p>

              {shouldShowWatermark(card) && (
                <p className="mt-6 text-[10px] tracking-[0.16em] text-[#8E7A6B]">
                  Thiệp cưới điện tử cao cấp ·{' '}
                  <a
                    href="https://thiep2t.id.vn"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-[#961822] hover:underline"
                  >
                    Thiệp 2T <ExternalLink className="h-2.5 w-2.5" />
                  </a>
                </p>
              )}
            </div>
          </footer>

          {/* Universal Studio Direct Text Editing Layer */}
          {subElementControls?.enabled && (
            <UniversalTextEditLayer
              rootRef={rootRef}
              controls={subElementControls}
              syncKey={autoTextSyncKey}
            />
          )}
        </article>

        {/* ========================================================================
            FLOATING MINIMALIST HUD (MUSIC, AUTO-SCROLL & REPLAY EXTRACTION)
           ======================================================================== */}
        {isOpen && !isPreview && (
          <div className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 flex items-center gap-2">
            {card.music?.enabled && musicSpec.source !== 'spotify' && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label={isMusicPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền'}
                title={card.music.trackTitle || 'Nhạc nền cưới'}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C6A262]/80 bg-[#F8F6F1]/94 text-[#961822] shadow-lg backdrop-blur-md transition hover:scale-105"
              >
                {isMusicPlaying ? (
                  <Music className="h-4 w-4 animate-spin-slow text-[#961822]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#8E735D]" />
                )}
              </button>
            )}

            <CompactAutoScrollButton
              isAutoScrolling={isAutoScrolling}
              onToggle={toggleAutoScroll}
              variant="ivory-gold"
            />

            <button
              type="button"
              onClick={handleReplayEnvelope}
              aria-label="Đóng và xem lại hiệu ứng rút thiệp"
              title="Xem lại hiệu ứng rút thiệp"
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C6A262]/80 bg-[#F8F6F1]/94 text-[#961822] shadow-lg backdrop-blur-md transition hover:scale-105"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Official Spotify Dock when user attaches a Spotify song */}
        {musicSpec.source === 'spotify' && musicSpec.spotifyTrackId && (
          <OfficialSpotifyDock
            spotifyTrackId={musicSpec.spotifyTrackId}
            trackTitle={card.music?.trackTitle}
            visible={Boolean(isOpen && !isPreview && card.music?.enabled)}
          />
        )}

        {/* Digital Gift VietQR Modal */}
        <Suspense fallback={null}>
          {giftModalOpen && (
            <DigitalGiftModal
              isOpen={giftModalOpen}
              onClose={() => setGiftModalOpen(false)}
              bankGroom={card.bankGroom}
              bankBride={card.bankBride}
              groomShortName={groomShort}
              brideShortName={brideShort}
              themeId={card.themeId}
              initialTab={giftInitialTab}
            />
          )}
        </Suspense>

        {/* Fullscreen Photo Album Lightbox */}
        {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem phóng to ảnh cưới"
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/88 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Đóng phóng to ảnh"
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>

            {galleryPhotos.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((idx) =>
                      idx === null ? 0 : (idx - 1 + galleryPhotos.length) % galleryPhotos.length
                    );
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIdx((idx) => (idx === null ? 0 : (idx + 1) % galleryPhotos.length));
                  }}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <img
              src={galleryPhotos[lightboxIdx]}
              alt={`Ảnh cưới ${lightboxIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[86dvh] max-w-full rounded-xl object-contain shadow-2xl"
            />
          </div>
        )}
      </div>
    );
  }
);

HeraldicShieldTasselCardView.displayName = 'HeraldicShieldTasselCardView';
