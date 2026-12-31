import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  ExternalLink,
  Heart,
  MapPin,
  Music,
  Navigation,
  PenLine,
  RotateCcw,
  Sparkles,
  Utensils,
  VolumeX,
  Wine,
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
import { SmartCoupleNames } from './SmartCoupleNames';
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

export interface KraftTwineWeSayYesCardViewProps {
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

/** Bespoke photographic & fine-art WebP assets for Kraft & Linen Twine VIP suite (cache-busted RGBA!) */
const KRAFT_COTTON_BG = '/images/vn-wedding/kraft-almond-cotton-bg.webp';
const KRAFT_SAND_BG = '/images/vn-wedding/kraft-sand-envelope-bg.webp';
const KRAFT_COUPLE_WATERCOLOR = '/images/vn-wedding/kraft-couple-backview-rgba.webp';
const KRAFT_PAMPAS_GOLDLEAF = '/images/vn-wedding/kraft-pampas-goldleaf-rgba.webp';
const KRAFT_TWINE_BOW = '/images/vn-wedding/kraft-twine-bow-rgba.webp';
const KRAFT_GIFT_ENVELOPES = '/images/vn-wedding/kraft-gift-envelopes-rgba.webp';

const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-studio-ivory.webp';
const DEFAULT_GALLERY_FALLBACK = [
  '/images/vn-wedding/couple-studio-ivory.webp',
  '/images/vn-wedding/couple-garden-sunlight.webp',
  '/images/vn-wedding/couple-dalat-pine.webp',
  '/images/vn-wedding/couple-aodai-ivory.webp',
  '/images/vn-wedding/bride-gown-classic.webp',
  '/images/vn-wedding/bride-gown-garden.webp',
];

const KRAFT_DEFAULT_SCHEDULE: NonNullable<WeddingCardData['timeline']> = [
  { id: 'kw-1', time: '08:30', title: 'Lễ Thành Hôn Tại Tư Gia', icon: 'rings' },
  { id: 'kw-2', time: '18:00', title: 'Đón Khách & Chụp Ảnh Lưu Niệm', icon: 'camera' },
  { id: 'kw-3', time: '19:00', title: 'Khai Tiệc & Nghi Thức Nâng Ly', icon: 'wine' },
  { id: 'kw-4', time: '20:30', title: 'Giao Lưu Âm Nhạc & Chung Vui', icon: 'utensils' },
];

const KRAFT_DRESSCODE_SWATCHES = [
  { hex: '#F5ECE4', label: 'Kem Hạnh Nhân' },
  { hex: '#D9C0AC', label: 'Nâu Cát Kraft' },
  { hex: '#9D7A5E', label: 'Latte Ấm' },
  { hex: '#4F3829', label: 'Nâu Espresso' },
] as const;

/** 16 delicate dried lunaria petals & warm golden dust motes drifting softly outward along the edges on untie */
const KRAFT_UNTIE_MOTES: ReadonlyArray<{
  dx: number;
  dy: number;
  rot: number;
  w: number;
  h: number;
  delayMs: number;
  durMs: number;
  color: string;
  isMote?: boolean;
}> = [
  { dx: -156, dy: -124, rot: -42, w: 12, h: 9, delayMs: 20, durMs: 1520, color: '#EFE5D8' },
  { dx: 158, dy: -116, rot: 48, w: 11.5, h: 8.5, delayMs: 45, durMs: 1580, color: '#E3CCB6' },
  { dx: -172, dy: -22, rot: -74, w: 11, h: 8, delayMs: 75, durMs: 1640, color: '#F7EFE6' },
  { dx: 174, dy: -16, rot: 70, w: 11.5, h: 8.5, delayMs: 65, durMs: 1600, color: '#DFC6AE' },
  { dx: -148, dy: 92, rot: -115, w: 11, h: 8, delayMs: 105, durMs: 1680, color: '#EAD8C5' },
  { dx: 152, dy: 88, rot: 118, w: 11.5, h: 8, delayMs: 95, durMs: 1660, color: '#F7EFE6' },
  { dx: -118, dy: -162, rot: -28, w: 9.5, h: 7, delayMs: 120, durMs: 1720, color: '#E5CFB8' },
  { dx: 122, dy: -156, rot: 32, w: 9.5, h: 7, delayMs: 140, durMs: 1740, color: '#F2E7DA' },
  { dx: -138, dy: -136, rot: -60, w: 5.5, h: 5.5, delayMs: 35, durMs: 1420, color: '#C69D63', isMote: true },
  { dx: 142, dy: -130, rot: 62, w: 5, h: 5, delayMs: 70, durMs: 1460, color: '#B4884E', isMote: true },
  { dx: -160, dy: 42, rot: -88, w: 9.5, h: 7, delayMs: 155, durMs: 1750, color: '#E9D6C1' },
  { dx: 164, dy: 46, rot: 92, w: 9.5, h: 7, delayMs: 150, durMs: 1740, color: '#DFC7B0' },
  { dx: -120, dy: 132, rot: -40, w: 5, h: 5, delayMs: 105, durMs: 1500, color: '#C69D63', isMote: true },
  { dx: 124, dy: 128, rot: 44, w: 5, h: 5, delayMs: 125, durMs: 1520, color: '#B4884E', isMote: true },
  { dx: -84, dy: -172, rot: -18, w: 4.5, h: 4.5, delayMs: 85, durMs: 1560, color: '#D3AE72', isMote: true },
  { dx: 88, dy: 148, rot: 22, w: 4.5, h: 4.5, delayMs: 115, durMs: 1580, color: '#D3AE72', isMote: true },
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

function getGivenInitial(shortName: string, fallback: string): string {
  const words = shortName.trim().split(/\s+/).filter(Boolean);
  const last = words[words.length - 1] || fallback;
  return (last.charAt(0) || fallback).toUpperCase();
}

function toSafeYouTubeEmbedUrl(raw?: string): string | null {
  const value = raw?.trim();
  if (!value) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(value) ? value : `https://${value}`);
    const host = u.hostname.toLowerCase().replace(/^www\./, '');
    let vid = '';
    if (host === 'youtu.be') {
      vid = u.pathname.split('/').filter(Boolean)[0] || '';
    } else if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      vid =
        u.searchParams.get('v') ||
        (u.pathname.match(/\/(?:embed|shorts)\/([A-Za-z0-9_-]{11})/)?.[1] ?? '');
    }
    if (/^[A-Za-z0-9_-]{11}$/.test(vid)) {
      return `https://www.youtube-nocookie.com/embed/${vid}?rel=0&modestbranding=1`;
    }
  } catch {
    return null;
  }
  return null;
}

/**
 * Minimalist Fine-Line Sepia Wildflower / Cosmos Botanical Ink Sketch
 * (Matches the understated single-line floral motif of Image 1 — zero cluttered rose clusters!)
 */
const FineLineCosmosSprig: React.FC<{ className?: string; stroke?: string }> = ({
  className = 'h-7 w-7',
  stroke = '#7C5D47',
}) => (
  <svg viewBox="0 0 64 64" fill="none" aria-hidden="true" className={`pointer-events-none ${className}`}>
    {/* Delicate stem curving gently */}
    <path
      d="M24 56 C27 46 31 37 36 27"
      stroke={stroke}
      strokeWidth="1.2"
      strokeLinecap="round"
    />
    {/* Fine wispy side leaves */}
    <path
      d="M28 45 C22 43 18 39 16 35 M29 41 C35 41 40 39 43 36"
      stroke={stroke}
      strokeWidth="1"
      strokeLinecap="round"
      opacity="0.82"
    />
    {/* Minimalist 5-petal open wildflower line-art */}
    <path
      d="M36 26 C33 19 37 12 42 15 C45 17 43 23 37 26 Z"
      stroke={stroke}
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M37 26 C44 22 52 24 50 30 C48 34 42 32 37 27 Z"
      stroke={stroke}
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M36 27 C40 34 37 41 32 39 C28 37 31 31 36 27 Z"
      stroke={stroke}
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M35 27 C28 30 21 27 23 21 C25 17 31 21 35 26 Z"
      stroke={stroke}
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    <path
      d="M36 25 C31 19 26 12 31 9 C35 7 37 15 36 25 Z"
      stroke={stroke}
      strokeWidth="1.15"
      strokeLinejoin="round"
    />
    {/* Tiny stamen dots */}
    <circle cx="36.5" cy="26.5" r="1.7" fill={stroke} opacity="0.8" />
    <circle cx="44" cy="12" r="0.9" fill={stroke} opacity="0.55" />
    <circle cx="21" cy="18" r="0.9" fill={stroke} opacity="0.55" />
  </svg>
);

/** Signature Diagonal Monogram Crest (T ✿ A — matching Image 1's iconic typography emblem) */
const DiagonalMonogramCrest: React.FC<{
  groomInitial: string;
  brideInitial: string;
  size?: 'sm' | 'md' | 'lg';
  serifFont: string;
}> = ({ groomInitial, brideInitial, size = 'md', serifFont }) => {
  const dims =
    size === 'sm'
      ? { box: 'h-12 w-12', letter: 'text-[22px]', sprig: 'h-7 w-7' }
      : size === 'lg'
        ? { box: 'h-20 w-20', letter: 'text-[36px]', sprig: 'h-11 w-11' }
        : { box: 'h-16 w-16', letter: 'text-[28px]', sprig: 'h-9 w-9' };

  return (
    <div
      aria-hidden="true"
      className={`relative mx-auto flex select-none items-center justify-center ${dims.box}`}
    >
      <span
        style={{ fontFamily: serifFont }}
        className={`absolute left-1 top-0 font-normal leading-none text-[#4F3829] ${dims.letter}`}
      >
        {groomInitial}
      </span>
      <FineLineCosmosSprig className={`relative z-10 opacity-90 ${dims.sprig}`} stroke="#8E6C53" />
      <span
        style={{ fontFamily: serifFont }}
        className={`absolute bottom-0 right-1 font-normal leading-none text-[#4F3829] ${dims.letter}`}
      >
        {brideInitial}
      </span>
    </div>
  );
};

/** Hairline Divider with Delicate Fine-Line Wildflower (Sits directly on #F5ECE4 Cotton Paper) */
const KraftBotanicalDivider: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    aria-hidden="true"
    className={`pointer-events-none mx-auto flex max-w-[240px] items-center justify-center gap-3 py-3 ${className}`}
  >
    <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#B99A82]/70 to-[#B99A82]" />
    <FineLineCosmosSprig className="h-6 w-6 opacity-80" stroke="#8A674E" />
    <span className="h-px flex-1 bg-gradient-to-l from-transparent via-[#B99A82]/70 to-[#B99A82]" />
  </div>
);

interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function computeCountdown(iso: string): CountdownParts {
  const target = new Date(iso).getTime();
  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }
  const diff = target - Date.now();
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  return {
    days: Math.floor(diff / 86400000),
    hours: Math.floor((diff / 3600000) % 24),
    minutes: Math.floor((diff / 60000) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isPast: false,
  };
}

export const KraftTwineWeSayYesCardView: React.FC<KraftTwineWeSayYesCardViewProps> = React.memo(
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
    const reducedMotion = usePrefersReducedMotion();
    const rootRef = useRef<HTMLDivElement | null>(null);
    const isEditing = Boolean(blockControls?.enabled || subElementControls?.enabled);

    const visualTokens = useMemo(
      () => resolveCardVisualTokens(card.themeId, 'vn-kraft-day-day-we-say-yes'),
      [card.themeId]
    );

    const serifFont = useMemo(
      () =>
        resolveCardFontCss(card.customDesign?.fontFamily, card.customDesign?.fontStyle) ||
        '"Cormorant Garamond", "Playfair Display", Georgia, serif',
      [card.customDesign?.fontFamily, card.customDesign?.fontStyle]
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

    // 5-Stage Realistic Pull-Out Kraft Envelope Opening: 'sealed' -> 'untie' -> 'unflap' -> 'slide' -> 'open'
    const [internalOpen, setInternalOpen] = useState(isPreview);
    const [openPhase, setOpenPhase] = useState<'sealed' | 'untie' | 'unflap' | 'slide' | 'open'>(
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

    // Lock background scroll completely while sealed on live view (prevents iOS Safari footer peek!)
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

    const handleUntieAndOpen = () => {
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
        scrollContainerRef.current.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
      }

      if (reducedMotion) {
        setOpenPhase('open');
        if (onEnvelopeOpenChange) onEnvelopeOpenChange(true);
        else setInternalOpen(true);
        return;
      }

      // Stage 1: Natural linen twine bow softly unties & monogram tag lifts with golden dust motes
      setOpenPhase('untie');
      const t1 = window.setTimeout(() => {
        // Stage 2: Sculpted pointed Kraft top flap gently unfolds upward
        setOpenPhase('unflap');
      }, 420);
      const t2 = window.setTimeout(() => {
        // Stage 3: Handmade almond-cream cotton invitation slides smoothly upward out of Kraft pocket
        setOpenPhase('slide');
      }, 880);
      const t3 = window.setTimeout(() => {
        // Stage 4: Full seamless handmade cotton invitation seamlessly revealed at 1:1 scale
        setOpenPhase('open');
        if (onEnvelopeOpenChange) onEnvelopeOpenChange(true);
        else setInternalOpen(true);
      }, 1580);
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

    const isDemo = isCatalogDemoCard(card, undefined, isPreview);
    const galleryPhotos = useMemo(() => {
      const raw = (card.gallery || []).filter(Boolean);
      return raw.length > 0 ? raw : isDemo ? DEFAULT_GALLERY_FALLBACK : [];
    }, [card.gallery, isDemo]);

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

    const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
      enabled: isOpen && !isEditing,
      isPreview,
      isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
      speed: card.customDesign?.autoScrollSpeed || 'gentle',
      scrollContainerRef,
      startDelayMs: 950,
    });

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
      if (!isPreview && card.slug) {
        void syncCardFeedback(card.slug);
      }
    }, [card.slug, isPreview, syncCardFeedback]);

    // Synced Couple, Dates, Events & Personalized Guest Name
    const groomFull = card.groom?.fullName?.trim() || (isDemo ? 'Huỳnh Minh Tấn' : 'Chú Rể');
    const groomShort = card.groom?.shortName?.trim() || (isDemo ? 'Minh Tấn' : 'Chú Rể');
    const brideFull = card.bride?.fullName?.trim() || (isDemo ? 'Lê Thị Kim Anh' : 'Cô Dâu');
    const brideShort = card.bride?.shortName?.trim() || (isDemo ? 'Kim Anh' : 'Cô Dâu');

    const groomInitial = getGivenInitial(groomShort, 'T');
    const brideInitial = getGivenInitial(brideShort, 'A');

    const effectiveGuestName = (
      guestName?.trim() ||
      (isPreview ? card.customDesign?.vipGuestPreviewName?.trim() : '') ||
      ''
    ).slice(0, 64);

    const events = Array.isArray(card.events) ? card.events : [];
    const featuredBanquet = resolveFeaturedWeddingEvent(events);
    const ceremonyEvent =
      events.find((ev) => /thành hôn|vu quy|gia tiên|tư gia/i.test(ev.title)) || events[0];
    const banquetEvent = featuredBanquet || events[events.length - 1] || ceremonyEvent;

    const extracted = useMemo(
      () => extractYmdHmFromIso(card.targetIsoDate, '2027-04-11', '18:00'),
      [card.targetIsoDate]
    );
    const parsedFromDisplay = parseVietnameseDateToYmd(card.weddingDateDisplay);
    const effectiveYmd = parsedFromDisplay || extracted.ymd;
    const [yrNum, moNum, dyNum] = effectiveYmd.split('-').map(Number);
    const yearStr = String(yrNum || 2027);
    const yearShort = yearStr.slice(-2);
    const monthPadded = String(moNum || 4).padStart(2, '0');
    const dayPadded = String(dyNum || 11).padStart(2, '0');

    const ceremonyTime = ceremonyEvent?.time?.trim() || '08:30';
    const banquetTime = banquetEvent?.time?.trim() || card.weddingTimeDisplay?.trim() || '18:00';
    const banquetVenue = banquetEvent?.venueName?.trim() || 'RIVERSIDE PALACE';
    const banquetAddress =
      banquetEvent?.address?.trim() || '360D Bến Vân Đồn, Phường 1, Quận 4, TP.HCM';
    const ceremonyVenue = ceremonyEvent?.venueName?.trim() || 'Tư gia hai họ';
    const lunarDisplay =
      banquetEvent?.lunarDate?.trim() ||
      card.lunarDateDisplay?.trim() ||
      'Nhằm ngày 05 Tháng Ba năm Đinh Mùi';

    const venueMapUrl = useMemo(() => {
      const explicit = sanitizeExternalUrl(banquetEvent?.mapUrl || ceremonyEvent?.mapUrl || '');
      if (explicit && explicit !== '#') return explicit;
      return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        `${banquetVenue} ${banquetAddress}`
      )}`;
    }, [banquetEvent?.mapUrl, ceremonyEvent?.mapUrl, banquetVenue, banquetAddress]);

    const venueMapEmbedUrl = useMemo(
      () =>
        `https://maps.google.com/maps?q=${encodeURIComponent(
          `${banquetVenue} ${banquetAddress}`
        )}&t=&z=15&ie=UTF8&iwloc=&output=embed`,
      [banquetVenue, banquetAddress]
    );

    const scheduleItems = useMemo(() => {
      if (Array.isArray(card.timeline) && card.timeline.length > 0) {
        return card.timeline;
      }
      return KRAFT_DEFAULT_SCHEDULE;
    }, [card.timeline]);

    const calendarCells = useMemo(() => {
      const y = yrNum || 2027;
      const mIdx = (moNum || 4) - 1;
      const firstDayJs = new Date(y, mIdx, 1).getDay();
      const leadingBlanks = firstDayJs === 0 ? 6 : firstDayJs - 1;
      const daysInMonth = new Date(y, mIdx + 1, 0).getDate();
      return [
        ...Array.from({ length: leadingBlanks }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
      ];
    }, [yrNum, moNum]);

    const handleCalendarPickDay = (day: number) => {
      if (!onCalendarDateChange) return;
      onCalendarDateChange({
        year: yrNum || 2027,
        month: moNum || 4,
        day,
      });
    };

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

    const vipVideoEmbed = useMemo(
      () => (card.isVip ? toSafeYouTubeEmbedUrl(card.customDesign?.vipVideoUrl) : null),
      [card.isVip, card.customDesign?.vipVideoUrl]
    );

    const dressCodeSwatches = useMemo(() => {
      const customColors = card.customDesign?.vipDressCode?.colors;
      if (Array.isArray(customColors) && customColors.length > 0) {
        return customColors.slice(0, 5).map((hex, i) => ({
          hex,
          label: `Tone ${i + 1}`,
        }));
      }
      return KRAFT_DRESSCODE_SWATCHES;
    }, [card.customDesign?.vipDressCode?.colors]);

    // Frameless RSVP & Guestbook State
    const [rsvpName, setRsvpName] = useState(effectiveGuestName);
    const [rsvpPhone, setRsvpPhone] = useState('');
    const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
    const [rsvpCount, setRsvpCount] = useState(1);
    const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
    const [rsvpWish, setRsvpWish] = useState('');
    const [submitting, setSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState<string | null>(null);
    const [submitSuccess, setSubmitSuccess] = useState(false);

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
        setSubmitError('Bạn vừa gửi xác nhận rồi. Vui lòng đợi 5 giây trước khi gửi tiếp nhé.');
        return;
      }
      const cleanName = rsvpName.trim();
      const cleanWish = rsvpWish.trim();
      if (!cleanName) {
        setSubmitError('Vui lòng nhập họ tên của bạn nhé.');
        return;
      }
      if (hasSubmittedRsvpRef.current && !cleanWish) {
        setSubmitError('Xác nhận tham dự của bạn đã được ghi nhận. Bạn có thể nhập thêm lời chúc mới nếu muốn nhé.');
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

    const isUntie = openPhase === 'untie' || openPhase === 'unflap' || openPhase === 'slide';
    const isUnflap = openPhase === 'unflap' || openPhase === 'slide';
    const isSlide = openPhase === 'slide';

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
          backgroundColor: '#E8D9CB',
        }}
        className={`relative w-full overflow-x-clip text-[#4F3829] ${
          isMobileFrame
            ? 'h-full'
            : !isOpen && !isPreview
              ? 'h-[100dvh] overflow-hidden'
              : 'min-h-[100dvh] sm:py-6'
        }`}
      >
        {/* Keyframes for ultra-smooth organic petal drift, sunlit sheen, and subtle twine breath */}
        <style>{`
          @keyframes kraftMoteDrift {
            0% {
              opacity: 0;
              transform: translate3d(0, 0, 0) scale(0.55) rotate(0deg);
            }
            18% {
              opacity: 0.92;
            }
            100% {
              opacity: 0;
              transform: translate3d(var(--dx), var(--dy), 0) scale(1.06) rotate(var(--rot));
            }
          }
          @keyframes kraftPaperSheen {
            0%, 100% {
              opacity: 0.14;
              transform: translate3d(-18%, -6%, 0);
            }
            50% {
              opacity: 0.34;
              transform: translate3d(18%, 6%, 0);
            }
          }
          @keyframes kraftAmbientFloat {
            0%, 100% {
              transform: translate3d(0, 0, 0);
              opacity: 0.38;
            }
            50% {
              transform: translate3d(6px, -14px, 0);
              opacity: 0.72;
            }
          }
          @keyframes kraftPulseRing {
            0% {
              transform: scale(0.92);
              opacity: 0.55;
            }
            100% {
              transform: scale(1.36);
              opacity: 0;
            }
          }
        `}</style>

        {/* ========================================================================
            BRAND-NEW REALISTIC POINTED KRAFT ENVELOPE & RISING COTTON CARD STAGE
            (Tactile hand-tied twine + pointed Kraft flap + rising cotton sheet — ZERO white boxes!)
           ======================================================================== */}
        {!isOpen && (
          <div
            role="dialog"
            aria-label="Mở phong bì thiệp cưới We Say Yes"
            onClick={handleUntieAndOpen}
            className={`${
              isMobileFrame ? 'absolute inset-0' : 'fixed inset-0 h-[100dvh] pb-[env(safe-area-inset-bottom)]'
            } z-50 flex cursor-pointer flex-col items-center justify-between overflow-hidden px-5 pb-8 pt-8 select-none sm:pb-10 sm:pt-10`}
            style={{
              backgroundColor: '#E5D5C5',
              backgroundImage: `radial-gradient(ellipse 80% 56% at 50% 38%, rgba(255,249,241,0.58) 0%, rgba(226,207,190,0.22) 60%, rgba(196,169,145,0.28) 100%), url("${KRAFT_COTTON_BG}")`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: isSlide ? 0 : 1,
              transition: 'opacity 620ms cubic-bezier(0.22, 1, 0.36, 1) 240ms',
              pointerEvents: isSlide ? 'none' : 'auto',
            }}
          >
            {/* Subtle Ambient Sunlit Window Sheen */}
            {!reducedMotion && (
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(120deg, transparent 24%, rgba(255,250,242,0.46) 49%, transparent 72%)',
                  animation: 'kraftPaperSheen 9s ease-in-out infinite',
                }}
                className="pointer-events-none absolute inset-0"
              />
            )}

            {/* Etched Transparent Sepia Botanical Corners (Pure SVG — ZERO rectangular boxes!) */}
            <svg
              viewBox="0 0 150 150"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -left-2 -top-2 h-32 w-32 opacity-30"
            >
              <path d="M10 10 C34 40, 52 62, 74 96" stroke="#6E4E39" strokeWidth="1" strokeLinecap="round" />
              <path d="M40 48 C56 40, 72 34, 86 24" stroke="#6E4E39" strokeWidth="0.85" strokeLinecap="round" />
              <path d="M52 62 C36 68, 22 76, 12 88" stroke="#6E4E39" strokeWidth="0.85" strokeLinecap="round" />
              <ellipse cx="77" cy="102" rx="5" ry="10" transform="rotate(-24 77 102)" stroke="#6E4E39" strokeWidth="0.85" />
              <ellipse cx="90" cy="20" rx="4.5" ry="9" transform="rotate(42 90 20)" stroke="#6E4E39" strokeWidth="0.85" />
            </svg>
            <svg
              viewBox="0 0 150 150"
              fill="none"
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2 -right-2 h-32 w-32 rotate-180 opacity-30"
            >
              <path d="M10 10 C34 40, 52 62, 74 96" stroke="#6E4E39" strokeWidth="1" strokeLinecap="round" />
              <path d="M40 48 C56 40, 72 34, 86 24" stroke="#6E4E39" strokeWidth="0.85" strokeLinecap="round" />
              <path d="M52 62 C36 68, 22 76, 12 88" stroke="#6E4E39" strokeWidth="0.85" strokeLinecap="round" />
              <ellipse cx="77" cy="102" rx="5" ry="10" transform="rotate(-24 77 102)" stroke="#6E4E39" strokeWidth="0.85" />
              <ellipse cx="90" cy="20" rx="4.5" ry="9" transform="rotate(42 90 20)" stroke="#6E4E39" strokeWidth="0.85" />
            </svg>

            {/* TOP EDITORIAL CALLIGRAPHY HEADER (Clean breathing room above the physical envelope!) */}
            <div
              style={{
                opacity: isSlide ? 0 : 1,
                transform: isSlide ? 'translate3d(0, -18px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 420ms ease, transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative z-10 flex flex-col items-center text-center"
            >
              <FineLineCosmosSprig className="h-7 w-7 opacity-80" stroke="#5B3F2E" />
              <p
                style={{ fontFamily: serifFont }}
                className="mt-1 text-[10px] font-semibold uppercase tracking-[0.34em] text-[#6F503C]"
              >
                THE WEDDING INVITATION
              </p>
              <div className="relative mt-2 inline-block">
                <p
                  style={{ fontFamily: scriptFont }}
                  className="text-[42px] leading-[0.94] text-[#452E20] sm:text-[50px]"
                >
                  We say yes
                </p>
                <FineLineCosmosSprig
                  className="pointer-events-none absolute -right-5 -top-2.5 h-6 w-6 rotate-12 opacity-60"
                  stroke="#6E4F3B"
                />
              </div>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-1.5 text-balance text-[clamp(10px,2.9vw,11.5px)] font-semibold uppercase tracking-[0.2em] text-[#5B4030]"
              >
                {groomShort} &amp; {brideShort} · {dayPadded}.{monthPadded}.{yearStr}
              </p>
            </div>

            {/* CENTERPIECE: PHYSICAL SCULPTED SAND-KRAFT POINTED ENVELOPE + RISING COTTON CARD */}
            <div
              style={{
                perspective: '1100px',
                transform: isSlide ? 'translate3d(0, 38px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative z-20 my-auto flex w-full max-w-[356px] items-center justify-center py-6"
            >
              <div className="relative h-[238px] w-full sm:h-[254px]">
                {/* LAYER 1: ENVELOPE BACK INTERIOR (Deep warm kraft liner) */}
                <div
                  style={{
                    backgroundColor: '#C6AA91',
                    backgroundImage: `url("${KRAFT_SAND_BG}")`,
                    backgroundSize: 'cover',
                  }}
                  className="absolute inset-0 rounded-[10px] border border-[#9E7C62]/40 shadow-[0_28px_56px_-18px_rgba(58,36,22,0.36)]"
                />

                {/* LAYER 2: HANDMADE ALMOND-CREAM COTTON INVITATION SHEET (Slides UP out of pocket!) */}
                <div
                  style={{
                    backgroundColor: '#F6EFE7',
                    backgroundImage: `url("${KRAFT_COTTON_BG}")`,
                    backgroundSize: 'cover',
                    transform: isSlide
                      ? 'translate3d(0, -118px, 0)'
                      : isUnflap
                        ? 'translate3d(0, -24px, 0)'
                        : 'translate3d(0, 8px, 0)',
                    opacity: isUnflap ? 1 : 0.94,
                    transition: 'transform 760ms cubic-bezier(0.22, 1, 0.36, 1), opacity 420ms ease',
                  }}
                  className="absolute inset-x-4 bottom-3 top-3 z-20 flex flex-col items-center justify-start rounded-[8px] border border-[#D8C2AE] px-4 pt-5 text-center shadow-[0_12px_28px_-10px_rgba(62,40,26,0.22)]"
                >
                  <div className="pointer-events-none absolute inset-[6px] rounded-[5px] border border-[#D9C3AE]/55" />
                  <p
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 text-[9px] font-semibold uppercase tracking-[0.3em] text-[#8A674E]"
                  >
                    SAVE THE DATE
                  </p>
                  <div className="relative z-10 mt-1.5">
                    <DiagonalMonogramCrest
                      groomInitial={groomInitial}
                      brideInitial={brideInitial}
                      size="sm"
                      serifFont={serifFont}
                    />
                  </div>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 mt-2 whitespace-nowrap text-[clamp(10px,2.8vw,11px)] font-semibold uppercase tracking-[0.16em] text-[#4F3829]"
                  >
                    {groomShort} &amp; {brideShort}
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="relative z-10 mt-0.5 text-[10px] tracking-[0.22em] text-[#8E6C53]"
                  >
                    {dayPadded}.{monthPadded}.{yearStr}
                  </p>
                </div>

                {/* LAYER 3: FRONT SAND-KRAFT V-POCKET (Real folded diagonal flaps with paper crease lines) */}
                <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden rounded-[10px]">
                  {/* Left & Right Diagonal Side Folds */}
                  <div
                    style={{
                      backgroundColor: '#D6BCAA',
                      backgroundImage: `url("${KRAFT_SAND_BG}")`,
                      backgroundSize: 'cover',
                      clipPath: 'polygon(0 0, 52% 52%, 0 100%)',
                    }}
                    className="absolute inset-0 opacity-95"
                  />
                  <div
                    style={{
                      backgroundColor: '#D3B7A3',
                      backgroundImage: `url("${KRAFT_SAND_BG}")`,
                      backgroundSize: 'cover',
                      clipPath: 'polygon(100% 0, 48% 52%, 100% 100%)',
                    }}
                    className="absolute inset-0 opacity-95"
                  />
                  {/* Bottom Front Pocket Fold */}
                  <div
                    style={{
                      backgroundColor: '#DFC7B5',
                      backgroundImage: `url("${KRAFT_SAND_BG}")`,
                      backgroundSize: 'cover',
                      clipPath: 'polygon(0 100%, 46% 45%, 54% 45%, 100% 100%)',
                    }}
                    className="absolute inset-0"
                  />
                  {/* Crisp Paper Crease Highlights & Subtle Seam Shadows */}
                  <svg
                    viewBox="0 0 360 250"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full"
                  >
                    <path
                      d="M0 250 L166 112 L194 112 L360 250"
                      fill="none"
                      stroke="#8D6B53"
                      strokeWidth="1.2"
                      strokeOpacity="0.42"
                    />
                    <path
                      d="M0 248 L166 110 L194 110 L360 248"
                      fill="none"
                      stroke="#FFF6EB"
                      strokeWidth="0.9"
                      strokeOpacity="0.44"
                    />
                  </svg>

                  {/* Stacked Editorial Date Stamp on Left Pocket Margin (11 / 04 / 27) */}
                  <div
                    style={{ fontFamily: serifFont }}
                    className="absolute bottom-4 left-4 flex flex-col items-center gap-0.5 text-[10px] font-semibold leading-none tracking-[0.14em] text-[#5B3F2E]/90"
                  >
                    <span>{dayPadded}</span>
                    <span className="h-px w-3 bg-[#8A6850]/65" />
                    <span>{monthPadded}</span>
                    <span className="h-px w-3 bg-[#8A6850]/65" />
                    <span>{yearShort}</span>
                  </div>
                </div>

                {/* LAYER 4: SCULPTED POINTED TOP KRAFT FLAP (Unfolds smoothly upward when untied!) */}
                <div
                  style={{
                    transformOrigin: 'top center',
                    transform: isUnflap ? 'rotateX(174deg)' : 'rotateX(0deg)',
                    zIndex: isUnflap ? 15 : 35,
                    transition: isUnflap
                      ? 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), z-index 0ms linear 320ms'
                      : 'transform 680ms cubic-bezier(0.22, 1, 0.36, 1), z-index 0ms linear 0ms',
                    backfaceVisibility: 'visible',
                    WebkitBackfaceVisibility: 'visible',
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
                >
                  <div
                    style={{
                      backgroundColor: '#E1C9B7',
                      backgroundImage: `url("${KRAFT_SAND_BG}")`,
                      backgroundSize: 'cover',
                      clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                    }}
                    className="h-full w-full rounded-t-[10px] drop-shadow-[0_8px_12px_rgba(62,40,26,0.22)]"
                  />
                  <svg
                    viewBox="0 0 360 145"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                    className="absolute inset-0 h-full w-full"
                  >
                    <path
                      d="M1 1 L180 143 L359 1"
                      fill="none"
                      stroke="#8D6B53"
                      strokeWidth="1.2"
                      strokeOpacity="0.45"
                    />
                  </svg>
                </div>

                {/* LAYER 5: TRUE RGBA-TRANSPARENT JUTE TWINE BOW + MONOGRAM SEAL TAG (ZERO WHITE BAR!) */}
                <div
                  style={{
                    opacity: isUntie ? 0 : 1,
                    transition: 'opacity 420ms ease-out',
                  }}
                  className="pointer-events-auto absolute inset-x-[-6px] top-[53%] z-40 flex -translate-y-1/2 items-center justify-center"
                >
                  {/* Real Photographed RGBA-Transparent Linen Twine Bow */}
                  <img
                    src={KRAFT_TWINE_BOW}
                    alt=""
                    aria-hidden="true"
                    style={{
                      transform: isUntie
                        ? 'scaleX(1.22) scaleY(0.84) translate3d(0, -8px, 0)'
                        : 'scale(1)',
                      transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="pointer-events-none relative z-10 w-full object-contain drop-shadow-[0_6px_8px_rgba(58,36,22,0.34)]"
                  />

                  {/* Tactile Rounded Almond-Cream Monogram Tag (T ✿ A) */}
                  <button
                    type="button"
                    aria-label="Tháo dây đay mở phong bì thiệp cưới"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleUntieAndOpen();
                    }}
                    style={{
                      backgroundImage: `url("${KRAFT_COTTON_BG}")`,
                      backgroundSize: 'cover',
                      transform: isUntie
                        ? 'translate3d(0, -24px, 0) scale(1.06)'
                        : 'translate3d(0, 0, 0) scale(1)',
                      transition: 'transform 460ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }}
                    className="group absolute z-20 flex h-[74px] w-[74px] cursor-pointer items-center justify-center rounded-[15px] border border-[#D4BDA9] bg-[#F6EFE7] shadow-[0_14px_28px_-10px_rgba(52,32,20,0.44)] transition-shadow hover:shadow-[0_18px_34px_-8px_rgba(52,32,20,0.52)]"
                  >
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-[5px] rounded-[10px] border border-[#D9C4B0]/65"
                    />
                    {!reducedMotion && !isUntie && (
                      <span
                        aria-hidden="true"
                        style={{ animation: 'kraftPulseRing 2.8s ease-out infinite' }}
                        className="pointer-events-none absolute inset-0 rounded-[15px] border border-[#FFF6EB]/85"
                      />
                    )}
                    <DiagonalMonogramCrest
                      groomInitial={groomInitial}
                      brideInitial={brideInitial}
                      size="sm"
                      serifFont={serifFont}
                    />
                  </button>
                </div>

                {/* Soft Outward-Drifting Dried Petals & Golden Light Motes on Untie */}
                {!reducedMotion && isUntie && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center"
                  >
                    {KRAFT_UNTIE_MOTES.map((m, i) => (
                      <span
                        key={i}
                        style={
                          {
                            width: `${m.w}px`,
                            height: `${m.h}px`,
                            backgroundColor: m.color,
                            borderRadius: m.isMote ? '9999px' : '65% 35% 60% 40%',
                            boxShadow: m.isMote
                              ? `0 0 8px ${m.color}`
                              : '0 2px 6px rgba(79,56,41,0.16)',
                            '--dx': `${m.dx}px`,
                            '--dy': `${m.dy}px`,
                            '--rot': `${m.rot}deg`,
                            animation: `kraftMoteDrift ${m.durMs}ms cubic-bezier(0.18, 0.85, 0.32, 1) ${m.delayMs}ms forwards`,
                          } as React.CSSProperties
                        }
                        className="absolute"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* BOTTOM PERSONALIZED GUEST LINE & TACTILE OPEN CTA */}
            <div
              style={{
                opacity: isSlide ? 0 : 1,
                transform: isSlide ? 'translate3d(0, 18px, 0)' : 'translate3d(0, 0, 0)',
                transition: 'opacity 420ms ease, transform 520ms cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="relative z-10 flex w-full max-w-[320px] flex-col items-center text-center"
            >
              <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#73543F]">
                TRÂN TRỌNG KÍNH MỜI
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-1 text-[18px] font-semibold text-[#3F2A1E]"
              >
                {effectiveGuestName || 'Quý Khách & Gia Đình'}
              </p>
              <div className="mx-auto mt-1.5 w-[70%] border-b border-dotted border-[#8A6850]/70" />

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleUntieAndOpen();
                }}
                className="mt-5 inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#5B3F2E]/35 bg-[#4F3829] px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF3EB] shadow-[0_14px_28px_-10px_rgba(52,32,20,0.46)] transition hover:bg-[#3F2B1E] active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#E5C69A]" />
                <span>Chạm mở phong bì giấy Kraft</span>
              </button>
              <p className="mt-2 text-[10px] tracking-[0.14em] text-[#73543F]/85">
                Chạm vào dấu thẻ hoặc phong bì để tháo dây đay
              </p>
            </div>

            {/* Subtle Ambient Floating Golden Dust Motes While Sealed */}
            {!reducedMotion && !isUntie && (
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10 mx-auto max-w-[460px] overflow-hidden">
                {[
                  { top: '14%', left: '14%', size: 4, dur: '5.5s', delay: '0s' },
                  { top: '24%', left: '84%', size: 5, dur: '6.4s', delay: '1.1s' },
                  { top: '70%', left: '15%', size: 4.5, dur: '5.9s', delay: '0.6s' },
                  { top: '78%', left: '85%', size: 4, dur: '6.8s', delay: '1.8s' },
                ].map((dot, idx) => (
                  <span
                    key={idx}
                    style={{
                      top: dot.top,
                      left: dot.left,
                      width: `${dot.size}px`,
                      height: `${dot.size}px`,
                      backgroundColor: '#FFF5E4',
                      boxShadow: '0 0 10px rgba(255,245,228,0.85)',
                      animation: `kraftAmbientFloat ${dot.dur} ease-in-out ${dot.delay} infinite`,
                    }}
                    className="absolute rounded-full"
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================================
            UNIFIED SEAMLESS ALMOND-CREAM HANDMADE COTTON INVITATION SHEET
            (ZERO BOXED FRAMES — ALL CONTENT RESTS DIRECTLY ON ONE CONTINUOUS PAPER!)
           ======================================================================== */}
        <article
          style={{
            backgroundColor: '#F5ECE4',
            backgroundImage: `url("${KRAFT_COTTON_BG}")`,
            backgroundSize: '100% auto',
            backgroundRepeat: 'repeat-y',
            opacity: isOpen || isSlide ? 1 : 0,
            transition: 'opacity 540ms ease-out',
          }}
          className={`relative mx-auto w-full max-w-[460px] overflow-x-clip text-[#4F3829] ${
            isMobileFrame ? 'min-h-full' : 'min-h-[100dvh] sm:rounded-[22px] sm:shadow-[0_28px_72px_-24px_rgba(62,40,26,0.34)]'
          }`}
        >
          {/* Subtle continuous paper edge sunlit warmth */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-0 bg-[radial-gradient(ellipse_at_50%_0%,rgba(255,252,247,0.45)_0%,transparent_58%)]"
          />

          {/* Interactive DIY Canvas Layer (Studio) */}
          {canvasOverlay && <CanvasElementsLayer {...canvasOverlay} />}

          {/* --------------------------------------------------------------------
              1. HERO — SAVE THE DATE + WATERCOLOR COUPLE BACK-VIEW + PORTRAIT
             -------------------------------------------------------------------- */}
          <InteractiveSectionBlock
            blockId="hero"
            label="Bìa Thiệp Chính"
            transform={card.customDesign?.heroTransform}
            controls={blockControls}
          >
            <header className="relative z-10 overflow-hidden px-6 pb-8 pt-12 text-center">
              {/* Sweeping Top-Right Dried Pampas & Antique Brushed-Gold Leaf (TRUE RGBA TRANSPARENCY — Zero Box!) */}
              <img
                src={KRAFT_PAMPAS_GOLDLEAF}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -right-1 -top-1 z-0 w-44 opacity-95 drop-shadow-[0_4px_10px_rgba(92,66,46,0.10)] sm:w-48"
              />

              {/* Subtle Top-Left Stacked Date Stamp (11 / 04 / 27) */}
              <div
                style={{ fontFamily: serifFont }}
                className="absolute left-6 top-10 z-10 flex flex-col items-center gap-0.5 text-[12px] font-semibold leading-none tracking-[0.14em] text-[#7D5E49]"
              >
                <span>{dayPadded}</span>
                <span className="my-0.5 h-px w-3.5 bg-[#B89880]" />
                <span>{monthPadded}</span>
                <span className="my-0.5 h-px w-3.5 bg-[#B89880]" />
                <span>{yearShort}</span>
              </div>

              {/* SAVE the DATE Editorial Stack */}
              <div className="relative z-10 mt-6 flex flex-col items-center">
                <p
                  style={{ fontFamily: serifFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.34em] text-[#8A674E]"
                >
                  WE SAY YES
                </p>

                <div className="mt-2 flex flex-col items-center">
                  <span
                    style={{ fontFamily: serifFont }}
                    className="text-[30px] font-normal leading-none tracking-[0.24em] text-[#4F3829]"
                  >
                    SAVE
                  </span>
                  <span
                    style={{ fontFamily: scriptFont }}
                    className="-my-1 text-[28px] leading-none text-[#8A674E]"
                  >
                    the
                  </span>
                  <span
                    style={{ fontFamily: serifFont }}
                    className="text-[30px] font-normal leading-none tracking-[0.24em] text-[#4F3829]"
                  >
                    DATE
                  </span>
                </div>

                <h1
                  style={{ fontFamily: serifFont }}
                  className="mt-4 text-[clamp(16px,4.6vw,21px)] font-semibold uppercase tracking-[0.11em] text-[#3F2B1F]"
                >
                  <SmartCoupleNames
                    left={groomShort}
                    sep={
                      <span
                        style={{ fontFamily: scriptFont }}
                        className="mx-1 text-[clamp(21px,5.8vw,25px)] font-normal lowercase tracking-normal text-[#8A674E]"
                      >
                        &amp;
                      </span>
                    }
                    right={brideShort}
                  />
                </h1>

                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1.5 text-[13px] font-semibold tracking-[0.24em] text-[#7D5E49]"
                >
                  {dayPadded}.{monthPadded}.{yearStr}
                </p>

                {/* Filled Personalized Guest Greeting Line (Never blank!) */}
                <div className="mt-4">
                  <p className="text-[10px] font-medium uppercase tracking-[0.26em] text-[#8E6F59]">
                    Trân Trọng Kính Mời
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-0.5 text-[17px] font-semibold italic text-[#4F3829]"
                  >
                    {effectiveGuestName || 'Quý Khách & Gia Đình'}
                  </p>
                </div>
              </div>

              {/* Signature Fine-Art Watercolor Couple Back-View (TRUE RGBA TRANSPARENCY — Zero Cream Frame!) */}
              <div className="relative z-10 mx-auto mt-3 flex justify-center">
                <img
                  src={KRAFT_COUPLE_WATERCOLOR}
                  alt={`${groomShort} & ${brideShort}`}
                  className="w-[235px] object-contain drop-shadow-[0_8px_16px_rgba(79,56,41,0.10)] sm:w-[255px]"
                />
              </div>

              {/* Softly Arch-Framed Real Couple Hero Portrait (Editable in Studio via data-image-asset="hero") */}
              <div
                data-image-asset="hero"
                onClick={() => onSelectImageAsset?.('hero')}
                className={`relative z-10 mx-auto mt-5 w-[86%] overflow-hidden rounded-t-[165px] rounded-b-[14px] shadow-[0_18px_42px_-20px_rgba(62,40,26,0.28)] ${
                  onSelectImageAsset ? 'cursor-pointer ring-offset-2 hover:ring-2 hover:ring-[#A88264]' : ''
                }`}
              >
                <div className="aspect-[4/5] w-full overflow-hidden">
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
            </header>
          </InteractiveSectionBlock>

          <KraftBotanicalDivider />

          {/* --------------------------------------------------------------------
              2. BÁO TIN HAI HỌ (FAMILY & CEREMONY — FRAMELESS ON PAPER)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            'Thông Tin Hai Họ & Báo Tin',
            <section className="relative z-10 px-6 py-6 text-center">
              <DiagonalMonogramCrest
                groomInitial={groomInitial}
                brideInitial={brideInitial}
                size="md"
                serifFont={serifFont}
              />

              {/* Two-Column Parents Directly on Cotton Paper */}
              <div className="relative mt-6 grid grid-cols-2 gap-4 text-center">
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-2 left-1/2 w-px -translate-x-1/2 bg-[#C8AF99]/60"
                />
                <div className="space-y-1 px-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6C53]">
                    Nhà Trai
                  </p>
                  <p style={{ fontFamily: serifFont }} className="text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-semibold leading-snug text-[#3F2B1F]">
                    {card.groom?.fatherName || 'Ông Huỳnh Minh Hải'}
                  </p>
                  <p style={{ fontFamily: serifFont }} className="text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-semibold leading-snug text-[#3F2B1F]">
                    {card.groom?.motherName || 'Bà Nguyễn Ngọc Thu'}
                  </p>
                  <p className="pt-0.5 text-[10.5px] leading-relaxed text-[#7E614D]">
                    {card.groom?.familyAddress || 'Quận 4, TP. Hồ Chí Minh'}
                  </p>
                </div>

                <div className="space-y-1 px-1">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8E6C53]">
                    Nhà Gái
                  </p>
                  <p style={{ fontFamily: serifFont }} className="text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-semibold leading-snug text-[#3F2B1F]">
                    {card.bride?.fatherName || 'Ông Lê Thanh Hải'}
                  </p>
                  <p style={{ fontFamily: serifFont }} className="text-balance text-[clamp(11.5px,3.2vw,13.5px)] font-semibold leading-snug text-[#3F2B1F]">
                    {card.bride?.motherName || 'Bà Nguyễn Kim Cúc'}
                  </p>
                  <p className="pt-0.5 text-[10.5px] leading-relaxed text-[#7E614D]">
                    {card.bride?.familyAddress || 'Quận 4, TP. Hồ Chí Minh'}
                  </p>
                </div>
              </div>

              {/* Formal Ceremony Announcement */}
              <div className="mt-8">
                <p
                  style={{ fontFamily: scriptFont }}
                  className="text-[26px] leading-snug text-[#7C5B44]"
                >
                  Trân trọng báo tin
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-0.5 text-[12px] font-semibold uppercase tracking-[0.26em] text-[#8E6C53]"
                >
                  LỄ THÀNH HÔN CỦA CON CHÚNG TÔI
                </p>

                <div className="mt-5 space-y-1.5">
                  <h2
                    style={{ fontFamily: serifFont }}
                    className="text-balance text-[clamp(19px,5.4vw,25px)] font-semibold uppercase leading-snug tracking-[0.08em] text-[#3B281C]"
                  >
                    {groomFull}
                  </h2>
                  <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#8A674E]">
                    {card.groom?.roleTitle || 'Trưởng Nam'}
                  </p>

                  <div className="flex items-center justify-center py-1">
                    <FineLineCosmosSprig className="h-7 w-7 opacity-85" stroke="#8E6C53" />
                  </div>

                  <h2
                    style={{ fontFamily: serifFont }}
                    className="text-balance text-[clamp(19px,5.4vw,25px)] font-semibold uppercase leading-snug tracking-[0.08em] text-[#3B281C]"
                  >
                    {brideFull}
                  </h2>
                  <p className="text-[10.5px] uppercase tracking-[0.22em] text-[#8A674E]">
                    {card.bride?.roleTitle || 'Trưởng Nữ'}
                  </p>
                </div>

                <div className="mt-6 space-y-1">
                  <p
                    style={{ fontFamily: scriptFont }}
                    className="text-[23px] text-[#7A5942]"
                  >
                    Hôn lễ được cử hành tại {ceremonyVenue.toLowerCase()}
                  </p>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#6B4E3B]">
                    Vào lúc {ceremonyTime}
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[26px] font-semibold tracking-[0.14em] text-[#3B281C]"
                  >
                    {dayPadded}.{monthPadded}.{yearStr}
                  </p>
                  <p className="text-[11.5px] italic text-[#84644E]">({lunarDisplay})</p>
                </div>
              </div>
            </section>
          )}

          <KraftBotanicalDivider />

          {/* --------------------------------------------------------------------
              3. TIỆC CƯỚI, LỊCH THÁNG & ĐẾM NGƯỢC (100% OPEN-AIR ON COTTON PAPER)
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            'Tiệc Cưới, Địa Điểm & Lịch',
            <section className="relative z-10 px-6 py-6 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[28px] leading-tight text-[#7C5B44]"
              >
                The wedding of
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-1 text-[22px] font-semibold uppercase tracking-[0.18em] text-[#3B281C]"
              >
                {groomShort} &amp; {brideShort}
              </p>
              <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-[0.28em] text-[#8E6C53]">
                TRÂN TRỌNG KÍNH MỜI
              </p>
              <p className="mx-auto mt-2 max-w-[300px] text-[12px] leading-relaxed text-[#6E523F]">
                Đến dự buổi tiệc rượu chung vui cùng gia đình chúng tôi vào lúc
              </p>

              {/* Open-Air Date & Time Typography */}
              <div className="mt-4">
                <p className="text-[11.5px] font-semibold uppercase tracking-[0.24em] text-[#7D5E49]">
                  {banquetTime} • {card.weddingDateDisplay || `Chủ Nhật, ${dayPadded}/${monthPadded}/${yearStr}`}
                </p>
                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[34px] font-semibold leading-none tracking-[0.14em] text-[#3B281C]"
                >
                  {dayPadded}.{monthPadded}.{yearStr}
                </p>
                <p className="mt-1 text-[11.5px] italic text-[#84644E]">({lunarDisplay})</p>
              </div>

              {/* Venue & Address Directly on Paper */}
              <div className="mt-6">
                <p
                  style={{ fontFamily: serifFont }}
                  className="text-[22px] font-bold uppercase tracking-[0.14em] text-[#3B281C]"
                >
                  {banquetVenue}
                </p>
                <p className="mx-auto mt-1.5 max-w-[310px] text-[12px] leading-relaxed text-[#6F523E]">
                  {banquetAddress}
                </p>
              </div>

              {/* Open-Air Map & Calendar Buttons */}
              <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setInlineMapOpen((v) => !v)}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full bg-[#4F3829] px-5 py-2 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#FAF3EB] shadow-[0_10px_22px_-10px_rgba(62,40,26,0.42)] transition hover:bg-[#3B281C]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[#E4C598]" />
                  <span>{inlineMapOpen ? 'Ẩn Bản Đồ' : 'Xem Chỉ Đường'}</span>
                </button>

                <a
                  href={venueMapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-[#8E6C53]/65 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#5A4030] transition hover:bg-[#4F3829]/8"
                >
                  <Navigation className="h-3.5 w-3.5" />
                  <span>Google Maps</span>
                </a>

                <button
                  type="button"
                  onClick={handleSaveCalendar}
                  className="inline-flex min-h-[40px] cursor-pointer items-center gap-1.5 rounded-full border border-[#8E6C53]/65 px-4 py-2 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#5A4030] transition hover:bg-[#4F3829]/8"
                >
                  <CalendarPlus className="h-3.5 w-3.5" />
                  <span>Lưu Lịch</span>
                </button>
              </div>

              {inlineMapOpen && (
                <div className="mx-auto mt-4 overflow-hidden rounded-xl border border-[#CBB39D]/75">
                  <iframe
                    title={`Bản đồ ${banquetVenue}`}
                    src={venueMapEmbedUrl}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    className="h-52 w-full border-0"
                  />
                </div>
              )}

              {/* Open-Air Fine-Line Timeline (No boxes — directly on handmade paper!) */}
              <div className="mx-auto mt-9 max-w-[340px]">
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-[#8E6C53]">
                  LỊCH TRÌNH NGÀY VUI
                </p>
                <div className="relative mt-5 space-y-4">
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-2 left-[50%] w-px -translate-x-1/2 bg-[#C8AF99]/60"
                  />
                  {scheduleItems.map((item, idx) => {
                    const IconComp =
                      item.icon === 'camera'
                        ? Camera
                        : item.icon === 'wine'
                          ? Wine
                          : item.icon === 'utensils'
                            ? Utensils
                            : idx === 0
                              ? Heart
                              : Clock;
                    return (
                      <div
                        key={item.id || idx}
                        className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-3 text-xs"
                      >
                        <span
                          style={{ fontFamily: serifFont }}
                          className="text-right text-[15px] font-semibold tracking-[0.08em] text-[#4F3829]"
                        >
                          {item.time}
                        </span>
                        <span className="relative z-10 flex h-7 w-7 items-center justify-center rounded-full border border-[#B99A82] bg-[#F5ECE4] text-[#7D5C46]">
                          <IconComp className="h-3.5 w-3.5" />
                        </span>
                        <span className="text-left text-[12px] font-medium leading-snug text-[#5C4232]">
                          {item.title}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Open-Air Frameless Monthly Calendar Directly on Handmade Paper */}
              <div className="mx-auto mt-10 max-w-[320px]">
                <p
                  style={{ fontFamily: serifFont }}
                  className="text-[18px] font-semibold uppercase tracking-[0.22em] text-[#4F3829]"
                >
                  Tháng {monthPadded} · {yearStr}
                </p>
                <div className="mt-3 grid grid-cols-7 border-b border-[#C8AF99]/65 pb-2 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#8E6C53]">
                  {WEEKDAYS_VI.map((w) => (
                    <span key={w}>{w}</span>
                  ))}
                </div>
                <div className="mt-2 grid grid-cols-7 gap-y-1.5 text-[12px]">
                  {calendarCells.map((day, idx) => {
                    if (day === null) return <span key={`b-${idx}`} />;
                    const isWeddingDay = day === (dyNum || 11);
                    return (
                      <button
                        key={`d-${day}`}
                        type="button"
                        disabled={!onCalendarDateChange}
                        onClick={() => handleCalendarPickDay(day)}
                        className={`relative mx-auto flex h-8 w-8 items-center justify-center rounded-full transition ${
                          onCalendarDateChange ? 'cursor-pointer hover:bg-[#4F3829]/10' : 'cursor-default'
                        } ${
                          isWeddingDay
                            ? 'font-bold text-[#3B281C]'
                            : 'font-medium text-[#6B4E3B]'
                        }`}
                      >
                        {isWeddingDay && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 rounded-full border-[1.5px] border-[#8A654B]"
                          />
                        )}
                        <span>{day}</span>
                        {isWeddingDay && (
                          <Heart className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 fill-[#8A654B] text-[#8A654B]" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* --------------------------------------------------------------------
              4. FRAMELESS COUNTDOWN ON PAPER
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            'Đếm Ngược Ngày Chung Đôi',
            <section className="relative z-10 px-6 py-5 text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.32em] text-[#8E6C53]">
                ĐẾM NGƯỢC KHOẢNH KHẮC HẠNH PHÚC
              </p>
              {countdown.isPast ? (
                <p
                  style={{ fontFamily: scriptFont }}
                  className="mt-2 text-[26px] text-[#7C5B44]"
                >
                  Ngày hạnh phúc đã điểm — Trân trọng chung vui!
                </p>
              ) : (
                <div className="mx-auto mt-4 grid max-w-[320px] grid-cols-4 divide-x divide-[#C8AF99]/60">
                  {[
                    { val: countdown.days, label: 'Ngày' },
                    { val: countdown.hours, label: 'Giờ' },
                    { val: countdown.minutes, label: 'Phút' },
                    { val: countdown.seconds, label: 'Giây' },
                  ].map((c) => (
                    <div key={c.label} className="px-1">
                      <p
                        style={{ fontFamily: serifFont }}
                        className="text-[30px] font-normal tabular-nums leading-none text-[#3B281C]"
                      >
                        {String(c.val).padStart(2, '0')}
                      </p>
                      <p className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#8A674E]">
                        {c.label}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          <KraftBotanicalDivider />

          {/* --------------------------------------------------------------------
              5. LOVE STORY + VIP DRESS CODE + OPTIONAL PRE-WEDDING VIDEO
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            'Câu Chuyện Tình Yêu',
            <section className="relative z-10 px-7 py-5 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[28px] leading-tight text-[#7C5B44]"
              >
                {card.loveStoryTitle || 'Our Love Story'}
              </p>
              <p className="mx-auto mt-3 max-w-[340px] text-[12.5px] leading-[1.85] text-[#5B4131]">
                {card.loveStoryText ||
                  'Giữa nhịp sống vội vã, chúng mình tìm thấy nhau như một duyên lành dịu êm. Cảm ơn tất cả gia đình và những người bạn trân quý đã luôn bên cạnh để cùng viết tiếp chương mới mang tên Hạnh Phúc.'}
              </p>

              {/* Frameless Dress Code Palette Row */}
              <div className="mt-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8E6C53]">
                  DRESS CODE GỢI Ý
                </p>
                <div className="mt-3 flex items-center justify-center gap-4">
                  {dressCodeSwatches.map((sw) => (
                    <div key={sw.hex} className="flex flex-col items-center gap-1">
                      <span
                        style={{ backgroundColor: sw.hex }}
                        className="h-7 w-7 rounded-full border border-[#8E6C53]/45 shadow-2xs"
                      />
                      <span className="text-[9px] font-medium text-[#7B5D48]">{sw.label}</span>
                    </div>
                  ))}
                </div>
              </div>

              {vipVideoEmbed && (
                <div className="mx-auto mt-7 overflow-hidden rounded-xl border border-[#CBB39D]/70">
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

          <KraftBotanicalDivider />

          {/* --------------------------------------------------------------------
              6. ALBUM ẢNH CƯỚI (BALANCED EDITORIAL GALLERY + LIGHTBOX)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            'Album Ảnh Cưới',
            <section className="relative z-10 px-5 py-5 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[28px] leading-tight text-[#7C5B44]"
              >
                Khoảnh Khắc Hạnh Phúc
              </p>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.28em] text-[#8E6C53]">
                ALBUM ẢNH CƯỚI
              </p>

              <div className="mt-5">
                {(card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto') ||
                (card.customDesign?.galleryPhotoShape && card.customDesign.galleryPhotoShape !== 'auto') ||
                (card.customDesign?.galleryTransition && card.customDesign.galleryTransition !== 'auto') ? (
                  <WeddingGalleryCarousel
                    gallery={galleryPhotos}
                    focalPoints={card.customDesign?.galleryImageFocalPoints}
                    coverLayout="vn-kraft-day-day-we-say-yes"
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
                      const isWideFeature =
                        galleryPhotos.length % 2 === 1 && idx === 0;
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
                          className={`group relative cursor-pointer overflow-hidden rounded-[10px] bg-[#EFE3D5] ${
                            isWideFeature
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

          <KraftBotanicalDivider />

          {/* --------------------------------------------------------------------
              7. HỘP MỪNG CƯỚI TINH TẾ (HIDDEN VIETQR INSIDE PHOTOGRAPHED KRAFT ENVELOPES!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            'Hộp Mừng Cưới Tinh Tế',
            <section className="relative z-10 px-6 py-6 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[28px] leading-tight text-[#7C5B44]"
              >
                Gửi Trao Chúc Phúc
              </p>
              <p className="mx-auto mt-1.5 max-w-[300px] text-[11.5px] leading-relaxed text-[#725440]">
                Sự hiện diện của Quý khách là món quà quý giá nhất. Nếu không thể sắp xếp tham dự,
                Quý khách có thể chạm vào phong bì để gửi lời chúc từ xa.
              </p>

              {/* Clickable Photographed Kraft Envelopes (TRUE RGBA TRANSPARENCY — Zero Beige Frame, Zero Exposed QR!) */}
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
                  src={KRAFT_GIFT_ENVELOPES}
                  alt="Phong bì mừng cưới"
                  className="w-full object-contain drop-shadow-[0_14px_24px_rgba(62,40,26,0.20)] transition duration-500 group-hover:scale-[1.03]"
                />
              </button>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setGiftInitialTab('groom');
                    setGiftModalOpen(true);
                  }}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#8E6C53]/60 px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#4F3829] transition hover:bg-[#4F3829] hover:text-[#FAF3EB]"
                >
                  <span>Mừng Nhà Trai ({groomShort})</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setGiftInitialTab('bride');
                    setGiftModalOpen(true);
                  }}
                  className="inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#8E6C53]/60 px-4 py-1.5 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#4F3829] transition hover:bg-[#4F3829] hover:text-[#FAF3EB]"
                >
                  <span>Mừng Nhà Gái ({brideShort})</span>
                </button>
              </div>
            </section>
          )}

          <KraftBotanicalDivider />

          {/* --------------------------------------------------------------------
              8. FRAMELESS RSVP & SỔ LỜI CHÚC PHÚC (DIRECTLY ON COTTON PAPER)
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            'Xác Nhận Tham Dự & Lời Chúc',
            <section className="relative z-10 px-6 py-6 text-center">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[28px] leading-tight text-[#7C5B44]"
              >
                Xác Nhận Tham Dự &amp; Lời Chúc
              </p>
              <p className="mt-1 text-[11.5px] text-[#775945]">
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
                    className="w-full border-b border-[#B99A82] bg-transparent px-1 py-2 text-[13px] text-[#3B281C] placeholder:text-[#9C7F69] outline-none focus:border-[#4F3829]"
                  />
                </div>

                <div>
                  <input
                    type="tel"
                    value={rsvpPhone}
                    onChange={(e) => setRsvpPhone(e.target.value)}
                    placeholder="Số điện thoại (không bắt buộc)"
                    className="w-full border-b border-[#B99A82] bg-transparent px-1 py-2 text-[13px] text-[#3B281C] placeholder:text-[#9C7F69] outline-none focus:border-[#4F3829]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('attending')}
                    className={`min-h-[38px] cursor-pointer rounded-full border text-[11px] font-semibold transition ${
                      rsvpStatus === 'attending'
                        ? 'border-[#4F3829] bg-[#4F3829] text-[#FAF3EB]'
                        : 'border-[#B99A82] text-[#664A38] hover:border-[#4F3829]'
                    }`}
                  >
                    Sẽ tham dự
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpStatus('declined')}
                    className={`min-h-[38px] cursor-pointer rounded-full border text-[11px] font-semibold transition ${
                      rsvpStatus === 'declined'
                        ? 'border-[#4F3829] bg-[#4F3829] text-[#FAF3EB]'
                        : 'border-[#B99A82] text-[#664A38] hover:border-[#4F3829]'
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
                    className="w-full border-b border-[#B99A82] bg-transparent py-2 text-[12px] font-medium text-[#4F3829] outline-none focus:border-[#4F3829]"
                  >
                    <option value="groom">Khách Nhà Trai</option>
                    <option value="bride">Khách Nhà Gái</option>
                  </select>

                  {rsvpStatus === 'attending' && (
                    <select
                      aria-label="Số người tham dự"
                      value={rsvpCount}
                      onChange={(e) => setRsvpCount(Number(e.target.value) || 1)}
                      className="w-full border-b border-[#B99A82] bg-transparent py-2 text-[12px] font-medium text-[#4F3829] outline-none focus:border-[#4F3829]"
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
                    className="w-full resize-none border-b border-[#B99A82] bg-transparent px-1 py-2 text-[13px] text-[#3B281C] placeholder:text-[#9C7F69] outline-none focus:border-[#4F3829]"
                  />
                </div>

                {submitError && (
                  <p role="alert" className="text-center text-[11.5px] font-medium text-rose-700">
                    {submitError}
                  </p>
                )}

                {submitSuccess && (
                  <p className="flex items-center justify-center gap-1.5 text-[12px] font-semibold text-emerald-800">
                    <CheckCircle2 className="h-4 w-4 shrink-0" />
                    <span>Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!</span>
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#4F3829] px-6 py-2.5 text-[11px] font-semibold uppercase tracking-[0.22em] text-[#FAF3EB] shadow-[0_12px_24px_-10px_rgba(62,40,26,0.45)] transition hover:bg-[#3B281C] disabled:opacity-60"
                >
                  <PenLine className="h-3.5 w-3.5 text-[#E4C598]" />
                  <span>{submitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                </button>
              </form>

              {/* Live Wishes Stream Directly on Paper (Hairline Separators Only) */}
              {wishes.length > 0 && (
                <div className="mx-auto mt-8 max-w-[340px] divide-y divide-[#C8AF99]/55 border-t border-[#C8AF99]/55 text-left">
                  {wishes.slice(0, 8).map((w) => (
                    <div key={w.id} className="py-3.5">
                      <div className="flex items-baseline justify-between gap-2">
                        <p style={{ fontFamily: serifFont }} className="text-[14px] font-bold text-[#3B281C]">
                          {w.authorName}
                        </p>
                        <span className="text-[10px] text-[#9A7A63]">
                          {formatRelativeDateVi(w.createdAt)}
                        </span>
                      </div>
                      <p className="mt-1 text-[12px] leading-relaxed text-[#5C4232]">{w.message}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* --------------------------------------------------------------------
              9. CLOSING THANK YOU FOOTER ON CONTINUOUS COTTON PAPER
             -------------------------------------------------------------------- */}
          <footer className="relative z-10 overflow-hidden px-6 pb-20 pt-8 text-center">
            <img
              src={KRAFT_PAMPAS_GOLDLEAF}
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-4 -left-4 z-0 w-36 rotate-180 opacity-80"
            />
            <div className="relative z-10">
              <p
                style={{ fontFamily: scriptFont }}
                className="text-[36px] leading-none text-[#4F3829]"
              >
                Thank you!
              </p>
              <p className="mx-auto mt-2 max-w-[270px] text-[11.5px] italic leading-relaxed text-[#725440]">
                Sự hiện diện của Quý khách là niềm vinh hạnh cho gia đình chúng tôi.
              </p>
              <p
                style={{ fontFamily: serifFont }}
                className="mt-3 text-[13px] font-semibold uppercase tracking-[0.22em] text-[#4F3829]"
              >
                {groomShort} &amp; {brideShort} · {dayPadded}.{monthPadded}.{yearStr}
              </p>

              {shouldShowWatermark(card) && (
                <p className="mt-6 text-[10px] tracking-[0.16em] text-[#9C7F69]">
                  Thiệp cưới điện tử cao cấp ·{' '}
                  <a
                    href="https://thiep2t.id.vn"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-0.5 font-semibold text-[#6F503C] hover:underline"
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
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#B99A82]/80 bg-[#F5ECE4]/92 text-[#4F3829] shadow-lg backdrop-blur-md transition hover:scale-105"
              >
                {isMusicPlaying ? (
                  <Music className="h-4 w-4 animate-spin-slow text-[#8A654B]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#8A654B]" />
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
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#B99A82]/80 bg-[#F5ECE4]/92 text-[#4F3829] shadow-lg backdrop-blur-md transition hover:scale-105"
            >
              <RotateCcw className="h-4 w-4 text-[#7D5C46]" />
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

        {/* Digital Gift VietQR Modal (Hidden inside the Kraft Envelopes!) */}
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

        {/* Full-Screen Gallery Lightbox */}
        {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem ảnh cưới phóng lớn"
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-[130] flex items-center justify-center bg-[#231812]/92 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIdx(null)}
              aria-label="Đóng ảnh"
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
                    setLightboxIdx((lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length);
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
                    setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length);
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
