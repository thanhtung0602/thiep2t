import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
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
const DEFAULT_GALLERY_FALLBACK = [
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/bride-gown-classic.webp',
  '/images/vn-wedding/bride-gown-garden.webp',
];

const SHIELD_DEFAULT_SCHEDULE: NonNullable<WeddingCardData['timeline']> = [
  { id: 'sh-1', time: '09:00', title: 'Lễ Vu Quy & Thành Hôn Tại Tư Gia', icon: 'rings' },
  { id: 'sh-2', time: '17:30', title: 'Đón Khách & Chụp Ảnh Lưu Niệm', icon: 'camera' },
  { id: 'sh-3', time: '18:30', title: 'Nghi Lễ Khai Tiệc & Nâng Ly Chúc Mừng', icon: 'wine' },
  { id: 'sh-4', time: '20:00', title: 'Giao Lưu Âm Nhạc & Chung Vui Cùng Gia Đình', icon: 'utensils' },
];

const SHIELD_DRESSCODE_SWATCHES = [
  { hex: '#F8F6F1', label: 'Trắng Ngọc Trai' },
  { hex: '#961822', label: 'Đỏ Ruby Nhung' },
  { hex: '#C6A262', label: 'Vàng Champagne' },
  { hex: '#3B2A22', label: 'Nâu Gỗ Ấm' },
] as const;

/** Soft outward-drifting champagne gold dust & ivory tulip petals when pulling the silk tassel */
const SHIELD_TUG_MOTES = [
  { dx: -116, dy: -82, rot: -38, w: 8, h: 11, color: '#F9F4E8', delayMs: 0, durMs: 920, isMote: false },
  { dx: 118, dy: -74, rot: 42, w: 8, h: 11, color: '#E2C383', delayMs: 40, durMs: 960, isMote: false },
  { dx: -84, dy: -124, rot: -22, w: 4.5, h: 4.5, color: '#E9CF94', delayMs: 20, durMs: 880, isMote: true },
  { dx: 92, dy: -118, rot: 30, w: 5, h: 5, color: '#FFF6E3', delayMs: 55, durMs: 900, isMote: true },
  { dx: -132, dy: 24, rot: -52, w: 7, h: 10, color: '#C8A35E', delayMs: 70, durMs: 980, isMote: false },
  { dx: 130, dy: 30, rot: 48, w: 7, h: 10, color: '#F7EFE0', delayMs: 85, durMs: 980, isMote: false },
  { dx: -44, dy: -136, rot: -15, w: 4, h: 4, color: '#D6B16A', delayMs: 30, durMs: 860, isMote: true },
  { dx: 52, dy: -132, rot: 18, w: 4, h: 4, color: '#FFF8EA', delayMs: 65, durMs: 870, isMote: true },
  { dx: -94, dy: 82, rot: -34, w: 5, h: 5, color: '#DFBE7E', delayMs: 95, durMs: 950, isMote: true },
  { dx: 96, dy: 76, rot: 36, w: 5, h: 5, color: '#9E1B24', delayMs: 110, durMs: 950, isMote: true },
] as const;

/* ============================================================================
   BESPOKE COUTURE ICON SUITE (TAILORED STRICTLY FOR HERALDIC SHIELD & TULIP)
   Zero pink rose wreaths — pure royal filigree, cream tulip, rings & champagne!
   ============================================================================ */

/** Sculpted Royal Heraldic Shield Crest with blind-embossed filigree, silk ribbon bow & couple monogram */
const HeraldicShieldCrest: React.FC<{
  groomInitial: string;
  brideInitial: string;
  dateStamp?: string;
  size?: 'sm' | 'md' | 'lg';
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
  const dims =
    size === 'lg'
      ? 'h-[158px] w-[142px]'
      : size === 'sm'
        ? 'h-[98px] w-[88px]'
        : 'h-[132px] w-[118px]';
  const monogramSize =
    size === 'lg' ? 'text-[34px]' : size === 'sm' ? 'text-[22px]' : 'text-[28px]';
  const ampSize =
    size === 'lg' ? 'text-[22px]' : size === 'sm' ? 'text-[14px]' : 'text-[18px]';

  return (
    <div className={`relative inline-flex items-center justify-center ${dims} ${className}`}>
      <svg
        viewBox="0 0 180 205"
        fill="none"
        aria-hidden="true"
        className="h-full w-full drop-shadow-[0_6px_12px_rgba(88,20,26,0.16)]"
      >
        <defs>
          <linearGradient id="shieldRubyVelvet" x1="25" y1="22" x2="155" y2="162" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#A91D28" />
            <stop offset="52%" stopColor="#8A141E" />
            <stop offset="100%" stopColor="#6B0E16" />
          </linearGradient>
          <linearGradient id="shieldChampagneGold" x1="15" y1="10" x2="165" y2="195" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#DFC285" />
            <stop offset="50%" stopColor="#B9924A" />
            <stop offset="100%" stopColor="#D7B776" />
          </linearGradient>
        </defs>

        {/* Outer Baroque Scrollwork & Laurel Flourishes (Fine-line Champagne Gold) */}
        <path
          d="M90 12 C84 18, 76 22, 62 22 C44 22, 34 32, 32 48 C26 62, 24 88, 30 112 C36 136, 56 156, 90 172 C124 156, 144 136, 150 112 C156 88, 154 62, 148 48 C146 32, 136 22, 118 22 C104 22, 96 18, 90 12 Z"
          stroke="url(#shieldChampagneGold)"
          strokeWidth="1.25"
          strokeOpacity="0.92"
        />
        {/* Delicate Crown Apex Scroll */}
        <path
          d="M74 16 C80 7, 86 6, 90 11 C94 6, 100 7, 106 16"
          stroke="url(#shieldChampagneGold)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="90" cy="6" r="2.2" fill="#C6A262" />
        {/* Left & Right Baroque Laurel Curls */}
        <path
          d="M28 66 C18 64, 15 74, 22 80 C15 86, 18 98, 28 98 M29 108 C20 112, 22 124, 34 126"
          stroke="url(#shieldChampagneGold)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />
        <path
          d="M152 66 C162 64, 165 74, 158 80 C165 86, 162 98, 152 98 M151 108 C160 112, 158 124, 146 126"
          stroke="url(#shieldChampagneGold)"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Sculpted Inner Heraldic Shield Cutout (Deep Ruby Crimson Velvet) */}
        <path
          d="M42 36 C56 36, 74 34, 90 28 C106 34, 124 36, 138 36 L138 96 C138 128, 118 148, 90 162 C62 148, 42 128, 42 96 Z"
          fill="url(#shieldRubyVelvet)"
          stroke="#F7EFE2"
          strokeWidth="2.4"
        />
        {/* Crisp Inner Champagne Hairline Bevel Inside Shield */}
        <path
          d="M47 41 C60 41, 76 39, 90 34 C104 39, 120 41, 133 41 L133 95 C133 123, 115 142, 90 155 C65 142, 47 123, 47 95 Z"
          stroke="#E5C88B"
          strokeWidth="0.9"
          strokeOpacity="0.65"
        />

        {/* Dainty Hand-Tied Silk Ribbon Bow Beneath Shield Crest (Exact Signature from Reference!) */}
        <path
          d="M90 174 C78 164, 60 166, 58 176 C56 184, 74 186, 90 177 C106 186, 124 184, 122 176 C120 166, 102 164, 90 174 Z"
          stroke="url(#shieldChampagneGold)"
          strokeWidth="1.25"
          fill="#F8F6F1"
          fillOpacity="0.72"
        />
        <path
          d="M86 177 C76 188, 64 195, 52 199 M94 177 C104 188, 116 195, 128 199"
          stroke="url(#shieldChampagneGold)"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <circle cx="90" cy="175" r="3" fill="#C6A262" />
      </svg>

      {/* Luminous Pearl-Ivory Intertwined Monogram Inside the Ruby Shield */}
      <div className="pointer-events-none absolute inset-x-0 top-[21%] flex flex-col items-center justify-center text-center text-[#FBF7EE]">
        <div className="flex items-baseline justify-center leading-none">
          <span
            style={{ fontFamily: serifFont }}
            className={`${monogramSize} font-medium tracking-tight drop-shadow-[0_1px_4px_rgba(48,6,10,0.45)]`}
          >
            {groomInitial}
          </span>
          <span
            style={{ fontFamily: scriptFont }}
            className={`${ampSize} -mx-1 text-[#EAD196]`}
          >
            &amp;
          </span>
          <span
            style={{ fontFamily: serifFont }}
            className={`${monogramSize} font-medium tracking-tight drop-shadow-[0_1px_4px_rgba(48,6,10,0.45)]`}
          >
            {brideInitial}
          </span>
        </div>
        {dateStamp && size !== 'sm' && (
          <span
            style={{ fontFamily: serifFont }}
            className="mt-1.5 text-[8.5px] font-semibold tracking-[0.2em] text-[#EAD196]/95"
          >
            {dateStamp}
          </span>
        )}
      </div>
    </div>
  );
};

/** Minimalist Fine-Line Cream Tulip Bud & Stem Icon */
const FineLineTulipIcon: React.FC<{ className?: string; stroke?: string }> = ({
  className = 'h-7 w-7',
  stroke = '#B9924A',
}) => (
  <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className={className}>
    <path
      d="M20 35 C20 27, 20 23, 20 19"
      stroke={stroke}
      strokeWidth="1.2"
      strokeLinecap="round"
    />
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
    <path
      d="M18 11 C19.2 8.2, 20.8 8.2, 22 11"
      stroke={stroke}
      strokeWidth="1"
      strokeLinecap="round"
    />
  </svg>
);

/** Bespoke Couture Fine-Line Timeline Icons (Wedding Rings, Vintage Camera, Champagne Flutes, Crystal Star) */
const BespokeTimelineIcon: React.FC<{ kind: string; className?: string }> = ({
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

/** Delicate Royal Hairline + Tulip Bud Section Divider */
const HeraldicSectionDivider: React.FC = () => (
  <div aria-hidden="true" className="mx-auto my-3 flex max-w-[260px] items-center justify-center gap-3 opacity-85">
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#C6A262]/65 to-[#C6A262]/85" />
    <span className="h-1.5 w-1.5 rotate-45 border border-[#961822]/75" />
    <FineLineTulipIcon className="h-6 w-6" stroke="#9E7B42" />
    <span className="h-1.5 w-1.5 rotate-45 border border-[#961822]/75" />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#C6A262]/65 to-[#C6A262]/85" />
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
    const { submitRsvp, submitWish, getWishesBySlug } = useWedding();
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

    const autoTextSyncKey = `${card.slug}-${card.templateName}-${card.customDesign?.fontFamily || ''}-${card.customDesign?.scriptFontFamily || ''}`;
    useAutoTextSync(rootRef, subElementControls?.overrides, autoTextSyncKey);

    // 5-Stage Die-Cut Heraldic Shield Sleeve & Silk Tassel Pull-Out Opening:
    // 'sealed' -> 'tug' -> 'pull' -> 'unveil' -> 'open'
    const [internalOpen, setInternalOpen] = useState(isPreview);
    const [openPhase, setOpenPhase] = useState<'sealed' | 'tug' | 'pull' | 'unveil' | 'open'>(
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

    const handlePullTasselOpen = () => {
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

      // Stage 1: Crimson silk tassel tugs upward with shimmering champagne gold sparks
      setOpenPhase('tug');
      const t1 = window.setTimeout(() => {
        // Stage 2: Deep ruby inner velvet card slides smoothly upward out of ivory die-cut sleeve!
        setOpenPhase('pull');
      }, 360);
      const t2 = window.setTimeout(() => {
        // Stage 3: Sleeve settles downward & dissolves cleanly into full 1:1 cotton sheet
        setOpenPhase('unveil');
      }, 1100);
      const t3 = window.setTimeout(() => {
        // Stage 4: Full seamless pearl-ivory cotton invitation unlocked
        setOpenPhase('open');
        if (onEnvelopeOpenChange) onEnvelopeOpenChange(true);
        else setInternalOpen(true);
      }, 1680);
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

    const groomFull = card.groom?.fullName || 'Nguyễn Anh Khoa';
    const brideFull = card.bride?.fullName || 'Trần Phương Anh';
    const groomShort = card.groom?.shortName || 'Anh Khoa';
    const brideShort = card.bride?.shortName || 'Phương Anh';
    const groomInitial = getInitialLetter(groomShort, 'K');
    const brideInitial = getInitialLetter(brideShort, 'A');

    const ceremonyEvent = card.events?.[0];
    const banquetEvent = featuredEvent || card.events?.[card.events.length - 1] || card.events?.[0];
    const ceremonyTime = ceremonyEvent?.time || '09:00';
    const ceremonyVenue = ceremonyEvent?.venueName || 'Tư Gia Hai Họ';
    const banquetTime = banquetEvent?.time || card.weddingTimeDisplay || '18:00';
    const banquetVenue = banquetEvent?.venueName || 'GEM Center Saigon';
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

    const scheduleItems = useMemo(() => {
      if (Array.isArray(card.timeline) && card.timeline.length > 0) {
        return card.timeline;
      }
      return SHIELD_DEFAULT_SCHEDULE;
    }, [card.timeline]);

    const galleryPhotos = useMemo(() => {
      const cleaned = (card.gallery || []).filter((u) => typeof u === 'string' && u.trim().length > 0);
      return cleaned.length > 0 ? cleaned : DEFAULT_GALLERY_FALLBACK;
    }, [card.gallery]);

    const dressCodeSwatches = useMemo(() => {
      const custom = card.customDesign?.vipDressCode?.colors;
      if (Array.isArray(custom) && custom.length > 0) {
        return custom.slice(0, 5).map((hex, i) => ({
          hex,
          label: ['Tông 1', 'Tông 2', 'Tông 3', 'Tông 4', 'Tông 5'][i] || 'Tông màu',
        }));
      }
      return SHIELD_DRESSCODE_SWATCHES;
    }, [card.customDesign?.vipDressCode?.colors]);

    const vipVideoEmbed = useMemo(
      () => resolveVideoEmbedUrl(card.customDesign?.vipVideoUrl),
      [card.customDesign?.vipVideoUrl]
    );

    const handleSaveCalendar = () => {
      downloadIcsFile(
        {
          title: `Lễ Cưới ${groomShort} & ${brideShort}`,
          targetIsoDate: card.targetIsoDate,
          eventTime: banquetTime,
          venueName: banquetVenue,
          address: banquetAddress,
        },
        card.slug || 'le-cuoi'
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

    // Personalized Guest Name & RSVP / Guestbook
    const effectiveGuestName = useMemo(() => {
      const trimmed = (guestName || '').trim();
      return trimmed.length > 0 ? trimmed : '';
    }, [guestName]);

    const [rsvpName, setRsvpName] = useState(effectiveGuestName);
    const [rsvpPhone, setRsvpPhone] = useState('');
    const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
    const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
    const [rsvpCount, setRsvpCount] = useState(1);
    const [rsvpWish, setRsvpWish] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitSuccess, setSubmitSuccess] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);

    useEffect(() => {
      if (effectiveGuestName && !rsvpName) {
        setRsvpName(effectiveGuestName);
      }
    }, [effectiveGuestName, rsvpName]);

    const wishes = getWishesBySlug(card.slug);

    const handleSubmitRsvpAndWish = async (e: React.FormEvent) => {
      e.preventDefault();
      if (submitting) return;
      const cleanName = rsvpName.trim();
      if (!cleanName) {
        setSubmitError('Vui lòng nhập họ tên của bạn nhé.');
        return;
      }
      setSubmitting(true);
      setSubmitError(null);
      try {
        await submitRsvp({
          slug: card.slug,
          guestName: cleanName,
          phone: rsvpPhone.trim() || 'Chưa cung cấp',
          status: rsvpStatus,
          guestCount: rsvpStatus === 'attending' ? rsvpCount : 0,
          side: rsvpSide,
          note: rsvpWish.trim(),
        });
        if (rsvpWish.trim()) {
          await submitWish({
            slug: card.slug,
            authorName: cleanName,
            relationship: rsvpSide === 'groom' ? 'Khách Nhà Trai' : 'Khách Nhà Gái',
            message: rsvpWish.trim(),
          });
        }
        setSubmitSuccess(true);
        setRsvpWish('');
      } catch (err) {
        setSubmitError(
          err instanceof Error
            ? err.message
            : 'Không thể gửi xác nhận lúc này. Bạn vui lòng thử lại sau ít giây nhé.'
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

    const isTug = openPhase === 'tug' || openPhase === 'pull' || openPhase === 'unveil';
    const isPull = openPhase === 'pull' || openPhase === 'unveil';
    const isUnveil = openPhase === 'unveil';

    return (
      <div
        ref={rootRef}
        data-studio-card-root="true"
        style={{
          fontFamily: bodyFont,
          backgroundColor: '#EFECE6',
        }}
        className={`relative w-full overflow-x-clip text-[#2F2420] ${
          isMobileFrame
            ? 'h-full'
            : !isOpen && !isPreview
              ? 'h-[100lvh] overflow-hidden'
              : 'min-h-[100dvh] sm:py-6'
        }`}
      >
        {/* Organic animations for silk tassel breeze, sunlit sheen, pearl dust & tug burst */}
        <style>{`
          @keyframes shieldTasselSway {
            0%, 100% {
              transform: rotate(15deg);
            }
            50% {
              transform: rotate(21deg);
            }
          }
          @keyframes shieldMoteDrift {
            0% {
              opacity: 0;
              transform: translate3d(0, 0, 0) scale(0.55) rotate(0deg);
            }
            18% {
              opacity: 0.94;
            }
            100% {
              opacity: 0;
              transform: translate3d(var(--dx), var(--dy), 0) scale(1.06) rotate(var(--rot));
            }
          }
          @keyframes shieldSunSheen {
            0%, 100% {
              opacity: 0.12;
              transform: translate3d(-20%, -6%, 0);
            }
            50% {
              opacity: 0.34;
              transform: translate3d(20%, 6%, 0);
            }
          }
          @keyframes shieldAmbientFloat {
            0%, 100% {
              transform: translate3d(0, 0, 0);
              opacity: 0.35;
            }
            50% {
              transform: translate3d(5px, -14px, 0);
              opacity: 0.78;
            }
          }
          @keyframes shieldGlowPulse {
            0% {
              transform: scale(0.94);
              opacity: 0.52;
            }
            100% {
              transform: scale(1.26);
              opacity: 0;
            }
          }
        `}</style>

        {/* ========================================================================
            BRAND-NEW DIE-CUT HERALDIC SHIELD POCKET SLEEVE & SILK TASSEL OPENING
            (100% Realistic Physical Pocket Slide — ZERO 3D Cartoons, ZERO White Boxes!)
           ======================================================================== */}
        {!isOpen && (
          <div
            role="dialog"
            aria-label="Kéo dây tua rua lụa mở thiệp cưới"
            onClick={handlePullTasselOpen}
            className={`${
              isMobileFrame ? 'absolute inset-0' : 'fixed inset-0 h-[100lvh]'
            } z-50 flex cursor-pointer flex-col items-center justify-center overflow-hidden px-4 py-6 select-none`}
            style={{
              backgroundColor: '#2A1E18',
              backgroundImage:
                'radial-gradient(ellipse 85% 65% at 50% 40%, rgba(84,58,43,0.72) 0%, rgba(44,31,24,0.92) 64%, rgba(28,19,15,0.98) 100%)',
              opacity: isUnveil ? 0 : 1,
              transition: 'opacity 580ms cubic-bezier(0.22, 1, 0.36, 1)',
              pointerEvents: isUnveil ? 'none' : 'auto',
            }}
          >
            {/* Soft Sunlit Diagonal Window Ray Across Warm Walnut Backdrop */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(122deg, transparent 20%, rgba(255,244,226,0.16) 46%, transparent 72%)',
                  animation: 'shieldSunSheen 9s ease-in-out infinite',
                }}
                className="pointer-events-none absolute inset-0"
              />
            )}

            {/* Real Photographed RGBA Cream Tulip Nestled Gently on Bottom-Left Margin (Zero Box!) */}
            <img
              src={SHIELD_TULIP_RGBA}
              alt=""
              aria-hidden="true"
              style={{
                opacity: isPull ? 0.25 : 0.88,
                transform: isPull ? 'translate3d(-18px, 16px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 520ms ease, transform 640ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-none absolute -bottom-3 -left-6 z-10 w-36 drop-shadow-[0_14px_24px_rgba(0,0,0,0.42)] sm:left-2 sm:w-44"
            />

            {/* Subtle Ambient Floating Champagne Gold Dust Motes */}
            {!reducedMotion && !isTug && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 overflow-hidden">
                {[
                  { top: '12%', left: '16%', size: 4, dur: '5.6s', delay: '0s' },
                  { top: '20%', left: '84%', size: 4.5, dur: '6.5s', delay: '1.1s' },
                  { top: '72%', left: '82%', size: 4, dur: '6.1s', delay: '0.6s' },
                  { top: '84%', left: '22%', size: 3.5, dur: '6.9s', delay: '1.8s' },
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
                      animation: `shieldAmbientFloat ${dot.dur} ease-in-out ${dot.delay} infinite`,
                    }}
                    className="absolute rounded-full"
                  />
                ))}
              </div>
            )}

            {/* CENTERPIECE: PHYSICAL PEARL-IVORY DIE-CUT SHIELD POCKET SLEEVE + RISING RUBY INNER CARD */}
            <div
              className="relative z-20 flex w-full max-w-[332px] flex-col items-center sm:max-w-[356px]"
              style={{
                transform: isUnveil ? 'translate3d(0, 26px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
            >
              <div className="relative h-[438px] w-full sm:h-[468px]">
                {/* LAYER 1: INNER RUBY-CRIMSON VELVET CARD + SILK TASSEL (Slides smoothly UPWARD out of sleeve!) */}
                <div
                  style={{
                    transform: isPull
                      ? 'translate3d(0, -148px, 0)'
                      : isTug
                        ? 'translate3d(0, -18px, 0)'
                        : 'translate3d(0, 0, 0)',
                    transition: isPull
                      ? 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)'
                      : 'transform 340ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="absolute inset-x-3 bottom-3 top-1.5 z-10 flex flex-col items-center overflow-visible rounded-[8px] shadow-[0_14px_34px_-12px_rgba(32,6,10,0.55)]"
                >
                  {/* Deep Ruby-Crimson Velvet Card Body */}
                  <div
                    style={{
                      background:
                        'linear-gradient(160deg, #A41B26 0%, #86131C 52%, #680E15 100%)',
                    }}
                    className="relative flex h-full w-full flex-col items-center rounded-[8px] border border-[#D4B06A]/45 px-5 pt-4 text-center text-[#FBF7EE]"
                  >
                    {/* Tiny Brass Eyelet Hole Where Crimson Silk Tassel Connects at Top Center */}
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 rounded-full border-2 border-[#D7B673] bg-[#2D1F18] shadow-inner"
                    />
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-2.5 text-[9px] font-semibold uppercase tracking-[0.34em] text-[#EAD196]/90"
                    >
                      SAVE THE DATE
                    </p>
                    <p
                      style={{ fontFamily: scriptFont }}
                      className="mt-1 text-[28px] leading-none text-[#FFF9F0]"
                    >
                      {groomShort} &amp; {brideShort}
                    </p>
                    <p
                      style={{ fontFamily: serifFont }}
                      className="mt-1 text-[10px] tracking-[0.26em] text-[#EAD196]"
                    >
                      {dateDotStamp}
                    </p>

                    {/* Inner Pearl Cotton Preview Panel Rising Behind the Ruby Header */}
                    <div
                      style={{
                        backgroundColor: '#F8F6F1',
                        backgroundImage: `url("${SHIELD_COTTON_BG}")`,
                        backgroundSize: 'cover',
                      }}
                      className="mt-4 flex w-full flex-1 flex-col items-center justify-center rounded-t-[6px] border-t border-[#E1C68D]/65 px-3 text-[#2F2420]"
                    >
                      <FineLineTulipIcon className="h-7 w-7 opacity-85" stroke="#B68E45" />
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-1 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#961822]"
                      >
                        LỄ THÀNH HÔN
                      </p>
                    </div>
                  </div>
                </div>

                {/* LAYER 2: FRONT PEARL-IVORY DIE-CUT POCKET SLEEVE WITH SEMICIRCULAR TOP NOTCH */}
                <div
                  style={{
                    backgroundColor: '#F8F6F1',
                    backgroundImage: `url("${SHIELD_COTTON_BG}")`,
                    backgroundSize: 'cover',
                    // Exact semicircular top thumb-notch cutout revealing the ruby card + brass eyelet behind!
                    maskImage:
                      'radial-gradient(circle 28px at 50% 0px, transparent 27.5px, black 28.5px)',
                    WebkitMaskImage:
                      'radial-gradient(circle 28px at 50% 0px, transparent 27.5px, black 28.5px)',
                    transform: isPull ? 'translate3d(0, 32px, 0)' : 'translate3d(0, 0, 0)',
                    transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="relative z-20 flex h-full w-full flex-col items-center justify-between rounded-[6px] px-6 pb-7 pt-11 text-center shadow-[0_30px_64px_-18px_rgba(0,0,0,0.62)]"
                >
                  {/* Subtle Paper Edge Embossed Border */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[8px] rounded-[4px] border border-[#DFD6C7]/70"
                  />

                  {/* Flowing Script "Wedding Invitation" Arched Above Heraldic Crest */}
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="relative z-10 text-[27px] leading-none text-[#7E6550] sm:text-[30px]"
                  >
                    Wedding Invitation
                  </p>

                  {/* Center Die-Cut Royal Heraldic Shield Window (Exact Signature from Reference!) */}
                  <div className="relative z-10 -my-1 flex items-center justify-center">
                    {!reducedMotion && !isTug && (
                      <span
                        aria-hidden="true"
                        style={{ animation: 'shieldGlowPulse 2.8s ease-out infinite' }}
                        className="pointer-events-none absolute h-[142px] w-[124px] rounded-[34px] border border-[#C6A262]/65"
                      />
                    )}
                    <HeraldicShieldCrest
                      groomInitial={groomInitial}
                      brideInitial={brideInitial}
                      dateStamp={dateDotStamp}
                      size="lg"
                      serifFont={serifFont}
                      scriptFont={scriptFont}
                    />
                  </div>

                  {/* Lower Sleeve Typography: "Thiệp Mời" + "TRÂN TRỌNG KÍNH MỜI" + Guest Line */}
                  <div className="relative z-10 w-full max-w-[250px] text-center">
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
                    <div className="mx-auto mt-1.5 w-[76%] border-b border-dotted border-[#B8A28B]" />
                  </div>
                </div>

                {/* LAYER 3: REAL PHOTOGRAPHED RGBA CRIMSON SILK TASSEL HANGING FROM TOP NOTCH (ZERO WHITE BOX!) */}
                <img
                  src={SHIELD_TASSEL_RGBA}
                  alt=""
                  aria-hidden="true"
                  style={{
                    transformOrigin: 'top center',
                    transform: isPull
                      ? 'translate3d(-12px, -138px, 0) rotate(6deg)'
                      : isTug
                        ? 'translate3d(-4px, -16px, 0) rotate(10deg)'
                        : undefined,
                    animation:
                      !reducedMotion && !isTug
                        ? 'shieldTasselSway 4.8s ease-in-out infinite'
                        : 'none',
                    transition: 'transform 740ms cubic-bezier(0.22, 1, 0.36, 1)',
                  }}
                  className="pointer-events-none absolute left-[28%] top-[-4px] z-30 w-[82px] drop-shadow-[0_10px_14px_rgba(32,6,10,0.34)] sm:w-[90px]"
                />

                {/* Outward-Drifting Champagne Gold Sparks & Ivory Tulip Petals on Tug */}
                {!reducedMotion && isTug && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
                  >
                    {SHIELD_TUG_MOTES.map((m, i) => (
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
                            animation: `shieldMoteDrift ${m.durMs}ms cubic-bezier(0.18, 0.85, 0.32, 1) ${m.delayMs}ms forwards`,
                          } as React.CSSProperties
                        }
                        className="absolute"
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Tactile Open CTA Pill Below Sleeve */}
              <div
                style={{
                  opacity: isPull ? 0 : 1,
                  transform: isPull ? 'translate3d(0, 14px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 360ms ease, transform 460ms ease',
                }}
                className="mt-5 flex flex-col items-center text-center"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePullTasselOpen();
                  }}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#DFC285]/60 bg-[#961822] px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FBF7EE] shadow-[0_14px_28px_-10px_rgba(120,16,24,0.68)] transition hover:bg-[#7E121B] active:scale-95"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#EAD196]" />
                  <span>Chạm kéo tua rua mở thiệp</span>
                </button>
                <p className="mt-2 text-[10px] tracking-[0.14em] text-[#E6D9C9]/80">
                  Chạm vào dây tua rua hoặc huy hiệu để rút thiệp
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================
            UNIFIED SEAMLESS PEARL-IVORY COTTON INVITATION SHEET (#F8F6F1)
            (ZERO BOXED FRAMES — ALL SECTIONS REST DIRECTLY ON ONE CONTINUOUS PAPER!)
           ======================================================================== */}
        <article
          style={{
            backgroundColor: '#F8F6F1',
            backgroundImage: `url("${SHIELD_COTTON_BG}")`,
            backgroundSize: '100% auto',
            backgroundRepeat: 'repeat-y',
            opacity: isOpen || isUnveil ? 1 : 0,
            transition: 'opacity 520ms ease-out',
          }}
          className={`relative mx-auto w-full max-w-[460px] overflow-x-clip text-[#2F2420] ${
            isMobileFrame
              ? 'min-h-full'
              : 'min-h-[100dvh] sm:rounded-[20px] sm:shadow-[0_28px_72px_-24px_rgba(44,31,24,0.28)]'
          }`}
        >
          {/* Subtle top crimson-champagne silk bookmark accent line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 z-10 h-1 bg-gradient-to-r from-[#C6A262] via-[#961822] to-[#C6A262]"
          />

          {/* Interactive DIY Canvas Layer (Studio) */}
          {canvasOverlay && <CanvasElementsLayer {...canvasOverlay} />}

          {/* --------------------------------------------------------------------
              1. HERO — HERALDIC SHIELD CREST, CREAM TULIP & COUPLE PORTRAIT
             -------------------------------------------------------------------- */}
          <InteractiveSectionBlock
            blockId="hero"
            label="Bìa Thiệp Huy Hiệu"
            transform={card.customDesign?.heroTransform}
            controls={blockControls}
          >
            <header className="relative z-10 overflow-hidden px-6 pb-8 pt-10 text-center">
              {/* True RGBA Sculptural Cream-Ivory Tulip Rising Gracefully From Left Margin (Zero Box!) */}
              <img
                src={SHIELD_TULIP_RGBA}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-5 top-14 z-0 w-24 opacity-85 drop-shadow-[0_6px_12px_rgba(58,42,30,0.10)] sm:w-28"
              />

              {/* Subtle Top-Right Hanging Silk Tassel Echo */}
              <img
                src={SHIELD_TASSEL_RGBA}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-4 top-0 z-0 w-12 rotate-[6deg] opacity-90 drop-shadow-[0_6px_10px_rgba(88,16,22,0.22)] sm:w-14"
              />

              <div className="relative z-10 flex flex-col items-center">
                <p
                  style={{ fontFamily: scriptFont }}
                  className="text-[28px] leading-none text-[#7E6550]"
                >
                  Wedding Invitation
                </p>

                <HeraldicShieldCrest
                  groomInitial={groomInitial}
                  brideInitial={brideInitial}
                  dateStamp={dateDotStamp}
                  size="lg"
                  serifFont={serifFont}
                  scriptFont={scriptFont}
                  className="mt-2"
                />

                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-2 text-[28px] leading-none text-[#961822]"
                >
                  Thiệp Mời
                </p>

                <h1
                  style={{ fontFamily: serifFont }}
                  className="mt-2 text-[25px] font-semibold uppercase tracking-[0.16em] text-[#281E1A] sm:text-[27px]"
                >
                  {groomShort}{' '}
                  <span
                    style={{ fontFamily: scriptFont }}
                    className="mx-1 text-[28px] font-normal lowercase tracking-normal text-[#961822]"
                  >
                    &amp;
                  </span>{' '}
                  {brideShort}
                </h1>

                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[13px] font-semibold tracking-[0.26em] text-[#8A6D42]"
                >
                  {dateDotStamp}
                </p>

                {/* Filled Personalized Guest Invitation Line (Never left blank!) */}
                <div className="mt-4">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8B735E]">
                    Trân Trọng Kính Mời
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-0.5 text-[18px] font-semibold italic text-[#2F2420]"
                  >
                    {effectiveGuestName || 'Quý Khách & Gia Đình'}
                  </p>
                </div>
              </div>

              {/* Editable Couple Hero Portrait (Graceful Arched Frame Directly on Cotton Paper) */}
              <div
                data-image-asset="hero"
                onClick={() => onSelectImageAsset?.('hero')}
                className={`relative z-10 mx-auto mt-6 w-[86%] overflow-hidden rounded-t-[168px] rounded-b-[12px] shadow-[0_18px_42px_-18px_rgba(48,30,22,0.28)] ${
                  onSelectImageAsset
                    ? 'cursor-pointer ring-offset-2 hover:ring-2 hover:ring-[#961822]'
                    : ''
                }`}
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
                  <img
                    src={heroPhoto}
                    alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                    className="h-full w-full object-cover object-top transition-transform duration-700 hover:scale-[1.03]"
                  />
                </div>
              </div>
            </header>
          </InteractiveSectionBlock>

          <HeraldicSectionDivider />

          {/* --------------------------------------------------------------------
              2. BÁO TIN HAI HỌ (FRAMELESS DIRECTLY ON PEARL-IVORY PAPER)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            'Thông Tin Hai Họ & Báo Tin',
            <section className="relative z-10 px-6 py-6 text-center">
              <div className="relative grid grid-cols-2 gap-4 text-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-[#C6A262]/55"
                />
                <div className="space-y-1 px-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#961822]">
                    Nhà Trai
                  </p>
                  <p style={{ fontFamily: serifFont }} className="text-[14px] font-semibold text-[#2B201C]">
                    {card.groom?.fatherName || 'Ông Nguyễn Văn Minh'}
                  </p>
                  <p style={{ fontFamily: serifFont }} className="text-[14px] font-semibold text-[#2B201C]">
                    {card.groom?.motherName || 'Bà Phạm Thị Lan Anh'}
                  </p>
                  <p className="pt-0.5 text-[10.5px] leading-relaxed text-[#725F53]">
                    {card.groom?.familyAddress || 'Quận 1, TP. Hồ Chí Minh'}
                  </p>
                </div>

                <div className="space-y-1 px-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-[#961822]">
                    Nhà Gái
                  </p>
                  <p style={{ fontFamily: serifFont }} className="text-[14px] font-semibold text-[#2B201C]">
                    {card.bride?.fatherName || 'Ông Trần Quốc Hùng'}
                  </p>
                  <p style={{ fontFamily: serifFont }} className="text-[14px] font-semibold text-[#2B201C]">
                    {card.bride?.motherName || 'Bà Lê Ngọc Bích'}
                  </p>
                  <p className="pt-0.5 text-[10.5px] leading-relaxed text-[#725F53]">
                    {card.bride?.familyAddress || 'Quận 3, TP. Hồ Chí Minh'}
                  </p>
                </div>
              </div>

              <div className="mt-8">
                <p
                  style={{ fontFamily: scriptFont }}
                  className="text-[28px] leading-snug text-[#961822]"
                >
                  Trân trọng báo tin
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-0.5 text-[12px] font-semibold uppercase tracking-[0.26em] text-[#8A6D42]"
                >
                  LỄ THÀNH HÔN CỦA CON CHÚNG TÔI
                </p>

                <div className="mt-5 space-y-1.5">
                  <h2
                    style={{ fontFamily: serifFont }}
                    className="text-[27px] font-semibold uppercase tracking-[0.12em] text-[#281E1A] sm:text-[29px]"
                  >
                    {groomFull}
                  </h2>
                  <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#8A6D42]">
                    {card.groom?.roleTitle || 'Trưởng Nam'}
                  </p>

                  <div className="flex items-center justify-center py-1 text-[#961822]">
                    <BespokeTimelineIcon kind="rings" className="h-6 w-6" />
                  </div>

                  <h2
                    style={{ fontFamily: serifFont }}
                    className="text-[27px] font-semibold uppercase tracking-[0.12em] text-[#281E1A] sm:text-[29px]"
                  >
                    {brideFull}
                  </h2>
                  <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#8A6D42]">
                    {card.bride?.roleTitle || 'Ái Nữ'}
                  </p>
                </div>

                <div className="mt-6 space-y-1">
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="text-[23px] text-[#6E5644]"
                  >
                    Hôn lễ được cử hành tại {ceremonyVenue.toLowerCase()}
                  </p>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#961822]">
                    Vào lúc {ceremonyTime}
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[27px] font-semibold tracking-[0.14em] text-[#281E1A]"
                  >
                    {dateDotStamp}
                  </p>
                  <p className="text-[11.5px] italic text-[#7B6556]">({lunarDisplay})</p>
                </div>
              </div>
            </section>
          )}

          <HeraldicSectionDivider />

          {/* --------------------------------------------------------------------
              3. TIỆC CƯỚI, LỊCH TRÌNH (CUSTOM ICONS) & LỊCH THÁNG (FRAMELESS!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            'Tiệc Cưới, Địa Điểm & Lịch',
            <section className="relative z-10 px-6 py-6 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[29px] leading-tight text-[#961822]"
              >
                Trân Trọng Kính Mời
              </p>
              <p className="mx-auto mt-1.5 max-w-[300px] text-[12px] leading-relaxed text-[#625045]">
                Đến dự buổi tiệc rượu chung vui cùng hai gia đình chúng tôi vào lúc
              </p>

              {/* Open-Air Date & Time Directly on Cotton Paper */}
              <div className="mt-4">
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.24em] text-[#8A6D42]">
                  {banquetTime} •{' '}
                  {card.weddingDateDisplay || `Chủ Nhật, ${dayPadded}/${monthPadded}/${yearStr}`}
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[36px] font-semibold leading-none tracking-[0.14em] text-[#281E1A]"
                >
                  {dateDotStamp}
                </p>
                <p className="mt-1 text-[11.5px] italic text-[#7B6556]">({lunarDisplay})</p>
              </div>

              {/* Venue & Address Directly on Paper */}
              <div className="mt-6">
                <p
                  style={{ fontFamily: serifFont }}
                  className="text-[23px] font-bold uppercase tracking-[0.14em] text-[#961822]"
                >
                  {banquetVenue}
                </p>
                <p className="mx-auto mt-1.5 max-w-[310px] text-[12px] leading-relaxed text-[#5E4C41]">
                  {banquetAddress}
                </p>
              </div>

              {/* Open-Air Map & Calendar Pill Actions */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setInlineMapOpen((v) => !v)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#961822] px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#FBF7EE] shadow-[0_10px_22px_-10px_rgba(128,18,28,0.45)] transition hover:bg-[#7D121A]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#EAD196]" />
                  <span>{inlineMapOpen ? 'Ẩn Bản Đồ' : 'Xem Chỉ Đường'}</span>
                </button>

                <a
                  href={venueMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#C6A262]/80 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#4C382A] transition hover:bg-[#C6A262]/12"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#961822]" />
                  <span>Google Maps</span>
                </a>

                <button
                  type="button"
                  onClick={handleSaveCalendar}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#C6A262]/80 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#4C382A] transition hover:bg-[#C6A262]/12"
                >
                  <CalendarPlus className="h-3.5 w-3.5 text-[#961822]" />
                  <span>Lưu Lịch</span>
                </button>
              </div>

              {inlineMapOpen && (
                <div className="mx-auto mt-4 overflow-hidden rounded-xl border border-[#D8CBB8]">
                  <iframe
                    title={`Bản đồ ${banquetVenue}`}
                    src={venueMapEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-52 w-full border-0"
                  />
                </div>
              )}

              {/* Open-Air Fine-Line Timeline With Bespoke Heraldic Couture Icons (ZERO Boxes!) */}
              <div className="mx-auto mt-9 max-w-[340px]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8A6D42]">
                  LỊCH TRÌNH NGÀY CƯỚI
                </p>
                <div className="relative mt-5 space-y-4">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-2 left-[50%] w-px -translate-x-1/2 bg-[#C6A262]/55"
                  />
                  {scheduleItems.map((item, idx) => {
                    const iconKind =
                      item.icon ||
                      (idx === 0 ? 'rings' : idx === 1 ? 'camera' : idx === 2 ? 'wine' : 'star');
                    return (
                      <div
                        key={item.id || idx}
                        className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-xs"
                      >
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-right text-[16px] font-semibold tracking-[0.08em] text-[#961822]"
                        >
                          {item.time}
                        </span>
                        <span className="relative z-10 flex h-8 w-8 items-center justify-center rounded-full border border-[#C6A262]/85 bg-[#F8F6F1] text-[#961822]">
                          <BespokeTimelineIcon kind={iconKind} className="h-4 w-4" />
                        </span>
                        <span className="text-left text-[12px] font-medium leading-snug text-[#46362C]">
                          {item.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Open-Air Frameless Monthly Calendar Directly on Pearl-Ivory Paper */}
              <div className="mx-auto mt-10 max-w-[320px]">
                <p
                  style={{ fontFamily: serifFont }}
                  className="text-[19px] font-semibold uppercase tracking-[0.22em] text-[#2B201C]"
                >
                  Tháng {monthPadded} · {yearStr}
                </p>
                <div className="mt-3 grid grid-cols-7 border-b border-[#C6A262]/55 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8A6D42]">
                  {WEEKDAYS_VI.map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-[12px]">
                  {calendarCells.map((day, idx) => {
                    if (day === null) return <span key={`b-${idx}`} />;
                    const isWeddingDay = day === (dyNum || 18);
                    return (
                      <button
                        key={`d-${day}`}
                        type="button"
                        disabled={!onCalendarDateChange}
                        onClick={() => handleCalendarPickDay(day)}
                        className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full transition ${
                          onCalendarDateChange
                            ? 'cursor-pointer hover:bg-[#961822]/10'
                            : 'cursor-default'
                        } ${
                          isWeddingDay
                            ? 'font-bold text-[#961822]'
                            : 'font-medium text-[#5A483E]'
                        }`}
                      >
                        {isWeddingDay && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-full border-[1.5px] border-[#961822]"
                          />
                        )}
                        <span>{day}</span>
                        {isWeddingDay && (
                          <Heart className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 fill-[#961822] text-[#961822]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* --------------------------------------------------------------------
              4. FRAMELESS COUNTDOWN DIRECTLY ON PAPER
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            'Đếm Ngược Ngày Chung Đôi',
            <section className="relative z-10 px-6 py-5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8A6D42]">
                ĐẾM NGƯỢC KHOẢNH KHẮC HẠNH PHÚC
              </p>
              {countdown.isPast ? (
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-2 text-[26px] text-[#961822]"
                >
                  Ngày hạnh phúc đã điểm — Trân trọng chung vui!
                </p>
              ) : (
                <div className="mx-auto mt-4 grid max-w-[320px] grid-cols-4 divide-x divide-[#C6A262]/55">
                  {[
                    { val: countdown.days, label: 'Ngày' },
                    { val: countdown.hours, label: 'Giờ' },
                    { val: countdown.minutes, label: 'Phút' },
                    { val: countdown.seconds, label: 'Giây' },
                  ].map((c) => (
                    <div key={c.label} className="px-1">
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-[32px] font-normal tabular-nums leading-none text-[#961822]"
                      >
                        {String(c.val).padStart(2, '0')}
                      </p>
                      <p className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#7D6654]">
                        {c.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <HeraldicSectionDivider />

          {/* --------------------------------------------------------------------
              5. LOVE STORY & DRESS CODE (FRAMELESS ON COTTON PAPER)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            'Câu Chuyện Tình Yêu',
            <section className="relative z-10 px-7 py-5 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[30px] leading-tight text-[#961822]"
              >
                {card.loveStoryTitle || 'Our Love Story'}
              </p>
              <p className="mx-auto mt-3 max-w-[340px] text-[12.5px] leading-[1.85] text-[#4E3D33]">
                {card.loveStoryText ||
                  'Từ những buổi hẹn dịu dàng giữa lòng phố thị, chúng mình chọn nắm tay nhau đi tiếp hành trình trọn đời. Cảm ơn gia đình và những người bạn yêu quý đã luôn đồng hành trong ngày hạnh phúc nhất của hai đứa.'}
              </p>

              {/* Frameless Dress Code Palette Row */}
              <div className="mt-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8A6D42]">
                  DRESS CODE GỢI Ý
                </p>
                <div className="mt-3 flex items-center justify-center gap-4">
                  {dressCodeSwatches.map((sw) => (
                    <div key={sw.hex} className="flex flex-col items-center gap-1">
                      <span
                        style={{ backgroundColor: sw.hex }}
                        className="h-7 w-7 rounded-full border border-[#B9924A]/55 shadow-2xs"
                      />
                      <span className="text-[9px] font-medium text-[#6C574B]">{sw.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {vipVideoEmbed && (
                <div className="mx-auto mt-7 overflow-hidden rounded-xl border border-[#D8CBB8]">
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

          <HeraldicSectionDivider />

          {/* --------------------------------------------------------------------
              6. ALBUM ẢNH CƯỚI (BALANCED EDITORIAL GRID + LIGHTBOX)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            'Album Ảnh Cưới',
            <section className="relative z-10 px-5 py-5 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[30px] leading-tight text-[#961822]"
              >
                Khoảnh Khắc Hạnh Phúc
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8A6D42]">
                ALBUM ẢNH CƯỚI
              </p>

              <div className="mt-5">
                {card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto' ? (
                  <WeddingGalleryCarousel
                    gallery={galleryPhotos}
                    coverLayout="vn-khien-hoang-gia-tua-rua-lua"
                    galleryStyleOverride={card.customDesign.galleryStyle}
                    galleryPhotoShapeOverride={card.customDesign.galleryPhotoShape}
                    galleryTransitionOverride={card.customDesign.galleryTransition}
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
                      const isWideFeature = galleryPhotos.length % 2 === 1 && idx === 0;
                      return (
                        <button
                          key={`${src}-${idx}`}
                          type="button"
                          data-image-asset={`gallery:${idx}`}
                          onClick={() => {
                            if (onSelectImageAsset) onSelectImageAsset(`gallery:${idx}`);
                            else setLightboxIdx(idx);
                          }}
                          className={`group relative cursor-pointer overflow-hidden rounded-[10px] ${
                            isWideFeature ? 'col-span-2 aspect-[16/10]' : 'aspect-[3/4]'
                          }`}
                        >
                          <img
                            loading="lazy"
                            decoding="async"
                            src={src}
                            alt={`Ảnh cưới ${idx + 1}`}
                            className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </section>
          )}

          <HeraldicSectionDivider />

          {/* --------------------------------------------------------------------
              7. HỘP MỪNG CƯỚI TINH TẾ (HIDDEN VIETQR INSIDE RUBY & IVORY ENVELOPES!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            'Hộp Mừng Cưới Tinh Tế',
            <section className="relative z-10 px-6 py-6 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[30px] leading-tight text-[#961822]"
              >
                Gửi Trao Chúc Phúc
              </p>
              <p className="mx-auto mt-1.5 max-w-[300px] text-[11.5px] leading-relaxed text-[#645146]">
                Sự hiện diện của Quý khách là món quà quý giá nhất. Nếu không thể sắp xếp tham dự,
                Quý khách có thể chạm vào phong bì để gửi lời chúc phúc từ xa.
              </p>

              {/* Clickable True-RGBA Ruby Velvet & Ivory Ribbon Envelopes (Zero Exposed QR, Zero Box!) */}
              <button
                type="button"
                onClick={() => {
                  setGiftInitialTab('groom');
                  setGiftModalOpen(true);
                }}
                className="group relative mx-auto mt-5 block w-[235px] cursor-pointer transition duration-300 hover:-translate-y-1 active:scale-[0.98]"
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

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setGiftInitialTab('groom');
                    setGiftModalOpen(true);
                  }}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#961822]/55 px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#961822] transition hover:bg-[#961822] hover:text-[#FBF7EE]"
                >
                  <span>Mừng Nhà Trai ({groomShort})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGiftInitialTab('bride');
                    setGiftModalOpen(true);
                  }}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#961822]/55 px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#961822] transition hover:bg-[#961822] hover:text-[#FBF7EE]"
                >
                  <span>Mừng Nhà Gái ({brideShort})</span>
                </button>
              </div>
            </section>
          )}

          <HeraldicSectionDivider />

          {/* --------------------------------------------------------------------
              8. FRAMELESS RSVP & SỔ LỜI CHÚC PHÚC (DIRECTLY ON COTTON PAPER)
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            'Xác Nhận Tham Dự & Lời Chúc',
            <section className="relative z-10 px-6 py-6 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[30px] leading-tight text-[#961822]"
              >
                Xác Nhận Tham Dự &amp; Lời Chúc
              </p>
              <p className="mt-1 text-[11.5px] text-[#6E594D]">
                Hãy cho chúng mình biết sự hiện diện của bạn nhé
              </p>

              <form onSubmit={handleSubmitRsvpAndWish} className="mx-auto mt-5 max-w-[340px] space-y-4 text-left">
                <div>
                  <input
                    type="text"
                    required
                    value={rsvpName}
                    onChange={(e) => setRsvpName(e.target.value)}
                    placeholder="Tên của bạn hoặc gia đình *"
                    className="w-full border-b border-[#C6A262]/80 bg-transparent px-1 py-2 text-[13px] text-[#281E1A] placeholder:text-[#968173] outline-none focus:border-[#961822]"
                  />
                </div>

                <div>
                  <input
                    type="tel"
                    value={rsvpPhone}
                    onChange={(e) => setRsvpPhone(e.target.value)}
                    placeholder="Số điện thoại (không bắt buộc)"
                    className="w-full border-b border-[#C6A262]/80 bg-transparent px-1 py-2 text-[13px] text-[#281E1A] placeholder:text-[#968173] outline-none focus:border-[#961822]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('attending')}
                    className={`min-h-[38px] cursor-pointer rounded-full border text-[11px] font-semibold transition ${
                      rsvpStatus === 'attending'
                        ? 'border-[#961822] bg-[#961822] text-[#FBF7EE]'
                        : 'border-[#C6A262]/85 text-[#5D493D] hover:border-[#961822]'
                    }`}
                  >
                    Sẽ tham dự
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('declined')}
                    className={`min-h-[38px] cursor-pointer rounded-full border text-[11px] font-semibold transition ${
                      rsvpStatus === 'declined'
                        ? 'border-[#961822] bg-[#961822] text-[#FBF7EE]'
                        : 'border-[#C6A262]/85 text-[#5D493D] hover:border-[#961822]'
                    }`}
                  >
                    Rất tiếc bận mất rồi
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <select
                    aria-label="Khách mời phía"
                    value={rsvpSide}
                    onChange={(e) => setRsvpSide(e.target.value === 'bride' ? 'bride' : 'groom')}
                    className="w-full border-b border-[#C6A262]/80 bg-transparent py-2 text-[12px] font-medium text-[#2F2420] outline-none focus:border-[#961822]"
                  >
                    <option value="groom">Khách Nhà Trai</option>
                    <option value="bride">Khách Nhà Gái</option>
                  </select>

                  {rsvpStatus === 'attending' && (
                    <select
                      aria-label="Số người tham dự"
                      value={rsvpCount}
                      onChange={(e) => setRsvpCount(Number(e.target.value) || 1)}
                      className="w-full border-b border-[#C6A262]/80 bg-transparent py-2 text-[12px] font-medium text-[#2F2420] outline-none focus:border-[#961822]"
                    >
                      {[1, 2, 3, 4, 5].map((n) => (
                        <option key={n} value={n}>
                          {n} người tham dự
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <textarea
                    rows={3}
                    value={rsvpWish}
                    onChange={(e) => setRsvpWish(e.target.value)}
                    placeholder="Gửi lời chúc phúc đến cô dâu & chú rể..."
                    className="w-full resize-none border-b border-[#C6A262]/80 bg-transparent px-1 py-2 text-[13px] text-[#281E1A] placeholder:text-[#968173] outline-none focus:border-[#961822]"
                  />
                </div>

                {submitError && <p className="text-xs font-medium text-[#A42525]">{submitError}</p>}

                {submitSuccess && (
                  <p className="flex items-center gap-1.5 text-xs font-medium text-[#3F6B43]">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#961822] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FBF7EE] shadow-[0_12px_24px_-10px_rgba(128,18,28,0.48)] transition hover:bg-[#7D121A] disabled:opacity-60"
                >
                  <PenLine className="h-3.5 w-3.5 text-[#EAD196]" />
                  <span>{submitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                </button>
              </form>

              {/* Live Wishes Stream Directly on Paper (Hairline Separators Only) */}
              {wishes.length > 0 && (
                <div className="mx-auto mt-8 max-w-[340px] divide-y divide-[#C6A262]/45 border-t border-[#C6A262]/45 text-left">
                  {wishes.slice(0, 8).map((w) => (
                    <div key={w.id} className="py-3.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <p style={{ fontFamily: serifFont }} className="text-[14.5px] font-bold text-[#281E1A]">
                          {w.authorName}
                        </p>
                        <span className="text-[10px] text-[#8E7A6B]">
                          {formatRelativeDateVi(w.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-[#4E3D33]">{w.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* --------------------------------------------------------------------
              9. CLOSING THANK YOU FOOTER ON CONTINUOUS PEARL-IVORY COTTON PAPER
             -------------------------------------------------------------------- */}
          <footer className="relative z-10 overflow-hidden px-6 pb-20 pt-8 text-center">
            <img
              src={SHIELD_TULIP_RGBA}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-3 -right-4 z-0 w-24 scale-x-[-1] opacity-75"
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
                className="mt-2 text-[36px] leading-none text-[#961822]"
              >
                Thank you!
              </p>
              <p className="mx-auto mt-2 max-w-[270px] text-[11.5px] italic leading-relaxed text-[#645146]">
                Sự hiện diện của Quý khách là niềm vinh hạnh cho gia đình chúng tôi.
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-3 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#2B201C]"
              >
                {groomShort} &amp; {brideShort} · {dateDotStamp}
              </p>

              {!card.hideBranding && (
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
            FLOATING MINIMALIST HUD (MUSIC, AUTO-SCROLL & REPLAY ENVELOPE)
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
              aria-label="Đóng và xem lại hiệu ứng mở phong bì"
              title="Xem lại hiệu ứng mở phong bì"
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

        {/* Digital Gift VietQR Modal (Hidden inside the Ruby Velvet & Ivory Ribbon Envelopes!) */}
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
              className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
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
