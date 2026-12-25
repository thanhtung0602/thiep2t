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

export interface WatercolorAltarCanopyViewProps {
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

const CANOPY_TOP_ART = '/images/vn-wedding/watercolor-blush-canopy-top.jpg';
const CEREMONY_AISLE_ART = '/images/vn-wedding/watercolor-ceremony-aisle-bottom.jpg';

/** 12 blush-rose petals & tiny eucalyptus leaves cascading smoothly when the ceremony ribbon unties */
const WATERCOLOR_CANOPY_PETALS: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
}> = [
  { x: -124, y: -112, rotate: -48, size: 13, delay: 0.03, color: '#F3C8D3' },
  { x: 122, y: -104, rotate: 54, size: 12, delay: 0.06, color: '#E8B0C0' },
  { x: -148, y: -16, rotate: -72, size: 11, delay: 0.1, color: '#9AB396' },
  { x: 150, y: -20, rotate: 68, size: 12, delay: 0.09, color: '#FCE8EE' },
  { x: -94, y: -146, rotate: -24, size: 10, delay: 0.14, color: '#F8D7E0' },
  { x: 96, y: -148, rotate: 28, size: 10, delay: 0.12, color: '#B4C9AE' },
  { x: -106, y: 88, rotate: -118, size: 11, delay: 0.16, color: '#F2C1CE' },
  { x: 110, y: 84, rotate: 124, size: 11, delay: 0.18, color: '#E9B5C3' },
  { x: -46, y: 124, rotate: -140, size: 9, delay: 0.2, color: '#8FA88B' },
  { x: 48, y: 120, rotate: 146, size: 9, delay: 0.22, color: '#FBE5EC' },
  { x: -34, y: -158, rotate: -16, size: 9, delay: 0.24, color: '#E4A7B8' },
  { x: 38, y: -154, rotate: 20, size: 9, delay: 0.26, color: '#A5BD9F' },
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

/** Delicate hand-drawn botanical sprig divider */
const BotanicalLeafSprig: React.FC<{ className?: string }> = ({ className = 'h-5 w-24' }) => (
  <svg viewBox="0 0 120 24" fill="none" className={className} aria-hidden="true">
    <path
      d="M8 12 H48 M72 12 H112"
      stroke="#A7BBA3"
      strokeWidth="0.9"
      strokeLinecap="round"
    />
    <path
      d="M60 12 C56 7, 50 6, 48 12 C50 18, 56 17, 60 12 Z"
      fill="#E9B8C5"
      fillOpacity="0.65"
      stroke="#8CA488"
      strokeWidth="0.9"
    />
    <path
      d="M60 12 C64 7, 70 6, 72 12 C70 18, 64 17, 60 12 Z"
      fill="#E9B8C5"
      fillOpacity="0.65"
      stroke="#8CA488"
      strokeWidth="0.9"
    />
    <circle cx="60" cy="12" r="2.2" fill="#5D7858" />
  </svg>
);

/** One-shot IntersectionObserver reveal (pure GPU transform & opacity) */
const WatercolorReveal: React.FC<{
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
        rootMargin: '0px 0px -30px 0px',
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
  const parsed = extractYmdHmFromIso(iso, fromDisplay || '2026-10-30', '18:00');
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

export const WatercolorAltarCanopyView: React.FC<WatercolorAltarCanopyViewProps> = ({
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

  const autoTextSyncKey = `watercolor-altar|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(cardRootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // ============================================================================
  // UNIQUE OPENING STATE: "BOTANICAL ORGANZA ALTAR DRAPE LIFT & CANOPY BLOOM"
  // 'sealed' -> 'untie' (emerald ribbon unties + blush petals cascade)
  //          -> 'lift-drapes' (sheer organza drapes sweep UPWARD-OUTWARD along arc)
  //          -> 'dissolve' (silky pure-GPU cross-dissolve onto Hero underneath)
  //          -> 'open'
  // ============================================================================
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;
  const [drapePhase, setDrapePhase] = useState<
    'sealed' | 'untie' | 'lift-drapes' | 'dissolve' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  useEffect(() => () => clearOpenTimers(), [clearOpenTimers]);

  useEffect(() => {
    if (isOpen) {
      setDrapePhase('open');
    } else {
      clearOpenTimers();
      setDrapePhase('sealed');
    }
  }, [isOpen, clearOpenTimers]);

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      setDrapePhase('sealed');
      if (typeof envelopeOpenExternal !== 'boolean') {
        setInternalOpen(false);
      }
    }
  }, [animationReplayNonce, envelopeOpenExternal, clearOpenTimers]);

  // Prevent background desktop wheel/touch scroll while sealed WITHOUT toggling scrollbar/overflow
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

  // Music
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

  // Modals & Lightbox (QR stays concealed inside the watercolor blush-floral letter until tapped!)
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

  const primaryEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
  const groomShort = card.groom.shortName.trim() || card.groom.fullName.trim() || 'Minh Quân';
  const brideShort = card.bride.shortName.trim() || card.bride.fullName.trim() || 'Khánh Linh';
  const timeFormatted = formatViTimeLabel(
    card.weddingTimeDisplay || primaryEvent?.time || '18:00',
    'colon'
  );

  const galleryPhotos = useMemo(() => {
    const base = Array.isArray(card.gallery) ? card.gallery.filter(Boolean) : [];
    return base.length > 0 ? base : [card.heroPhotoUrl || '/images/vn-wedding/couple-garden-sunlight.webp'];
  }, [card.gallery, card.heroPhotoUrl]);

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

  const handleOpenAltarDrape = useCallback(() => {
    if (drapePhase !== 'sealed' || isOpen) return;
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
      setDrapePhase('dissolve');
      const tReduced = window.setTimeout(() => {
        setDrapePhase('open');
        setOpenState(true);
      }, 200);
      openTimersRef.current = [tReduced];
      return;
    }

    // Beat 1: Untie emerald-sage ribbon bow + cascade blush rose petals
    setDrapePhase('untie');

    // Beat 2: Sweep sheer bridal organza drapes UPWARD & OUTWARD into the hanging floral arch
    const tLift = window.setTimeout(() => {
      setDrapePhase('lift-drapes');
    }, 340);

    // Beat 3: Pure-GPU cross-dissolve straight into the Watercolor Ceremony Altar Hero underneath
    const tDissolve = window.setTimeout(() => {
      setDrapePhase('dissolve');
    }, 1580);

    const tDone = window.setTimeout(() => {
      setDrapePhase('open');
      setOpenState(true);
    }, 2420);

    openTimersRef.current = [tLift, tDissolve, tDone];
  }, [
    drapePhase,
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
      setDrapePhase('sealed');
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
      venueName: primaryEvent?.venueName || 'Vườn Hồng Lễ Đường',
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
    gift: 'Bức thư mừng cưới',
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

  const isUntying = drapePhase !== 'sealed';
  const isLiftingDrapes = drapePhase === 'lift-drapes' || drapePhase === 'dissolve';
  const isDissolving = drapePhase === 'dissolve';

  return (
    <div
      style={{
        fontFamily: resolvedBodyFont,
        ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
      }}
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-white'
            : 'min-h-full bg-white'
          : 'min-h-[100dvh] bg-[#EDF1EC] sm:px-4 sm:py-6'
      }`}
    >
      {/* MAIN PURE-WHITE WATERCOLOR PAPER COLUMN (ALWAYS stable natural height on desktop = 0px jolt!) */}
      <div
        ref={cardRootRef}
        style={{
          backgroundColor: '#FFFFFF',
          color: '#2B3D2B',
        }}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[28px] sm:shadow-[0_32px_88px_-24px_rgba(38,56,38,0.22)] sm:ring-1 sm:ring-[#DFE6DC]'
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
            PHA 0 — UNIQUE OPENING: BOTANICAL ORGANZA ALTAR DRAPE LIFT & CANOPY BLOOM
            Sheer white bridal organza drapes tied at the waist with an emerald-sage
            silk bow SWEEP UPWARD & OUTWARD along a curved arc into the floral arch!
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex items-stretch justify-center overflow-hidden sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: isUntying ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <section
              aria-label="Màn mở rèm voan lễ đường hoa hồng màu nước"
              style={{
                backgroundColor: '#FFFFFF',
                opacity: isDissolving ? 0 : 1,
                transition: reducedMotion
                  ? 'opacity 200ms ease-out'
                  : 'opacity 820ms cubic-bezier(0.22, 1, 0.36, 1)',
                willChange: 'opacity',
              }}
              className={`relative flex h-full w-full flex-col items-center justify-center overflow-hidden select-none ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-t-[28px] sm:shadow-[0_32px_88px_-24px_rgba(38,56,38,0.22)] sm:ring-1 sm:ring-[#DFE6DC]'
              }`}
            >
              {/* Soft Watercolor Ceremony Aisle Peeking Gently Below Behind the Sheer Drapes */}
              <img
                src={CEREMONY_AISLE_ART}
                alt=""
                aria-hidden="true"
                style={{
                  opacity: isLiftingDrapes ? 0.92 : 0.24,
                  transform: isLiftingDrapes
                    ? 'translate3d(0, 0, 0) scale(1)'
                    : 'translate3d(0, 26px, 0) scale(0.97)',
                  transition: 'opacity 1150ms ease-out, transform 1280ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-x-0 bottom-0 z-[5] w-full object-contain mix-blend-multiply"
              />

              {/* LEFT SHEER BRIDAL ORGANZA ALTAR DRAPE — Sweeps UPWARD & OUTWARD along curved arc! */}
              <div
                aria-hidden="true"
                style={{
                  transformOrigin: '0% 0%',
                  background:
                    'linear-gradient(108deg, rgba(255,255,255,0.97) 0%, rgba(252,248,250,0.94) 68%, rgba(242,235,238,0.92) 100%)',
                  boxShadow: 'inset -18px 0 32px -18px rgba(72,96,72,0.16)',
                  transform: isLiftingDrapes
                    ? 'rotate(28deg) translate3d(-44%, -46%, 0) scaleY(0.68)'
                    : 'rotate(0deg) translate3d(0, 0, 0) scaleY(1)',
                  opacity: isLiftingDrapes ? 0.08 : 1,
                  transition:
                    'transform 1320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 1100ms ease-out',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-y-0 left-0 z-20 w-[52%] rounded-br-[90px] border-r border-[#DCE5DA]"
              >
                {/* Delicate Vertical Sheer Organza Folds */}
                <div
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, transparent 0px, transparent 18px, rgba(164,184,160,0.08) 20px, transparent 24px)',
                  }}
                  className="h-full w-full"
                />
              </div>

              {/* RIGHT SHEER BRIDAL ORGANZA ALTAR DRAPE — Sweeps UPWARD & OUTWARD along curved arc! */}
              <div
                aria-hidden="true"
                style={{
                  transformOrigin: '100% 0%',
                  background:
                    'linear-gradient(252deg, rgba(255,255,255,0.97) 0%, rgba(252,248,250,0.94) 68%, rgba(242,235,238,0.92) 100%)',
                  boxShadow: 'inset 18px 0 32px -18px rgba(72,96,72,0.16)',
                  transform: isLiftingDrapes
                    ? 'rotate(-28deg) translate3d(44%, -46%, 0) scaleY(0.68)'
                    : 'rotate(0deg) translate3d(0, 0, 0) scaleY(1)',
                  opacity: isLiftingDrapes ? 0.08 : 1,
                  transition:
                    'transform 1320ms cubic-bezier(0.22, 1, 0.36, 1), opacity 1100ms ease-out',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute inset-y-0 right-0 z-20 w-[52%] rounded-bl-[90px] border-l border-[#DCE5DA]"
              >
                <div
                  style={{
                    background:
                      'repeating-linear-gradient(90deg, transparent 0px, transparent 18px, rgba(164,184,160,0.08) 20px, transparent 24px)',
                  }}
                  className="h-full w-full"
                />
              </div>

              {/* Top Watercolor Blush-Rose Canopy Overhead (Breathes gently open when drapes lift!) */}
              <img
                src={CANOPY_TOP_ART}
                alt=""
                aria-hidden="true"
                style={{
                  transform: isLiftingDrapes ? 'scale(1.05) translate3d(0, -4px, 0)' : 'scale(1)',
                  transition: 'transform 1300ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform',
                }}
                className="pointer-events-none absolute inset-x-0 top-0 z-30 w-full object-contain mix-blend-multiply"
              />

              {/* Soft Blush Watercolor Wash Halo Blooming on Untie */}
              <div
                aria-hidden="true"
                style={{
                  width: '320px',
                  height: '320px',
                  background:
                    'radial-gradient(circle, rgba(246,216,225,0.62) 0%, rgba(214,230,210,0.22) 48%, transparent 72%)',
                  opacity: isUntying ? 0.85 : 0,
                  transform: isLiftingDrapes ? 'scale(1.36)' : isUntying ? 'scale(0.95)' : 'scale(0.5)',
                  transition:
                    'opacity 880ms ease-out, transform 1180ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-[32] rounded-full"
              />

              {/* 12 Blush-Rose Petals & Sage Leaves Cascading Outward on Untie */}
              {isUntying && !reducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[35] flex items-center justify-center"
                >
                  {WATERCOLOR_CANOPY_PETALS.map((petal, idx) => (
                    <span
                      key={idx}
                      style={{
                        width: `${petal.size}px`,
                        height: `${Math.round(petal.size * 0.62)}px`,
                        backgroundColor: petal.color,
                        borderRadius: '72% 14% 72% 14%',
                        boxShadow: '0 2px 6px rgba(56,78,56,0.12)',
                        animation: `wcAltarPetalDrift 1480ms cubic-bezier(0.22, 1, 0.36, 1) ${petal.delay}s forwards`,
                        ['--wx' as string]: `${petal.x}px`,
                        ['--wy' as string]: `${petal.y}px`,
                        ['--wr' as string]: `${petal.rotate}deg`,
                        willChange: 'transform, opacity',
                      }}
                      className="absolute opacity-0"
                    />
                  ))}
                </div>
              )}

              {/* Horizontal Emerald-Sage Ribbon Band Cinching the Organza Drapes (Unties on Tap!) */}
              <div
                aria-hidden="true"
                style={{
                  transform: isUntying ? 'scaleX(0.18)' : 'scaleX(1)',
                  opacity: isUntying ? 0 : 0.88,
                  transition:
                    'transform 620ms cubic-bezier(0.22, 1, 0.36, 1), opacity 520ms ease-out',
                  willChange: 'transform, opacity',
                  background:
                    'linear-gradient(90deg, rgba(132,160,128,0.16) 0%, rgba(98,130,95,0.52) 50%, rgba(132,160,128,0.16) 100%)',
                }}
                className="pointer-events-none absolute inset-x-0 top-1/2 z-[34] h-[14px] -translate-y-1/2 border-y border-[#88A385]/45"
              />

              {/* Center Couple Preview & Pressed-Rose Ribbon Medallion Trigger */}
              <div
                style={{
                  opacity: isUntying ? 0 : 1,
                  transform: isUntying
                    ? 'translate3d(0, -14px, 0) scale(0.94)'
                    : 'translate3d(0, 0, 0) scale(1)',
                  transition:
                    'opacity 520ms cubic-bezier(0.22, 1, 0.36, 1), transform 580ms cubic-bezier(0.22, 1, 0.36, 1)',
                  willChange: 'transform, opacity',
                }}
                className="relative z-40 flex max-w-[330px] flex-col items-center px-6 pt-16 text-center"
              >
                {guestName && (
                  <p className="mb-3 rounded-full border border-[#DCE5DA] bg-white/95 px-4 py-1 text-[10.5px] font-medium tracking-[0.14em] text-[#4C6449] shadow-xs">
                    Kính mời: <strong className="font-semibold text-[#243824]">{guestName}</strong>
                  </p>
                )}

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#5B7058]"
                >
                  THE WEDDING OF
                </p>

                <div
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-2 flex flex-col items-center text-[42px] leading-[0.95] text-[#223522]"
                >
                  <span className="-translate-x-3">
                    {groomShort} <span className="text-[28px] text-[#7D977A]">&amp;</span>
                  </span>
                  <span className="translate-x-4">{brideShort}</span>
                </div>

                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-3 text-[11px] font-semibold uppercase tracking-[0.24em] text-[#667B63]"
                >
                  {dateParts.dayPadded} • {dateParts.monthPadded} • {dateParts.year}
                </p>

                {/* Sculpted Emerald Silk Bow & Blush-Rose Pressed-Flower Medallion Button */}
                <button
                  type="button"
                  onClick={handleOpenAltarDrape}
                  aria-label="Chạm vén màn lễ đường mở thiệp cưới"
                  className="group relative mt-7 flex flex-col items-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#698766]"
                >
                  {/* Hand-drawn Emerald Silk Ribbon Bow SVG */}
                  <svg
                    viewBox="0 0 110 42"
                    fill="none"
                    aria-hidden="true"
                    className="-mb-3 h-9 w-24 transition-transform duration-300 group-hover:scale-105"
                  >
                    <path
                      d="M52 28 C38 8, 12 6, 12 20 C12 31, 34 33, 52 28 Z"
                      fill="#7D9A79"
                      fillOpacity="0.28"
                      stroke="#597655"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M58 28 C72 8, 98 6, 98 20 C98 31, 76 33, 58 28 Z"
                      fill="#7D9A79"
                      fillOpacity="0.28"
                      stroke="#597655"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M49 28 L34 40 M61 28 L76 40"
                      stroke="#597655"
                      strokeWidth="1.35"
                      strokeLinecap="round"
                    />
                  </svg>

                  {/* Blush-Rose Pressed Wax Medallion */}
                  <span
                    style={{
                      background:
                        'radial-gradient(circle at 30% 26%, #FFF8FA 0%, #F4D5DF 55%, #D9A2B3 100%)',
                      boxShadow:
                        '0 12px 26px -8px rgba(154,94,114,0.38), inset 0 1.5px 4px rgba(255,255,255,0.9)',
                    }}
                    className="flex h-[76px] w-[76px] items-center justify-center rounded-full border-2 border-white transition-transform duration-300 group-hover:scale-105 group-active:scale-95"
                  >
                    <span className="flex h-[62px] w-[62px] items-center justify-center rounded-full border border-white/75">
                      <Heart className="h-5 w-5 fill-[#FFFDFD]/85 text-[#8E4B60]" />
                    </span>
                  </span>

                  <span className="mt-3.5 inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#B9CBB6] bg-white/95 px-5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2F462F] shadow-xs transition group-hover:border-[#5D7A59] group-hover:bg-[#344B34] group-hover:text-white">
                    <span>Chạm Vén Màn Mở Thiệp</span>
                  </span>
                </button>
              </div>
            </section>
          </div>
        )}

        {/* ========================================================================
            MAIN WATERCOLOR WEDDING INVITATION BODY (PRE-MOUNTED = 0px DESKTOP JOLT!)
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* --------------------------------------------------------------------
              KHỐI 1 — HERO POSTER (WATERCOLOR BLUSH CANOPY + CEREMONY ALTAR AISLE)
              Đúng tinh thần thanh thoát của ảnh mẫu: giấy trắng tinh khôi, giàn hoa
              màu nước hồng phấn – lá xanh ôm đỉnh, tên chữ ký nghiêng thanh mảnh,
              ngày/giờ/địa điểm thoáng đãng, và tranh màu nước cô dâu chú rể bước lên
              lễ đường hoa rèm voan bên dưới.
             -------------------------------------------------------------------- */}
          <section className="relative flex min-h-[750px] w-full flex-col justify-between overflow-hidden bg-white sm:min-h-[790px]">
            {/* Studio Freeform Canvas Elements Layer */}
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

            {/* Top Hanging Blush-Rose & Eucalyptus Watercolor Canopy */}
            <div className="pointer-events-none relative z-10 w-full">
              <img
                src={CANOPY_TOP_ART}
                alt=""
                aria-hidden="true"
                className="w-full object-contain mix-blend-multiply"
              />
            </div>

            {/* Center Airy Editorial Calligraphy & Schedule Block */}
            <div className="relative z-20 -mt-20 flex flex-col items-center px-6 text-center sm:-mt-24">
              {guestName && (
                <p className="mb-2.5 rounded-full border border-[#DCE5DA] bg-[#F8FBF7] px-3.5 py-0.5 text-[10px] font-medium tracking-[0.14em] text-[#4C6449]">
                  Kính mời: <strong className="font-semibold text-[#243824]">{guestName}</strong>
                </p>
              )}

              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="text-[11px] font-semibold uppercase tracking-[0.32em] text-[#4C5F49]"
              >
                THE WEDDING OF • LỄ THÀNH HÔN
              </p>

              {/* Diagonal Stacked Forest-Green Signature Calligraphy Couple Names */}
              <h1
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-4 flex flex-col items-center text-[46px] font-normal leading-[0.96] text-[#223522] sm:text-[52px]"
              >
                <span className="-translate-x-4">
                  {groomShort}{' '}
                  <span className="ml-1 text-[30px] text-[#6B8568]">&amp;</span>
                </span>
                <span className="mt-1 translate-x-5">{brideShort}</span>
              </h1>

              {/* Clean Spaced Uppercase Date, Time & Venue Lines */}
              <div
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-6 space-y-1 text-[#3B4C39]"
              >
                <p className="text-[12px] font-semibold uppercase tracking-[0.2em]">
                  {dateParts.weekdayUpper}, {dateParts.dayPadded} THÁNG {dateParts.monthPadded},{' '}
                  {dateParts.year} • LÚC {timeFormatted}
                </p>
                <p className="text-[11.5px] font-medium uppercase tracking-[0.16em] text-[#556953]">
                  {primaryEvent?.venueName || 'Vườn Hồng Lễ Đường'}
                </p>
                {primaryEvent?.address && (
                  <p className="mx-auto max-w-[310px] text-[10.5px] tracking-[0.1em] text-[#6E806C]">
                    {primaryEvent.address}
                  </p>
                )}
              </div>

              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-4 text-[22px] italic text-[#5B7258]"
              >
                tiệc cưới chung vui
              </p>
            </div>

            {/* Bottom Watercolor Wedding Ceremony Aisle Illustration */}
            <div className="relative z-10 mt-2 w-full">
              <img
                src={CEREMONY_AISLE_ART}
                alt={`Lễ đường hoa hồng ${groomShort} & ${brideShort}`}
                className="w-full object-contain mix-blend-multiply"
              />
            </div>
          </section>

          {/* Subtle Botanical Sprig Divider */}
          <div className="flex justify-center py-3">
            <BotanicalLeafSprig className="h-5 w-28" />
          </div>

          {/* --------------------------------------------------------------------
              KHỐI 2 — GIA ĐÌNH HAI BÊN & ẢNH CHÂN DUNG CÔ DÂU – CHÚ RỂ
             -------------------------------------------------------------------- */}
          {renderSection(
            'couple',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="relative rounded-[22px] border border-[#E3EAE1] bg-[#FCFDFB] px-5 py-7 text-center shadow-[0_14px_38px_-26px_rgba(38,56,38,0.18)]">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6C8469]"
                  >
                    Trân Trọng Báo Tin
                  </p>
                  <h2
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="mt-1 text-[24px] font-semibold text-[#263926]"
                  >
                    Gia Đình Hai Bên
                  </h2>

                  <div className="mt-5 grid grid-cols-2 gap-3 border-y border-[#E6ECE4] py-5">
                    <div className="flex flex-col items-center px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7D947A]">
                        Nhà Trai
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[14px] font-semibold leading-snug text-[#263926]"
                      >
                        {card.groom.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14px] font-semibold leading-snug text-[#263926]"
                      >
                        {card.groom.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#677A65]">
                        {card.groom.familyAddress}
                      </p>
                    </div>

                    <div className="flex flex-col items-center border-l border-[#E6ECE4] px-1">
                      <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7D947A]">
                        Nhà Gái
                      </span>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="mt-2 text-[14px] font-semibold leading-snug text-[#263926]"
                      >
                        {card.bride.fatherName}
                      </p>
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[14px] font-semibold leading-snug text-[#263926]"
                      >
                        {card.bride.motherName}
                      </p>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-[#677A65]">
                        {card.bride.familyAddress}
                      </p>
                    </div>
                  </div>

                  {/* Arched Couple Portraits */}
                  <div className="mt-6 grid grid-cols-2 gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('groom-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#DAE4D8] bg-[#F5F8F4] p-1 ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.groom.avatarUrl || card.heroPhotoUrl}
                          alt={card.groom.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-t-[999px] rounded-b-[10px] object-cover object-top"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-[#3A5138] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#7D947A]">
                        {card.groom.roleTitle || 'Chú Rể'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[24px] leading-tight text-[#243824]"
                      >
                        {card.groom.fullName}
                      </p>
                    </div>

                    <div className="flex flex-col items-center">
                      <div
                        onClick={isEditing ? () => onSelectImageAsset?.('bride-avatar') : undefined}
                        className={`relative aspect-[3/3.8] w-full overflow-hidden rounded-t-[999px] rounded-b-[14px] border border-[#F0D9E0] bg-[#FDF8FA] p-1 ${
                          isEditing ? 'cursor-pointer' : ''
                        }`}
                      >
                        <img
                          src={card.bride.avatarUrl || card.heroPhotoUrl}
                          alt={card.bride.fullName}
                          loading="lazy"
                          className="h-full w-full rounded-t-[999px] rounded-b-[10px] object-cover object-top"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span className="absolute right-2 top-2 rounded-full bg-white/90 p-1 text-[#A45C72] shadow-xs">
                            <Camera className="h-3 w-3" />
                          </span>
                        )}
                      </div>
                      <span className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B07184]">
                        {card.bride.roleTitle || 'Cô Dâu'}
                      </span>
                      <p
                        style={{ fontFamily: resolvedScriptFont }}
                        className="mt-0.5 text-[24px] leading-tight text-[#243824]"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 3 — LỊCH THÁNG CƯỚI & ĐẾM NGƯỢC
             -------------------------------------------------------------------- */}
          {renderSection(
            'countdown',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6C8469]"
                >
                  Save The Date
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[34px] leading-tight text-[#243824]"
                >
                  Ngày Chung Đôi
                </h2>
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="mt-1 text-[14px] font-medium text-[#4A5E48]"
                >
                  {card.weddingDateDisplay}
                </p>
                {card.lunarDateDisplay && (
                  <p className="mt-0.5 text-[11.5px] italic text-[#7B8E78]">
                    ({card.lunarDateDisplay})
                  </p>
                )}

                <div className="mt-5 rounded-[20px] border border-[#E3EAE1] bg-[#FCFDFB] px-4 py-5 shadow-xs">
                  <div className="flex items-center justify-between border-b border-[#E8EFE6] pb-3">
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-sm font-semibold uppercase tracking-[0.22em] text-[#2D432D]"
                    >
                      THÁNG {dateParts.monthPadded}
                    </span>
                    <span
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-sm font-medium tracking-[0.22em] text-[#7D947A]"
                    >
                      {dateParts.year}
                    </span>
                  </div>

                  <div className="mt-3 grid grid-cols-7 gap-1 text-[10.5px] font-semibold text-[#7A9077]">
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
                              ? 'bg-[#D68FA4] font-semibold text-white shadow-[0_6px_14px_-4px_rgba(196,112,138,0.55)]'
                              : isEditing && onCalendarDateChange
                                ? 'cursor-pointer text-[#3C503A] hover:bg-[#EDF3EC]'
                                : 'cursor-default text-[#3C503A]'
                          }`}
                        >
                          <span>{dayNum}</span>
                          {isWeddingDay && (
                            <Heart className="absolute -right-1 -top-1 h-3 w-3 fill-[#4F6E4C] text-white" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 4-Unit Botanical Countdown */}
                <div className="mt-5 grid grid-cols-4 gap-2.5">
                  {[
                    { value: countdown.days, label: 'Ngày' },
                    { value: countdown.hours, label: 'Giờ' },
                    { value: countdown.minutes, label: 'Phút' },
                    { value: countdown.seconds, label: 'Giây' },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[16px] border border-[#E3EAE1] bg-[#FCFDFB] py-3 shadow-xs"
                    >
                      <p
                        style={{ fontFamily: resolvedHeadingFont }}
                        className="text-[26px] font-semibold leading-none text-[#263926]"
                      >
                        {String(item.value).padStart(2, '0')}
                      </p>
                      <p className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#7A9077]">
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
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-full border border-[#CFDACA] bg-white px-4 py-2 text-[11.5px] font-medium text-[#354B35] transition hover:border-[#6F8B6C] hover:bg-[#F7FAF6]"
                  >
                    <CalendarPlus className="h-3.5 w-3.5 text-[#5D7A59]" />
                    <span>Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(calendarPayload)}
                    className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#CFDACA] bg-white px-4 py-2 text-[11.5px] font-medium text-[#354B35] transition hover:border-[#6F8B6C] hover:bg-[#F7FAF6]"
                  >
                    <Download className="h-3.5 w-3.5 text-[#5D7A59]" />
                    <span>Tải lịch (.ics)</span>
                  </button>
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 4 — CHUYỆN TÌNH & LỊCH TRÌNH HÔN LỄ (TIMELINE)
             -------------------------------------------------------------------- */}
          {renderSection(
            'story',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="rounded-[22px] border border-[#E3EAE1] bg-[#FCFDFB] px-5 py-7 shadow-xs">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6C8469]"
                    >
                      Our Love Story
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#243824]"
                    >
                      {card.loveStoryTitle || 'Bước Chung Một Lối'}
                    </h2>
                    <p className="mt-3 text-[13px] leading-[1.8] text-[#4E614C]">
                      {card.loveStoryText}
                    </p>
                  </div>

                  {timelineItems.length > 0 && (
                    <div className="relative mt-6 space-y-5 border-l border-[#CFE0CC] pl-5">
                      {timelineItems.map((item, idx) => (
                        <div key={item.id || idx} className="relative">
                          <span className="absolute -left-[25px] top-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full border border-[#D48B9F] bg-white" />
                          <p
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B36D81]"
                          >
                            {item.time}
                          </p>
                          <h3
                            style={{ fontFamily: resolvedHeadingFont }}
                            className="mt-0.5 text-[16px] font-semibold text-[#263926]"
                          >
                            {item.title}
                          </h3>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 5 — CHƯƠNG TRÌNH HÔN LỄ & CHỈ ĐƯỜNG GOOGLE MAPS
             -------------------------------------------------------------------- */}
          {renderSection(
            'events',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6C8469]"
                  >
                    Wedding Events
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#243824]"
                  >
                    Chương Trình Hôn Lễ
                  </h2>
                </div>

                <div className="mt-5 space-y-4">
                  {(card.events || []).map((ev, idx) => {
                    const safeMapUrl = sanitizeExternalUrl(ev.mapUrl);
                    return (
                      <div
                        key={ev.id || idx}
                        className="rounded-[20px] border border-[#E3EAE1] bg-[#FCFDFB] p-5 text-center shadow-xs"
                      >
                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[18px] font-semibold uppercase tracking-[0.14em] text-[#263926]"
                        >
                          {ev.title}
                        </p>

                        <div className="mt-2.5 flex items-center justify-center gap-2 text-[12.5px] font-medium text-[#5A7557]">
                          <Clock className="h-3.5 w-3.5" />
                          <span>{ev.time}</span>
                          <span>•</span>
                          <span>{ev.date}</span>
                        </div>

                        {ev.lunarDate && (
                          <p className="mt-0.5 text-[11px] italic text-[#7B8E78]">
                            ({ev.lunarDate})
                          </p>
                        )}

                        <div className="mx-auto my-3 h-[1px] w-16 bg-[#EED6DE]" />

                        <p
                          style={{ fontFamily: resolvedHeadingFont }}
                          className="text-[15px] font-semibold text-[#263926]"
                        >
                          {ev.venueName}
                        </p>
                        <p className="mt-1 text-[12px] leading-relaxed text-[#5E705C]">
                          {ev.address}
                        </p>

                        {safeMapUrl && (
                          <a
                            href={safeMapUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-full border border-[#B8CCB5] bg-white px-5 py-2 text-[11.5px] font-semibold uppercase tracking-[0.16em] text-[#2E452E] transition hover:border-[#5D7A59] hover:bg-[#344B34] hover:text-white"
                          >
                            <MapPin className="h-3.5 w-3.5" />
                            <span>Xem Chỉ Đường</span>
                          </a>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 6 — ALBUM ẢNH CƯỚI (WATERCOLOR EDITORIAL GALLERY + LIGHTBOX)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gallery',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="text-center">
                  <p
                    style={{ fontFamily: resolvedHeadingFont }}
                    className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6C8469]"
                  >
                    Our Moments
                  </p>
                  <h2
                    style={{ fontFamily: resolvedScriptFont }}
                    className="mt-1 text-[34px] leading-tight text-[#243824]"
                  >
                    Album Khoảnh Khắc
                  </h2>
                </div>

                <div className="mt-5 space-y-3">
                  {galleryPhotos[0] && (
                    <button
                      type="button"
                      onClick={() =>
                        isEditing ? onSelectImageAsset?.('gallery:0') : setLightboxIdx(0)
                      }
                      className="group relative block aspect-[4/5] w-full cursor-pointer overflow-hidden rounded-[20px] border border-[#E3EAE1] bg-[#F7FAF6] p-1.5 shadow-xs"
                    >
                      <img
                        src={galleryPhotos[0]}
                        alt="Ảnh cưới nổi bật"
                        loading="lazy"
                        className="h-full w-full rounded-[14px] object-cover object-top transition duration-500 group-hover:scale-[1.02]"
                      />
                    </button>
                  )}

                  {galleryPhotos.length > 1 && (
                    <div className="grid grid-cols-2 gap-3">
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
                            className={`group relative w-full cursor-pointer overflow-hidden rounded-[16px] border border-[#E3EAE1] bg-[#F7FAF6] p-1 shadow-xs ${
                              isOddFinisher ? 'col-span-2 aspect-[16/10]' : 'aspect-[3/4]'
                            }`}
                          >
                            <img
                              src={url}
                              alt={`Khoảnh khắc cưới ${realIdx + 1}`}
                              loading="lazy"
                              className="h-full w-full rounded-[11px] object-cover object-top transition duration-500 group-hover:scale-[1.03]"
                            />
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 7 — XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT
             -------------------------------------------------------------------- */}
          {renderSection(
            'rsvp',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-6">
                <div className="rounded-[22px] border border-[#E3EAE1] bg-[#FCFDFB] px-5 py-7 shadow-xs">
                  <div className="text-center">
                    <p
                      style={{ fontFamily: resolvedHeadingFont }}
                      className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6C8469]"
                    >
                      Kindly Reply
                    </p>
                    <h2
                      style={{ fontFamily: resolvedScriptFont }}
                      className="mt-1 text-[34px] leading-tight text-[#243824]"
                    >
                      Xác Nhận &amp; Lời Chúc
                    </h2>
                    <p className="mt-1.5 text-[12.5px] text-[#5E705C]">
                      Sự hiện diện của bạn là niềm hạnh phúc lớn nhất của chúng mình!
                    </p>
                  </div>

                  <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-3.5">
                    <input
                      type="text"
                      required
                      value={rsvpName}
                      onChange={(e) => setRsvpName(e.target.value)}
                      placeholder="Họ và tên của bạn *"
                      className="w-full rounded-xl border border-[#DCE5DA] bg-white px-3.5 py-2.5 text-[13px] text-[#263926] placeholder:text-[#8E9F8B] focus:border-[#6F8B6C] focus:outline-none"
                    />

                    <input
                      type="tel"
                      value={rsvpPhone}
                      onChange={(e) => setRsvpPhone(e.target.value)}
                      placeholder="Số điện thoại (không bắt buộc)"
                      className="w-full rounded-xl border border-[#DCE5DA] bg-white px-3.5 py-2.5 text-[13px] text-[#263926] placeholder:text-[#8E9F8B] focus:border-[#6F8B6C] focus:outline-none"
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
                              ? 'border-[#3E583C] bg-[#3E583C] text-white'
                              : 'border-[#DCE5DA] bg-white text-[#465A44] hover:bg-[#F3F7F2]'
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
                            ? 'border-[#D48A9F] bg-[#D48A9F] text-white'
                            : 'border-[#DCE5DA] bg-white text-[#465A44] hover:bg-[#FDF6F8]'
                        }`}
                      >
                        Sẽ đến chung vui
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`min-h-[42px] cursor-pointer rounded-xl border px-3 py-2 text-[12px] font-medium transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#738471] bg-[#738471] text-white'
                            : 'border-[#DCE5DA] bg-white text-[#465A44] hover:bg-[#F3F7F2]'
                        }`}
                      >
                        Tiếc quá, bận mất rồi
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div className="flex items-center justify-between rounded-xl border border-[#DCE5DA] bg-white px-3.5 py-2">
                        <span className="text-[12.5px] text-[#465A44]">Số người tham dự</span>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.max(1, c - 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#CFDACA] bg-[#F8FBF7] text-sm font-semibold text-[#2E452E]"
                          >
                            -
                          </button>
                          <span className="min-w-[24px] text-center text-sm font-semibold text-[#243824]">
                            {rsvpCount}
                          </span>
                          <button
                            type="button"
                            onClick={() => setRsvpCount((c) => Math.min(20, c + 1))}
                            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#CFDACA] bg-[#F8FBF7] text-sm font-semibold text-[#2E452E]"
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
                      className="w-full resize-none rounded-xl border border-[#DCE5DA] bg-white px-3.5 py-2.5 text-[13px] text-[#263926] placeholder:text-[#8E9F8B] focus:border-[#6F8B6C] focus:outline-none"
                    />

                    {rsvpError && (
                      <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                        {rsvpError}
                      </p>
                    )}

                    {rsvpDone && (
                      <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-medium text-emerald-800">
                        <CheckCircle2 className="h-4 w-4 shrink-0" />
                        <span>Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="inline-flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#3A5238] px-5 py-2.5 text-[12px] font-semibold uppercase tracking-[0.18em] text-white shadow-sm transition hover:bg-[#2C402A] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                    </button>
                  </form>

                  {wishes.length > 0 && (
                    <div className="mt-6 border-t border-[#E6ECE4] pt-5">
                      <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6C8469]">
                        Lời Chúc Mới Nhất ({wishes.length})
                      </p>
                      <div className="mt-3 max-h-[240px] space-y-2.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 12).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-xl border border-[#E6ECE4] bg-white p-3"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[12.5px] font-semibold text-[#263926]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#849881]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-[12.5px] leading-relaxed text-[#4E614C]">
                              {w.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* --------------------------------------------------------------------
              KHỐI 8 — BỨC THƯ HOA HỒNG MÀU NƯỚC MỪNG CƯỚI (ẨN HOÀN TOÀN MÃ QR!)
             -------------------------------------------------------------------- */}
          {renderSection(
            'gift',
            <WatercolorReveal disabled={reducedMotion} scrollRootRef={scrollContainerRef}>
              <section className="px-5 py-7 text-center">
                <p
                  style={{ fontFamily: resolvedHeadingFont }}
                  className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#6C8469]"
                >
                  Wedding Gift
                </p>
                <h2
                  style={{ fontFamily: resolvedScriptFont }}
                  className="mt-1 text-[34px] leading-tight text-[#243824]"
                >
                  Hộp Mừng Cưới
                </h2>
                <p className="mx-auto mt-1.5 max-w-[310px] text-[12.5px] leading-relaxed text-[#5E705C]">
                  Sự hiện diện của bạn là món quà quý giá nhất. Nếu muốn gửi chút tâm ý mừng hạnh
                  phúc từ xa, chạm nhẹ vào bức thư hoa hồng bên dưới nhé.
                </p>

                {/* Watercolor Blush-Rose Wax-Sealed Blessing Envelope (Zero Exposed QR!) */}
                <div className="mt-6 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setGiftModalOpen(true)}
                    aria-label="Chạm mở bức thư hoa hồng mừng cưới"
                    className="group relative w-full max-w-[316px] cursor-pointer text-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#698766]"
                  >
                    <div
                      style={{
                        background:
                          'linear-gradient(155deg, #FFFFFF 0%, #FDF8FA 56%, #F6F9F5 100%)',
                        boxShadow:
                          '0 22px 44px -18px rgba(48,72,48,0.22), 0 4px 12px rgba(48,72,48,0.06)',
                      }}
                      className="relative aspect-[1.52/1] w-full overflow-hidden rounded-[20px] border border-[#DCE5DA] transition-transform duration-500 ease-out group-hover:-translate-y-1"
                    >
                      <div className="pointer-events-none absolute inset-2.5 rounded-[14px] border border-[#F0D9E1]" />

                      <svg
                        viewBox="0 0 320 210"
                        fill="none"
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full"
                      >
                        <path
                          d="M0 210 L118 118 M320 210 L202 118"
                          stroke="#D6E1D3"
                          strokeWidth="1"
                        />
                        <path
                          d="M0 0 L160 124 L320 0 Z"
                          fill="#FFFFFF"
                          fillOpacity="0.9"
                          stroke="#D6E1D3"
                          strokeWidth="1.2"
                        />
                      </svg>

                      {/* Blush-Rose Pressed Wax Seal */}
                      <div
                        style={{
                          background:
                            'radial-gradient(circle at 30% 26%, #FFF8FA 0%, #F4D4DF 54%, #D79EB1 100%)',
                          boxShadow:
                            '0 10px 20px -6px rgba(154,94,114,0.36), inset 0 1.5px 4px rgba(255,255,255,0.9)',
                        }}
                        className="absolute left-1/2 top-[56%] z-20 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-white transition-transform duration-500 group-hover:scale-108"
                      >
                        <Heart className="h-5 w-5 fill-white/85 text-[#8E4B60]" />
                      </div>

                      <div className="absolute inset-x-0 bottom-3.5 z-20 flex justify-center">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#CFDACA] bg-white/95 px-4 py-1 text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#324932] shadow-xs transition group-hover:border-[#3A5238] group-hover:bg-[#3A5238] group-hover:text-white">
                          <Gift className="h-3 w-3" />
                          <span>Chạm mở thư mừng cưới</span>
                        </span>
                      </div>
                    </div>
                  </button>
                </div>
              </section>
            </WatercolorReveal>
          )}

          {/* WATERCOLOR CLOSING THANK-YOU FOOTER */}
          <footer className="px-5 pb-6 pt-4 text-center">
            <div className="relative overflow-hidden rounded-[22px] border border-[#E3EAE1] bg-[#FCFDFB] px-6 py-8">
              <BotanicalLeafSprig className="mx-auto h-5 w-28" />
              <p
                style={{ fontFamily: resolvedScriptFont }}
                className="mt-3 text-[38px] leading-none text-[#243824]"
              >
                Thank You
              </p>
              <p className="mx-auto mt-2 max-w-[290px] text-[12.5px] leading-relaxed text-[#586B56]">
                Cảm ơn bạn đã dành thời gian quý báu để đến chung vui và chúc phúc cho ngày trọng
                đại của chúng mình!
              </p>
              <p
                style={{ fontFamily: resolvedHeadingFont }}
                className="mt-3 text-[13px] font-semibold uppercase tracking-[0.24em] text-[#6C8469]"
              >
                {groomShort} &amp; {brideShort}
              </p>

              <button
                type="button"
                onClick={handleReplayOpening}
                className="mt-5 inline-flex min-h-[38px] cursor-pointer items-center gap-1.5 rounded-full border border-[#CFDACA] bg-white px-4 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.16em] text-[#3B5239] transition hover:bg-[#F4F8F3]"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Xem lại vén màn lễ đường</span>
              </button>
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
              className="pointer-events-auto flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#CFDACA] bg-white/94 text-[#344B34] shadow-lg backdrop-blur-md transition hover:scale-105 active:scale-95"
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

      {/* VIETQR GIFT MODAL (Opens ONLY when guest taps the sealed floral letter) */}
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
        @keyframes wcAltarPetalDrift {
          0% {
            opacity: 0;
            transform: translate3d(0, 0, 0) scale(0.35) rotate(0deg);
          }
          26% {
            opacity: 0.94;
          }
          100% {
            opacity: 0;
            transform: translate3d(var(--wx), var(--wy), 0) scale(0.76) rotate(var(--wr));
          }
        }
      `}</style>
    </div>
  );
};
