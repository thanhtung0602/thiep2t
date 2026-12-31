import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  Camera,
  CheckCircle2,
  ChevronDown,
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
import {
  CardSectionKey,
  VelvetAccentPalette,
  WeddingCardData,
} from '../types/wedding';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendarExport';
import { ensureCardFontLoaded, resolveCardFontCss } from '../utils/fontCatalog';
import { musicPlayer } from '../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../utils/officialMusicEmbed';
import { SmartCoupleNames } from './SmartCoupleNames';
import {
  formatRelativeDateVi,
  sanitizeExternalUrl,
} from '../utils/slugify';
import { shouldShowWatermark } from '../utils/vipRules';
import {
  extractYmdHmFromIso,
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
import {
  VELVET_PALETTE_PRESETS,
  VelvetRingBoxOpening,
} from './VelvetRingBoxOpening';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface SculpturalDarkVelvetViewProps {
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

/** Subtle 2.5% paper/velvet grain texture encoded as static SVG data URI (zero runtime CPU cost) */
const VELVET_GRAIN_SVG_URI =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 120 120'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='120' height='120' filter='url(%23n)' opacity='0.032'/%3E%3C/svg%3E\")";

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
 * Lightweight one-shot IntersectionObserver scroll reveal (animates transform & opacity only).
 * Disconnects immediately once revealed so scrolling up/down never stutters on mid-range mobile devices.
 */
const VelvetScrollReveal: React.FC<{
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
        root: scrollRootRef?.current ?? null,
        rootMargin: '0px 0px -10% 0px',
        threshold: 0.04,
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
        transform: visible ? 'translate3d(0, 0, 0)' : 'translate3d(0, 20px, 0)',
        transition: disabled
          ? 'none'
          : `opacity 620ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 620ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
        willChange: visible ? 'auto' : 'transform, opacity',
      }}
      className={className}
    >
      {children}
    </div>
  );
};

/** Minimalist thin-line gold floral corner ornament (used when floralCornerUrl is not set) */
const GoldCornerOrnament: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg viewBox="0 0 84 84" fill="none" className={className} aria-hidden="true">
    <path
      d="M8 76V26C8 16 16 8 26 8H76"
      stroke="#B89352"
      strokeWidth="1.15"
      strokeLinecap="round"
    />
    <path
      d="M15 62V28C15 21 21 15 28 15H62"
      stroke="#D4AF6A"
      strokeWidth="0.75"
      strokeDasharray="2 3"
    />
    <path
      d="M22 22C29 22 33 26 33 33C26 33 22 29 22 22Z"
      fill="#D4AF6A"
      fillOpacity="0.28"
      stroke="#B89352"
      strokeWidth="0.9"
    />
    <circle cx="15" cy="15" r="2.2" fill="#B89352" />
  </svg>
);

function computeCountdown(iso: string) {
  const target = new Date(iso).getTime();
  const diff = Number.isNaN(target) ? 0 : Math.max(0, target - Date.now());
  return {
    days: String(Math.floor(diff / 86_400_000)).padStart(2, '0'),
    hours: String(Math.floor((diff % 86_400_000) / 3_600_000)).padStart(2, '0'),
    minutes: String(Math.floor((diff % 3_600_000) / 60_000)).padStart(2, '0'),
    seconds: String(Math.floor((diff % 60_000) / 1000)).padStart(2, '0'),
  };
}

function getInitialsMonogram(groomShort: string, brideShort: string): string {
  const gWord = groomShort.trim().split(/\s+/).pop() || 'A';
  const bWord = brideShort.trim().split(/\s+/).pop() || 'N';
  return `${gWord.charAt(0).toUpperCase()} & ${bWord.charAt(0).toUpperCase()}`;
}

export const SculpturalDarkVelvetView: React.FC<SculpturalDarkVelvetViewProps> = ({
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
  const reducedMotion = usePrefersReducedMotion();
  const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Determine whether the user is actively editing in Studio
  const isEditing = Boolean(
    isPreview && (blockControls?.enabled || subElementControls?.enabled || onSelectImageAsset)
  );

  // Opening state (Studio preview defaults open; live guest view starts at Phase 0 3D Ring Box)
  const [internalOpen, setInternalOpen] = useState(Boolean(isPreview));
  const [ringBoxReplayKey, setRingBoxReplayKey] = useState(0);
  const effectiveGuestName =
    (guestName || '').trim() ||
    (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');
  const isOpen = envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalOpen;

  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      setRingBoxReplayKey((k) => k + 1);
      if (envelopeOpenExternal === undefined) {
        setInternalOpen(false);
      }
      onEnvelopeOpenChange?.(false);
    }
  }, [animationReplayNonce, envelopeOpenExternal, onEnvelopeOpenChange]);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (envelopeOpenExternal === undefined) {
        setInternalOpen(next);
      }
      onEnvelopeOpenChange?.(next);
    },
    [envelopeOpenExternal, onEnvelopeOpenChange]
  );

  // Palette (supports easy cloning via velvetConfig.velvetAccent: 'burgundy' | 'emerald' | 'navy')
  const accentKey: VelvetAccentPalette = card.customDesign?.velvetConfig?.velvetAccent || 'burgundy';
  const palette = VELVET_PALETTE_PRESETS[accentKey] || VELVET_PALETTE_PRESETS.burgundy;
  const ringImageUrl = card.customDesign?.velvetConfig?.ringImageUrl;
  const floralCornerUrl = card.customDesign?.velvetConfig?.floralCornerUrl;
  const thankYouMessage =
    card.customDesign?.velvetConfig?.thankYouMessage ||
    'Sự hiện diện và lời chúc phúc của Quý vị là món quà vô giá, góp phần làm trọn vẹn ngày hạnh phúc của hai gia đình chúng tôi.';

  // Typography loading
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
    '"Dancing Script", "Playfair Display", cursive';
  const sansFont = '"Be Vietnam Pro", system-ui, -apple-system, sans-serif';

  // Universal direct click-to-edit integration (hidden automatically when isEditing === false)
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

  const autoTextSyncKey = `velvet|${card.slug}|${card.groom.fullName}|${card.groom.shortName}|${card.bride.fullName}|${card.bride.shortName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(rootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // Music sync (YouTube / Spotify / Built-in / MP3)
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

  const handleSyncStartAudio = useCallback(() => {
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
    } else if (musicSpec.source !== 'spotify') {
      musicPlayer.unlockAudioContext();
      musicPlayer.start(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }
  };

  // Sync live wishes when guest opens card
  useEffect(() => {
    if (!isPreview) {
      void syncCardFeedback(card.slug);
    }
  }, [card.slug, isPreview, syncCardFeedback]);

  // Countdown tick
  const [countdown, setCountdown] = useState(() => computeCountdown(card.targetIsoDate));
  useEffect(() => {
    setCountdown(computeCountdown(card.targetIsoDate));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(card.targetIsoDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [card.targetIsoDate]);

  // Calendar calculation for exact wedding month
  const calendarInfo = useMemo(() => {
    const parsed = extractYmdHmFromIso(card.targetIsoDate, '2026-12-20', '18:00');
    const year = parsed.year;
    const monthIndex = parsed.month - 1; // 0..11
    const dayOfMonth = parsed.day;
    const firstDayJs = new Date(year, monthIndex, 1).getDay(); // 0=Sun..6=Sat
    const leadingBlanks = firstDayJs === 0 ? 6 : firstDayJs - 1;
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const cells: (number | null)[] = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];
    return {
      year,
      monthNumber: monthIndex + 1,
      dayOfMonth,
      dateShort: `${String(dayOfMonth).padStart(2, '0')} . ${String(monthIndex + 1).padStart(2, '0')} . ${year}`,
      cells,
    };
  }, [card.targetIsoDate]);

  const hasCustomGalleryDesign = Boolean(
    (card.customDesign?.galleryStyle && card.customDesign.galleryStyle !== 'auto') ||
      (card.customDesign?.galleryPhotoShape && card.customDesign.galleryPhotoShape !== 'auto') ||
      (card.customDesign?.galleryTransition && card.customDesign.galleryTransition !== 'auto')
  );

  // Gallery + Lightbox (with touch swipe support)
  const galleryPhotos = useMemo(() => {
    const base =
      Array.isArray(card.gallery) && card.gallery.length > 0
        ? card.gallery
        : [
            '/images/vn-wedding/couple-aodai-red.webp',
            '/images/vn-wedding/couple-studio-ivory.webp',
            '/images/vn-wedding/couple-garden-sunlight.webp',
            '/images/vn-wedding/couple-dalat-pine.webp',
            '/images/vn-wedding/couple-aodai-ivory.webp',
            '/images/vn-wedding/couple-editorial-bw.webp',
          ];
    return base.slice(0, 12);
  }, [card.gallery]);

  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const swipeStartXRef = useRef<number | null>(null);

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIdx(null);
      else if (e.key === 'ArrowRight') {
        setLightboxIdx((prev) => (prev === null ? null : (prev + 1) % galleryPhotos.length));
      } else if (e.key === 'ArrowLeft') {
        setLightboxIdx((prev) =>
          prev === null ? null : (prev - 1 + galleryPhotos.length) % galleryPhotos.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxIdx, galleryPhotos.length]);

  // Love Story Milestones (derives cleanly from existing timeline/gallery so zero schema break)
  const loveMilestones = useMemo(() => {
    const srcTimeline =
      Array.isArray(card.timeline) && card.timeline.length > 0
        ? card.timeline
        : DEFAULT_WEDDING_TIMELINE;
    return srcTimeline.slice(0, 4).map((item, idx) => ({
      id: item.id || `ms-${idx}`,
      badge: item.time,
      title: item.title,
      photo: galleryPhotos[idx % galleryPhotos.length] || card.heroPhotoUrl,
    }));
  }, [card.timeline, galleryPhotos, card.heroPhotoUrl]);

  // RSVP & Guestbook state (reuses existing WeddingContext API)
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const lastSubmitAtRef = useRef(0);
  const rsvpSavedRef = useRef(false);
  const seededGuestNameRef = useRef((guestName || '').trim());

  useEffect(() => {
    const incoming = (guestName || '').trim();
    if (incoming && incoming !== seededGuestNameRef.current) {
      seededGuestNameRef.current = incoming;
      setRsvpName((prev) => (prev.trim() ? prev : incoming));
    }
  }, [guestName]);

  const wishes = getWishesBySlug(card.slug);

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('Vui lòng nhập họ và tên của bạn.');
      return;
    }
    if (Date.now() - lastSubmitAtRef.current < 4000) {
      setRsvpError('Bạn vừa gửi xong, vui lòng đợi vài giây nhé.');
      return;
    }
    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      if (!rsvpSavedRef.current) {
        await submitRsvp({
          slug: card.slug,
          guestName: cleanName,
          phone: '',
          status: rsvpStatus,
          guestCount: rsvpStatus === 'attending' ? rsvpCount : 0,
          side: rsvpSide,
          note: rsvpMessage.trim(),
        });
        rsvpSavedRef.current = true;
      }
      if (rsvpMessage.trim()) {
        await submitWish({
          slug: card.slug,
          authorName: cleanName,
          relationship: rsvpSide === 'groom' ? 'Khách Nhà Trai' : 'Khách Nhà Gái',
          message: rsvpMessage.trim(),
        });
      }
      rsvpSavedRef.current = false;
      lastSubmitAtRef.current = Date.now();
      setRsvpDone(true);
      setRsvpMessage('');
    } catch (err) {
      setRsvpError(
        err instanceof Error ? err.message : 'Chưa thể gửi xác nhận lúc này. Vui lòng thử lại.'
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // Gift Keepsake Box modal state (QR stays gracefully hidden inside the velvet gift box until tapped)
  const [giftModalOpen, setGiftModalOpen] = useState(false);

  // Gentle Auto-Scroll (pauses cleanly when lightbox or gift modal is open)
  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || lightboxIdx !== null),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: 900,
  });

  const primaryEvent = useMemo(() => resolveFeaturedWeddingEvent(card.events), [card.events]);
  const calendarPayload = useMemo(
    () => ({
      title: `Lễ Thành Hôn ${card.groom.shortName} & ${card.bride.shortName}`,
      targetIsoDate: card.targetIsoDate,
      eventTime: primaryEvent?.time || card.weddingTimeDisplay,
      venueName: primaryEvent?.venueName || '',
      address: primaryEvent?.address || '',
    }),
    [card.groom.shortName, card.bride.shortName, card.targetIsoDate, card.weddingTimeDisplay, primaryEvent]
  );

  const monogram = useMemo(
    () => getInitialsMonogram(card.groom.shortName, card.bride.shortName),
    [card.groom.shortName, card.bride.shortName]
  );

  const handleReplayRingBox = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      setRingBoxReplayKey((k) => k + 1);
      setOpenState(false);
    }, 260);
  };

  // Helper to wrap sections in InteractiveSectionBlock when Studio block editing is enabled
  const wrapBlock = (
    blockId: 'hero' | CardSectionKey,
    label: string,
    content: React.ReactNode
  ) => {
    const transform =
      blockId === 'hero'
        ? card.customDesign?.heroTransform
        : card.customDesign?.sectionTransforms?.[blockId];
    return (
      <InteractiveSectionBlock
        blockId={blockId}
        label={label}
        transform={transform}
        controls={blockControls}
        allowReorder={false}
      >
        {content}
      </InteractiveSectionBlock>
    );
  };

  const renderCornerDecor = (position: 'tl' | 'tr' | 'bl' | 'br') => {
    const posClass =
      position === 'tl'
        ? 'left-2 top-2'
        : position === 'tr'
          ? 'right-2 top-2 -scale-x-100'
          : position === 'bl'
            ? 'bottom-2 left-2 -scale-y-100'
            : 'bottom-2 right-2 scale-[-1]';

    if (floralCornerUrl) {
      return (
        <img
          src={floralCornerUrl}
          alt=""
          aria-hidden="true"
          className={`pointer-events-none absolute h-14 w-14 object-contain opacity-80 ${posClass}`}
        />
      );
    }
    return (
      <GoldCornerOrnament
        className={`pointer-events-none absolute h-12 w-12 opacity-75 ${posClass}`}
      />
    );
  };

  const cssVarsStyle = {
    '--velvet-bg-top': palette.bgTop,
    '--velvet-bg-bottom': palette.bgBottom,
    '--velvet-bg-deep': palette.bgDeep,
    '--velvet-cream': palette.cream,
    '--velvet-ink': palette.ink,
    '--velvet-muted': palette.muted,
    '--velvet-gold': palette.gold,
    '--velvet-bronze': palette.bronze,
    '--velvet-line': palette.line,
    fontFamily: sansFont,
    backgroundColor: palette.bgBottom,
    backgroundImage: `${VELVET_GRAIN_SVG_URI}, linear-gradient(180deg, ${palette.bgTop} 0%, ${palette.bgBottom} 52%, ${palette.bgTop} 100%)`,
    color: palette.cream,
  } as React.CSSProperties;

  useEffect(() => {
    if (isOpen || isMobileFrame || typeof window === 'undefined') return;
    const prevent = (e: Event) => e.preventDefault();
    const preventKeys = (e: KeyboardEvent) => {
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
    window.addEventListener('wheel', prevent, { passive: false });
    window.addEventListener('touchmove', prevent, { passive: false });
    window.addEventListener('keydown', preventKeys, { passive: false });
    return () => {
      window.removeEventListener('wheel', prevent);
      window.removeEventListener('touchmove', prevent);
      window.removeEventListener('keydown', preventKeys);
    };
  }, [isOpen, isMobileFrame]);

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
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden'
            : 'min-h-full'
          : 'min-h-[100dvh] sm:px-4 sm:py-6'
      }`}
      style={{
        backgroundColor: palette.bgDeep,
        backgroundImage: !isMobileFrame
          ? `radial-gradient(circle at 50% 18%, ${palette.bgTop} 0%, ${palette.bgDeep} 74%)`
          : undefined,
      }}
    >
      {/* Centered Vertical Editorial Column (identical top & horizontal anchor before/after open = 0px jump!) */}
      <div
        style={cssVarsStyle}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:rounded-[30px] sm:shadow-[0_38px_100px_-20px_rgba(0,0,0,0.75)] sm:ring-1 sm:ring-[#D4AF6A]/40'
        }`}
      >
        {/* ================================================================
            PHASE 0: 3D VELVET RING BOX OPENING OVERLAY (Viewport-locked 100lvh = 0px jump & zero iOS leak!)
           ================================================================ */}
        {!isOpen && (
          <div
            style={{
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex h-[100dvh] items-stretch justify-center overflow-hidden pb-[env(safe-area-inset-bottom)] sm:h-auto sm:px-4 sm:py-6'
            }
          >
            <div
              className={`relative h-full w-full overflow-hidden ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-[30px] sm:shadow-[0_38px_100px_-20px_rgba(0,0,0,0.75)] sm:ring-1 sm:ring-[#D4AF6A]/40'
              }`}
            >
              <VelvetRingBoxOpening
                key={`velvet-ring-box-${ringBoxReplayKey}`}
                groomShort={card.groom.shortName}
                brideShort={card.bride.shortName}
                monogram={monogram}
                dateLabel={calendarInfo.dateShort}
                guestName={effectiveGuestName}
                ringImageUrl={ringImageUrl}
                palette={palette}
                reducedMotion={reducedMotion}
                onSyncStartAudio={handleSyncStartAudio}
                onCompleteOpen={() => setOpenState(true)}
                isMobileFrame={isMobileFrame}
              />
            </div>
          </div>
        )}

        {/* ================================================================
            MAIN INVITATION BODY (8 ALTERNATING DARK VELVET & CREAM SECTIONS)
           ================================================================ */}
        <main
          aria-hidden={!isOpen}
          className={`relative pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* DIY Canvas Elements Layer (renders in Studio AND on live published cards!) */}
          {(canvasOverlay || (card.customDesign?.canvasElements?.length ?? 0) > 0) && isOpen && (
            <CanvasElementsLayer
              elements={card.customDesign?.canvasElements}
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

          {/* --------------------------------------------------------------
              KHỐI 1: HERO BÌA CHÍNH (100dvh on mobile, Architectural Gold Arch)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'hero',
            'Bìa chính (Hero)',
            <section
              style={{
                minHeight: isMobileFrame ? '740px' : '100dvh',
                background: `radial-gradient(ellipse at 50% 24%, ${palette.bgTop} 0%, ${palette.bgBottom} 78%)`,
              }}
              className="relative flex w-full flex-col items-center justify-between px-5 pb-8 pt-9 text-center"
            >
              {/* Subtle Perimeter Gold Hairline */}
              <div
                aria-hidden="true"
                style={{ borderColor: palette.line }}
                className="pointer-events-none absolute inset-3 rounded-[22px] border"
              />

              {/* Top Eyebrow */}
              <div className="relative z-10 flex flex-col items-center">
                {effectiveGuestName && (
                  <p
                    style={{
                      borderColor: palette.line,
                      color: palette.goldBright,
                    }}
                    className="mb-2.5 rounded-full border bg-black/25 px-3.5 py-1 text-[10px] font-semibold uppercase tracking-[0.2em]"
                  >
                    Kính mời {effectiveGuestName}
                  </p>
                )}
                <p
                  style={{ color: palette.gold }}
                  className="text-[10px] font-semibold uppercase tracking-[0.34em]"
                >
                  LỄ THÀNH HÔN • SAVE THE DATE
                </p>
              </div>

              {/* Sculptural Double-Hairline Gold Arch Portrait */}
              <div className="relative z-10 my-4 w-full max-w-[310px]">
                <div
                  style={{
                    borderColor: palette.gold,
                    boxShadow:
                      '0 28px 60px -18px rgba(0,0,0,0.68), 0 0 0 1px rgba(212,175,106,0.22)',
                  }}
                  className="relative rounded-t-[160px] rounded-b-[22px] border bg-black/20 p-2"
                >
                  <div
                    onClick={() => isEditing && onSelectImageAsset?.('hero')}
                    data-image-asset="hero"
                    style={{ borderColor: palette.line }}
                    className={`relative aspect-[3/4.05] w-full overflow-hidden rounded-t-[152px] rounded-b-[16px] border bg-[#1F0A10] ${
                      isEditing && onSelectImageAsset ? 'cursor-pointer' : ''
                    }`}
                  >
                    <img
                      src={card.heroPhotoUrl || '/images/vn-wedding/couple-aodai-red.webp'}
                      alt={`Ảnh cưới ${card.groom.shortName} và ${card.bride.shortName}`}
                      style={{
                        objectPosition: card.customDesign?.heroImageFocalPoint
                          ? `${card.customDesign.heroImageFocalPoint.x}% ${card.customDesign.heroImageFocalPoint.y}%`
                          : '50% 20%',
                      }}
                      className="wedding-photo-vivid h-full w-full object-cover"
                    />
                    <div
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(24,5,10,0) 58%, rgba(24,5,10,0.62) 100%)',
                      }}
                      className="pointer-events-none absolute inset-0"
                    />
                    {isEditing && onSelectImageAsset && (
                      <span
                        data-studio-chrome="true"
                        className="absolute right-2.5 top-3 z-20 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-[#F1D69C] backdrop-blur-xs"
                      >
                        <Camera className="h-3 w-3" /> Đổi ảnh bìa
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Couple Names + Solar & Lunar Dates + Scroll Cue */}
              <div className="relative z-10 flex w-full flex-col items-center px-1">
                <h1
                  style={{ fontFamily: serifFont, color: palette.cream }}
                  className="text-[clamp(24px,6.8vw,34px)] font-semibold leading-[1.22] tracking-wide"
                >
                  <SmartCoupleNames
                    left={card.groom.shortName}
                    sep={
                      <span
                        style={{ fontFamily: scriptFont, color: palette.gold }}
                        className="mx-1 inline-block px-1 text-[1.02em] font-normal leading-[1.2]"
                      >
                        &amp;
                      </span>
                    }
                    right={card.bride.shortName}
                  />
                </h1>

                <div className="mt-2.5 flex items-center justify-center gap-3">
                  <span style={{ backgroundColor: palette.gold }} className="h-px w-8 opacity-55" />
                  <p
                    style={{ fontFamily: serifFont, color: palette.goldBright }}
                    className="text-[15px] font-semibold uppercase tracking-[0.2em]"
                  >
                    {card.weddingTimeDisplay} • {calendarInfo.dateShort}
                  </p>
                  <span style={{ backgroundColor: palette.gold }} className="h-px w-8 opacity-55" />
                </div>

                <p className="mt-1 text-xs font-medium text-[#EFE2CC]/88">
                  {card.weddingDateDisplay}
                </p>
                {card.lunarDateDisplay && (
                  <p className="mt-0.5 text-[11px] italic text-[#D4AF6A]/90">
                    ({card.lunarDateDisplay})
                  </p>
                )}

                <div className="mt-4 flex flex-col items-center gap-1 text-[#D4AF6A]/80">
                  <span className="text-[9.5px] font-medium uppercase tracking-[0.26em]">
                    Cuộn để xem thiệp
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 ${reducedMotion ? '' : 'animate-bounce'}`}
                  />
                </div>
              </div>
            </section>
          )}

          {/* --------------------------------------------------------------
              KHỐI 2: LỜI NGỎ & GIA ĐÌNH HAI BÊN (Thẻ giấy bông kem #F4ECE1)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'couple',
            'Lời ngỏ & Gia đình hai bên',
            <section className="px-4 py-7">
              <VelvetScrollReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <div
                  style={{
                    backgroundColor: palette.cream,
                    color: palette.ink,
                    boxShadow: '0 24px 52px -18px rgba(0,0,0,0.55)',
                    borderColor: 'rgba(184, 147, 82, 0.45)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border px-4 py-8 text-center sm:px-6"
                >
                  {renderCornerDecor('tl')}
                  {renderCornerDecor('tr')}
                  {renderCornerDecor('bl')}
                  {renderCornerDecor('br')}

                  <div className="relative z-10">
                    <p
                      style={{ color: palette.bronze }}
                      className="text-[10px] font-bold uppercase tracking-[0.28em]"
                    >
                      TRÂN TRỌNG BÁO TIN
                    </p>
                    <h2
                      style={{ fontFamily: serifFont, color: palette.ink }}
                      className="mt-1.5 text-[24px] font-semibold leading-snug sm:text-[26px]"
                    >
                      Gia Đình Hai Bên
                    </h2>
                    <p
                      style={{ color: palette.muted }}
                      className="mx-auto mt-2 max-w-[320px] text-[12.5px] leading-relaxed"
                    >
                      Trân trọng kính mời Quý khách tới tham dự bữa tiệc chung vui và chứng kiến
                      khoảnh khắc trọng đại của hai con chúng tôi.
                    </p>

                    {/* Balanced 2-Column Nhà Trai / Nhà Gái Grid (Clean on 390px!) */}
                    <div
                      style={{ borderColor: 'rgba(184, 147, 82, 0.35)' }}
                      className="mt-6 grid grid-cols-2 divide-x divide-[#B89352]/30 border-y py-5"
                    >
                      {/* Nhà Trai */}
                      <div className="flex flex-col items-center px-2">
                        <span
                          style={{ color: palette.bronze }}
                          className="text-[9.5px] font-bold uppercase tracking-[0.2em]"
                        >
                          NHÀ TRAI
                        </span>
                        <p className="mt-2 text-balance text-[clamp(11px,3.1vw,12.5px)] font-semibold leading-snug text-[#2B1D1B]">
                          {card.groom.fatherName}
                        </p>
                        <p className="mt-0.5 text-balance text-[clamp(11px,3.1vw,12.5px)] font-semibold leading-snug text-[#2B1D1B]">
                          {card.groom.motherName}
                        </p>
                        {card.groom.familyAddress && (
                          <p
                            style={{ color: palette.muted }}
                            className="mt-1.5 text-[10.5px] leading-snug"
                          >
                            {card.groom.familyAddress}
                          </p>
                        )}
                      </div>

                      {/* Nhà Gái */}
                      <div className="flex flex-col items-center px-2">
                        <span
                          style={{ color: palette.bronze }}
                          className="text-[9.5px] font-bold uppercase tracking-[0.2em]"
                        >
                          NHÀ GÁI
                        </span>
                        <p className="mt-2 text-balance text-[clamp(11px,3.1vw,12.5px)] font-semibold leading-snug text-[#2B1D1B]">
                          {card.bride.fatherName}
                        </p>
                        <p className="mt-0.5 text-balance text-[clamp(11px,3.1vw,12.5px)] font-semibold leading-snug text-[#2B1D1B]">
                          {card.bride.motherName}
                        </p>
                        {card.bride.familyAddress && (
                          <p
                            style={{ color: palette.muted }}
                            className="mt-1.5 text-[10.5px] leading-snug"
                          >
                            {card.bride.familyAddress}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Full Names Proclamation */}
                    <div className="mt-6 flex flex-col items-center">
                      <span
                        style={{ color: palette.muted }}
                        className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                      >
                        {card.groom.roleTitle || 'Trưởng Nam'}
                      </span>
                      <p
                        style={{ fontFamily: serifFont, color: palette.ink }}
                        className="mt-0.5 text-[24px] font-semibold leading-snug"
                      >
                        {card.groom.fullName}
                      </p>

                      <span
                        style={{ fontFamily: scriptFont, color: palette.bronze }}
                        className="my-1 px-2 text-[28px] leading-[1.25]"
                      >
                        &amp;
                      </span>

                      <span
                        style={{ color: palette.muted }}
                        className="text-[10px] font-semibold uppercase tracking-[0.22em]"
                      >
                        {card.bride.roleTitle || 'Ái Nữ'}
                      </span>
                      <p
                        style={{ fontFamily: serifFont, color: palette.ink }}
                        className="mt-0.5 text-[24px] font-semibold leading-snug"
                      >
                        {card.bride.fullName}
                      </p>
                    </div>
                  </div>
                </div>
              </VelvetScrollReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              KHỐI 3: LỊCH THÁNG, NGÀY TRỌNG ĐẠI & ĐẾM NGƯỢC (Nền nhung đậm)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'countdown',
            'Lịch tháng & Đếm ngược',
            <section className="px-4 py-8 text-center">
              <VelvetScrollReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <p
                  style={{ color: palette.gold }}
                  className="text-[10px] font-semibold uppercase tracking-[0.3em]"
                >
                  NGÀY TRỌNG ĐẠI
                </p>
                <h2
                  style={{ fontFamily: serifFont, color: palette.cream }}
                  className="mt-1 text-[28px] font-semibold leading-snug"
                >
                  Tháng {calendarInfo.monthNumber} · {calendarInfo.year}
                </h2>
                {onCalendarDateChange && isEditing && (
                  <p className="mt-1 text-[11px] text-[#F1D69C]/85">
                    Chạm trực tiếp vào ngày bất kỳ trên lịch để đổi ngày cưới
                  </p>
                )}

                {/* Monthly Calendar Frame */}
                <div
                  style={{
                    borderColor: palette.line,
                    backgroundColor: 'rgba(20, 5, 9, 0.34)',
                  }}
                  className="mt-5 rounded-[22px] border p-4"
                >
                  <div className="grid grid-cols-7 gap-1 pb-2 text-[10.5px] font-semibold uppercase tracking-wider text-[#D4AF6A]">
                    {WEEKDAYS_VI.map((dayLabel) => (
                      <span key={dayLabel} className="py-1">
                        {dayLabel}
                      </span>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 gap-y-1.5 text-[13px]">
                    {calendarInfo.cells.map((day, idx) => {
                      if (day === null) {
                        return <span key={`empty-${idx}`} className="h-9" />;
                      }
                      const isWeddingDay = day === calendarInfo.dayOfMonth;
                      return (
                        <button
                          key={`day-${day}`}
                          type="button"
                          disabled={!onCalendarDateChange || !isEditing}
                          onClick={() =>
                            onCalendarDateChange?.({
                              year: calendarInfo.year,
                              month: calendarInfo.monthNumber,
                              day,
                            })
                          }
                          aria-label={
                            isWeddingDay
                              ? `Ngày cưới ${day} tháng ${calendarInfo.monthNumber}`
                              : `Ngày ${day}`
                          }
                          className={`relative mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[13px] tabular-nums transition ${
                            isWeddingDay
                              ? 'border border-[#F1D69C] bg-[#D4AF6A]/22 font-bold text-[#FFF7E2] shadow-[0_0_16px_rgba(212,175,106,0.45)]'
                              : onCalendarDateChange && isEditing
                                ? 'cursor-pointer text-[#F4ECE1]/85 hover:bg-white/10'
                                : 'cursor-default text-[#F4ECE1]/80'
                          }`}
                        >
                          <span>{day}</span>
                          {isWeddingDay && (
                            <Heart
                              style={{ color: palette.goldBright }}
                              className="absolute -right-0.5 -top-0.5 h-3 w-3 fill-current"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Hairline Metallic Gold Countdown Bar */}
                <div
                  style={{ borderColor: palette.line }}
                  className="mt-6 grid grid-cols-4 divide-x divide-[#D4AF6A]/30 border-y py-4"
                >
                  {(
                    [
                      { value: countdown.days, label: 'Ngày' },
                      { value: countdown.hours, label: 'Giờ' },
                      { value: countdown.minutes, label: 'Phút' },
                      { value: countdown.seconds, label: 'Giây' },
                    ] as const
                  ).map((item) => (
                    <div key={item.label} className="flex flex-col items-center px-1">
                      <span
                        style={{ fontFamily: serifFont, color: palette.goldBright }}
                        className="text-[28px] font-semibold leading-none tabular-nums"
                      >
                        {item.value}
                      </span>
                      <span className="mt-1.5 text-[10px] font-medium uppercase tracking-[0.18em] text-[#EFE2CC]/75">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Add to Calendar Actions (Touch targets >= 44px) */}
                <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
                  <a
                    href={buildGoogleCalendarUrl(calendarPayload)}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{
                      background: `linear-gradient(135deg, ${palette.goldBright} 0%, ${palette.gold} 55%, ${palette.bronze} 100%)`,
                      color: '#251314',
                    }}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold shadow-md transition hover:brightness-105"
                  >
                    <CalendarPlus className="h-4 w-4" />
                    <span>Thêm vào Google Calendar</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => downloadIcsFile(calendarPayload, card.slug || 'le-thanh-hon')}
                    style={{ borderColor: palette.line, color: palette.cream }}
                    className="inline-flex min-h-[44px] cursor-pointer items-center justify-center gap-1.5 rounded-full border bg-black/25 px-4 py-2 text-xs font-semibold transition hover:bg-white/10"
                  >
                    <Download className="h-4 w-4 text-[#D4AF6A]" />
                    <span>Tải lịch (.ics)</span>
                  </button>
                </div>
              </VelvetScrollReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              KHỐI 4: CÂU CHUYỆN TÌNH YÊU (TIMELINE TRÊN THẺ GIẤY KEM)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'story',
            'Câu chuyện tình yêu',
            <section className="px-4 py-6">
              <VelvetScrollReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <div
                  style={{
                    backgroundColor: palette.cream,
                    color: palette.ink,
                    borderColor: 'rgba(184, 147, 82, 0.45)',
                    boxShadow: '0 22px 48px -18px rgba(0,0,0,0.52)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border px-5 py-8"
                >
                  {renderCornerDecor('tl')}
                  {renderCornerDecor('tr')}

                  <div className="relative z-10 text-center">
                    <p
                      style={{ color: palette.bronze }}
                      className="text-[10px] font-bold uppercase tracking-[0.28em]"
                    >
                      OUR LOVE STORY
                    </p>
                    <h2
                      style={{ fontFamily: serifFont, color: palette.ink }}
                      className="mt-1 text-[26px] font-semibold leading-snug"
                    >
                      {card.loveStoryTitle || 'Hành Trình Yêu Thương'}
                    </h2>
                    <p
                      style={{ color: palette.muted }}
                      className="mx-auto mt-2.5 max-w-[330px] text-[13px] leading-relaxed"
                    >
                      {card.loveStoryText}
                    </p>
                  </div>

                  {/* Left-Aligned Thin Gold Rail Timeline */}
                  <div className="relative mt-7 pl-5">
                    <div
                      aria-hidden="true"
                      style={{ backgroundColor: 'rgba(184, 147, 82, 0.45)' }}
                      className="absolute bottom-4 left-[11px] top-3 w-px"
                    />
                    <div className="space-y-5">
                      {loveMilestones.map((ms, idx) => (
                        <VelvetScrollReveal
                          key={ms.id}
                          disabled={reducedMotion || isEditing}
                          scrollRootRef={scrollContainerRef}
                          delayMs={idx * 70}
                        >
                          <div className="relative flex items-center gap-3.5">
                            {/* Gold Diamond Node */}
                            <span
                              style={{
                                borderColor: palette.bronze,
                                backgroundColor: palette.creamSoft,
                              }}
                              className="absolute -left-[19px] top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 border-[1.5px]"
                            />

                            {/* Arch-Masked Mini Photo */}
                            <div
                              style={{ borderColor: 'rgba(184, 147, 82, 0.55)' }}
                              className="h-16 w-14 shrink-0 overflow-hidden rounded-t-[28px] rounded-b-[10px] border bg-[#E8DDD0]"
                            >
                              <img
                                src={ms.photo}
                                alt={ms.title}
                                loading="lazy"
                                className="h-full w-full object-cover object-top"
                              />
                            </div>

                            {/* Milestone Narrative */}
                            <div className="min-w-0 flex-1 text-left">
                              <span
                                style={{ fontFamily: serifFont, color: palette.bronze }}
                                className="text-[15px] font-bold tracking-wider"
                              >
                                {ms.badge}
                              </span>
                              <p className="mt-0.5 text-[13px] font-semibold leading-snug text-[#2B1D1B]">
                                {ms.title}
                              </p>
                            </div>
                          </div>
                        </VelvetScrollReveal>
                      ))}
                    </div>
                  </div>
                </div>
              </VelvetScrollReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              KHỐI 5: ALBUM ẢNH CƯỚI (EDITORIAL ASYMMETRIC GALLERY + LIGHTBOX)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'gallery',
            'Album ảnh cưới',
            <section className="px-4 py-8 text-center">
              <VelvetScrollReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <p
                  style={{ color: palette.gold }}
                  className="text-[10px] font-semibold uppercase tracking-[0.3em]"
                >
                  ALBUM HÌNH CƯỚI
                </p>
                <h2
                  style={{ fontFamily: serifFont, color: palette.cream }}
                  className="mt-1 text-[28px] font-semibold leading-snug"
                >
                  Khoảnh Khắc Hạnh Phúc
                </h2>
                <p className="mt-1 text-xs text-[#EFE2CC]/75">
                  Chạm vào từng bức ảnh để xem phóng to sắc nét
                </p>

                {/* Portrait-Native Balanced Editorial Gallery (or custom WeddingGalleryCarousel from Studio) */}
                {hasCustomGalleryDesign ? (
                  <div className="mt-5">
                    <WeddingGalleryCarousel
                      gallery={galleryPhotos}
                      focalPoints={card.customDesign?.galleryImageFocalPoints}
                      coverLayout="vn-nhung-do-hop-nhan-3d"
                      galleryStyleOverride={card.customDesign?.galleryStyle}
                      galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                      galleryTransitionOverride={card.customDesign?.galleryTransition}
                      tokens={resolveCardVisualTokens(card.themeId, 'vn-nhung-do-hop-nhan-3d')}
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
                          <div
                            data-image-asset="gallery:0"
                            data-studio-ignore="true"
                            role="button"
                            tabIndex={0}
                            onClick={() =>
                              isPreview && onSelectImageAsset
                                ? onSelectImageAsset('gallery:0')
                                : setLightboxIdx(0)
                            }
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                setLightboxIdx(0);
                              }
                            }}
                            style={{ borderColor: palette.line }}
                            className="group relative aspect-[3/4] w-full cursor-pointer overflow-hidden rounded-t-[160px] rounded-b-[20px] border bg-black/25 shadow-lg"
                          >
                            <img
                              src={leadPhoto}
                              alt="Ảnh cưới nổi bật 1"
                              loading="lazy"
                              style={{ objectPosition: getPhotoPosition(leadPhoto) }}
                              className="wedding-photo-vivid h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                            />
                            {isPreview && onSelectImageAsset && (
                              <span
                                data-studio-chrome="true"
                                className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-black/75 px-2.5 py-1 text-[10px] font-semibold text-[#F1D69C]"
                              >
                                <Camera className="h-3 w-3" /> Đổi ảnh 1
                              </span>
                            )}
                          </div>
                        )}

                        {gridPhotos.length > 0 && (
                          <div className="grid grid-cols-2 gap-3">
                            {gridPhotos.map((src, i) => {
                              const realIdx = hasLeadPortrait ? i + 1 : i;
                              const isTallArch = i === 0 || i === 3;
                              return (
                                <div
                                  key={`${src}-${realIdx}`}
                                  data-image-asset={`gallery:${realIdx}`}
                                  data-studio-ignore="true"
                                  role="button"
                                  tabIndex={0}
                                  onClick={() =>
                                    isPreview && onSelectImageAsset
                                      ? onSelectImageAsset(`gallery:${realIdx}`)
                                      : setLightboxIdx(realIdx)
                                  }
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                      e.preventDefault();
                                      setLightboxIdx(realIdx);
                                    }
                                  }}
                                  style={{ borderColor: palette.line }}
                                  className={`group relative aspect-[3/4] cursor-pointer overflow-hidden border bg-black/25 shadow-md ${
                                    isTallArch
                                      ? 'rounded-t-[84px] rounded-b-[16px]'
                                      : 'rounded-[18px]'
                                  }`}
                                >
                                  <img
                                    src={src}
                                    alt={`Ảnh cưới ${realIdx + 1}`}
                                    loading="lazy"
                                    style={{ objectPosition: getPhotoPosition(src) }}
                                    className="wedding-photo-vivid h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
                                  />
                                  {isPreview && onSelectImageAsset && (
                                    <span
                                      data-studio-chrome="true"
                                      className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/75 px-2 py-0.5 text-[9.5px] font-semibold text-[#F1D69C]"
                                    >
                                      <Camera className="h-2.5 w-2.5" /> Ảnh {realIdx + 1}
                                    </span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()
                )}
              </VelvetScrollReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              KHỐI 6: LỊCH TRÌNH & CHỈ ĐƯỜNG GOOGLE MAPS (Thẻ giấy kem)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'events',
            'Lịch trình & Chỉ đường',
            <section className="px-4 py-6">
              <VelvetScrollReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <div
                  style={{
                    backgroundColor: palette.cream,
                    color: palette.ink,
                    borderColor: 'rgba(184, 147, 82, 0.45)',
                    boxShadow: '0 22px 48px -18px rgba(0,0,0,0.52)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border px-5 py-8 text-center"
                >
                  {renderCornerDecor('tl')}
                  {renderCornerDecor('tr')}

                  <p
                    style={{ color: palette.bronze }}
                    className="text-[10px] font-bold uppercase tracking-[0.28em]"
                  >
                    THỜI GIAN &amp; ĐỊA ĐIỂM
                  </p>
                  <h2
                    style={{ fontFamily: serifFont, color: palette.ink }}
                    className="mt-1 text-[26px] font-semibold leading-snug"
                  >
                    Lịch Trình &amp; Chỉ Đường
                  </h2>

                  <div className="mt-6 space-y-4 text-left">
                    {card.events.map((ev, idx) => {
                      const safeMapHref = sanitizeExternalUrl(
                        ev.mapUrl ||
                          `https://maps.google.com/?q=${encodeURIComponent(
                            `${ev.venueName} ${ev.address}`.trim()
                          )}`
                      );
                      return (
                        <div
                          key={ev.id || idx}
                          style={{
                            backgroundColor: palette.creamSoft,
                            borderColor: 'rgba(184, 147, 82, 0.42)',
                          }}
                          className="rounded-[20px] border p-4 shadow-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3
                              style={{ fontFamily: serifFont, color: palette.ink }}
                              className="text-[20px] font-bold leading-snug"
                            >
                              {ev.title}
                            </h3>
                            <span
                              style={{
                                backgroundColor: palette.bgTop,
                                color: palette.goldBright,
                              }}
                              className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold"
                            >
                              <Clock className="h-3 w-3" />
                              {ev.time}
                            </span>
                          </div>

                          <p className="mt-2 text-xs font-semibold text-[#5C453E]">
                            {ev.date}
                            {ev.lunarDate ? ` (${ev.lunarDate})` : ''}
                          </p>
                          <p className="mt-1.5 text-[13.5px] font-bold text-[#2B1D1B]">
                            {ev.venueName}
                          </p>
                          <p
                            style={{ color: palette.muted }}
                            className="mt-0.5 text-xs leading-relaxed"
                          >
                            {ev.address}
                          </p>

                          <a
                            href={safeMapHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            style={{
                              backgroundColor: palette.bgTop,
                              color: palette.cream,
                            }}
                            className="mt-3.5 inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-semibold tracking-wide shadow-xs transition hover:brightness-110"
                          >
                            <MapPin className="h-4 w-4 text-[#D4AF6A]" />
                            <span>Xem bản đồ Google Maps</span>
                          </a>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </VelvetScrollReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              KHỐI 7: XÁC NHẬN THAM DỰ (RSVP) & SỔ LƯU BÚT (Thẻ giấy kem)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'rsvp',
            'Xác nhận tham dự & Lời chúc',
            <section className="px-4 py-6">
              <VelvetScrollReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <div
                  style={{
                    backgroundColor: palette.cream,
                    color: palette.ink,
                    borderColor: 'rgba(184, 147, 82, 0.45)',
                    boxShadow: '0 22px 48px -18px rgba(0,0,0,0.52)',
                  }}
                  className="relative overflow-hidden rounded-[26px] border px-5 py-8"
                >
                  {renderCornerDecor('bl')}
                  {renderCornerDecor('br')}

                  <div className="relative z-10 text-center">
                    <p
                      style={{ color: palette.bronze }}
                      className="text-[10px] font-bold uppercase tracking-[0.28em]"
                    >
                      R.S.V.P &amp; GUESTBOOK
                    </p>
                    <h2
                      style={{ fontFamily: serifFont, color: palette.ink }}
                      className="mt-1 text-[26px] font-semibold leading-snug"
                    >
                      Xác Nhận Tham Dự &amp; Lời Chúc
                    </h2>
                    <p
                      style={{ color: palette.muted }}
                      className="mx-auto mt-1.5 max-w-[300px] text-xs leading-relaxed"
                    >
                      Hãy cho chúng mình biết bạn sẽ đến chung vui để hai gia đình đón tiếp thật chu
                      đáo nhé.
                    </p>
                  </div>

                  {rsvpDone ? (
                    <div className="relative z-10 mt-5 rounded-2xl border border-emerald-700/20 bg-emerald-50/90 p-5 text-center">
                      <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-700" />
                      <p className="mt-2 text-sm font-bold text-[#1E3A2F]">
                        Cảm ơn bạn đã gửi xác nhận &amp; lời chúc phúc!
                      </p>
                      <button
                        type="button"
                        onClick={() => setRsvpDone(false)}
                        className="mt-3 inline-flex min-h-[40px] cursor-pointer items-center justify-center rounded-full border border-[#B89352]/50 bg-white px-5 py-1.5 text-xs font-semibold text-[#2B1D1B] hover:bg-[#FAF5EE]"
                      >
                        Gửi thêm lời chúc khác
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitRsvp} className="relative z-10 mt-5 space-y-3 text-left">
                      <div>
                        <label className="mb-1 block text-[11px] font-semibold text-[#4A3531]">
                          Họ và tên khách mời *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Ví dụ: Nguyễn Minh Anh"
                          className="min-h-[44px] w-full rounded-xl border border-[#C9B396] bg-[#FFFDF9] px-3.5 py-2.5 text-xs text-[#2B1D1B] outline-none focus:border-[#4A1220]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRsvpSide('groom')}
                          style={
                            rsvpSide === 'groom'
                              ? { backgroundColor: palette.bgTop, color: palette.cream, borderColor: palette.bgTop }
                              : undefined
                          }
                          className={`min-h-[44px] cursor-pointer rounded-xl border text-xs font-semibold transition ${
                            rsvpSide === 'groom'
                              ? ''
                              : 'border-[#C9B396] bg-[#FFFDF9] text-[#523E3A]'
                          }`}
                        >
                          Khách Nhà Trai
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpSide('bride')}
                          style={
                            rsvpSide === 'bride'
                              ? { backgroundColor: palette.bgTop, color: palette.cream, borderColor: palette.bgTop }
                              : undefined
                          }
                          className={`min-h-[44px] cursor-pointer rounded-xl border text-xs font-semibold transition ${
                            rsvpSide === 'bride'
                              ? ''
                              : 'border-[#C9B396] bg-[#FFFDF9] text-[#523E3A]'
                          }`}
                        >
                          Khách Nhà Gái
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('attending')}
                          className={`min-h-[44px] cursor-pointer rounded-xl border text-xs font-semibold transition ${
                            rsvpStatus === 'attending'
                              ? 'border-[#B89352] bg-[#B89352] text-white'
                              : 'border-[#C9B396] bg-[#FFFDF9] text-[#523E3A]'
                          }`}
                        >
                          Sẽ tham dự
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('declined')}
                          className={`min-h-[44px] cursor-pointer rounded-xl border text-xs font-semibold transition ${
                            rsvpStatus === 'declined'
                              ? 'border-[#3E2B28] bg-[#3E2B28] text-white'
                              : 'border-[#C9B396] bg-[#FFFDF9] text-[#523E3A]'
                          }`}
                        >
                          Rất tiếc bận việc
                        </button>
                      </div>

                      {rsvpStatus === 'attending' && (
                        <div className="flex items-center justify-between rounded-xl border border-[#C9B396] bg-[#FFFDF9] px-3.5 py-2 text-xs">
                          <span className="font-medium text-[#2B1D1B]">Số lượng người tham dự</span>
                          <input
                            type="number"
                            min={1}
                            max={20}
                            value={rsvpCount}
                            onChange={(e) =>
                              setRsvpCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))
                            }
                            className="h-9 w-16 rounded-lg border border-[#C9B396] bg-white px-2 text-center font-bold text-[#2B1D1B] outline-none"
                          />
                        </div>
                      )}

                      <textarea
                        rows={3}
                        maxLength={600}
                        value={rsvpMessage}
                        onChange={(e) => setRsvpMessage(e.target.value)}
                        placeholder="Gửi lời chúc trăm năm hạnh phúc tới cô dâu & chú rể..."
                        className="w-full resize-none rounded-xl border border-[#C9B396] bg-[#FFFDF9] px-3.5 py-2.5 text-xs text-[#2B1D1B] outline-none focus:border-[#4A1220]"
                      />

                      {rsvpError && (
                        <p className="rounded-xl bg-rose-100 px-3 py-2 text-xs font-medium text-rose-800">
                          {rsvpError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        style={{
                          backgroundColor: palette.bgTop,
                          color: palette.goldBright,
                        }}
                        className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-full text-xs font-bold uppercase tracking-[0.18em] shadow-md transition hover:brightness-110 disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{rsvpSubmitting ? 'Đang gửi xác nhận...' : 'Gửi Xác Nhận & Lời Chúc'}</span>
                      </button>
                    </form>
                  )}

                  {/* Guestbook Wishes List */}
                  {wishes.length > 0 && (
                    <div className="relative z-10 mt-6 border-t border-[#B89352]/30 pt-5 text-left">
                      <p
                        style={{ color: palette.bronze }}
                        className="mb-3 text-[10px] font-bold uppercase tracking-[0.24em]"
                      >
                        Lời chúc mới nhất ({wishes.length})
                      </p>
                      <div className="max-h-56 space-y-2.5 overflow-y-auto pr-1">
                        {wishes.slice(0, 14).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-xl border border-[#DFD1BC] bg-[#FFFDF9] px-3.5 py-2.5"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-bold text-[#2B1D1B]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#85706B]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#574440]">
                              “{w.message}”
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </VelvetScrollReveal>
            </section>
          )}

          {/* --------------------------------------------------------------
              KHỐI 8: HỘP QUÀ NHUNG MỪNG CƯỚI (ẨN MÃ QR TINH TẾ) & LỜI CẢM ƠN
             -------------------------------------------------------------- */}
          {wrapBlock(
            'gift',
            'Hộp quà mừng cưới',
            <section className="overflow-hidden px-4 pb-8 pt-7 text-center">
              <VelvetScrollReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <p
                  style={{ color: palette.gold }}
                  className="text-[10px] font-semibold uppercase tracking-[0.3em]"
                >
                  HỘP QUÀ MỪNG CƯỚI
                </p>
                <h2
                  style={{ fontFamily: serifFont, color: palette.cream }}
                  className="mt-1 text-[28px] font-semibold leading-snug"
                >
                  Gửi Trao Lời Chúc Phúc
                </h2>
                <p className="mx-auto mt-1.5 max-w-[310px] text-xs leading-relaxed text-[#EFE2CC]/80">
                  Sự hiện diện và lời chúc phúc của Quý vị là món quà trân quý nhất. Nếu ở xa và
                  muốn gửi chút tâm ý mừng hạnh phúc, xin mời chạm nhẹ vào hộp quà nhung bên dưới.
                </p>

                {/* Sculptural Dark Velvet Keepsake Gift Box (Hides QR gracefully until tapped!) */}
                <div className="mt-7 flex justify-center">
                  <button
                    type="button"
                    onClick={() => setGiftModalOpen(true)}
                    aria-label="Chạm mở hộp quà mừng cưới"
                    className="group relative flex w-full max-w-[310px] cursor-pointer flex-col items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#D4AF6A]"
                  >
                    {/* Sculpted Gold Ribbon Bow Resting Gently on the Velvet Lid */}
                    <svg
                      viewBox="0 0 140 52"
                      fill="none"
                      aria-hidden="true"
                      className="relative z-20 -mb-3.5 h-12 w-32 drop-shadow-[0_6px_12px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
                    >
                      <defs>
                        <linearGradient id="velvet-bow-gold" x1="0" y1="0" x2="1" y2="1">
                          <stop offset="0%" stopColor="#F8E3AE" />
                          <stop offset="52%" stopColor="#D4AF6A" />
                          <stop offset="100%" stopColor="#9D7737" />
                        </linearGradient>
                      </defs>
                      <path
                        d="M68 38 C52 14, 24 8, 22 24 C20 36, 44 40, 68 38 Z"
                        fill="url(#velvet-bow-gold)"
                        stroke="#FCEBC2"
                        strokeWidth="1"
                      />
                      <path
                        d="M72 38 C88 14, 116 8, 118 24 C120 36, 96 40, 72 38 Z"
                        fill="url(#velvet-bow-gold)"
                        stroke="#FCEBC2"
                        strokeWidth="1"
                      />
                      <path
                        d="M64 38 L46 50 L56 49 L68 41 Z M76 38 L94 50 L84 49 L72 41 Z"
                        fill="#B8914A"
                      />
                      <rect
                        x="62"
                        y="29"
                        width="16"
                        height="14"
                        rx="5"
                        fill="url(#velvet-bow-gold)"
                        stroke="#FFF2CF"
                        strokeWidth="1"
                      />
                    </svg>

                    {/* Velvet Gift Box Lid (Slightly Lifts on Hover) */}
                    <div
                      style={{
                        background: `linear-gradient(180deg, ${palette.bgTop} 0%, ${palette.bgBottom} 100%)`,
                        borderColor: palette.gold,
                        boxShadow: '0 10px 24px -8px rgba(0,0,0,0.6)',
                      }}
                      className="relative z-10 h-9 w-[104%] overflow-hidden rounded-t-[16px] rounded-b-[6px] border transition-transform duration-500 ease-out group-hover:-translate-y-1.5"
                    >
                      <div
                        style={{
                          background:
                            'linear-gradient(90deg, #B58E47 0%, #F4DCA0 50%, #B58E47 100%)',
                        }}
                        className="mx-auto h-full w-7 opacity-90"
                      />
                    </div>

                    {/* Velvet Gift Box Body */}
                    <div
                      style={{
                        background: `radial-gradient(ellipse at 50% 15%, ${palette.bgTop} 0%, ${palette.bgDeep} 92%)`,
                        borderColor: palette.line,
                        boxShadow:
                          '0 26px 52px -16px rgba(0,0,0,0.72), inset 0 1px 0 rgba(241,214,156,0.2)',
                      }}
                      className="relative -mt-1 flex w-full flex-col items-center overflow-hidden rounded-b-[22px] border border-t-0 px-6 pb-6 pt-7 transition-shadow duration-500 group-hover:shadow-[0_30px_58px_-14px_rgba(0,0,0,0.82)]"
                    >
                      {/* Crossed Champagne-Gold Satin Ribbons */}
                      <div
                        aria-hidden="true"
                        style={{
                          background:
                            'linear-gradient(90deg, rgba(181,142,71,0.72) 0%, rgba(244,220,160,0.92) 50%, rgba(181,142,71,0.72) 100%)',
                        }}
                        className="pointer-events-none absolute inset-y-0 left-1/2 w-6 -translate-x-1/2 opacity-80"
                      />
                      <div
                        aria-hidden="true"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(181,142,71,0.65) 0%, rgba(244,220,160,0.85) 50%, rgba(181,142,71,0.65) 100%)',
                        }}
                        className="pointer-events-none absolute inset-x-0 top-[42%] h-5 -translate-y-1/2 opacity-70"
                      />

                      {/* Embossed Gold Monogram Medallion Sealing the Gift Box */}
                      <div
                        style={{
                          background:
                            'radial-gradient(circle at 30% 25%, #FFF3CF 0%, #DFBA72 56%, #9E7836 100%)',
                          boxShadow:
                            '0 10px 22px rgba(0,0,0,0.52), inset 0 1px 3px rgba(255,255,255,0.85)',
                        }}
                        className="relative z-10 flex h-16 w-16 items-center justify-center rounded-full border-2 border-[#FCEAC0] transition-transform duration-500 group-hover:scale-105"
                      >
                        <span
                          style={{ fontFamily: scriptFont }}
                          className="text-[22px] font-bold leading-none text-[#311216]"
                        >
                          {monogram}
                        </span>
                      </div>

                      {/* Refined Call-to-Action Pill */}
                      <span
                        style={{
                          backgroundColor: 'rgba(20, 6, 10, 0.78)',
                          borderColor: palette.gold,
                          color: palette.goldBright,
                        }}
                        className="relative z-10 mt-5 inline-flex min-h-[38px] items-center gap-2 rounded-full border px-5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] backdrop-blur-xs transition group-hover:bg-[#D4AF6A] group-hover:text-[#230A0E]"
                      >
                        <Gift className="h-3.5 w-3.5" />
                        <span>Chạm mở hộp quà</span>
                      </span>

                      <p className="relative z-10 mt-2.5 rounded-full bg-black/35 px-3 py-0.5 text-[10px] tracking-wide text-[#F4ECE1]/85">
                        Nhà Trai &amp; Nhà Gái
                      </p>
                    </div>
                  </button>
                </div>

                {/* CLOSING THANK-YOU FINALE WITH SOFT-VEILED PORTRAIT & MONOGRAM */}
                <div
                  style={{ borderColor: palette.line }}
                  className="relative mt-9 overflow-hidden rounded-[26px] border"
                >
                  <img
                    src={galleryPhotos[galleryPhotos.length - 1] || card.heroPhotoUrl}
                    alt=""
                    aria-hidden="true"
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover object-center opacity-28"
                  />
                  <div
                    style={{
                      background: `linear-gradient(180deg, ${palette.bgBottom}CC 0%, ${palette.bgDeep}EB 100%)`,
                    }}
                    className="relative z-10 flex flex-col items-center px-6 py-10 text-center"
                  >
                    <span
                      style={{ fontFamily: scriptFont, color: palette.goldBright }}
                      className="px-2 py-0.5 text-[42px] font-semibold leading-[1.25]"
                    >
                      {monogram}
                    </span>
                    <p
                      style={{ fontFamily: serifFont, color: palette.cream }}
                      className="mt-1 text-xl font-semibold tracking-wide"
                    >
                      {card.groom.shortName} &amp; {card.bride.shortName}
                    </p>
                    <span
                      style={{ backgroundColor: palette.gold }}
                      className="my-3 h-px w-14 opacity-55"
                    />
                    <p className="max-w-[310px] text-xs leading-relaxed text-[#EFE2CC]/88">
                      {thankYouMessage}
                    </p>
                    <p
                      style={{ color: palette.gold }}
                      className="mt-3 text-[10px] font-semibold uppercase tracking-[0.28em]"
                    >
                      XIN CHÂN THÀNH CẢM ƠN
                    </p>

                    <button
                      type="button"
                      onClick={handleReplayRingBox}
                      style={{ borderColor: palette.line, color: palette.cream }}
                      className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border bg-black/35 px-4 py-1.5 text-[11px] font-semibold transition hover:bg-white/10"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[#D4AF6A]" />
                      <span>Xem lại hộp nhẫn 3D</span>
                    </button>
                  </div>
                </div>
              </VelvetScrollReveal>
            </section>
          )}

          {shouldShowWatermark(card) && (
            <div className="px-5 pb-6 pt-2 text-center">
              <p className="text-[10px] tracking-[0.16em] text-[#E8D5B5]/70">
                Thiết kế bởi Thiệp 2T • thiep2t.id.vn
              </p>
            </div>
          )}
        </main>

        {/* UNIVERSAL CLICK-TO-EDIT LAYER (Active ONLY in Studio when isEditing = true!) */}
        <UniversalTextEditLayer
          rootRef={rootRef}
          controls={
            isOpen && isEditing
              ? resolvedSubControls
              : { ...resolvedSubControls, enabled: false }
          }
          syncKey={autoTextSyncKey}
        />

        {/* COMPACT FLOATING CONTROLS: AUTO-SCROLL + MUSIC (Bottom-Right with safe-area-inset-bottom) */}
        {isOpen && !isPreview && (
          <div
            data-studio-ignore="true"
            style={{
              bottom: 'max(1.1rem, calc(env(safe-area-inset-bottom) + 0.65rem))',
            }}
            className="fixed right-4 z-40 flex flex-col items-center gap-2"
          >
            {(card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && (
              <CompactAutoScrollButton
                isAutoScrolling={isAutoScrolling}
                onToggle={toggleAutoScroll}
                variant="velvet-gold"
              />
            )}

            {card.music?.enabled && musicSpec.source !== 'spotify' && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label="Bật/tắt nhạc nền"
                title="Bật/tắt nhạc nền"
                style={{
                  borderColor: palette.gold,
                  backgroundColor: 'rgba(26, 7, 12, 0.88)',
                  color: palette.goldBright,
                  boxShadow: '0 8px 22px rgba(0, 0, 0, 0.5)',
                }}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D4AF6A]"
              >
                {isMusicPlaying ? (
                  <Music
                    className={`h-4 w-4 ${reducedMotion ? '' : 'animate-spin [animation-duration:6s]'}`}
                  />
                ) : (
                  <VolumeX className="h-4 w-4 opacity-80" />
                )}
              </button>
            )}
          </div>
        )}

        {/* Official Spotify Mini-Player Dock (if Spotify embed is selected) */}
        <OfficialSpotifyDock
          visible={Boolean(
            isOpen && !isPreview && card.music?.enabled && musicSpec.source === 'spotify'
          )}
          spotifyTrackId={musicSpec.spotifyTrackId}
          trackTitle={card.music?.trackTitle}
          contained={isMobileFrame}
        />

        {/* Expandable VietQR Digital Gift Modal */}
        <Suspense fallback={null}>
          {giftModalOpen && (
            <DigitalGiftModal
              isOpen={giftModalOpen}
              onClose={() => setGiftModalOpen(false)}
              bankGroom={card.bankGroom}
              bankBride={card.bankBride}
              groomShortName={card.groom.shortName}
              brideShortName={card.bride.shortName}
              themeId={card.themeId}
            />
          )}
        </Suspense>

        {/* FULLSCREEN EDITORIAL LIGHTBOX (Swipe + Prev/Next + Close >= 44px) */}
        {lightboxIdx !== null && galleryPhotos[lightboxIdx] && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Xem phóng to ảnh cưới"
            onClick={() => setLightboxIdx(null)}
            onTouchStart={(e) => {
              swipeStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (swipeStartXRef.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? swipeStartXRef.current;
              const delta = endX - swipeStartXRef.current;
              swipeStartXRef.current = null;
              if (Math.abs(delta) > 42) {
                if (delta < 0) {
                  setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length);
                } else {
                  setLightboxIdx((lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length);
                }
              }
            }}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/94 p-4"
          >
            <button
              type="button"
              aria-label="Đóng ảnh phóng to"
              onClick={() => setLightboxIdx(null)}
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>

            {galleryPhotos.length > 1 && (
              <button
                type="button"
                aria-label="Ảnh trước"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx - 1 + galleryPhotos.length) % galleryPhotos.length);
                }}
                className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <img
              src={galleryPhotos[lightboxIdx]}
              alt={`Ảnh cưới ${lightboxIdx + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[82dvh] max-w-[92vw] rounded-2xl object-contain shadow-2xl"
            />

            {galleryPhotos.length > 1 && (
              <button
                type="button"
                aria-label="Ảnh tiếp theo"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIdx((lightboxIdx + 1) % galleryPhotos.length);
                }}
                className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}

            <div className="pointer-events-none absolute bottom-[max(1.25rem,calc(0.75rem+env(safe-area-inset-bottom)))] rounded-full bg-white/15 px-4 py-1 text-xs font-medium text-white">
              {lightboxIdx + 1} / {galleryPhotos.length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
