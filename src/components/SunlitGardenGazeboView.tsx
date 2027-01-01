import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Gift,
  Heart,
  MapPin,
  Music,
  RotateCcw,
  Send,
  VolumeX,
  X,
} from 'lucide-react';
import { useWedding } from '../context/WeddingContext';
import { DEFAULT_WEDDING_TIMELINE } from '../data/sampleData';
import { CardSectionKey, WeddingCardData } from '../types/wedding';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendarExport';
import { ensureCardFontLoaded, resolveCardFontCss } from '../utils/fontCatalog';
import { musicPlayer } from '../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../utils/officialMusicEmbed';
import {
  formatRelativeDateVi,
  sanitizeExternalUrlOrEmpty,
} from '../utils/slugify';
import { isCatalogDemoCard, shouldShowWatermark } from '../utils/vipRules';
import { SmartCoupleNames } from './SmartCoupleNames';
import {
  extractYmdHmFromIso,
  formatViTimeLabel,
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

export interface SunlitGardenGazeboViewProps {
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

const DEFAULT_HERO_PHOTO = '/images/vn-wedding/sunlit-garden-gazebo-hero.webp';

/** Ultra-subtle 2.5% fine cotton paper grain texture (static SVG data URI — 0 CPU cost) */
const SUNLIT_PAPER_GRAIN_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.028'/%3E%3C/svg%3E\")";

/** 10 whisper-light ivory-blush rose petals drifting gently outward when opening the sunlit veil */
const GARDEN_OPENING_PETALS: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
}> = [
  { x: -120, y: -112, rotate: -48, size: 13, delay: 0.04, color: '#FFFDF8' },
  { x: 118, y: -104, rotate: 52, size: 12, delay: 0.08, color: '#F5E4D6' },
  { x: -146, y: -18, rotate: -72, size: 11, delay: 0.12, color: '#EED9C6' },
  { x: 148, y: -22, rotate: 68, size: 12, delay: 0.1, color: '#FFFDF9' },
  { x: -88, y: -146, rotate: -26, size: 10, delay: 0.16, color: '#F6EAE0' },
  { x: 92, y: -148, rotate: 30, size: 10, delay: 0.14, color: '#EAD3BE' },
  { x: -102, y: 74, rotate: -115, size: 10, delay: 0.18, color: '#F4E5D7' },
  { x: 104, y: 68, rotate: 118, size: 10, delay: 0.2, color: '#FFFDF8' },
  { x: -38, y: -156, rotate: -14, size: 9, delay: 0.22, color: '#DEC4A8' },
  { x: 42, y: -152, rotate: 18, size: 9, delay: 0.24, color: '#F7EFE4' },
];

const DEFAULT_DRESS_CODE_SWATCHES = [
  { label: 'Kem Ngà', hex: '#FAF6EF' },
  { label: 'Champagne', hex: '#E6D5BE' },
  { label: 'Hồng Phấn', hex: '#E8CFC6' },
  { label: 'Nâu Cát', hex: '#B99E82' },
  { label: 'Xanh Xô Thơm', hex: '#A5B29E' },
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

/** Delicate hand-drawn twin interlocking hearts from the reference poster */
const TwinLineHearts: React.FC<{ className?: string }> = ({ className = 'h-8 w-12' }) => (
  <svg viewBox="0 0 64 42" fill="none" className={className} aria-hidden="true">
    <path
      d="M24.5 34.5 C24.5 34.5 11.5 25.5 11.5 16.8 C11.5 12.2 15.1 9 19.3 9 C22 9 24.3 10.6 25.4 12.9 C26.6 10.4 29 8.8 31.8 8.8 C36 8.8 39.2 12 39.2 16.5 C39.2 25 24.5 34.5 24.5 34.5 Z"
      stroke="#6C553E"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M39.5 28.5 C39.5 28.5 51.5 20.5 51.5 13 C51.5 9.1 48.5 6.4 45 6.4 C42.6 6.4 40.6 7.8 39.6 9.8 C38.5 7.7 36.4 6.4 34 6.4 C30.6 6.4 28.2 9.1 28.2 12.8"
      stroke="#856B50"
      strokeWidth="1.15"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Tiny single hand-drawn outline heart */
const TinyLineHeart: React.FC<{ className?: string }> = ({ className = 'h-3.5 w-3.5' }) => (
  <svg viewBox="0 0 24 22" fill="none" className={className} aria-hidden="true">
    <path
      d="M12 19.5 C12 19.5 3 13.4 3 7.6 C3 4.6 5.4 2.5 8.1 2.5 C9.9 2.5 11.4 3.5 12 5 C12.6 3.5 14.1 2.5 15.9 2.5 C18.6 2.5 21 4.6 21 7.6 C21 13.4 12 19.5 12 19.5 Z"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Minimalist Dress Code line-art icon (matching the reference poster's bottom-left icon) */
const DressLineIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M9 3.5 L12 6.5 L15 3.5 M9 3.5 L8 8.5 L16 8.5 L15 3.5 M8 8.5 L9.5 11.5 L14.5 11.5 L16 8.5 M9.5 11.5 L5.5 20.5 L18.5 20.5 L14.5 11.5"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Minimalist Gift Box line-art icon (matching the reference poster's bottom-center icon) */
const GiftLineIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="4" y="9" width="16" height="3.5" rx="0.6" stroke="currentColor" strokeWidth="1.25" />
    <path d="M5.5 12.5 V20 H18.5 V12.5 M12 9 V20" stroke="currentColor" strokeWidth="1.25" />
    <path
      d="M12 9 C10.4 9 8.2 7.8 8.2 6.2 C8.2 5 9.2 4.3 10.3 4.8 C11.3 5.2 12 7 12 9 Z M12 9 C13.6 9 15.8 7.8 15.8 6.2 C15.8 5 14.8 4.3 13.7 4.8 C12.7 5.2 12 7 12 9 Z"
      stroke="currentColor"
      strokeWidth="1.2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** Minimalist RSVP Checkbox line-art icon (matching the reference poster's bottom-right icon) */
const RsvpCheckLineIcon: React.FC<{ className?: string }> = ({ className = 'h-5 w-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
    <rect x="4.5" y="4.5" width="15" height="15" rx="2" stroke="currentColor" strokeWidth="1.25" />
    <path
      d="M8.5 12.2 L11 14.7 L16 9.5"
      stroke="currentColor"
      strokeWidth="1.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/** One-shot IntersectionObserver reveal (pure GPU transform & opacity) */
const SunlitReveal: React.FC<{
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
        rootMargin: '0px 0px -32px 0px',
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
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 18px, 0)',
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
    days: Math.floor(diff / 86_400_000),
    hours: Math.floor((diff % 86_400_000) / 3_600_000),
    minutes: Math.floor((diff % 3_600_000) / 60_000),
    seconds: Math.floor((diff % 60_000) / 1000),
    isPast: false,
  };
}

function parseDateParts(iso: string, fallbackDisplayDate?: string) {
  const fromDisplay = parseVietnameseDateToYmd(fallbackDisplayDate);
  const parsed = extractYmdHmFromIso(iso, fromDisplay || '2026-10-24', '16:30');
  const { year, month, day, weekdayUpper } = parsed;

  const firstDay = new Date(year, month - 1, 1);
  const leadingBlanks = (firstDay.getDay() + 6) % 7; // Monday = 0
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);

  return {
    year,
    month,
    day,
    dayPadded: String(day).padStart(2, '0'),
    monthLabel: `THÁNG ${String(month).padStart(2, '0')}`,
    weekday: weekdayUpper,
    cells,
  };
}

export const SunlitGardenGazeboView: React.FC<SunlitGardenGazeboViewProps> = ({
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

  const isEditing = Boolean(
    isPreview && (blockControls?.enabled || canvasOverlay?.interactive || subElementControls?.enabled)
  );
  const cardRootRef = useRef<HTMLDivElement | null>(null);
  const dressCodeSectionRef = useRef<HTMLDivElement | null>(null);
  const rsvpSectionRef = useRef<HTMLDivElement | null>(null);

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

  const autoTextSyncKey = `sunlit-gazebo|${card.slug}|${card.groom.fullName}|${card.groom.shortName}|${card.bride.fullName}|${card.bride.shortName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // Envelope / Sunlit Vellum Veil state (0px desktop jolt!)
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;
  const [veilPhase, setVeilPhase] = useState<'sealed' | 'opening' | 'dissolve' | 'open'>(
    isPreview ? 'open' : 'sealed'
  );
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      setVeilPhase('open');
    } else {
      clearOpenTimers();
      setVeilPhase('sealed');
    }
  }, [isOpen, clearOpenTimers]);

  // Replay veil opening when Studio triggers animationReplayNonce
  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      setVeilPhase('sealed');
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearOpenTimers]);

  // Lock background wheel/touch scrolling while sealed on desktop WITHOUT toggling overflow/scrollbar
  useEffect(() => {
    if (isOpen || isMobileFrame || typeof window === 'undefined') return;
    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventKeyScroll = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        const target = e.target as HTMLElement | null;
        if (
          target &&
          (target.tagName === 'INPUT' ||
            target.tagName === 'TEXTAREA' ||
            ((e.key === ' ' || e.key === 'Space') &&
              target.closest('button, a, [role="button"], select')))
        ) {
          return;
        }
        e.preventDefault();
      }
    };
    window.addEventListener('wheel', preventScroll, { passive: false });
    window.addEventListener('touchmove', preventScroll, { passive: false });
    window.addEventListener('keydown', preventKeyScroll, { passive: false });
    return () => {
      window.removeEventListener('wheel', preventScroll);
      window.removeEventListener('touchmove', preventScroll);
      window.removeEventListener('keydown', preventKeyScroll);
    };
  }, [isOpen, isMobileFrame]);

  // Load selected Google Fonts
  const customScriptFontId = card.customDesign?.scriptFontFamily || card.customDesign?.fontFamily;
  const customBodyFontId = card.customDesign?.bodyFontFamily;
  useEffect(() => {
    ensureCardFontLoaded(customScriptFontId);
    ensureCardFontLoaded(customBodyFontId);
  }, [customScriptFontId, customBodyFontId]);

  const resolvedScriptFont =
    resolveCardFontCss(customScriptFontId) ||
    '"Dancing Script", "Great Vibes", "Playfair Display", cursive';
  const resolvedHeadingFont =
    resolveCardFontCss(customBodyFontId) ||
    '"Cormorant Garamond", "Playfair Display", Georgia, serif';
  const resolvedBodyFont = '"Be Vietnam Pro", system-ui, -apple-system, sans-serif';
  const fontSizeScale = card.customDesign?.fontSizeScale ?? 1;

  // Countdown ticker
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

  // Music sync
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
      if (!isPreview) {
        musicPlayer.stop();
      }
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

  // Sync live wishes & feedback
  useEffect(() => {
    if (!isPreview) {
      void syncCardFeedback(card.slug);
    }
  }, [card.slug, isPreview, syncCardFeedback]);

  // Modals & Lightbox (QR stays gracefully hidden inside the sealed blessing letter until tapped)
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Auto-scroll
  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 900,
  });

  const effectiveGuestName =
    (guestName || '').trim() ||
    (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');

  // RSVP & Guestbook state
  const [rsvpName, setRsvpName] = useState(effectiveGuestName);
  const seededGuestRef = useRef(effectiveGuestName);
  useEffect(() => {
    if (effectiveGuestName && effectiveGuestName !== seededGuestRef.current) {
      seededGuestRef.current = effectiveGuestName;
      setRsvpName((prev) => (prev.trim() ? prev : effectiveGuestName));
    }
  }, [effectiveGuestName]);
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpWish, setRsvpWish] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpDone, setRsvpDone] = useState(false);
  const hasSubmittedRsvpRef = useRef(false);
  const lastSubmitAtRef = useRef(0);

  const wishes = getWishesBySlug(card.slug);
  const dateParts = useMemo(
    () => parseDateParts(card.targetIsoDate, card.weddingDateDisplay),
    [card.targetIsoDate, card.weddingDateDisplay]
  );
  const timelineItems = useMemo(
    () => (card.timeline && card.timeline.length > 0 ? card.timeline : DEFAULT_WEDDING_TIMELINE),
    [card.timeline]
  );

  const heroPhoto = card.heroPhotoUrl?.trim() || DEFAULT_HERO_PHOTO;
  const galleryPhotos = useMemo(() => {
    const base = Array.isArray(card.gallery) ? card.gallery.filter(Boolean) : [];
    return base.length > 0 ? base : [heroPhoto];
  }, [card.gallery, heroPhoto]);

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

  const primaryEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
  const isDemo = isCatalogDemoCard(card, undefined, isPreview);
  const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || (isDemo ? 'Gia Huy' : 'Chú Rể');
  const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || (isDemo ? 'Bảo Ngọc' : 'Cô Dâu');
  const timeDisplayFormatted = formatViTimeLabel(
    card.weddingTimeDisplay || primaryEvent?.time || '16:30',
    'h-upper'
  );

  const hiddenSections = useMemo(
    () => new Set<CardSectionKey>(card.customDesign?.hiddenSections || []),
    [card.customDesign?.hiddenSections]
  );

  const dressCodeSwatches = useMemo(() => {
    const customColors = card.customDesign?.vipDressCode?.colors;
    if (Array.isArray(customColors) && customColors.length > 0) {
      return customColors.map((hex, i) => ({
        label: `Tông ${i + 1}`,
        hex,
      }));
    }
    return DEFAULT_DRESS_CODE_SWATCHES;
  }, [card.customDesign?.vipDressCode?.colors]);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(next);
      }
      onEnvelopeOpenChange?.(next);
    },
    [envelopeOpenExternal, onEnvelopeOpenChange]
  );

  const handleOpenVeil = useCallback(() => {
    if (veilPhase !== 'sealed' || isOpen) return;
    clearOpenTimers();

    // Synchronous user-gesture music start (iOS Safari / Android Chrome autoplay compliance)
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
      setVeilPhase('dissolve');
      const tReduced = window.setTimeout(() => {
        setVeilPhase('open');
        setOpenState(true);
      }, 220);
      openTimersRef.current = [tReduced];
      return;
    }

    setVeilPhase('opening');
    const tDissolve = window.setTimeout(() => {
      setVeilPhase('dissolve');
    }, 1520);
    const tDone = window.setTimeout(() => {
      setVeilPhase('open');
      setOpenState(true);
    }, 2380);
    openTimersRef.current = [tDissolve, tDone];
  }, [
    veilPhase,
    isOpen,
    clearOpenTimers,
    isPreview,
    card.music?.enabled,
    musicSpec,
    isMobileFrame,
    scrollContainerRef,
    reducedMotion,
    setOpenState,
  ]);

  const handleReplayVeil = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      clearOpenTimers();
      setVeilPhase('sealed');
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

  const scrollToRef = (targetRef: React.RefObject<HTMLDivElement | null>) => {
    targetRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('Vui lòng nhập họ tên của bạn nhé.');
      return;
    }
    if (Date.now() - lastSubmitAtRef.current < 5000) {
      setRsvpError('Bạn vừa gửi xong, vui lòng đợi vài giây nếu muốn gửi tiếp.');
      return;
    }
    const cleanWish = rsvpWish.trim();
    if (hasSubmittedRsvpRef.current && !cleanWish) {
      setRsvpError('Vui lòng viết thêm lời chúc bạn muốn gửi!');
      return;
    }

    setRsvpSubmitting(true);
    setRsvpError(null);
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
          relationship: rsvpSide === 'groom' ? 'Khách Nhà Trai' : 'Khách Nhà Gái',
          message: cleanWish,
        });
      }
      lastSubmitAtRef.current = Date.now();
      setRsvpDone(true);
      setRsvpWish('');
    } catch (err) {
      setRsvpError(
        err instanceof Error
          ? err.message
          : 'Không thể gửi lúc này, bạn vui lòng thử lại sau nhé.'
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const isVeilOpening = veilPhase === 'opening' || veilPhase === 'dissolve';
  const isVeilDissolving = veilPhase === 'dissolve';

  const calendarPayload = useMemo(
    () => ({
      title: `Lễ Thành Hôn ${groomShort} & ${brideShort}`,
      targetIsoDate: card.targetIsoDate,
      eventTime: primaryEvent?.time || card.weddingTimeDisplay,
      venueName: primaryEvent?.venueName || 'Villa Giardino',
      address: primaryEvent?.address || '',
    }),
    [groomShort, brideShort, card.targetIsoDate, card.weddingTimeDisplay, primaryEvent]
  );

  const SECTION_LABELS: Record<CardSectionKey, string> = {
    couple: 'Gia đình hai bên',
    countdown: 'Lịch & Đếm ngược',
    story: 'Chuyện tình yêu',
    events: 'Chương trình hôn lễ',
    gallery: 'Album ảnh cưới',
    rsvp: 'Xác nhận & Lời chúc',
    gift: 'Hộp mừng cưới',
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

  return (
    <div
      style={{
        fontFamily: resolvedBodyFont,
        ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
      }}
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-[#FAF6EF]'
            : 'min-h-full bg-[#FAF6EF]'
          : 'min-h-[100dvh] bg-[#EAE3D7] sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN SUNLIT IVORY EDITORIAL COLUMN (ALWAYS stable natural height on desktop = 0px jolt!) */}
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
          backgroundColor: '#FAF6EF',
          backgroundImage: SUNLIT_PAPER_GRAIN_URI,
          color: '#463628',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[28px] sm:shadow-[0_32px_90px_-24px_rgba(72,54,36,0.28)] sm:ring-1 sm:ring-[#DFD3C1]'
        }`}
      >
        {/* Studio Direct Text Edit Layer (invisible for guests) */}
        <UniversalTextEditLayer
          rootRef={cardRootRef}
          controls={
            isOpen && isEditing
              ? resolvedSubControls
              : { ...resolvedSubControls, enabled: false }
          }
          syncKey={autoTextSyncKey}
        />

        {/* ========================================================================
            PHA 0: VIEWPORT-LOCKED SUNLIT IVORY VELLUM VEIL OPENING (0px DESKTOP JOLT!)
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex h-[100dvh] items-stretch justify-center overflow-hidden pb-[env(safe-area-inset-bottom)] sm:h-auto sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: veilPhase !== 'sealed' ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Màn mở thiệp Vườn Hồng Nắng Mai"
              style={{
                opacity: isVeilDissolving ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 200ms ease-out'
                  : 'opacity 820ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full items-center justify-center overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-t-[28px] sm:shadow-[0_32px_90px_-24px_rgba(72,54,36,0.28)] sm:ring-1 sm:ring-[#DFD3C1]'
              }`}
            >
              {/* Twin Frosted Sunlit Ivory Vellum Curtains Gliding Softly Apart */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(108deg, rgba(252,249,243,0.97) 0%, rgba(246,238,225,0.95) 100%)',
                  transform: isVeilOpening ? 'translate3d(-102%, 0, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'transform 1480ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[calc(50%+1px)] border-r border-[#C8B296]/45"
              >
                <div className="absolute inset-y-4 left-4 right-0 border-y border-l border-[#BDA588]/45" />
              </div>

              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(252deg, rgba(252,249,243,0.97) 0%, rgba(246,238,225,0.95) 100%)',
                  transform: isVeilOpening ? 'translate3d(102%, 0, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'transform 1480ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[calc(50%+1px)] border-l border-[#C8B296]/45"
              >
                <div className="absolute inset-y-4 left-0 right-4 border-y border-r border-[#BDA588]/45" />
              </div>

              {/* Warm Golden-Hour Sunbeam Bloom (Pure GPU Scale + Opacity) */}
              <div
                aria-hidden="true"
                style={{
                  width: '340px',
                  height: '340px',
                  background:
                    'radial-gradient(circle, rgba(255,250,238,0.9) 0%, rgba(235,212,179,0.28) 46%, transparent 72%)',
                  opacity: isVeilOpening ? 0.85 : 0,
                  transform: isVeilOpening ? 'scale(1.28)' : 'scale(0.6)',
                  transition: 'opacity 900ms ease-out, transform 1200ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-20 rounded-full"
              />

              {/* 10 Whisper-Light Ivory-Blush Rose Petals Drifting Gently Outward */}
              {isVeilOpening && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center"
                >
                  {GARDEN_OPENING_PETALS.map((petal, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: `${petal.size}px`,
                        height: `${Math.round(petal.size * 0.62)}px`,
                        backgroundColor: petal.color,
                        borderRadius: '72% 14% 72% 14%',
                        boxShadow: '0 2px 6px rgba(96,74,50,0.12)',
                        animation: `sunlitPetalFloat 1450ms cubic-bezier(0.22, 1, 0.36, 1) ${petal.delay}s forwards`,
                        ['--px' as string]: `${petal.x}px`,
                        ['--py' as string]: `${petal.y}px`,
                        ['--pr' as string]: `${petal.rotate}deg`,
                        willChange: 'transform, opacity',
                      }}
                      className="absolute opacity-0"
                    />
                  ))}
                </div>
              )}

              {/* Center Vellum Invitation Emblem & Open Trigger */}
              <div
                style={{
                  opacity: isVeilOpening ? 0 : 1,
                  transform: isVeilOpening ? 'translate3d(0, -14px, 0) scale(0.96)' : 'translate3d(0, 0, 0) scale(1)',
                  transition: 'opacity 560ms cubic-bezier(0.22, 1, 0.36, 1), transform 620ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="relative z-40 flex max-w-[330px] flex-col items-center px-6 text-center"
              >
                <TwinLineHearts className="h-9 w-14 opacity-90" />

                {effectiveGuestName && (
                  <p className="mt-3 rounded-full border border-[#D4C2AB] bg-[#FFFDF9]/90 px-4 py-1 text-[10.5px] font-medium tracking-[0.14em] text-[#6A543E]">
                    Kính mời: <strong className="font-semibold text-[#463628]">{effectiveGuestName}</strong>
                  </p>
                )}

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-4 text-[11px] font-medium uppercase tracking-[0.22em] text-[#6E5B48]"
                >
                  Với tất cả tình yêu &amp; niềm hạnh phúc
                </p>
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1.5 text-[15px] font-semibold uppercase tracking-[0.34em] text-[#4A3828]"
                >
                  LỄ THÀNH HÔN
                </p>

                <div
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-4 text-[clamp(28px,8vw,42px)] leading-[1.15] text-[#4E3926]"
                >
                  <SmartCoupleNames
                    left={groomShort}
                    sep={<TinyLineHeart className="inline-block h-4 w-4 align-middle text-[#8B6F50]" />}
                    sepText="♡"
                    right={brideShort}
                  />
                </div>

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-2.5 text-xs font-medium tracking-[0.26em] text-[#7A644E]"
                >
                  {dateParts.dayPadded} • {String(dateParts.month).padStart(2, '0')} • {dateParts.year}
                </p>

                <button
                  type="button"
                  onClick={handleOpenVeil}
                  aria-label="Mở thiệp cưới"
                  className="group mt-7 inline-flex min-h-[46px] cursor-pointer items-center gap-2.5 rounded-full border border-[#B99E7D] bg-[#FFFDF9]/95 px-7 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#4E3A28] shadow-[0_12px_30px_-10px_rgba(92,70,46,0.28)] transition duration-300 hover:-translate-y-0.5 hover:border-[#8F7252] hover:bg-white active:scale-[0.98]"
                >
                  <TinyLineHeart className="h-3.5 w-3.5 text-[#9C7D5B] transition-transform duration-300 group-hover:scale-110" />
                  <span>Chạm Mở Thiệp</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN INVITATION BODY (PRE-MOUNTED UNDERNEATH FOR 0ms ZERO-JOLT HANDOFF)
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — HERO POSTER (SUNLIT GARDEN GAZEBO EDITORIAL)
              Tái hiện trung thực bố cục ảnh tham khảo: khung viền kép mảnh,
              đôi trái tim nét mảnh, tiêu đề serif thoáng, tên chữ ký viết tay,
              chân dung vườn hồng nắng mai, bảng 3 cột Ngày / Giờ-Địa điểm / Lời mời
              và thanh 3 biểu tượng tương tác (Trang phục • Mừng cưới • Xác nhận).
             -------------------------------------------------------------------- */}
          <section className="relative flex min-h-[760px] w-full flex-col justify-between overflow-hidden sm:min-h-[790px]">
            {/* Full-Bleed Sunlit Garden Gazebo Portrait */}
            <div
              data-image-asset="hero"
              onClick={isEditing ? () => onSelectImageAsset?.('hero') : undefined}
              className={`absolute inset-0 z-0 ${isEditing ? 'cursor-pointer' : ''}`}
            >
              <img
                src={heroPhoto}
                alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                style={{
                  objectPosition: card.customDesign?.heroImageFocalPoint
                    ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                    : '50% 30%',
                }}
                className="h-full w-full object-cover"
              />
              {/* Soft Top Sunlit Ivory Mist Veil for Crisp Dark-Bronze Calligraphy Legibility */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(250,246,239,0.92) 0%, rgba(250,246,239,0.78) 20%, rgba(250,246,239,0.34) 38%, rgba(250,246,239,0) 52%)',
                }}
                className="pointer-events-none absolute inset-x-0 top-0 h-[44%]"
              />
              {/* Soft Bottom Ivory Mist Veil for Crisp 3-Column Date/Venue & 3-Icon Footer Legibility */}
              <div
                aria-hidden="true"
                style={{
                  background:
                    'linear-gradient(0deg, #FAF6EF 0%, rgba(250,246,239,0.97) 34%, rgba(250,246,239,0.88) 58%, rgba(250,246,239,0.44) 78%, rgba(250,246,239,0) 94%)',
                }}
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[42%]"
              />
            </div>

            {/* Subtle Editorial Double Hairline Perimeter Frame */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3 z-10 border border-[#9B8366]/40"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-[16px] z-10 border border-[#C6B196]/30"
            />

            {/* Optional Studio Hero Photo Replace Pill */}
            {isEditing && onSelectImageAsset && (
              <button
                type="button"
                onClick={() => onSelectImageAsset('hero')}
                className="absolute right-5 top-5 z-30 inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C9B395] bg-[#FFFDF9]/92 px-3 py-1.5 text-[10.5px] font-semibold text-[#4B3928] shadow-sm transition hover:bg-white"
              >
                <Camera className="h-3.5 w-3.5 text-[#8E7151]" />
                <span>Đổi ảnh bìa</span>
              </button>
            )}

            {/* Studio Freeform Canvas Elements Layer (renders in Studio AND live published cards) */}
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

            {/* TOP EDITORIAL TYPOGRAPHY BLOCK */}
            <div className="relative z-20 flex flex-col items-center px-6 pt-7 text-center">
              <TwinLineHearts className="h-7 w-11 text-[#6C553E]" />

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-2.5 max-w-[300px] text-[10.5px] font-medium uppercase leading-[1.55] tracking-[0.18em] text-[#5C4A38]"
              >
                Với tất cả tình yêu và niềm hạnh phúc,
                <br />
                trân trọng kính mời bạn đến chung vui
              </p>

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-2 text-[14px] font-semibold uppercase tracking-[0.34em] text-[#453425]"
              >
                LỄ THÀNH HÔN
              </p>

              {/* Signature Slender Bronze Calligraphy Couple Names */}
              <h1
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-1.5 px-2 text-[clamp(28px,8vw,46px)] font-normal leading-[1.12] text-[#4D3825]"
              >
                <SmartCoupleNames
                  left={groomShort}
                  sep={<TinyLineHeart className="inline-block h-4 w-4 align-middle text-[#7D6247]" />}
                  sepText="♡"
                  right={brideShort}
                />
              </h1>

              {effectiveGuestName && (
                <p className="mt-2 rounded-full border border-[#D4C2AB]/85 bg-[#FFFDF9]/88 px-4 py-1 text-[10.5px] font-medium tracking-[0.14em] text-[#6A543E] shadow-xs backdrop-blur-xs">
                  Trân trọng kính mời:{' '}
                  <strong className="font-semibold text-[#463628]">{effectiveGuestName}</strong>
                </p>
              )}
            </div>

            {/* Open Breathing Window Over the Sunlit Couple Portrait */}
            <div className="relative z-10 min-h-[290px] flex-1" />

            {/* BOTTOM 3-COLUMN INFO STRIP + 3-ICON ACTION BAR */}
            <div className="relative z-20 px-5 pb-6 pt-4">
              {/* 3-Column Editorial Strip separated by delicate vertical hairlines */}
              <div className="grid grid-cols-[1fr_1.35fr_1fr] items-center text-center">
                {/* Col 1: Date Stack */}
                <div
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="flex flex-col items-center px-1.5 text-[#4E3B2B]"
                >
                  <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#6B5642]">
                    {dateParts.weekday}
                  </span>
                  <span className="my-0.5 text-[42px] font-medium leading-[0.92] tracking-tight text-[#4A3625]">
                    {dateParts.dayPadded}
                  </span>
                  <span className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6B5642]">
                    {dateParts.monthLabel}
                  </span>
                  <span className="text-[12px] font-medium tracking-[0.22em] text-[#6B5642]">
                    {dateParts.year}
                  </span>
                </div>

                {/* Col 2: Time & Venue (Left + Right Hairline Borders) */}
                <div
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="flex flex-col items-center border-x border-[#967E63]/55 px-2.5 py-1 text-[#4E3B2B]"
                >
                  <span className="text-[12px] font-semibold uppercase tracking-[0.2em] text-[#4A3625]">
                    LÚC {timeDisplayFormatted}
                  </span>
                  <div className="my-1.5 flex w-full max-w-[112px] items-center gap-1.5 text-[#8A7055]">
                    <span className="h-[1px] flex-1 bg-[#9E876C]/60" />
                    <TinyLineHeart className="h-2.5 w-2.5 shrink-0" />
                    <span className="h-[1px] flex-1 bg-[#9E876C]/60" />
                  </div>
                  <p className="text-[11px] font-semibold uppercase leading-[1.35] tracking-[0.12em] text-[#473524]">
                    {primaryEvent?.venueName || 'Villa Giardino'}
                  </p>
                  <p className="mt-0.5 line-clamp-2 text-[9.5px] font-medium leading-[1.4] tracking-[0.06em] text-[#6A5745]">
                    {primaryEvent?.address || '28 Thảo Điền, TP. Thủ Đức, TP. HCM'}
                  </p>
                </div>

                {/* Col 3: Warm Handwritten Note */}
                <div className="flex flex-col items-center justify-center px-1.5 text-[#54402E]">
                  <p
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-[16px] leading-[1.28] text-[#523E2C]"
                  >
                    Sự hiện diện của bạn sẽ làm ngày vui thêm trọn vẹn!
                  </p>
                  <TinyLineHeart className="mt-1 h-3 w-3 text-[#82694E]" />
                </div>
              </div>

              {/* Bottom 3-Icon Quick Action Bar (Dotted Vertical Dividers — matching reference!) */}
              <div className="mt-5 grid grid-cols-3 border-t border-[#C4B097]/50 pt-3.5">
                <button
                  type="button"
                  onClick={() => scrollToRef(dressCodeSectionRef)}
                  className="group flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 px-1 text-left text-[#554230] transition hover:text-[#2F2115]"
                >
                  <DressLineIcon className="h-[18px] w-[18px] shrink-0 text-[#7A634A] transition-transform group-hover:scale-105" />
                  <span
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[9.5px] font-semibold uppercase leading-[1.25] tracking-[0.12em]"
                  >
                    Trang phục
                    <br />
                    <span className="font-normal text-[#7B6650]">Lịch sự</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="group flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 border-x border-dashed border-[#B7A187]/75 px-1 text-left text-[#554230] transition hover:text-[#2F2115]"
                >
                  <GiftLineIcon className="h-[18px] w-[18px] shrink-0 text-[#7A634A] transition-transform group-hover:scale-105" />
                  <span
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[9.5px] font-semibold uppercase leading-[1.25] tracking-[0.12em]"
                  >
                    Mừng cưới
                    <br />
                    <span className="font-normal text-[#7B6650]">Gửi tâm ý</span>
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToRef(rsvpSectionRef)}
                  className="group flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 px-1 text-left text-[#554230] transition hover:text-[#2F2115]"
                >
                  <RsvpCheckLineIcon className="h-[18px] w-[18px] shrink-0 text-[#7A634A] transition-transform group-hover:scale-105" />
                  <span
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[9.5px] font-semibold uppercase leading-[1.25] tracking-[0.12em]"
                  >
                    Xác nhận
                    <br />
                    <span className="font-normal text-[#7B6650]">Tham dự</span>
                  </span>
                </button>
              </div>
            </div>
          </section>

          {/* Subtle Ornamental Hairline Divider */}
          <div className="flex items-center justify-center gap-3 px-8 py-2 text-[#A78F72]">
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#CBB89E] to-transparent" />
            <TwinLineHearts className="h-5 w-8 opacity-75" />
            <span className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-[#CBB89E] to-transparent" />
          </div>

          {/* --------------------------------------------------------------------
              KHỐI 2 — GIA ĐÌNH HAI BÊN & CÔ DÂU CHÚ RỂ
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <SunlitReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7">
                <div className="relative rounded-[20px] border border-[#DDD0BD] bg-[#FFFDF9]/92 px-5 py-7 text-center shadow-[0_14px_40px_-24px_rgba(78,58,36,0.22)]">
                  <div className="pointer-events-none absolute inset-2 rounded-[15px] border border-[#E9DEC9]" />

                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8E7458]"
                  >
                    Trân Trọng Báo Tin
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1.5 text-[24px] font-semibold text-[#453425]"
                  >
                    Gia Đình Hai Bên
                  </h2>

                  {/* 2 Balanced Columns for Groom & Bride Parents */}
                  <div className="mt-6 grid grid-cols-2 gap-3 border-y border-[#E7DCCB] py-5">
                    <div className="flex flex-col items-center px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A7E5E]">
                        Nhà Trai
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-balance text-[clamp(12px,3.3vw,14px)] font-semibold leading-snug text-[#453425]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-balance text-[clamp(12px,3.3vw,14px)] font-semibold leading-snug text-[#453425]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#7A6754]">
                        {card.groom.familyAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-center border-l border-[#E7DCCB] px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A7E5E]">
                        Nhà Gái
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-balance text-[clamp(12px,3.3vw,14px)] font-semibold leading-snug text-[#453425]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-balance text-[clamp(12px,3.3vw,14px)] font-semibold leading-snug text-[#453425]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#7A6754]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Arched Portraits of Groom & Bride */}
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[12px] border border-[#D8C7AF] bg-[#F2EBE0] p-1 ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.groom.avatarUrl || heroPhoto}
                          alt={card.groom.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-t-[999px] rounded-b-[9px] object-cover object-top"
                        />
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A7E5E]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[24px] leading-tight text-[#4A3625]"
                      >
                        {card.groom.fullName}
                      </p>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[12px] border border-[#D8C7AF] bg-[#F2EBE0] p-1 ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.bride.avatarUrl || heroPhoto}
                          alt={card.bride.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-t-[999px] rounded-b-[9px] object-cover object-top"
                        />
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#9A7E5E]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[24px] leading-tight text-[#4A3625]"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </SunlitReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH THÁNG CƯỚI & ĐẾM NGƯỢC
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <SunlitReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8E7458]"
                >
                  Save The Date
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[34px] leading-tight text-[#4A3625]"
                >
                  Ngày Chung Đôi
                </h2>
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1 text-[14px] font-medium text-[#6C5744]"
                >
                  {card.weddingDateDisplay}
                </p>
                {card.lunarDateDisplay && (
                  <p className="mt-0.5 text-[11.5px] italic text-[#8B755E]">
                    ({card.lunarDateDisplay})
                  </p>
                )}

                {/* Minimalist Editorial Month Calendar */}
                <div className="mt-5 rounded-[18px] border border-[#DDD0BD] bg-[#FFFDF9]/92 px-4 py-5 shadow-[0_12px_32px_-22px_rgba(78,58,36,0.2)]">
                  <div className="flex items-center justify-between border-b border-[#EAE0D0] pb-3">
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-sm font-semibold uppercase tracking-[0.22em] text-[#4E3B2B]"
                    >
                      {dateParts.monthLabel}
                    </span>
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-sm font-medium tracking-[0.22em] text-[#8D7358]"
                    >
                      {dateParts.year}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-7 gap-1 text-[10.5px] font-semibold text-[#8E765E]">
                    {WEEKDAYS_VI.map((wd) => (
                      <div key={wd} className="py-1">
                        {wd}
                      </div>
                    ))}
                  </div>

                  <div className="mt-1 grid grid-cols-7 gap-y-1.5 text-[12.5px]">
                    {dateParts.cells.map((dayNum, idx) => {
                      const isWeddingDay = dayNum === dateParts.day;
                      if (!dayNum) return <div key={`blank-${idx}`} />;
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
                            isWeddingDay
                              ? 'bg-[#8E7151] font-semibold text-[#FFFDF9] shadow-[0_6px_16px_-4px_rgba(124,95,62,0.5)]'
                              : isEditing && onCalendarDateChange
                                ? 'cursor-pointer text-[#5B4837] hover:bg-[#F2E8DA]'
                                : 'cursor-default text-[#5B4837]'
                          }`}
                        >
                          <span>{dayNum}</span>
                          {isWeddingDay && (
                            <Heart className="absolute -right-1 -top-1 h-3 w-3 fill-[#C9A479] text-[#FFFDF9]" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4-Unit Countdown Bar */}
                <div className="mt-5 grid grid-cols-4 gap-2.5">
                  {[
                    { value: countdown.days, label: 'Ngày' },
                    { value: countdown.hours, label: 'Giờ' },
                    { value: countdown.minutes, label: 'Phút' },
                    { value: countdown.seconds, label: 'Giây' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[14px] border border-[#DDD0BD] bg-[#FFFDF9] py-3 shadow-xs"
                    >
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[26px] font-semibold leading-none text-[#4A3625]"
                      >
                        {String(item.value).padStart(2, '0')}
                      </p>
                      <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#8A7259]">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Add to Calendar Actions */}
                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={buildGoogleCalendarUrl(calendarPayload)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#CBB89E] bg-[#FFFDF9] px-4 py-2 text-[11.5px] font-medium text-[#4F3C2B] transition hover:border-[#9B7F5E] hover:bg-white"
                  >
                    <CalendarPlus className="h-3.5 w-3.5 text-[#8E7151]" />
                    <span>Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(calendarPayload)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#CBB89E] bg-[#FFFDF9] px-4 py-2 text-[11.5px] font-medium text-[#4F3C2B] transition hover:border-[#9B7F5E] hover:bg-white"
                  >
                    <Download className="h-3.5 w-3.5 text-[#8E7151]" />
                    <span>Tải lịch (.ics)</span>
                  </button>
                </div>
              </section>
            </SunlitReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH DƯỚI VÒM HOA (STORY & TIMELINE)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <SunlitReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="rounded-[20px] border border-[#DDD0BD] bg-[#FFFDF9]/92 px-5 py-7 shadow-[0_12px_34px_-22px_rgba(78,58,36,0.2)]">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8E7458]"
                    >
                      Our Love Story
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#4A3625]"
                    >
                      {card.loveStoryTitle || 'Chuyện Tình Của Chúng Mình'}
                    </h2>
                    <p className="mt-3 text-[13px] leading-[1.8] text-[#5E4C3B]">
                      {card.loveStoryText}
                    </p>
                  </div>

                  {/* Slender Vertical Bronze Timeline */}
                  {timelineItems.length > 0 && (
                    <div className="relative mt-6 space-y-5 border-l border-[#D5C3AA] pl-5">
                      {timelineItems.map((item, idx) => (
                        <div key={item.id || idx} className="relative">
                          <span className="absolute -left-[25px] top-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full border border-[#8E7151] bg-[#FAF6EF]" />
                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A7E5E]"
                          >
                            {item.time}
                          </p>
                          <h3
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="mt-0.5 text-[16px] font-semibold text-[#453425]"
                          >
                            {item.title}
                          </h3>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </SunlitReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 5 — LỊCH TRÌNH HÔN LỄ & CHỈ ĐƯỜNG GOOGLE MAPS
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <SunlitReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8E7458]"
                  >
                    Wedding Events
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#4A3625]"
                  >
                    Chương Trình Hôn Lễ
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  {(card.events || []).map((ev, idx) => {
                    const safeMapUrl = sanitizeExternalUrlOrEmpty(ev.mapUrl);
                    return (
                      <div
                        key={ev.id || idx}
                        className="rounded-[18px] border border-[#DDD0BD] bg-[#FFFDF9] p-5 text-center shadow-xs"
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[18px] font-semibold uppercase tracking-[0.14em] text-[#4A3625]"
                        >
                          {ev.title}
                        </p>

                        <div className="mt-2.5 flex items-center justify-center gap-2 text-[12.5px] font-medium text-[#7C6349]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{ev.time}</span>
                          <span>•</span>
                          <span>{ev.date}</span>
                        </div>

                        {ev.lunarDate && (
                          <p className="mt-0.5 text-[11px] italic text-[#8D7760]">
                            ({ev.lunarDate})
                          </p>
                        )}

                        <div className="mx-auto my-3 h-[1px] w-16 bg-[#D9C8B2]" />

                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[15px] font-semibold text-[#453425]"
                        >
                          {ev.venueName}
                        </p>
                        <p className="mt-1 text-[12px] leading-relaxed text-[#6F5C4A]">
                          {ev.address}
                        </p>

                        {safeMapUrl && (
                          <a
                            href={safeMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#B99E7D] bg-[#FAF6EF] px-5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#4E3B2A] transition hover:border-[#8D6F4E] hover:bg-[#F3EADB]"
                          >
                            <MapPin className="h-3.5 w-3.5 text-[#8E7151]" />
                            <span>Xem Chỉ Đường</span>
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </SunlitReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 6 — GỢI Ý TRANG PHỤC (DRESS CODE — LIÊN KẾT NÚT TRÊN BÌA POSTER)
             -------------------------------------------------------------------- */}
          <div ref={dressCodeSectionRef}>
            <SunlitReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-5">
                <div className="rounded-[20px] border border-[#DDD0BD] bg-[#FFFDF9]/92 px-5 py-6 text-center shadow-xs">
                  <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full border border-[#DECDB6] bg-[#FAF6EF] text-[#7D6348]">
                    <DressLineIcon className="h-5 w-5" />
                  </div>
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8E7458]"
                  >
                    Dress Code
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[21px] font-semibold text-[#453425]"
                  >
                    {card.customDesign?.vipDressCode?.title || 'Gợi Ý Trang Phục Dự Tiệc'}
                  </h2>
                  <p className="mx-auto mt-2 max-w-[310px] text-[12.5px] leading-relaxed text-[#6E5B48]">
                    {card.customDesign?.vipDressCode?.note ||
                      'Sự hiện diện của bạn sẽ thêm phần đồng điệu trong những gam màu kem ngà, pastel nhẹ nhàng và thanh lịch.'}
                  </p>

                  <div className="mt-5 flex flex-wrap items-center justify-center gap-3.5">
                    {dressCodeSwatches.map((swatch, idx) => (
                      <div key={`${swatch.hex}-${idx}`} className="flex flex-col items-center gap-1.5">
                        <span
                          style={{ backgroundColor: swatch.hex }}
                          className="h-9 w-9 rounded-full border border-[#CBB89F] shadow-inner"
                        />
                        <span className="text-[10px] font-medium text-[#7A6754]">
                          {swatch.label}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </section>
            </SunlitReveal>
          </div>

          {/* --------------------------------------------------------------------
              KHỐI 7 — ALBUM ẢNH CƯỚI (SUNLIT EDITORIAL GALLERY + LIGHTBOX)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <SunlitReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8E7458]"
                  >
                    Our Moments
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#4A3625]"
                  >
                    Album Khoảnh Khắc
                  </h2>
                </div>

                {/* Portrait-Native Balanced Editorial Gallery (or custom WeddingGalleryCarousel from Studio) */}
                {hasCustomGalleryDesign ? (
                  <div className="mt-5">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-vuon-hong-nang-mai"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(card.themeId, 'vn-vuon-hong-nang-mai')}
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
                  (() => {
                    const hasLeadPortrait = galleryPhotos.length % 2 === 1;
                    const leadPhoto = hasLeadPortrait ? galleryPhotos[0] : null;
                    const gridPhotos = hasLeadPortrait ? galleryPhotos.slice(1) : galleryPhotos;
                    const getPhotoPosition = (photoUrl: string) => {
                      const f = card.customDesign?.galleryImageFocalPoints?.[photoUrl];
                      return f ? `${f.x}% ${f.y}%` : '50% 22%';
                    };
                    return (
                      <div className="mt-5 space-y-3">
                        {leadPhoto && (
                          <button
                            type="button"
                            data-image-asset="gallery:0"
                            data-studio-ignore="true"
                            onClick={() =>
                              isPreview && onSelectImageAsset
                                ? onSelectImageAsset('gallery:0')
                                : setLightboxIdx(0)
                            }
                            className="group relative block aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[18px] border border-[#DDD0BD] bg-[#F2EBE0] p-1.5 shadow-xs"
                          >
                            <img
                              src={leadPhoto}
                              alt="Ảnh cưới nổi bật"
                              loading="lazy"
                              style={{ objectPosition: getPhotoPosition(leadPhoto) }}
                              className="h-full w-full rounded-[13px] object-cover transition duration-500 group-hover:scale-[1.02]"
                            />
                          </button>
                        )}

                        {gridPhotos.length > 0 && (
                          <div className="grid grid-cols-2 gap-3">
                            {gridPhotos.map((url, offset) => {
                              const realIdx = hasLeadPortrait ? offset + 1 : offset;
                              return (
                                <button
                                  key={`${url}-${realIdx}`}
                                  type="button"
                                  data-image-asset={`gallery:${realIdx}`}
                                  data-studio-ignore="true"
                                  onClick={() =>
                                    isPreview && onSelectImageAsset
                                      ? onSelectImageAsset(`gallery:${realIdx}`)
                                      : setLightboxIdx(realIdx)
                                  }
                                  className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-[14px] border border-[#DDD0BD] bg-[#F2EBE0] p-1 shadow-xs"
                                >
                                  <img
                                    src={url}
                                    alt={`Khoảnh khắc cưới ${realIdx + 1}`}
                                    loading="lazy"
                                    style={{ objectPosition: getPhotoPosition(url) }}
                                    className="h-full w-full rounded-[10px] object-cover transition duration-500 group-hover:scale-[1.03]"
                                  />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()
                )}
              </section>
            </SunlitReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 8 — XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <div ref={rsvpSectionRef}>
              <SunlitReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
                <section className="px-5 py-6">
                  <div className="rounded-[20px] border border-[#DDD0BD] bg-[#FFFDF9] px-5 py-7 shadow-[0_14px_38px_-22px_rgba(78,58,36,0.2)]">
                    <div className="text-center">
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8E7458]"
                      >
                        Kindly Reply
                      </p>
                      <h2
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-1 text-[34px] leading-tight text-[#4A3625]"
                      >
                        Xác Nhận &amp; Lời Chúc
                      </h2>
                      <p className="mt-1.5 text-[12.5px] text-[#6E5B48]">
                        Rất mong nhận được xác nhận và lời chúc phúc từ bạn!
                      </p>
                    </div>

                    <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-3.5">
                      <input
                        type="text"
                        required
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Họ và tên của bạn *"
                        className="w-full rounded-xl border border-[#DFD2C0] bg-[#FAF6EF]/65 px-3.5 py-2.5 text-[13px] text-[#453425] placeholder:text-[#9C8975] focus:border-[#9E8160] focus:bg-white focus:outline-none"
                      />

                      <input
                        type="tel"
                        value={rsvpPhone}
                        onChange={(e) => setRsvpPhone(e.target.value)}
                        placeholder="Số điện thoại (không bắt buộc)"
                        className="w-full rounded-xl border border-[#DFD2C0] bg-[#FAF6EF]/65 px-3.5 py-2.5 text-[13px] text-[#453425] placeholder:text-[#9C8975] focus:border-[#9E8160] focus:bg-white focus:outline-none"
                      />

                      <div className="grid grid-cols-2 gap-2">
                        {(
                          [
                            { id: 'groom', label: 'Khách Nhà Trai' },
                            { id: 'bride', label: 'Khách Nhà Gái' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => setRsvpSide(opt.id)}
                            className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                              rsvpSide === opt.id
                                ? 'border-[#8E7151] bg-[#8E7151] text-[#FFFDF9]'
                                : 'border-[#DFD2C0] bg-[#FAF6EF]/60 text-[#5B4837] hover:bg-[#F3ECE0]'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('attending')}
                          className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                            rsvpStatus === 'attending'
                              ? 'border-[#586D52] bg-[#586D52] text-white'
                              : 'border-[#DFD2C0] bg-[#FAF6EF]/60 text-[#5B4837] hover:bg-[#F3ECE0]'
                          }`}
                        >
                          Sẽ đến chung vui
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('declined')}
                          className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                            rsvpStatus === 'declined'
                              ? 'border-[#8A6D57] bg-[#8A6D57] text-white'
                              : 'border-[#DFD2C0] bg-[#FAF6EF]/60 text-[#5B4837] hover:bg-[#F3ECE0]'
                          }`}
                        >
                          Tiếc quá, bận mất rồi
                        </button>
                      </div>

                      {rsvpStatus === 'attending' && (
                        <div className="flex items-center justify-between rounded-xl border border-[#DFD2C0] bg-[#FAF6EF]/55 px-3.5 py-2">
                          <span className="text-[12.5px] text-[#5B4837]">Số người tham dự</span>
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#D4C3AD] bg-white text-sm font-semibold text-[#4E3B2B]"
                            >
                              -
                            </button>
                            <span className="min-w-[24px] text-center text-sm font-semibold text-[#453425]">
                              {rsvpCount}
                            </span>
                            <button
                              type="button"
                              onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#D4C3AD] bg-white text-sm font-semibold text-[#4E3B2B]"
                            >
                              +
                            </button>
                          </div>
                        </div>
                      )}

                      <textarea
                        rows={3}
                        value={rsvpWish}
                        onChange={(e) => setRsvpWish(e.target.value)}
                        placeholder="Gửi lời chúc ngọt ngào đến cô dâu & chú rể..."
                        className="w-full resize-none rounded-xl border border-[#DFD2C0] bg-[#FAF6EF]/65 px-3.5 py-2.5 text-[13px] text-[#453425] placeholder:text-[#9C8975] focus:border-[#9E8160] focus:bg-white focus:outline-none"
                      />

                      {rsvpError && (
                        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                          {rsvpError}
                        </p>
                      )}

                      {rsvpDone && (
                        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          <span>Cảm ơn bạn đã gửi xác nhận &amp; lời chúc đến đôi uyên ương!</span>
                        </div>
                      )}

                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#6D563F] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-[#FFFDF9] shadow-[0_10px_24px_-10px_rgba(78,58,36,0.45)] transition hover:bg-[#5B4632] disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                      </button>
                    </form>

                    {/* Recent Guestbook Wishes */}
                    {wishes.length > 0 && (
                      <div className="mt-6 border-t border-[#EAE0D0] pt-5">
                        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#8E7458]">
                          Lời Chúc Mới Nhất ({wishes.length})
                        </p>
                        <div className="mt-3 max-h-[250px] space-y-2.5 overflow-y-auto pr-1">
                          {wishes.slice(0, 12).map((w) => (
                            <div
                              key={w.id}
                              className="rounded-xl border border-[#EAE0D0] bg-[#FAF6EF]/75 p-3"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[12.5px] font-semibold text-[#453425]">
                                  {w.authorName}
                                </span>
                                <span className="text-[10px] text-[#96826D]">
                                  {formatRelativeDateVi(w.createdAt)}
                                </span>
                              </div>
                              <p className="mt-1 text-[12.5px] leading-relaxed text-[#62503F]">
                                {w.message}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              </SunlitReveal>
            </div>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 9 — BỨC THƯ MỪNG CƯỚI DẤU SÁP (ẨN MÃ QR TINH TẾ) & LỜI CẢM ƠN
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <SunlitReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.26em] text-[#8E7458]"
                >
                  Wedding Gift
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[34px] leading-tight text-[#4A3625]"
                >
                  Hộp Mừng Cưới
                </h2>
                <p className="mx-auto mt-1.5 max-w-[310px] text-[12.5px] leading-relaxed text-[#6E5B48]">
                  Tình cảm và lời chúc phúc của bạn là món quà quý giá nhất. Nếu muốn gửi chút tâm ý
                  từ xa, bạn chạm nhẹ vào bức thư nhỏ bên dưới nhé.
                </p>

                {/* Sunlit Ivory Wax-Sealed Blessing Letter (Hides raw QR gracefully until tapped!) */}
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setGiftModalOpen(true)}
                    aria-label="Chạm mở bức thư mừng cưới"
                    className="group relative w-full max-w-[316px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#9B7F5E]"
                  >
                    <div
                      style={{
                        background:
                          'linear-gradient(155deg, #FFFDF9 0%, #F7EFE3 62%, #EFE3D2 100%)',
                        boxShadow:
                          '0 22px 46px -18px rgba(78,58,36,0.28), 0 4px 12px rgba(78,58,36,0.08)',
                      }}
                      className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[18px] border border-[#D8C7AF] transition-transform duration-500 ease-out group-hover:-translate-y-1"
                    >
                      {/* Delicate Inner Hairline Frame */}
                      <div className="pointer-events-none absolute inset-2.5 rounded-[12px] border border-[#DFD0BA]/80" />

                      {/* Folded Envelope Flap & Pocket Lines */}
                      <svg
                        viewBox="0 0 320 210"
                        fill="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                      >
                        <path
                          d="M0 210 L118 118 M320 210 L202 118"
                          stroke="#D8C7B0"
                          strokeWidth="1"
                        />
                        <path
                          d="M0 0 L160 124 L320 0 Z"
                          fill="#FFFDF9"
                          fillOpacity="0.88"
                          stroke="#D5C2A9"
                          strokeWidth="1.2"
                        />
                        <path
                          d="M2 2 L160 126 L318 2"
                          stroke="rgba(116,90,62,0.08)"
                          strokeWidth="3.5"
                        />
                      </svg>

                      {/* Embossed Champagne-Bronze Wax Seal with Twin Hearts */}
                      <div
                        style={{
                          background:
                            'radial-gradient(circle at 32% 26%, #F6E9D5 0%, #D9BE99 54%, #A8875E 100%)',
                          boxShadow:
                            '0 10px 20px -6px rgba(84,60,34,0.38), inset 0 1.5px 4px rgba(255,255,255,0.85)',
                        }}
                        className="absolute left-1/2 top-[56%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#EFE0C9] transition-transform duration-500 group-hover:scale-108"
                      >
                        <TinyLineHeart className="h-5 w-5 text-[#4B3623]" />
                      </div>

                      {/* Subtle Bottom Prompt Inside the Letter */}
                      <div className="absolute inset-x-0 bottom-3.5 z-20 flex flex-col items-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D4C2AA] bg-[#FFFDF9]/92 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.18em] text-[#554230] shadow-xs transition group-hover:border-[#8E7151] group-hover:bg-[#6D563F] group-hover:text-[#FFFDF9]">
                          <Gift className="h-3 w-3" />
                          <span>Chạm mở thư mừng cưới</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              </section>
            </SunlitReveal>
          )}

          {/* SUNLIT CLOSING THANK-YOU FOOTER */}
          <footer className="px-5 pb-6 pt-4 text-center">
            <div className="relative overflow-hidden rounded-[22px] border border-[#DDD0BD] bg-[#F4ECE0]">
              <img
                src={heroPhoto}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="h-[250px] w-full object-cover object-[50%_32%] opacity-40"
              />
              <div
                style={{
                  background:
                    'linear-gradient(180deg, rgba(250,246,239,0.72) 0%, rgba(250,246,239,0.94) 100%)',
                }}
                className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center"
              >
                <TwinLineHearts className="h-7 w-11 text-[#6C553E]" />
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-2 text-[38px] leading-none text-[#4A3625]"
                >
                  Thank You
                </p>
                <p className="mt-2 max-w-[290px] text-[12.5px] leading-relaxed text-[#5E4B3A]">
                  Cảm ơn bạn đã dành thời gian quý báu để cùng chúng mình viết nên kỷ niệm thật đẹp
                  dưới ánh nắng ban mai!
                </p>
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-3 text-[13px] font-semibold uppercase tracking-[0.24em] text-[#7D6449]"
                >
                  {groomShort} &amp; {brideShort}
                </p>

                <button
                  type="button"
                  onClick={handleReplayVeil}
                  className="mt-4 inline-flex min-h-[36px] cursor-pointer items-center gap-1.5 rounded-full border border-[#CBB89E] bg-[#FFFDF9]/90 px-4 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#66513D] transition hover:bg-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Xem lại mở thiệp</span>
                </button>

                {shouldShowWatermark(card) && (
                  <p className="mt-3 text-[10px] tracking-[0.16em] text-[#7D6449]/80">
                    Thiết kế bởi Thiệp 2T • thiep2t.id.vn
                  </p>
                )}
              </div>
            </div>
          </footer>
        </main>

        {/* FLOATING AUDIO + COMPACT AUTO-SCROLL CONTROLS */}
        <div
          style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          className={`${
            isMobileFrame
              ? 'sticky z-[55] px-4 pb-3'
              : 'fixed left-1/2 z-[55] w-full max-w-[440px] -translate-x-1/2 px-4'
          } pointer-events-none flex items-center justify-between`}
        >
          {card.music?.enabled && musicSpec.source !== 'spotify' ? (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              title={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#D4C2AB] bg-[#FFFDF9]/94 text-[#5A4633] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
            >
              {isMusicPlaying ? (
                <Music className="h-4 w-4 animate-spin" style={{ animationDuration: '5s' }} />
              ) : (
                <VolumeX className="h-4 w-4" />
              )}
            </button>
          ) : (
            <span />
          )}

          {isOpen && !isPreview && (card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && (
            <div className="pointer-events-auto">
              <CompactAutoScrollButton
                isAutoScrolling={isAutoScrolling}
                onToggle={toggleAutoScroll}
                variant="ivory-gold"
              />
            </div>
          )}
        </div>
      </div>

      {/* OFFICIAL SPOTIFY EMBED MINI-PLAYER DOCK */}
      {musicSpec.source === 'spotify' && musicSpec.spotifyTrackId && (
        <OfficialSpotifyDock
          spotifyTrackId={musicSpec.spotifyTrackId}
          trackTitle={card.music.trackTitle}
          visible={card.music.enabled && isOpen}
          contained={isMobileFrame}
        />
      )}

      {/* VIETQR GIFT MODAL */}
      <Suspense fallback={null}>
        {giftModalOpen && (
          <DigitalGiftModal
            isOpen={giftModalOpen}
            onClose={() => setGiftModalOpen(false)}
            groomShortName={groomShort}
            brideShortName={brideShort}
            bankGroom={card.bankGroom}
            bankBride={card.bankBride}
            themeId={card.themeId}
          />
        )}
      </Suspense>

      {/* EDITORIAL PHOTO LIGHTBOX */}
      {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Xem ảnh phóng to"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/88 p-4 backdrop-blur-xs"
        >
          <button
            type="button"
            onClick={() => setLightboxIdx(null)}
            aria-label="Đóng xem ảnh"
            className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/25"
          >
            <X className="h-5 w-5" />
          </button>

          {galleryPhotos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((i) =>
                    i === null ? 0 : (i - 1 + galleryPhotos.length) % galleryPhotos.length
                  );
                }}
                aria-label="Ảnh trước"
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((i) => (i === null ? 0 : (i + 1) % galleryPhotos.length));
                }}
                aria-label="Ảnh tiếp theo"
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <img
            src={galleryPhotos[lightboxIdx]}
            alt={`Ảnh cưới ${lightboxIdx + 1}`}
            onClick={(e) => e.stopPropagation()}
            className="max-h-[86dvh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
          />
        </div>
      )}

      <style>{`
        @keyframes sunlitPetalFloat {
          0% {
            opacity: 0;
            transform: translate3d(0, 0, 0) scale(0.35) rotate(0deg);
          }
          26% {
            opacity: 0.92;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--px), var(--py), 0) scale(0.75) rotate(var(--pr));
          }
        }
      `}</style>
    </div>
  );
};
