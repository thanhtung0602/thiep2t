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
import { formatRelativeDateVi, sanitizeExternalUrl } from '../utils/slugify';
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
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface MagnoliaLetterpressCardViewProps {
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

/** Exclusive hand-painted watercolor Cream-Gold Magnolia & Olive-Moss Leaf artwork */
const MAGNOLIA_TL_ART = '/images/vn-wedding/magnolia-corner-tl.jpg';
const MAGNOLIA_BR_ART = '/images/vn-wedding/magnolia-corner-br.jpg';
const DEFAULT_HERO_PHOTO = '/images/vn-wedding/couple-studio-ivory.webp';

/** Fine botanical linen studio desk micro-weave texture (static SVG, 0 CPU cost) */
const SAGE_LINEN_TEXTURE_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' viewBox='0 0 64 64'%3E%3Cpath d='M0 16 H64 M0 48 H64' stroke='%235B664C' stroke-width='0.5' opacity='0.06'/%3E%3Cpath d='M16 0 V64 M48 0 V64' stroke='%235B664C' stroke-width='0.5' opacity='0.05'/%3E%3C/svg%3E\")";

/** 8 calm sunlit dust motes floating lazily across the linen desk while envelope is sealed */
const AMBIENT_SUN_MOTES: ReadonlyArray<{
  leftPct: number;
  topPct: number;
  size: number;
  delay: number;
  duration: number;
}> = [
  { leftPct: 14, topPct: 18, size: 4, delay: 0, duration: 7.5 },
  { leftPct: 84, topPct: 22, size: 5, delay: 1.4, duration: 8.6 },
  { leftPct: 22, topPct: 76, size: 4, delay: 2.2, duration: 7.8 },
  { leftPct: 78, topPct: 72, size: 5, delay: 0.8, duration: 9.2 },
  { leftPct: 48, topPct: 12, size: 3, delay: 3.1, duration: 8.2 },
  { leftPct: 90, topPct: 48, size: 4, delay: 1.8, duration: 7.4 },
  { leftPct: 10, topPct: 46, size: 4, delay: 2.6, duration: 8.8 },
  { leftPct: 62, topPct: 84, size: 3, delay: 0.5, duration: 8.0 },
];

/** 18 ultra-gentle magnolia petals, young olive leaves & golden sun motes drifting on envelope open */
const ENVELOPE_BLOOM_PETALS: ReadonlyArray<{
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  rotate: number;
  size: number;
  delay: number;
  duration: number;
  color: string;
  isGlow?: boolean;
}> = [
  { startX: -18, startY: -6, endX: -146, endY: -178, rotate: -58, size: 14, delay: 0.06, duration: 2.85, color: '#FAF0CA' },
  { startX: 20, startY: -8, endX: 148, endY: -172, rotate: 54, size: 13, delay: 0.12, duration: 2.95, color: '#FFFBF0' },
  { startX: -32, startY: 4, endX: -164, endY: -46, rotate: -84, size: 12, delay: 0.2, duration: 2.75, color: '#839B62' },
  { startX: 30, startY: 2, endX: 162, endY: -52, rotate: 78, size: 12, delay: 0.16, duration: 2.9, color: '#F3E2AC' },
  { startX: -10, startY: -14, endX: -84, endY: -214, rotate: -34, size: 11, delay: 0.1, duration: 2.7, color: '#EFE0B2' },
  { startX: 12, startY: -12, endX: 90, endY: -206, rotate: 42, size: 12, delay: 0.18, duration: 2.8, color: '#758E55' },
  { startX: -24, startY: 16, endX: -136, endY: 112, rotate: -112, size: 13, delay: 0.26, duration: 3.1, color: '#F7EBC0' },
  { startX: 24, startY: 14, endX: 140, endY: 108, rotate: 108, size: 12, delay: 0.3, duration: 3.15, color: '#94AB74' },
  { startX: -6, startY: 18, endX: -58, endY: 168, rotate: -136, size: 11, delay: 0.34, duration: 3.2, color: '#FFF7E0' },
  { startX: 8, startY: 20, endX: 64, endY: 162, rotate: 132, size: 11, delay: 0.38, duration: 3.25, color: '#E8D18F' },
  { startX: -40, startY: -4, endX: -124, endY: -118, rotate: -44, size: 8, delay: 0.08, duration: 2.6, color: '#DFC378', isGlow: true },
  { startX: 40, startY: -6, endX: 128, endY: -112, rotate: 46, size: 8, delay: 0.14, duration: 2.65, color: '#F4DF9E', isGlow: true },
  { startX: -14, startY: 6, endX: -104, endY: 42, rotate: -68, size: 7, delay: 0.22, duration: 2.7, color: '#E6CB82', isGlow: true },
  { startX: 16, startY: 8, endX: 108, endY: 38, rotate: 72, size: 7, delay: 0.24, duration: 2.75, color: '#F8E6B2', isGlow: true },
  { startX: 0, startY: -18, endX: -28, endY: -224, rotate: -18, size: 6, delay: 0.04, duration: 2.55, color: '#FFF5D6', isGlow: true },
  { startX: 4, startY: -16, endX: 34, endY: -218, rotate: 24, size: 6, delay: 0.15, duration: 2.6, color: '#E2C578', isGlow: true },
  { startX: -28, startY: 22, endX: -92, endY: 146, rotate: -96, size: 10, delay: 0.42, duration: 3.3, color: '#F4E5B5' },
  { startX: 28, startY: 20, endX: 96, endY: 142, rotate: 94, size: 10, delay: 0.46, duration: 3.35, color: '#829A61' },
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
 * Iconic Dual-Tilted Olive-Bronze Geometric Frame from the Reference Card:
 * Used cleanly on the Save-the-Date cover & hero crown (no repeated card borders below!).
 */
const DualTiltedOliveFrame: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 420 296"
    fill="none"
    preserveAspectRatio="none"
    aria-hidden="true"
    className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
  >
    <rect
      x="20"
      y="20"
      width="380"
      height="256"
      stroke="#5C5C44"
      strokeWidth="1.05"
      strokeOpacity="0.86"
    />
    <rect
      x="20"
      y="20"
      width="380"
      height="256"
      transform="rotate(-2.1 210 148)"
      stroke="#6C6A4E"
      strokeWidth="1.05"
      strokeOpacity="0.82"
    />
  </svg>
);

/** Seamless Botanical Section Divider on the Single Continuous Paper Sheet */
const SeamlessOliveDivider: React.FC<{ className?: string }> = ({ className = 'my-1' }) => (
  <div
    aria-hidden="true"
    className={`flex items-center justify-center gap-3 px-8 ${className}`}
  >
    <span className="h-px flex-1 border-t border-dotted border-[#A2AB92]" />
    <span className="h-1.5 w-1.5 rotate-45 border border-[#A68B46] bg-[#FCFDF9]" />
    <span className="h-px flex-1 border-t border-dotted border-[#A2AB92]" />
  </div>
);

/** Interlocked Calligraphic Monogram Emblem (Exact T/N Artistic Overlap Style from Reference) */
const InterlockedMonogram: React.FC<{
  firstChar: string;
  secondChar: string;
  scriptFont: string;
  size?: 'sm' | 'md';
}> = ({ firstChar, secondChar, scriptFont, size = 'md' }) => (
  <div
    aria-hidden="true"
    style={{ fontFamily: scriptFont }}
    className={`relative mx-auto inline-flex items-center justify-center select-none text-[#3C4230] ${
      size === 'sm' ? 'h-12 w-14' : 'h-16 w-20'
    }`}
  >
    <span
      className={`leading-none font-normal ${
        size === 'sm'
          ? 'text-[34px] -translate-x-1.5 -translate-y-1.5'
          : 'text-[46px] -translate-x-2 -translate-y-2'
      }`}
    >
      {firstChar}
    </span>
    <span
      className={`leading-none font-normal text-[#565E42] ${
        size === 'sm'
          ? 'text-[34px] -ml-3 translate-y-2'
          : 'text-[46px] -ml-4 translate-y-2.5'
      }`}
    >
      {secondChar}
    </span>
  </div>
);

/** One-shot calm IntersectionObserver reveal (GPU transform & opacity only) */
const MagnoliaReveal: React.FC<{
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
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 14px, 0)',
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

function parseCalendarParts(iso: string, fallbackDisplayDate?: string) {
  const fromDisplay = parseVietnameseDateToYmd(fallbackDisplayDate);
  const parsed = extractYmdHmFromIso(iso, fromDisplay || '2026-11-24', '11:00');
  const { year, month, day, weekdayUpper, weekdayTitle } = parsed;

  const firstDay = new Date(year, month - 1, 1);
  const leadingBlanks = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month, 0).getDate();
  const cells: Array<number | null> = [];
  for (let i = 0; i < leadingBlanks; i++) cells.push(null);
  for (let i = 1; i <= daysInMonth; i++) cells.push(i);

  return {
    year,
    month,
    day,
    dayPadded: String(day).padStart(2, '0'),
    monthPadded: String(month).padStart(2, '0'),
    weekdayUpper,
    weekdayTitle,
    cells,
  };
}

function extractInitialChar(shortName: string, fallback: string): string {
  const lastWord = shortName.trim().split(/\s+/).pop();
  return (lastWord?.charAt(0) || fallback).toUpperCase();
}

export const MagnoliaLetterpressCardView: React.FC<MagnoliaLetterpressCardViewProps> = ({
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

  const autoTextSyncKey = `magnolia-seamless|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // ============================================================================
  // GENTLE MULTI-LAYERED ENVELOPE OPENING: "PHONG BÌ LINEN MỘC LAN DẤU SÁP 3D"
  // 4 serene beats (~3.8s): unseal wax + light ripples -> 3D flap lift + 18 petals ->
  // Save-the-Date card glides out -> gossamer dissolve onto continuous sheet (0px jolt!)
  // ============================================================================
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;
  const [envelopePhase, setEnvelopePhase] = useState<
    'sealed' | 'unseal' | 'flap-open' | 'card-rise' | 'veil-fade' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      setEnvelopePhase('open');
    } else {
      clearOpenTimers();
      setEnvelopePhase('sealed');
    }
  }, [isOpen, clearOpenTimers]);

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      setEnvelopePhase('sealed');
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearOpenTimers]);

  // Prevent desktop wheel/touch scroll while cover sheet is closed (zero scrollbar shift)
  useEffect(() => {
    if (isOpen || isMobileFrame || typeof window === 'undefined') return;
    const preventScroll = (e: Event) => {
      e.preventDefault();
    };
    const preventKeyScroll = (e: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', ' '].includes(e.key)) {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
        }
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

  // Fonts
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

  // Countdown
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

  // Music (Autoplay compliant on tap + YouTube/Spotify synced)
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

  useEffect(() => {
    if (!isPreview) {
      void syncCardFeedback(card.slug);
    }
  }, [card.slug, isPreview, syncCardFeedback]);

  // Modals & Lightbox (QR stays concealed inside the Magnolia Wax-Sealed Letter!)
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  // Auto-scroll preserved cleanly
  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 1100,
  });

  // RSVP & Guestbook
  const [rsvpName, setRsvpName] = useState(guestName || '');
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
    () => parseCalendarParts(card.targetIsoDate, card.weddingDateDisplay),
    [card.targetIsoDate, card.weddingDateDisplay]
  );
  const timelineItems = useMemo(
    () => (card.timeline && card.timeline.length > 0 ? card.timeline : DEFAULT_WEDDING_TIMELINE),
    [card.timeline]
  );

  // Synchronized Banquet & Ceremony events for the iconic 2-column printed invitation spread
  const primaryEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
  const banquetEvent = useMemo(
    () =>
      card.events.find((ev) => /tiệc|cơm|đãi/i.test(ev.title)) ||
      card.events[0] ||
      primaryEvent,
    [card.events, primaryEvent]
  );
  const ceremonyEvent = useMemo(
    () =>
      card.events.find(
        (ev) => /thành hôn|vu quy|lễ cưới/i.test(ev.title) && ev.id !== banquetEvent?.id
      ) ||
      card.events[1] ||
      primaryEvent,
    [card.events, banquetEvent, primaryEvent]
  );

  const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || 'Hoàng Tuấn';
  const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || 'Quỳnh Nga';
  const groomInitial = useMemo(() => extractInitialChar(groomShort, 'T'), [groomShort]);
  const brideInitial = useMemo(() => extractInitialChar(brideShort, 'N'), [brideShort]);

  const banquetTimeLabel = formatViTimeLabel(
    banquetEvent?.time || card.weddingTimeDisplay || '11:00',
    'h-upper'
  ).toLowerCase();
  const ceremonyTimeLabel = formatViTimeLabel(
    ceremonyEvent?.time || card.weddingTimeDisplay || '15:00',
    'vn-words'
  );

  const heroPhoto = card.heroPhotoUrl?.trim() || DEFAULT_HERO_PHOTO;
  const galleryPhotos = useMemo(() => {
    const base = Array.isArray(card.gallery) ? card.gallery.filter(Boolean) : [];
    return base.length > 0 ? base : [heroPhoto];
  }, [card.gallery, heroPhoto]);

  const hiddenSections = useMemo(
    () => new Set<CardSectionKey>(card.customDesign?.hiddenSections || []),
    [card.customDesign?.hiddenSections]
  );

  const setOpenState = useCallback(
    (next: boolean) => {
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(next);
      }
      onEnvelopeOpenChange?.(next);
    },
    [envelopeOpenExternal, onEnvelopeOpenChange]
  );

  const handleOpenEnvelope = useCallback(() => {
    if (envelopePhase !== 'sealed' || isOpen) return;
    clearOpenTimers();

    // Synchronous user-gesture music start (iOS Safari / Android Chrome autoplay compliance)
    if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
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
      setEnvelopePhase('veil-fade');
      const tReduced = window.setTimeout(() => {
        setEnvelopePhase('open');
        setOpenState(true);
      }, 320);
      openTimersRef.current = [tReduced];
      return;
    }

    // Beat 1 (0 -> 640ms): Honey-gold wax seal softly releases & golden halo ripples outward
    setEnvelopePhase('unseal');

    // Beat 2 (640 -> 1580ms): 3D triangular linen flap unfolds gracefully & 18 magnolia petals drift
    const tFlap = window.setTimeout(() => {
      setEnvelopePhase('flap-open');
    }, 640);

    // Beat 3 (1580 -> 2820ms): Save-the-Date cotton card glides smoothly upward out of the pocket
    const tRise = window.setTimeout(() => {
      setEnvelopePhase('card-rise');
    }, 1580);

    // Beat 4 (2820 -> 3860ms): Gossamer linen mist dissolves effortlessly into the continuous sheet
    const tFade = window.setTimeout(() => {
      setEnvelopePhase('veil-fade');
    }, 2820);

    const tDone = window.setTimeout(() => {
      setEnvelopePhase('open');
      setOpenState(true);
    }, 3860);

    openTimersRef.current = [tFlap, tRise, tFade, tDone];
  }, [
    envelopePhase,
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

  const handleReplayOpening = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      clearOpenTimers();
      setEnvelopePhase('sealed');
      setOpenState(false);
    }, 260);
  };

  const toggleMusic = () => {
    if (isMusicPlaying) {
      musicPlayer.stop();
    } else if (musicSpec.source !== 'spotify') {
      musicPlayer.start(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }
  };

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('Vui lòng nhập họ và tên của bạn nhé.');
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

  const calendarPayload = useMemo(
    () => ({
      title: `Lễ Thành Hôn ${groomShort} & ${brideShort}`,
      targetIsoDate: card.targetIsoDate,
      eventTime: primaryEvent?.time || card.weddingTimeDisplay,
      venueName: primaryEvent?.venueName || 'Trung tâm Tổ chức Tiệc cưới',
      address: primaryEvent?.address || '',
    }),
    [groomShort, brideShort, card.targetIsoDate, card.weddingTimeDisplay, primaryEvent]
  );

  const SECTION_LABELS: Record<CardSectionKey, string> = {
    couple: 'Thiệp mời hai cột & Gia đình',
    countdown: 'Lịch cưới & Đếm ngược',
    story: 'Chuyện tình Mộc Lan',
    events: 'Chương trình & Chỉ đường',
    gallery: 'Album ảnh cưới',
    rsvp: 'Thiệp hồi đáp & Lời chúc',
    gift: 'Phong thư mừng cưới',
  };

  const renderSection = (key: CardSectionKey, content: React.ReactNode) => {
    if (hiddenSections.has(key)) return null;
    if (blockControls?.enabled) {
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
    }
    return <React.Fragment key={key}>{content}</React.Fragment>;
  };

  const isUnsealing = envelopePhase !== 'sealed';
  const isFlapOpen =
    envelopePhase === 'flap-open' ||
    envelopePhase === 'card-rise' ||
    envelopePhase === 'veil-fade';
  const isCardRising = envelopePhase === 'card-rise' || envelopePhase === 'veil-fade';
  const isVeilFading = envelopePhase === 'veil-fade';

  return (
    <div
      style={{
        fontFamily: resolvedBodyFont,
        backgroundColor: '#D4DDD0',
        backgroundImage: SAGE_LINEN_TEXTURE_URI,
        ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
      }}
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden'
            : 'min-h-full'
          : 'min-h-[100dvh] sm:px-4 sm:py-6'
      }`}
    >
      {/* ONE SINGLE SEAMLESS CONTINUOUS COTTON-WHITE MAGNOLIA INVITATION SHEET */}
      <div
        ref={cardRootRef}
        style={{
          backgroundColor: '#FFFFFF',
          backgroundImage:
            'linear-gradient(180deg, #FFFFFF 0%, #FDFDFB 50%, #FBFBF7 100%)',
          color: '#2F3624',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[448px] sm:rounded-[6px] sm:shadow-[0_30px_80px_-24px_rgba(38,48,28,0.34)] sm:ring-1 sm:ring-[#C3CCB8]'
        }`}
      >
        {/* ONE UNBROKEN CONTINUOUS ARCHITECTURAL OLIVE HAIRLINE BORDER AROUND THE WHOLE SHEET */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-2.5 z-[5] border border-[#6E7859]/45 sm:inset-3"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-[14px] z-[5] border border-[#B59B56]/25 sm:inset-[16px]"
        />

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
            PHA 0 — PHONG BÌ VẢI LINEN MỘC LAN DẤU SÁP MẬT ONG 3D (NHẸ NHÀNG ~3.8s)
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: isUnsealing ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Màn mở phong bì hoa Mộc Lan"
              style={{
                background:
                  'radial-gradient(ellipse 80% 62% at 50% 44%, #EDF1E7 0%, #DFE6D8 56%, #D2DBC9 100%)',
                backgroundImage: `${SAGE_LINEN_TEXTURE_URI}, radial-gradient(ellipse 80% 62% at 50% 44%, rgba(255,253,246,0.72) 0%, rgba(223,230,216,0.92) 58%, rgba(206,216,197,0.98) 100%)`,
                opacity: isVeilFading ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 320ms ease-out'
                  : 'opacity 1040ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-5 select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[448px] sm:rounded-t-[6px] sm:shadow-[0_30px_80px_-24px_rgba(38,48,28,0.34)] sm:ring-1 sm:ring-[#C3CCB8]'
              }`}
            >
              {/* 1. AMBIENT MORNING SUNLIGHT ORBS & FLOATING GOLDEN DUST MOTES (CALM ATMOSPHERE) */}
              {!reducedMotion && (
                <div
                  aria-hidden="true"
                  style={{
                    opacity: isCardRising ? 0.2 : 0.85,
                    transition: 'opacity 1200ms ease-out',
                  }}
                  className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
                >
                  <span
                    style={{
                      background:
                        'radial-gradient(circle, rgba(246,232,184,0.52) 0%, transparent 68%)',
                      animation: 'magSunDriftA 11s ease-in-out infinite alternate',
                    }}
                    className="absolute -left-16 top-[8%] h-64 w-64 rounded-full"
                  />
                  <span
                    style={{
                      background:
                        'radial-gradient(circle, rgba(255,252,240,0.68) 0%, transparent 68%)',
                      animation: 'magSunDriftB 13s ease-in-out infinite alternate',
                    }}
                    className="absolute -right-16 bottom-[12%] h-72 w-72 rounded-full"
                  />
                  {AMBIENT_SUN_MOTES.map((m, idx) => (
                    <span
                      key={idx}
                      style={{
                        left: `${m.leftPct}%`,
                        top: `${m.topPct}%`,
                        width: `${m.size}px`,
                        height: `${m.size}px`,
                        backgroundColor: '#E5CE86',
                        boxShadow: '0 0 8px rgba(229,206,134,0.85)',
                        animation: `magAmbientMote ${m.duration}s ease-in-out ${m.delay}s infinite alternate`,
                      }}
                      className="absolute rounded-full opacity-55"
                    />
                  ))}
                </div>
              )}

              {/* Subtle Corner Watercolor Magnolia Shadows Framing the Linen Desk */}
              <img
                src={MAGNOLIA_TL_ART}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-8 -top-8 z-[2] w-44 opacity-50 mix-blend-multiply"
              />
              <img
                src={MAGNOLIA_BR_ART}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-8 -right-8 z-[2] w-44 opacity-50 mix-blend-multiply"
              />

              {/* 2. TOP EDITORIAL HEADER (Gently fades out as card glides upward) */}
              <div
                style={{
                  opacity: isCardRising ? 0 : 1,
                  transform: isCardRising ? 'translate3d(0, -14px, 0)' : 'translate3d(0, 0, 0)',
                  transition:
                    'opacity 760ms cubic-bezier(0.22, 1, 0.36, 1), transform 820ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="relative z-20 mb-6 flex flex-col items-center text-center"
              >
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[10.5px] font-semibold uppercase tracking-[0.3em] text-[#586545]"
                >
                  THIỆP MỜI LỄ THÀNH HÔN
                </p>
                <p
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[38px] leading-[1.12] text-[#353E28] sm:text-[42px]"
                >
                  {groomShort}{' '}
                  <span className="text-[26px] text-[#A88D48]">&amp;</span> {brideShort}
                </p>
                <p className="mt-1 text-[11px] font-medium tracking-[0.24em] text-[#667154]">
                  {dateParts.dayPadded} • {dateParts.monthPadded} • {dateParts.year}
                </p>
              </div>

              {/* 3. MULTI-LAYERED 3D LINEN MAGNOLIA ENVELOPE STAGE */}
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
                aria-label="Chạm nhẹ vào phong bì hoa Mộc Lan để mở thiệp cưới"
                style={{ perspective: '1400px' }}
                className="group relative z-30 w-full max-w-[356px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-6 focus-visible:outline-[#5B6847]"
              >
                {/* EXPANDING GOLDEN LIGHT HALO & 18 SLOW-DRIFTING MAGNOLIA PETALS ON OPEN */}
                {isUnsealing && !reducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-[45] flex items-center justify-center overflow-visible"
                  >
                    <span
                      style={{
                        width: '300px',
                        height: '300px',
                        background:
                          'radial-gradient(circle, rgba(255,252,240,0.92) 0%, rgba(235,213,152,0.42) 45%, transparent 72%)',
                        animation: 'magLightBloom 2300ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute rounded-full"
                    />
                    <span
                      style={{
                        animation: 'magRippleRing 1950ms cubic-bezier(0.16, 1, 0.3, 1) forwards',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute h-20 w-20 rounded-full border border-[#CBB16A]"
                    />
                    <span
                      style={{
                        animation:
                          'magRippleRing 2350ms cubic-bezier(0.16, 1, 0.3, 1) 240ms forwards',
                        willChange: 'transform, opacity',
                      }}
                      className="absolute h-16 w-16 rounded-full border border-[#8FA56D]"
                    />

                    {ENVELOPE_BLOOM_PETALS.map((pt, idx) => (
                      <span
                        key={idx}
                        style={{
                          width: `${pt.size}px`,
                          height: pt.isGlow ? `${pt.size}px` : `${Math.round(pt.size * 0.66)}px`,
                          backgroundColor: pt.color,
                          borderRadius: pt.isGlow ? '999px' : '74% 16% 74% 16%',
                          boxShadow: pt.isGlow
                            ? '0 0 10px rgba(235,209,138,0.88)'
                            : '0 3px 8px rgba(56,66,40,0.16)',
                          animation: `magPetalDrift ${pt.duration}s cubic-bezier(0.16, 1, 0.3, 1) ${pt.delay}s forwards`,
                          ['--sx' as string]: `${pt.startX}px`,
                          ['--sy' as string]: `${pt.startY}px`,
                          ['--ex' as string]: `${pt.endX}px`,
                          ['--ey' as string]: `${pt.endY}px`,
                          ['--pr' as string]: `${pt.rotate}deg`,
                          willChange: 'transform, opacity',
                        }}
                        className="absolute opacity-0"
                      />
                    ))}
                  </div>
                )}

                {/* ENVELOPE BODY WRAPPER (Gently descends as the cotton card slides upward) */}
                <div
                  style={{
                    transform: isCardRising
                      ? 'translate3d(0, 44px, 0) scale(0.95)'
                      : 'translate3d(0, 0, 0) scale(1)',
                    transition: 'transform 1400ms cubic-bezier(0.19, 1, 0.22, 1)',
                    willChange: 'transform',
                  }}
                  className="relative aspect-[1.36/1] w-full"
                >
                  {/* Soft Floating Desk Shadow Underneath Envelope */}
                  <div
                    aria-hidden="true"
                    style={{
                      opacity: isCardRising ? 0.24 : 0.65,
                      transition: 'opacity 1100ms ease-out',
                    }}
                    className="pointer-events-none absolute -bottom-4 inset-x-6 h-8 rounded-full bg-[#3A472C]/22 blur-md"
                  />

                  {/* LAYER A: ENVELOPE BACK SHELL & BOTANICAL MAGNOLIA LINER */}
                  <div
                    style={{
                      background: 'linear-gradient(180deg, #FBFBF6 0%, #F1F4EA 100%)',
                    }}
                    className="absolute inset-0 z-10 overflow-hidden rounded-[6px] border border-[#BFC9B2] shadow-[0_20px_48px_-20px_rgba(44,56,34,0.34)]"
                  >
                    {/* Delicate Magnolia Inner Liner visible once the top flap opens! */}
                    <img
                      src={MAGNOLIA_TL_ART}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-3 -top-3 w-36 opacity-85 mix-blend-multiply"
                    />
                    <img
                      src={MAGNOLIA_BR_ART}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-3 -top-3 w-36 -scale-y-100 opacity-75 mix-blend-multiply"
                    />
                  </div>

                  {/* LAYER B: INNER "SAVE THE DATE" COTTON CARD (Glides gracefully upward out of pocket!) */}
                  <div
                    style={{
                      transform: isCardRising
                        ? 'translate3d(0, -56%, 0) scale(1.04)'
                        : isFlapOpen
                          ? 'translate3d(0, -14%, 0) scale(1.005)'
                          : 'translate3d(0, 5%, 0) scale(0.94)',
                      opacity: isFlapOpen ? 1 : 0.92,
                      boxShadow: isCardRising
                        ? '0 26px 54px -18px rgba(42,54,30,0.32)'
                        : '0 8px 20px -10px rgba(42,54,30,0.18)',
                      transition: isCardRising
                        ? 'transform 1380ms cubic-bezier(0.19, 1, 0.22, 1), box-shadow 1100ms ease-out'
                        : 'transform 1080ms cubic-bezier(0.22, 1, 0.36, 1) 180ms',
                      willChange: 'transform, opacity',
                    }}
                    className={`absolute inset-x-3.5 top-2.5 bottom-3 overflow-hidden rounded-[3px] border border-[#CFD7C4] bg-[#FFFFFF] px-4 py-3 text-center ${
                      isFlapOpen ? 'z-[24]' : 'z-[15]'
                    }`}
                  >
                    <DualTiltedOliveFrame className="z-10 opacity-90" />
                    <img
                      src={MAGNOLIA_TL_ART}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-2 -top-2 z-20 w-[38%] mix-blend-multiply"
                    />
                    <img
                      src={MAGNOLIA_BR_ART}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -bottom-2 -right-2 z-20 w-[36%] mix-blend-multiply"
                    />
                    <div className="relative z-30 flex h-full flex-col items-center justify-center">
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="text-[28px] leading-none text-[#444D31] sm:text-[32px]"
                      >
                        Save the Date
                      </p>
                      <p className="mt-1.5 text-[9.5px] font-medium uppercase tracking-[0.16em] text-[#333B27]">
                        {groomShort} <span className="text-[#A38B49]">&amp;</span> {brideShort}
                      </p>
                      <p className="mt-0.5 text-[9px] tracking-[0.2em] text-[#60694F]">
                        {dateParts.dayPadded} / {dateParts.monthPadded} / {dateParts.year}
                      </p>
                    </div>
                  </div>

                  {/* LAYER C: FRONT ENVELOPE V-POCKET (Holds the rising card cleanly inside!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      opacity: isCardRising ? 0.36 : 1,
                      transition: 'opacity 1150ms ease-out',
                    }}
                    className="pointer-events-none absolute inset-0 z-[28] overflow-hidden rounded-[6px]"
                  >
                    <svg
                      viewBox="0 0 360 264"
                      fill="none"
                      preserveAspectRatio="none"
                      className="h-full w-full"
                    >
                      <defs>
                        <linearGradient id="mag-env-pocket" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#F5F7F0" />
                          <stop offset="100%" stopColor="#E6ECE0" />
                        </linearGradient>
                        <linearGradient id="mag-env-side" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#EFF3E9" />
                          <stop offset="100%" stopColor="#E2E9DB" />
                        </linearGradient>
                      </defs>
                      {/* Left & Right Folded Envelope Wings */}
                      <path d="M0 0 L180 144 L0 264 Z" fill="url(#mag-env-side)" />
                      <path d="M360 0 L180 144 L360 264 Z" fill="url(#mag-env-side)" />
                      {/* Lower Pocket Triangle with Soft V-Crest */}
                      <path
                        d="M0 264 L166 132 Q180 121 194 132 L360 264 Z"
                        fill="url(#mag-env-pocket)"
                      />
                      {/* Fine Honey-Gold Seam Lines Along Pocket Folds */}
                      <path
                        d="M0 264 L166 132 Q180 121 194 132 L360 264"
                        stroke="#B89F5C"
                        strokeWidth="1.1"
                        strokeOpacity="0.65"
                      />
                      <path
                        d="M0 0 L166 132 M360 0 L194 132"
                        stroke="#9DA78D"
                        strokeWidth="0.9"
                        strokeOpacity="0.45"
                      />
                    </svg>
                    {/* Subtle Botanical Accent Whisper at Bottom-Left Corner of Pocket */}
                    <img
                      src={MAGNOLIA_TL_ART}
                      alt=""
                      className="absolute -bottom-5 -left-5 w-24 -scale-y-100 opacity-70 mix-blend-multiply"
                    />
                  </div>

                  {/* LAYER D: 3D HINGED TOP TRIANGULAR FLAP (Unfolds smoothly upward & behind card!) */}
                  <div
                    aria-hidden="true"
                    style={{
                      transformOrigin: 'top center',
                      transformStyle: 'preserve-3d',
                      transform: isFlapOpen ? 'rotateX(174deg)' : 'rotateX(0deg)',
                      transition: 'transform 1260ms cubic-bezier(0.22, 1, 0.36, 1)',
                      willChange: 'transform',
                    }}
                    className={`pointer-events-none absolute inset-x-0 top-0 h-[58%] ${
                      isFlapOpen ? 'z-[18]' : 'z-[34]'
                    }`}
                  >
                    {/* Outer Front Face of Triangular Flap */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="absolute inset-0 overflow-hidden"
                    >
                      <svg
                        viewBox="0 0 360 156"
                        fill="none"
                        preserveAspectRatio="none"
                        className="h-full w-full drop-shadow-[0_8px_16px_rgba(44,56,34,0.14)]"
                      >
                        <defs>
                          <linearGradient id="mag-flap-front" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#F9FAF6" />
                            <stop offset="65%" stopColor="#EFF3E9" />
                            <stop offset="100%" stopColor="#E4EBDC" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M0 0 L360 0 L194 140 Q180 151 166 140 Z"
                          fill="url(#mag-flap-front)"
                          stroke="#B7C1AA"
                          strokeWidth="1.1"
                        />
                        {/* Delicate Dotted Stitch Trim Along Flap Edge */}
                        <path
                          d="M14 6 L169 133 Q180 142 191 133 L346 6"
                          stroke="#B69D59"
                          strokeWidth="1"
                          strokeDasharray="2.5 3.5"
                          strokeOpacity="0.72"
                        />
                      </svg>

                      {/* Slow Luminous Shimmer Glide Across Sealed Flap */}
                      {!reducedMotion && !isUnsealing && (
                        <span
                          style={{
                            background:
                              'linear-gradient(112deg, transparent 25%, rgba(255,251,235,0.58) 50%, transparent 75%)',
                            animation: 'magFlapShimmer 6.5s ease-in-out infinite',
                          }}
                          className="pointer-events-none absolute inset-0"
                        />
                      )}
                    </div>

                    {/* Inner Back Face of Triangular Flap (Visible after rotating up!) */}
                    <div
                      style={{
                        transform: 'rotateX(180deg)',
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className="absolute inset-0"
                    >
                      <svg
                        viewBox="0 0 360 156"
                        fill="none"
                        preserveAspectRatio="none"
                        className="h-full w-full"
                      >
                        <path
                          d="M0 156 L360 156 L194 16 Q180 5 166 16 Z"
                          fill="#FAFBF6"
                          stroke="#C6CFBA"
                          strokeWidth="1"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* LAYER E: RAISED HONEY-GOLD MAGNOLIA WAX SEAL & OLIVE SPRIG AT FLAP TIP */}
                  <div
                    style={{
                      transform: isUnsealing
                        ? 'translate(-50%, -62%) scale(1.16) rotate(12deg)'
                        : 'translate(-50%, -50%) scale(1) rotate(0deg)',
                      opacity: isUnsealing ? 0 : 1,
                      transition:
                        'transform 680ms cubic-bezier(0.16, 1, 0.3, 1), opacity 540ms ease-out',
                      willChange: 'transform, opacity',
                    }}
                    className="pointer-events-none absolute left-1/2 top-[54%] z-[40] flex h-[74px] w-[74px] items-center justify-center"
                  >
                    {/* Gentle Breathing Sunlight Glow Behind Wax Seal */}
                    <span
                      style={{
                        background:
                          'radial-gradient(circle, rgba(226,196,118,0.55) 0%, rgba(226,196,118,0) 72%)',
                        animation: reducedMotion
                          ? 'none'
                          : 'magSealBreathe 4.8s ease-in-out infinite',
                      }}
                      className="absolute -inset-4 rounded-full"
                    />

                    {/* Two Delicate Olive Sprig Accents Tucked Behind Seal */}
                    <svg
                      viewBox="0 0 120 70"
                      fill="none"
                      aria-hidden="true"
                      className="absolute -inset-x-6 top-1/2 h-[62px] w-[122px] -translate-y-1/2 opacity-85"
                    >
                      <path
                        d="M54 36 C36 32, 20 22, 8 14"
                        stroke="#6C7F50"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      <ellipse cx="24" cy="22" rx="7" ry="3.2" transform="rotate(-24 24 22)" fill="#89A068" />
                      <ellipse cx="36" cy="30" rx="6.5" ry="3" transform="rotate(14 36 30)" fill="#768E57" />
                      <path
                        d="M66 36 C84 40, 100 50, 112 58"
                        stroke="#6C7F50"
                        strokeWidth="1.2"
                        strokeLinecap="round"
                      />
                      <ellipse cx="96" cy="48" rx="7" ry="3.2" transform="rotate(-24 96 48)" fill="#89A068" />
                      <ellipse cx="84" cy="40" rx="6.5" ry="3" transform="rotate(14 84 40)" fill="#768E57" />
                    </svg>

                    {/* Sculpted Honey-Gold Organic Wax Seal Disc */}
                    <span
                      style={{
                        background:
                          'radial-gradient(circle at 30% 24%, #FCF1CA 0%, #D3B86E 52%, #9A7D38 100%)',
                        boxShadow:
                          '0 12px 24px -6px rgba(46,56,34,0.44), inset 0 2px 5px rgba(255,253,242,0.88)',
                      }}
                      className="relative flex h-[62px] w-[62px] items-center justify-center rounded-full border-2 border-[#FFF8E2] transition-transform duration-500 ease-out group-hover:scale-108 group-active:scale-95"
                    >
                      <span className="flex h-[50px] w-[50px] items-center justify-center rounded-full border border-[#8E7232]/45">
                        <span
                          style={{ fontFamily: resolvedScriptFont }}
                          className="text-[19px] font-bold leading-none text-[#2E3622]"
                        >
                          {groomInitial}&amp;{brideInitial}
                        </span>
                      </span>
                    </span>
                  </div>
                </div>
              </div>

              {/* 4. GUEST LINE & SOFT INTERACTION PILL BELOW ENVELOPE */}
              <div
                style={{
                  opacity: isUnsealing ? 0 : 1,
                  transform: isUnsealing ? 'translate3d(0, 14px, 0)' : 'translate3d(0, 0, 0)',
                  transition: 'opacity 580ms ease-out, transform 680ms ease-out',
                }}
                className="relative z-20 mt-8 flex w-full max-w-[290px] flex-col items-center text-center"
              >
                {guestName && (
                  <div className="mb-4 flex w-full items-baseline gap-1.5 text-[10.5px] uppercase tracking-[0.14em] text-[#556143]">
                    <span className="shrink-0">Kính mời:</span>
                    <span className="flex-1 truncate border-b border-dotted border-[#7E876A] pb-0.5 text-center font-semibold normal-case tracking-normal text-[#2D3422]">
                      {guestName}
                    </span>
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleOpenEnvelope}
                  className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-[#5D6949] bg-[#FFFFFF]/95 px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#353E28] shadow-sm transition duration-300 hover:bg-[#465235] hover:text-[#FFFDF7] active:scale-97"
                >
                  <span>Chạm Nhẹ Để Mở Phong Bì</span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            SEAMLESS CONTINUOUS MAGNOLIA PAPER BODY (ZERO STACKED CARD BOXES!)
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative z-10 pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — PHẦN ĐẦU "SAVE THE DATE" KHUNG CHÉO & ẢNH CƯỚI LIỀN MẠCH
             -------------------------------------------------------------------- */}
          <section className="relative">
            {canvasOverlay && (
              <CanvasElementsLayer
                elements={card.customDesign?.canvasElements || []}
                interactive={canvasOverlay.interactive}
                selectedId={canvasOverlay.selectedId}
                onSelect={canvasOverlay.onSelect}
                onLongPressActivate={canvasOverlay.onLongPressActivate}
                onMoveElement={canvasOverlay.onMoveElement}
                onResizeElement={canvasOverlay.onResizeElement}
                onUpdateElement={canvasOverlay.onUpdateElement}
                onDuplicateElement={canvasOverlay.onDuplicateElement}
                onDropNewElement={canvasOverlay.onDropNewElement}
                onDeleteElement={canvasOverlay.onDeleteElement}
              />
            )}

            {/* TOP "SAVE THE DATE" CROWN DIRECTLY ON THE CONTINUOUS SHEET */}
            <div className="relative mx-3 mt-3 aspect-[1.38/1] overflow-hidden px-6 py-5 text-center sm:mx-4 sm:mt-4">
              <DualTiltedOliveFrame className="z-10" />

              <img
                src={MAGNOLIA_TL_ART}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-2 -top-2 z-20 w-[44%] mix-blend-multiply"
              />
              <img
                src={MAGNOLIA_BR_ART}
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-2 -right-2 z-20 w-[42%] mix-blend-multiply"
              />

              <div className="relative z-30 flex h-full flex-col items-center justify-center px-3">
                <h1
                  style={{ fontFamily: resolvedScriptFont }}
                  className="text-[38px] font-normal leading-none text-[#444D31] sm:text-[44px]"
                >
                  Save the Date
                </h1>

                <div className="mt-2.5 flex items-center justify-center gap-2 text-[#2F3624]">
                  <span className="text-[11.5px] font-medium uppercase tracking-[0.16em] sm:text-[12.5px]">
                    {groomShort}
                  </span>
                  <span
                    style={{ fontFamily: resolvedScriptFont }}
                    className="text-[24px] leading-none text-[#A38B49]"
                  >
                    &amp;
                  </span>
                  <span className="text-[11.5px] font-medium uppercase tracking-[0.16em] sm:text-[12.5px]">
                    {brideShort}
                  </span>
                </div>

                <p className="mt-1 text-[11px] font-medium tracking-[0.22em] text-[#5B634A]">
                  {dateParts.dayPadded} / {dateParts.monthPadded} / {dateParts.year}
                </p>

                <div className="mt-5 flex w-full max-w-[248px] items-baseline gap-1.5 text-left text-[9.5px] uppercase tracking-[0.14em] text-[#5B634A]">
                  <span className="shrink-0">Kính mời:</span>
                  <span className="flex-1 truncate border-b border-dotted border-[#7E876A] pb-0.5 text-center font-medium normal-case tracking-normal text-[#2E3523]">
                    {guestName || 'Quý khách & Gia đình'}
                  </span>
                </div>
              </div>
            </div>

            {/* SEAMLESS WIDE EDITORIAL COUPLE PHOTO DIRECTLY ON PAPER (NO EXTRA CARD BOX) */}
            <div className="px-6 pb-4 pt-3 sm:px-7">
              <div
                onClick={isEditing ? () => onSelectImageAsset?.('hero') : undefined}
                className={`relative aspect-[16/11] w-full overflow-hidden border border-[#CDD5C2] bg-[#F2F4EE] ${
                  isEditing ? 'cursor-pointer' : ''
                }`}
              >
                <img
                  src={heroPhoto}
                  alt={`Ảnh cưới ${groomShort} & ${brideShort}`}
                  className="h-full w-full object-cover object-top"
                />
                {isEditing && onSelectImageAsset && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectImageAsset('hero');
                    }}
                    className="absolute right-3 top-3 z-20 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#C6CFBA] bg-white/95 px-3 py-1 text-[10.5px] font-semibold text-[#3C442E] shadow-xs hover:bg-white"
                  >
                    <Camera className="h-3 w-3" />
                    <span>Đổi ảnh bìa</span>
                  </button>
                )}
              </div>
              <div className="mt-2 flex items-center justify-between text-[9.5px] tracking-[0.2em] text-[#697257]">
                <span className="uppercase">MAGNOLIA EDITION</span>
                <span>
                  {dateParts.dayPadded}.{dateParts.monthPadded}.{dateParts.year}
                </span>
              </div>
            </div>
          </section>

          <SeamlessOliveDivider className="my-4" />

          {/* --------------------------------------------------------------------
              KHỐI 2 — NỘI DUNG THIỆP MỜI SONG CỘT KẺ DỌC (TRỰC TIẾP TRÊN GIẤY LIỀN)
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-5 py-6 sm:px-7">
                {/* Floating Botanical Accents Bleed Naturally From The Continuous Sheet Margin */}
                <img
                  src={MAGNOLIA_BR_ART}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none absolute -right-4 -top-2 z-0 w-32 -scale-y-100 opacity-90 mix-blend-multiply sm:w-36"
                />
                <img
                  src={MAGNOLIA_TL_ART}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none absolute -bottom-2 -left-4 z-0 w-32 -scale-y-100 opacity-90 mix-blend-multiply sm:w-36"
                />

                {/* ICONIC TWO-COLUMN LETTERPRESS SPREAD DIVIDED BY VERTICAL OLIVE RULE */}
                <div className="relative z-10 grid grid-cols-2 divide-x divide-[#747E5E]/55">
                  {/* LEFT COLUMN: BỮA CƠM THÂN MẬT & KÍNH GỬI */}
                  <div className="flex flex-col items-center justify-between pr-2.5 text-center sm:pr-4">
                    <InterlockedMonogram
                      firstChar={groomInitial}
                      secondChar={brideInitial}
                      scriptFont={resolvedScriptFont}
                      size="sm"
                    />

                    <div className="mt-2 w-full">
                      <p className="text-[9.5px] text-[#454D36] sm:text-[10px]">
                        Trân trọng kính mời:
                      </p>
                      <p className="mt-0.5 truncate border-b border-dotted border-[#8A9279] pb-0.5 text-[10px] font-medium text-[#2C3321]">
                        {guestName || 'Quý khách cùng gia đình'}
                      </p>
                    </div>

                    <p className="mt-2.5 text-[9.5px] leading-[1.55] text-[#464E37] sm:text-[10.5px]">
                      Tới dự bữa cơm thân mật chung vui cùng gia đình chúng tôi
                    </p>

                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-2.5 text-[16px] font-semibold tracking-wide text-[#A68B46] sm:text-[18px]"
                    >
                      Vào hồi {banquetTimeLabel}
                    </p>

                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1.5 text-[11px] font-semibold leading-snug text-[#2E3524] sm:text-[12px]"
                    >
                      {dateParts.weekdayUpper}, ngày {dateParts.dayPadded} - {dateParts.monthPadded}{' '}
                      - {dateParts.year}
                    </p>
                    {card.lunarDateDisplay && (
                      <p className="mt-0.5 text-[9px] italic leading-snug text-[#5D664D] sm:text-[9.5px]">
                        ({card.lunarDateDisplay})
                      </p>
                    )}

                    <p className="mt-2.5 text-[9px] font-semibold uppercase tracking-[0.06em] text-[#A68B46] sm:text-[9.5px]">
                      TẠI {banquetEvent?.venueName || 'TRUNG TÂM TỔ CHỨC TIỆC CƯỚI'}
                    </p>
                    {banquetEvent?.address && (
                      <p className="mt-0.5 text-[9px] leading-relaxed text-[#454D36] sm:text-[9.5px]">
                        {banquetEvent.address}
                      </p>
                    )}

                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-3 text-[23px] leading-none text-[#454E33] sm:text-[26px]"
                    >
                      Kính gửi
                    </p>
                  </div>

                  {/* RIGHT COLUMN: LỄ THÀNH HÔN & HAI GIA ĐÌNH */}
                  <div className="flex flex-col items-center justify-between pl-2.5 text-center sm:pl-4">
                    <div className="w-full">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#353D29] sm:text-[11px]">
                        TRÂN TRỌNG KÍNH MỜI
                      </p>
                      <div className="mx-auto mt-1.5 w-4/5 border-b border-dotted border-[#8A9279]" />
                    </div>

                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-2 text-[10.5px] italic leading-snug text-[#464E37] sm:text-[11.5px]"
                    >
                      Tới dự Lễ Thành Hôn của hai con chúng tôi:
                    </p>

                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1.5 flex flex-wrap items-center justify-center gap-1 text-[20px] leading-tight text-[#434C32] sm:text-[22px]"
                    >
                      <span>{groomShort}</span>
                      <Heart className="inline h-3.5 w-3.5 fill-[#B5984F] text-[#B5984F]" />
                      <span>{brideShort}</span>
                    </p>

                    <p className="mt-2 text-[10px] font-medium text-[#373F2B] sm:text-[10.5px]">
                      Tổ chức vào hồi {ceremonyTimeLabel}
                    </p>

                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1 text-[11px] font-semibold leading-snug text-[#A68B46] sm:text-[12px]"
                    >
                      {dateParts.weekdayUpper}, ngày {dateParts.dayPadded} - {dateParts.monthPadded}{' '}
                      - {dateParts.year}
                    </p>
                    {card.lunarDateDisplay && (
                      <p className="mt-0.5 text-[9px] italic leading-snug text-[#5D664D] sm:text-[9.5px]">
                        ({card.lunarDateDisplay})
                      </p>
                    )}

                    <p className="mt-2 text-[9.5px] font-semibold text-[#353D29] sm:text-[10px]">
                      Tại {ceremonyEvent?.venueName || 'gia đình nhà trai'}:
                    </p>
                    {(ceremonyEvent?.address || card.groom.familyAddress) && (
                      <p className="mt-0.5 text-[9px] italic leading-relaxed text-[#4E563E] sm:text-[9.5px]">
                        {ceremonyEvent?.address || card.groom.familyAddress}
                      </p>
                    )}

                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-2 text-[9.5px] italic leading-snug text-[#4F5840] sm:text-[10px]"
                    >
                      Sự hiện diện của Quý khách là niềm vinh hạnh cho gia đình chúng tôi.
                    </p>

                    <div className="mt-2.5 grid w-full grid-cols-2 gap-1.5 border-t border-dotted border-[#8E967B] pt-2 text-left text-[8.5px] leading-[1.45] text-[#353D29] sm:text-[9px]">
                      <div>
                        <p className="font-medium">{card.groom.fatherName}</p>
                        <p>{card.groom.motherName}</p>
                      </div>
                      <div className="border-l border-dotted border-[#B6BEA8] pl-1.5">
                        <p className="font-medium">{card.bride.fatherName}</p>
                        <p>{card.bride.motherName}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* SEAMLESS GROOM & BRIDE PORTRAIT PAIR DIRECTLY BELOW ON SAME PAPER */}
                <div className="relative z-10 mt-8 grid grid-cols-2 gap-4 border-t border-dotted border-[#A2AB92]/80 pt-7">
                  <div className="flex flex-col items-center text-center">
                    <div
                      onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                      className={`relative aspect-[4/4.6] w-full overflow-hidden border border-[#CFD7C5] bg-[#F3F5EF] p-1 ${
                        isEditing ? 'cursor-pointer' : ''
                      }`}
                    >
                      <img
                        src={card.groom.avatarUrl || heroPhoto}
                        alt={card.groom.fullName}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                      {isEditing && onSelectImageAsset && (
                        <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#3D462F] shadow-xs">
                          <Camera className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <span className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#9E8544]">
                      {card.groom.roleTitle || 'Chú Rể'}
                    </span>
                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-0.5 text-[23px] leading-tight text-[#333B27]"
                    >
                      {card.groom.fullName}
                    </p>
                  </div>

                  <div className="flex flex-col items-center text-center">
                    <div
                      onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                      className={`relative aspect-[4/4.6] w-full overflow-hidden border border-[#CFD7C5] bg-[#F3F5EF] p-1 ${
                        isEditing ? 'cursor-pointer' : ''
                      }`}
                    >
                      <img
                        src={card.bride.avatarUrl || heroPhoto}
                        alt={card.bride.fullName}
                        loading="lazy"
                        className="h-full w-full object-cover object-top"
                      />
                      {isEditing && onSelectImageAsset && (
                        <span className="absolute right-2 top-2 rounded-full bg-white/95 p-1 text-[#3D462F] shadow-xs">
                          <Camera className="h-3 w-3" />
                        </span>
                      )}
                    </div>
                    <span className="mt-2 text-[9.5px] font-semibold uppercase tracking-[0.2em] text-[#9E8544]">
                      {card.bride.roleTitle || 'Cô Dâu'}
                    </span>
                    <p
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-0.5 text-[23px] leading-tight text-[#333B27]"
                    >
                      {card.bride.fullName}
                    </p>
                  </div>
                </div>
              </section>
            </MagnoliaReveal>
          )}

          <SeamlessOliveDivider className="my-3" />

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH CƯỚI NGANG & ĐẾM NGƯỢC ĐƯỜNG KẺ MẢNH (KHÔNG HỘP KHUNG)
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative px-6 py-6 sm:px-7">
                <div className="grid grid-cols-[118px_1fr] items-center gap-3.5 pb-5">
                  <div className="flex flex-col items-center border-r border-[#6D7759]/45 pr-3 text-center">
                    <span className="text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#9E8544]">
                      {dateParts.weekdayUpper}
                    </span>
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="mt-1 text-[48px] font-semibold leading-none text-[#333B27]"
                    >
                      {dateParts.dayPadded}
                    </span>
                    <span className="mt-1 text-[10.5px] font-medium tracking-[0.18em] text-[#5B644A]">
                      THÁNG {dateParts.monthPadded}
                    </span>
                    <span className="text-[11px] font-semibold tracking-[0.22em] text-[#9E8544]">
                      {dateParts.year}
                    </span>
                  </div>

                  <div>
                    <div className="grid grid-cols-7 gap-0.5 text-center text-[9.5px] font-semibold text-[#6F795B]">
                      {WEEKDAYS_VI.map((wd) => (
                        <div key={wd} className="py-0.5">
                          {wd}
                        </div>
                      ))}
                    </div>
                    <div className="mt-1 grid grid-cols-7 gap-y-1 text-center text-[11px]">
                      {dateParts.cells.map((dayNum, idx) => {
                        const isWeddingDay = dayNum === dateParts.day;
                        if (!dayNum) return <div key={`blank-${idx}`} />;
                        return (
                          <button
                            key={dayNum}
                            type="button"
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
                            className={`relative mx-auto flex h-6 w-6 items-center justify-center rounded-full transition ${
                              isWeddingDay
                                ? 'bg-[#4B5639] font-semibold text-[#FFFBF0] ring-2 ring-[#C5AC64]/65'
                                : isEditing && onCalendarDateChange
                                  ? 'cursor-pointer text-[#3C442E] hover:bg-[#EDF1E8]'
                                  : 'cursor-default text-[#3C442E]'
                            }`}
                          >
                            {dayNum}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Hairline-Bordered Minimalist Horizontal Countdown Bar */}
                <div className="grid grid-cols-4 divide-x divide-[#B9C2AC] border-y border-[#7D8669]/45 py-3 text-center">
                  {[
                    { value: countdown.days, label: 'Ngày' },
                    { value: countdown.hours, label: 'Giờ' },
                    { value: countdown.minutes, label: 'Phút' },
                    { value: countdown.seconds, label: 'Giây' },
                  ].map((item) => (
                    <div key={item.label} className="px-1">
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[26px] font-semibold leading-none text-[#333B27]"
                      >
                        {String(item.value).padStart(2, '0')}
                      </p>
                      <p className="mt-1 text-[9.5px] font-medium uppercase tracking-[0.16em] text-[#9E8544]">
                        {item.label}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={buildGoogleCalendarUrl(calendarPayload)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[3px] border border-[#6C7759] bg-white px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#353E28] transition hover:bg-[#495537] hover:text-white"
                  >
                    <CalendarPlus className="h-3.5 w-3.5" />
                    <span>Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(calendarPayload)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#B8C2AB] bg-[#F7F9F4] px-4 py-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[#353E28] transition hover:border-[#6C7759] hover:bg-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Tải lịch (.ics)</span>
                  </button>
                </div>
              </section>
            </MagnoliaReveal>
          )}

          <SeamlessOliveDivider className="my-3" />

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH & CÁC MỐC HÔN LỄ (TRỰC TIẾP TRÊN GIẤY LIỀN)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-6 py-6 sm:px-7">
                <img
                  src={MAGNOLIA_BR_ART}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none absolute -bottom-3 -right-4 z-0 w-32 opacity-70 mix-blend-multiply"
                />

                <div className="relative z-10">
                  <div className="border-l-2 border-[#A68B46] pl-3.5 text-left">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                      OUR STORY
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-0.5 text-[32px] leading-tight text-[#353E28]"
                    >
                      {card.loveStoryTitle || 'Chuyện Tình Hoa Mộc Lan'}
                    </h2>
                  </div>

                  <p className="mt-3.5 text-[13px] leading-[1.82] text-[#454E37]">
                    {card.loveStoryText}
                  </p>

                  {timelineItems.length > 0 && (
                    <div className="mt-5 divide-y divide-dotted divide-[#9CA58C] border-t border-dotted border-[#9CA58C]">
                      {timelineItems.map((item, idx) => (
                        <div
                          key={item.id || idx}
                          className="grid grid-cols-[76px_1fr] items-baseline gap-3 py-3"
                        >
                          <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#A28743]">
                            {item.time}
                          </span>
                          <h3
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[15.5px] font-semibold text-[#2E3524]"
                          >
                            {item.title}
                          </h3>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </MagnoliaReveal>
          )}

          <SeamlessOliveDivider className="my-3" />

          {/* --------------------------------------------------------------------
              KHỐI 5 — CHƯƠNG TRÌNH & BẢN ĐỒ CHỈ ĐƯỜNG (KHÔNG HỘP KHUNG)
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-6 py-6 sm:px-7">
                <div className="text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                    WEDDING SCHEDULE
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#353E28]"
                  >
                    Địa Điểm &amp; Chỉ Đường
                  </h2>
                </div>

                <div className="mt-5 divide-y divide-dotted divide-[#9CA58C]">
                  {(card.events || []).map((ev, idx) => {
                    const safeMapUrl = sanitizeExternalUrl(ev.mapUrl);
                    return (
                      <div key={ev.id || idx} className="py-4 first:pt-2 last:pb-1">
                        <div className="border-l-2 border-[#6D7858] pl-3.5">
                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[16.5px] font-semibold uppercase tracking-[0.1em] text-[#2F3624]"
                          >
                            {ev.title}
                          </p>
                          <div className="mt-1 flex flex-wrap items-center gap-2 text-[12px] font-medium text-[#9F8542]">
                            <Clock className="h-3.5 w-3.5" />
                            <span>{ev.time}</span>
                            <span>•</span>
                            <span>{ev.date}</span>
                          </div>
                          {ev.lunarDate && (
                            <p className="mt-0.5 text-[11px] italic text-[#636D53]">
                              ({ev.lunarDate})
                            </p>
                          )}
                          <p className="mt-2 text-[13px] font-semibold text-[#353E28]">
                            {ev.venueName}
                          </p>
                          <p className="mt-0.5 text-[12px] leading-relaxed text-[#525B43]">
                            {ev.address}
                          </p>

                          {safeMapUrl && (
                            <a
                              href={safeMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 rounded-[3px] border border-[#5D6949] bg-white px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#353E28] transition hover:bg-[#495537] hover:text-white"
                            >
                              <MapPin className="h-3.5 w-3.5" />
                              <span>Xem Bản Đồ</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </MagnoliaReveal>
          )}

          <SeamlessOliveDivider className="my-3" />

          {/* --------------------------------------------------------------------
              KHỐI 6 — ALBUM ẢNH CƯỚI LIỀN MẠCH (CÂN ĐỐI 0 Ô TRỐNG + LIGHTBOX)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-6 py-6 sm:px-7">
                <div className="text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                    OUR MOMENTS
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#353E28]"
                  >
                    Album Khoảnh Khắc
                  </h2>
                </div>

                <div className="mt-5 space-y-2.5">
                  {galleryPhotos[0] && (
                    <button
                      type="button"
                      onClick={() =>
                        isEditing ? onSelectImageAsset?.('gallery:0') : setLightboxIdx(0)
                      }
                      className="group relative block aspect-[16/11] w-full cursor-pointer overflow-hidden border border-[#CDD5C2] bg-[#F4F6F0] p-1"
                    >
                      <img
                        src={galleryPhotos[0]}
                        alt="Ảnh cưới nổi bật"
                        loading="lazy"
                        className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.02]"
                      />
                    </button>
                  )}

                  {galleryPhotos.length > 1 && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {galleryPhotos.slice(1).map((url, offset, restArr) => {
                        const realIdx = offset + 1;
                        const isOddFinisher =
                          restArr.length % 2 === 1 && offset === restArr.length - 1;
                        return (
                          <button
                            key={`${url}-${realIdx}`}
                            type="button"
                            onClick={() =>
                              isEditing
                                ? onSelectImageAsset?.(`gallery:${realIdx}`)
                                : setLightboxIdx(realIdx)
                            }
                            className={`group relative w-full cursor-pointer overflow-hidden border border-[#CDD5C2] bg-[#F4F6F0] p-1 ${
                              isOddFinisher ? 'col-span-2 aspect-[16/10]' : 'aspect-[3/4]'
                            }`}
                          >
                            <img
                              src={url}
                              alt={`Khoảnh khắc cưới ${realIdx + 1}`}
                              loading="lazy"
                              className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            </MagnoliaReveal>
          )}

          <SeamlessOliveDivider className="my-3" />

          {/* --------------------------------------------------------------------
              KHỐI 7 — THIỆP HỒI ĐÁP (RSVP DOTTED-LINE FORM) & SỔ LƯU BÚT
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="relative overflow-hidden px-6 py-6 sm:px-7">
                <img
                  src={MAGNOLIA_TL_ART}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="pointer-events-none absolute -left-5 -top-3 z-0 w-28 opacity-65 mix-blend-multiply"
                />

                <div className="relative z-10">
                  <div className="text-center">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                      KINDLY REPLY
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#353E28]"
                    >
                      Thiệp Hồi Đáp &amp; Lời Chúc
                    </h2>
                    <p className="mt-1 text-[12px] text-[#555E45]">
                      Xác nhận tham dự để hai gia đình đón tiếp bạn chu đáo nhất
                    </p>
                  </div>

                  <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-4">
                    <div className="flex items-baseline gap-2 border-b border-dotted border-[#7C8567] pb-1.5">
                      <label
                        htmlFor="mag-rsvp-name"
                        className="shrink-0 text-[11px] font-medium uppercase tracking-[0.12em] text-[#586248]"
                      >
                        Tên khách *:
                      </label>
                      <input
                        id="mag-rsvp-name"
                        type="text"
                        required
                        value={rsvpName}
                        onChange={(e) => setRsvpName(e.target.value)}
                        placeholder="Nhập họ và tên của bạn"
                        className="w-full bg-transparent text-[13px] text-[#2C3321] placeholder:text-[#98A188] focus:outline-none"
                      />
                    </div>

                    <div className="flex items-baseline gap-2 border-b border-dotted border-[#7C8567] pb-1.5">
                      <label
                        htmlFor="mag-rsvp-phone"
                        className="shrink-0 text-[11px] font-medium uppercase tracking-[0.12em] text-[#586248]"
                      >
                        Điện thoại:
                      </label>
                      <input
                        id="mag-rsvp-phone"
                        type="tel"
                        value={rsvpPhone}
                        onChange={(e) => setRsvpPhone(e.target.value)}
                        placeholder="Không bắt buộc"
                        className="w-full bg-transparent text-[13px] text-[#2C3321] placeholder:text-[#98A188] focus:outline-none"
                      />
                    </div>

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
                          className={`min-h-[42px] cursor-pointer rounded-[3px] border px-3 py-2 text-[12px] font-medium transition ${
                            rsvpSide === opt.id
                              ? 'border-[#485436] bg-[#485436] text-[#FFFDF7]'
                              : 'border-[#C4CDB8] bg-[#FAFBF8] text-[#454E37] hover:border-[#6D7759]'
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
                        className={`min-h-[42px] cursor-pointer rounded-[3px] border px-3 py-2 text-[12px] font-medium transition ${
                          rsvpStatus === 'attending'
                            ? 'border-[#A38844] bg-[#A38844] text-white'
                            : 'border-[#C4CDB8] bg-[#FAFBF8] text-[#454E37] hover:border-[#A38844]'
                        }`}
                      >
                        Sẽ đến chung vui
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[42px] cursor-pointer rounded-[3px] border px-3 py-2 text-[12px] font-medium transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#737B67] bg-[#737B67] text-white'
                            : 'border-[#C4CDB8] bg-[#FAFBF8] text-[#454E37] hover:border-[#737B67]'
                        }`}
                      >
                        Tiếc quá, bận mất rồi
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between border-y border-dotted border-[#9CA58C] py-2">
                        <span className="text-[12px] text-[#454E37]">Số lượng khách tham dự</span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#B8C2AB] bg-[#F7F9F4] text-sm font-semibold text-[#353E28]"
                          >
                            -
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-semibold text-[#2E3524]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#B8C2AB] bg-[#F7F9F4] text-sm font-semibold text-[#353E28]"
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
                      placeholder="Viết lời chúc phúc gửi tới cô dâu & chú rể..."
                      className="w-full resize-none rounded-[3px] border border-[#C7D0BC] bg-[#FAFBF8] px-3 py-2.5 text-[13px] text-[#2C3321] placeholder:text-[#8E977E] focus:border-[#5D6949] focus:bg-white focus:outline-none"
                    />

                    {rsvpError && (
                      <p className="rounded bg-rose-50 px-3 py-2 text-xs text-rose-700">
                        {rsvpError}
                      </p>
                    )}

                    {rsvpDone && (
                      <div className="flex items-center gap-2 rounded border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>Cảm ơn bạn đã gửi thiệp hồi đáp &amp; lời chúc phúc!</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-[3px] bg-[#465235] px-5 py-2.5 text-[11.5px] font-semibold uppercase tracking-[0.2em] text-[#FFFDF7] shadow-xs transition hover:bg-[#384329] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Hồi Đáp & Lời Chúc'}</span>
                    </button>
                  </form>

                  {wishes.length > 0 && (
                    <div className="mt-6 border-t border-dotted border-[#9CA58C] pt-4">
                      <p className="text-[10.5px] font-semibold uppercase tracking-[0.2em] text-[#9E8544]">
                        Lời Chúc Mới Nhất ({wishes.length})
                      </p>
                      <div className="mt-3 max-h-[230px] space-y-2.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 12).map((w) => (
                          <div
                            key={w.id}
                            className="border-l-2 border-[#B39850] bg-[#FAFBF8] px-3 py-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12px] font-semibold text-[#2E3524]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#7D866D]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-[#48513A]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </MagnoliaReveal>
          )}

          <SeamlessOliveDivider className="my-3" />

          {/* --------------------------------------------------------------------
              KHỐI 8 — PHONG THƯ MỘC LAN DẤU SÁP Ô-LIU MỪNG CƯỚI (ẨN HOÀN TOÀN QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <MagnoliaReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-6 py-6 text-center sm:px-7">
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#9E8544]">
                  WEDDING GIFT
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[34px] leading-tight text-[#353E28]"
                >
                  Hộp Mừng Cưới
                </h2>
                <p className="mx-auto mt-1.5 max-w-[300px] text-[12px] leading-relaxed text-[#525B43]">
                  Sự hiện diện của bạn là món quà quý giá nhất. Nếu muốn gửi chút tâm ý từ xa, chạm
                  nhẹ vào phong thư hoa mộc lan bên dưới nhé.
                </p>

                {/* Concealed QR: Crisp Cotton-Olive Letterpress Envelope with Honey-Gold Wax Seal */}
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setGiftModalOpen(true)}
                    aria-label="Chạm mở phong thư hoa mộc lan mừng cưới"
                    className="group relative w-full max-w-[304px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5B6847]"
                  >
                    <div
                      style={{
                        background:
                          'linear-gradient(155deg, #FFFFFF 0%, #F7F8F2 60%, #ECEFE4 100%)',
                        boxShadow:
                          '0 18px 36px -18px rgba(46,56,36,0.34), 0 2px 8px rgba(46,56,36,0.1)',
                      }}
                      className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[4px] border border-[#8E987A] transition-transform duration-500 ease-out group-hover:-translate-y-1"
                    >
                      <div className="pointer-events-none absolute inset-2 border border-[#B8C1A8]" />

                      <img
                        src={MAGNOLIA_TL_ART}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        className="pointer-events-none absolute -left-3 -top-3 w-20 opacity-85 mix-blend-multiply"
                      />

                      <svg
                        viewBox="0 0 320 210"
                        fill="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                      >
                        <path
                          d="M0 210 L118 118 M320 210 L202 118"
                          stroke="#8E987A"
                          strokeWidth="0.9"
                          strokeOpacity="0.6"
                        />
                        <path
                          d="M0 0 L160 122 L320 0 Z"
                          fill="#F4F6EE"
                          fillOpacity="0.88"
                          stroke="#7B8568"
                          strokeWidth="1"
                          strokeOpacity="0.8"
                        />
                      </svg>

                      <div
                        style={{
                          background:
                            'radial-gradient(circle at 30% 24%, #F9ECC2 0%, #CBB068 54%, #957A39 100%)',
                          boxShadow:
                            '0 8px 18px -6px rgba(46,56,36,0.48), inset 0 1.5px 4px rgba(255,255,255,0.85)',
                        }}
                        className="absolute left-1/2 top-[56%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#FFF8E4] transition-transform duration-500 group-hover:scale-108"
                      >
                        <span
                          style={{ fontFamily: resolvedScriptFont }}
                          className="text-[17px] font-bold leading-none text-[#2F3722]"
                        >
                          {groomInitial}&amp;{brideInitial}
                        </span>
                      </div>

                      <div className="absolute inset-x-0 bottom-3 z-20 flex justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-[3px] border border-[#6C7759] bg-white/95 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#353E28] transition group-hover:bg-[#465235] group-hover:text-white">
                          <Gift className="h-3 w-3" />
                          <span>Chạm mở phong thư mừng cưới</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              </section>
            </MagnoliaReveal>
          )}

          <SeamlessOliveDivider className="my-3" />

          {/* SEAMLESS CLOSING SIGN-OFF ON THE SAME CONTINUOUS PAPER SHEET */}
          <footer className="relative overflow-hidden px-6 pb-8 pt-6 text-center sm:px-7">
            <img
              src={MAGNOLIA_BR_ART}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="pointer-events-none absolute -bottom-3 -right-3 z-0 w-36 opacity-85 mix-blend-multiply"
            />

            <div className="relative z-10">
              <InterlockedMonogram
                firstChar={groomInitial}
                secondChar={brideInitial}
                scriptFont={resolvedScriptFont}
                size="sm"
              />
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-2 text-[36px] leading-none text-[#3C452D]"
              >
                Kính gửi &amp; Cảm ơn
              </p>
              <p className="mx-auto mt-2 max-w-[285px] text-[12px] leading-relaxed text-[#525B43]">
                Cảm ơn bạn đã dành thời gian quý báu đến chung vui và chúc phúc cho ngày trọng đại
                của hai gia đình!
              </p>
              <div className="mx-auto my-4 w-24 border-b border-dotted border-[#8E967B]" />
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.22em] text-[#9E8544]">
                {groomShort} &amp; {brideShort}
              </p>

              <button
                type="button"
                onClick={handleReplayOpening}
                className="mt-5 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-[3px] border border-[#B8C2AB] bg-[#FAFBF8] px-4 py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#3C452D] transition hover:border-[#5D6949] hover:bg-white"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại mở phong bì</span>
              </button>
            </div>
          </footer>
        </main>

        {/* FLOATING AUDIO + COMPACT AUTO-SCROLL CONTROLS (PRESERVED!) */}
        <div
          style={{ bottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          className={`${
            isMobileFrame
              ? 'sticky z-[55] px-4 pb-3'
              : 'fixed left-1/2 z-[55] w-full max-w-[448px] -translate-x-1/2 px-4'
          } pointer-events-none flex items-center justify-between`}
        >
          {card.music?.enabled && musicSpec.source !== 'spotify' ? (
            <button
              type="button"
              onClick={toggleMusic}
              aria-label={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              title={isMusicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#6E785A] bg-[#465235]/95 text-[#FFFBF0] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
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
                variant="olive"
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

      {/* VIETQR GIFT MODAL (Opens ONLY when guest taps the sealed magnolia envelope) */}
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
            className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/14 text-white transition hover:bg-white/25"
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
        @keyframes magSunDriftA {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(28px, 22px, 0) scale(1.08);
          }
        }
        @keyframes magSunDriftB {
          0% {
            transform: translate3d(0, 0, 0) scale(1);
          }
          100% {
            transform: translate3d(-26px, -20px, 0) scale(1.1);
          }
        }
        @keyframes magAmbientMote {
          0% {
            opacity: 0.28;
            transform: translate3d(0, 0, 0) scale(0.85);
          }
          50% {
            opacity: 0.82;
            transform: translate3d(10px, -16px, 0) scale(1.15);
          }
          100% {
            opacity: 0.32;
            transform: translate3d(-8px, -28px, 0) scale(0.9);
          }
        }
        @keyframes magFlapShimmer {
          0%, 62% {
            transform: translate3d(-120%, 0, 0);
          }
          100% {
            transform: translate3d(140%, 0, 0);
          }
        }
        @keyframes magSealBreathe {
          0%, 100% {
            opacity: 0.52;
            transform: scale(0.94);
          }
          50% {
            opacity: 0.94;
            transform: scale(1.1);
          }
        }
        @keyframes magLightBloom {
          0% {
            opacity: 0;
            transform: scale(0.5);
          }
          34% {
            opacity: 0.92;
            transform: scale(1.12);
          }
          100% {
            opacity: 0;
            transform: scale(1.75);
          }
        }
        @keyframes magRippleRing {
          0% {
            opacity: 0.8;
            transform: scale(0.55);
          }
          100% {
            opacity: 0;
            transform: scale(3.5);
          }
        }
        @keyframes magPetalDrift {
          0% {
            opacity: 0;
            transform: translate3d(var(--sx), var(--sy), 0) scale(0.45) rotate(0deg);
          }
          22% {
            opacity: 0.92;
          }
          78% {
            opacity: 0.65;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--ex), var(--ey), 0) scale(0.84) rotate(var(--pr));
          }
        }
      `}</style>
    </div>
  );
};
