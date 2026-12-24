import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarPlus,
  Camera,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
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
import { CardSectionKey, WeddingCardData } from '../types/wedding';
import { buildGoogleCalendarUrl, downloadIcsFile } from '../utils/calendarExport';
import { ensureCardFontLoaded, resolveCardFontCss } from '../utils/fontCatalog';
import { musicPlayer } from '../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../utils/officialMusicEmbed';
import {
  buildVietQrUrl,
  formatRelativeDateVi,
  sanitizeExternalUrl,
} from '../utils/slugify';
import { CanvasElementsLayer } from './CanvasElementsLayer';
import { HeroCanvasOverlayProps } from './CardHeroSection';
import { SubElementControls } from './EditableSlot';
import { CalendarDateSelection } from './EventCalendarCard';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { OfficialSpotifyDock } from './OfficialSpotifyDock';
import {
  InkBotanicalVineDivider,
  InkHeartbeatDivider,
  InkHeartLoopDivider,
  InkPaperPlaneDivider,
  InkStitchDivider,
  InkWavyDivider,
  StorybookArtworkSlot,
  StorybookMotionStyles,
} from './StorybookBearBunnyDecor';
import { UniversalTextEditLayer, useAutoTextSync } from './UniversalTextEditLayer';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export interface StorybookBearBunnyViewProps {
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

/** Subtle ~2.5% warm cotton fine-art paper texture (static SVG data URI, zero runtime CPU cost) */
const FINE_ART_PAPER_GRAIN =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='140' height='140' viewBox='0 0 140 140'%3E%3Cfilter id='p'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='140' height='140' filter='url(%23p)' opacity='0.028'/%3E%3C/svg%3E\")";

const DEFAULT_DRESS_CODE_SWATCHES = [
  { hex: '#FAF6F0', label: 'Kem Sữa' },
  { hex: '#E8D8C4', label: 'Be Cát' },
  { hex: '#D4A58C', label: 'Đào Đất' },
  { hex: '#B85D43', label: 'Cam Đất' },
  { hex: '#4F6352', label: 'Xanh Thảo Mộc' },
];

const FALLING_PETALS = [
  { left: '12%', delay: '0s', dur: '7.5s', size: 8, color: '#E8B8A8' },
  { left: '30%', delay: '-2.2s', dur: '8.8s', size: 6.5, color: '#D79E88' },
  { left: '54%', delay: '-4.1s', dur: '8.1s', size: 7.5, color: '#C5D1C4' },
  { left: '74%', delay: '-1.3s', dur: '9.2s', size: 7, color: '#E8B8A8' },
  { left: '88%', delay: '-3.5s', dur: '7.9s', size: 6, color: '#DFBA9B' },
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

/** One-shot GPU-composited scroll reveal (transform + opacity only, zero flicker) */
const StorybookReveal: React.FC<{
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
        rootMargin: '0px 0px -8% 0px',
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
        transform: visible ? 'none' : 'translate3d(0, 18px, 0)',
        transition: disabled
          ? 'none'
          : `opacity 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms, transform 640ms cubic-bezier(0.22, 1, 0.36, 1) ${delayMs}ms`,
        willChange: visible ? 'auto' : 'transform, opacity',
      }}
      className={className}
    >
      {children}
    </div>
  );
};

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

export const StorybookBearBunnyView: React.FC<StorybookBearBunnyViewProps> = ({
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

  const isEditing = Boolean(
    isPreview && (blockControls?.enabled || subElementControls?.enabled || onSelectImageAsset)
  );

  // Opening state: Gentle 3-beat stitched storybook envelope opening (~2.3s, pure GPU 60fps!)
  const [internalOpen, setInternalOpen] = useState(Boolean(isPreview));
  const [openingPhase, setOpeningPhase] = useState<
    'sealed' | 'flap-open' | 'rising' | 'dissolve' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const [flapBehind, setFlapBehind] = useState(false);
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = useCallback(() => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  }, []);

  const isOpen = envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalOpen;

  useEffect(() => {
    if (envelopeOpenExternal !== undefined) {
      clearOpenTimers();
      setFlapBehind(false);
      setOpeningPhase(envelopeOpenExternal ? 'open' : 'sealed');
    }
  }, [envelopeOpenExternal, clearOpenTimers]);

  useEffect(() => {
    if (animationReplayNonce > 0) {
      clearOpenTimers();
      setFlapBehind(false);
      setOpeningPhase('sealed');
      if (envelopeOpenExternal === undefined) setInternalOpen(false);
      onEnvelopeOpenChange?.(false);
    }
  }, [animationReplayNonce, envelopeOpenExternal, onEnvelopeOpenChange, clearOpenTimers]);

  useEffect(() => {
    return () => clearOpenTimers();
  }, [clearOpenTimers]);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (envelopeOpenExternal === undefined) setInternalOpen(next);
      onEnvelopeOpenChange?.(next);
    },
    [envelopeOpenExternal, onEnvelopeOpenChange]
  );

  // Fonts (Vietnamese-complete Cormorant Garamond + Dancing Script + Be Vietnam Pro)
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

  // Optional custom illustration slots (all optional with safe defaults)
  const sb = card.customDesign?.storybookConfig;

  // Direct click-to-edit integration for Studio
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

  const autoTextSyncKey = `storybook|${card.slug}|${card.groom.fullName}|${card.bride.fullName}|${card.weddingDateDisplay}|${card.events.length}`;
  useAutoTextSync(rootRef, resolvedSubControls.overrides, autoTextSyncKey);

  // Music sync (YouTube / Spotify / Built-in / MP3)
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

  const handleOpenCover = () => {
    if (openingPhase !== 'sealed') return;

    // Synchronous user-gesture audio start for iOS Safari / Android Autoplay
    if (!isPreview && card.music?.enabled && musicSpec.source !== 'spotify') {
      musicPlayer.start(musicSpec.trackId, musicSpec.customAudioUrl, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }

    if (reducedMotion) {
      setOpeningPhase('open');
      setOpenState(true);
      return;
    }

    clearOpenTimers();
    setFlapBehind(false);
    // Beat 1: Terracotta heart wax seal lifts & stitched envelope V-flap hinges gently upward
    setOpeningPhase('flap-open');
    const tDepth = window.setTimeout(() => setFlapBehind(true), 480);
    // Beat 2: Cream Bear & Bunny storybook letter glides smoothly upward out of pocket
    const tRise = window.setTimeout(() => setOpeningPhase('rising'), 680);
    // Beat 3: Ultra-gentle pure-GPU cross-dissolve into pre-mounted Hero
    const tDissolve = window.setTimeout(() => setOpeningPhase('dissolve'), 1480);
    const tDone = window.setTimeout(() => {
      setOpeningPhase('open');
      setOpenState(true);
    }, 2320);

    openTimersRef.current = [tDepth, tRise, tDissolve, tDone];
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

  // Sync live wishes
  useEffect(() => {
    if (!isPreview) void syncCardFeedback(card.slug);
  }, [card.slug, isPreview, syncCardFeedback]);

  // Countdown
  const [countdown, setCountdown] = useState(() => computeCountdown(card.targetIsoDate));
  useEffect(() => {
    setCountdown(computeCountdown(card.targetIsoDate));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown(card.targetIsoDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [card.targetIsoDate]);

  // Formatted date display
  const dateParts = useMemo(() => {
    const parsed = new Date(card.targetIsoDate);
    const valid = !Number.isNaN(parsed.getTime()) ? parsed : new Date('2026-11-18T11:00:00+07:00');
    const d = String(valid.getDate()).padStart(2, '0');
    const m = String(valid.getMonth() + 1).padStart(2, '0');
    const y = valid.getFullYear();
    return {
      day: valid.getDate(),
      month: valid.getMonth() + 1,
      year: y,
      dotted: `${d} . ${m} . ${y}`,
    };
  }, [card.targetIsoDate]);

  // Gallery + Lightbox
  const galleryPhotos = useMemo(() => {
    const base =
      Array.isArray(card.gallery) && card.gallery.length > 0
        ? card.gallery
        : [
            '/images/vn-wedding/couple-garden-sunlight.webp',
            '/images/vn-wedding/couple-studio-ivory.webp',
            '/images/vn-wedding/couple-dalat-pine.webp',
            '/images/vn-wedding/couple-aodai-ivory.webp',
            '/images/vn-wedding/couple-editorial-bw.webp',
            '/images/vn-wedding/couple-aodai-red.webp',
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

  // Dress code swatches
  const dressCodeSwatches = useMemo(() => {
    if (Array.isArray(sb?.dressCodeColors) && sb.dressCodeColors.length > 0) {
      return sb.dressCodeColors.map((hex, idx) => ({ hex, label: `Tông ${idx + 1}` }));
    }
    return DEFAULT_DRESS_CODE_SWATCHES;
  }, [sb?.dressCodeColors]);

  const dressCodeNote =
    sb?.dressCodeNote ||
    'Trang phục thanh lịch với các gam màu kem ấm, be cát, cam đất hoặc xanh thảo mộc dịu nhẹ để hòa cùng không gian tiệc cưới.';

  // Postcard RSVP state
  const [rsvpName, setRsvpName] = useState(guestName || '');
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpCount, setRsvpCount] = useState(1);
  const [rsvpMessage, setRsvpMessage] = useState('');
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpDone, setRsvpDone] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const lastSubmitAtRef = useRef(0);

  const wishes = getWishesBySlug(card.slug);

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting) return;
    const cleanName = rsvpName.trim();
    if (!cleanName) {
      setRsvpError('Vui lòng nhập họ tên của bạn nhé.');
      return;
    }
    if (Date.now() - lastSubmitAtRef.current < 4000) {
      setRsvpError('Bạn vừa gửi xong, vui lòng đợi vài giây nhé.');
      return;
    }
    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      await submitRsvp({
        slug: card.slug,
        guestName: cleanName,
        phone: '',
        status: rsvpStatus,
        guestCount: rsvpStatus === 'attending' ? rsvpCount : 0,
        side: rsvpSide,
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
      setRsvpError(
        err instanceof Error ? err.message : 'Chưa thể gửi phản hồi lúc này. Vui lòng thử lại.'
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  // VietQR Gift Cards + Copy Feedback
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [copiedAccountKey, setCopiedAccountKey] = useState<'groom' | 'bride' | null>(null);

  const copyAccountNumber = (side: 'groom' | 'bride', accountNumber: string) => {
    void navigator.clipboard.writeText(accountNumber);
    setCopiedAccountKey(side);
    window.setTimeout(() => {
      setCopiedAccountKey((prev) => (prev === side ? null : prev));
    }, 2000);
  };

  const groomQrUrl = useMemo(
    () =>
      buildVietQrUrl(
        card.bankGroom.bankId,
        card.bankGroom.accountNumber,
        card.bankGroom.accountHolder,
        undefined,
        `Mung cuoi ${card.groom.shortName} ${card.bride.shortName}`
      ),
    [card.bankGroom, card.groom.shortName, card.bride.shortName]
  );

  const brideQrUrl = useMemo(
    () =>
      buildVietQrUrl(
        card.bankBride.bankId,
        card.bankBride.accountNumber,
        card.bankBride.accountHolder,
        undefined,
        `Mung cuoi ${card.groom.shortName} ${card.bride.shortName}`
      ),
    [card.bankBride, card.groom.shortName, card.bride.shortName]
  );

  const handleReplayCover = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      clearOpenTimers();
      setFlapBehind(false);
      setOpeningPhase('sealed');
      setOpenState(false);
    }, 260);
  };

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

  const paperSurfaceStyle: React.CSSProperties = {
    fontFamily: sansFont,
    backgroundColor: '#FCF9FA',
    backgroundImage: `${FINE_ART_PAPER_GRAIN}, linear-gradient(180deg, #FFFFFF 0%, #FCF7F9 48%, #F4F8F6 100%)`,
    color: '#2A2421',
  };

  return (
    <div
      ref={rootRef}
      data-studio-card-root="true"
      className={`relative w-full overflow-x-clip ${
        !isOpen
          ? isMobileFrame
            ? 'h-full overflow-hidden bg-[#FCF9FA]'
            : 'h-[100dvh] max-h-[100dvh] overflow-hidden bg-[#E9ECEF] sm:px-4 sm:py-6'
          : isMobileFrame
            ? 'min-h-full bg-[#FCF9FA]'
            : 'min-h-[100dvh] bg-[#E9ECEF] sm:px-4 sm:py-6'
      }`}
    >
      {/* Scoped Storybook Character Choreography & Petal Keyframes */}
      <StorybookMotionStyles />

      {/* Centered Vertical Fine-Art Stationery Column (390×844 mobile-first, centered luxury sheet on desktop) */}
      <div
        style={paperSurfaceStyle}
        className={`relative mx-auto w-full overflow-x-clip ${
          !isOpen
            ? isMobileFrame
              ? 'h-full overflow-hidden'
              : 'h-full max-w-[430px] overflow-hidden sm:h-[calc(100dvh-3rem)] sm:max-h-[844px] sm:rounded-[30px] sm:border sm:border-[#E5DDE1] sm:shadow-[0_32px_88px_-24px_rgba(42,36,33,0.18)]'
            : isMobileFrame
              ? 'min-h-full'
              : 'min-h-[100dvh] max-w-[430px] sm:rounded-[30px] sm:border sm:border-[#E5DDE1] sm:shadow-[0_32px_88px_-24px_rgba(42,36,33,0.18)]'
        }`}
      >
        {/* ================================================================
            PHA 0: PHONG BÌ GIẤY SỨ PHẤN HỒNG KHÂU CHỈ — MỞ NHẸ NHÀNG 3 NHỊP (PURE GPU 60FPS!)
           ================================================================ */}
        {!isOpen && (
          <div
            data-studio-ignore="true"
            style={{
              backgroundColor: '#FCF9FA',
              backgroundImage: `${FINE_ART_PAPER_GRAIN}, linear-gradient(180deg, #FFFFFF 0%, #FAF3F6 55%, #F2F7F5 100%)`,
              opacity: openingPhase === 'dissolve' ? 0 : 1,
              pointerEvents: openingPhase !== 'sealed' ? 'none' : 'auto',
              transition: reducedMotion
                ? 'opacity 250ms ease-out'
                : 'opacity 840ms cubic-bezier(0.22, 1, 0.36, 1)',
              willChange: 'opacity',
            }}
            className="absolute inset-0 z-50 flex h-full w-full flex-col items-center justify-between overflow-hidden px-5 py-7 text-center select-none"
          >
            {/* Delicate Inner Stitch Border */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-3.5 rounded-[22px] border border-[#2A2421]/12"
            />

            {/* Top Script Invitation Greeting */}
            <div
              style={{
                opacity: openingPhase === 'sealed' ? 1 : 0,
                transform: openingPhase === 'sealed' ? 'translate3d(0,0,0)' : 'translate3d(0,-10px,0)',
                transition: 'opacity 520ms ease, transform 620ms ease',
              }}
              className="relative z-10 mt-1 flex flex-col items-center"
            >
              {guestName && (
                <p className="mb-2 rounded-full border border-[#B85D43]/30 bg-white/80 px-3.5 py-0.5 text-[10.5px] font-semibold text-[#B85D43]">
                  Kính gửi: {guestName}
                </p>
              )}
              <p
                style={{ fontFamily: scriptFont }}
                className="px-2 text-[36px] font-semibold leading-[1.22] text-[#2A2421] sm:text-[40px]"
              >
                You are invited
              </p>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#4F6352]">
                THIỆP MỜI CƯỚI
              </p>
            </div>

            {/* CENTER 3D HAND-STITCHED STORYBOOK ENVELOPE WITH RISING BEAR & BUNNY LETTER */}
            <div
              role="button"
              tabIndex={0}
              onClick={handleOpenCover}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleOpenCover();
                }
              }}
              aria-label="Chạm phong bì Gấu Nâu & Thỏ Trắng để mở thiệp"
              style={{ perspective: '1300px' }}
              className="relative z-20 my-2 flex w-full max-w-[330px] cursor-pointer flex-col items-center justify-center"
            >
              {/* Soft Contact Shadow Beneath Envelope */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -bottom-3 h-6 w-[84%] rounded-full bg-[#2A2421]/14 blur-md"
              />

              {/* Envelope Outer Assembly (Aspect 1.38/1) */}
              <div className="relative aspect-[1.36/1] w-full">
                {/* 1. Envelope Back Interior Wall (Dusty Blush-Mist Linen — zero yellow!) */}
                <div
                  style={{
                    background: 'linear-gradient(180deg, #EFE4E8 0%, #E6D6DC 100%)',
                  }}
                  className="absolute inset-0 rounded-[14px] border border-[#D8C5CC] shadow-[0_18px_38px_-14px_rgba(42,36,33,0.2)]"
                />

                {/* 2. Inner Crisp Porcelain Storybook Letter with Bear & Bunny (Glides gently upward!) */}
                <div
                  style={{
                    backgroundColor: '#FFFFFF',
                    transform:
                      openingPhase === 'rising' || openingPhase === 'dissolve'
                        ? 'translate3d(0, -82px, 0) scale(1.04)'
                        : openingPhase === 'flap-open'
                          ? 'translate3d(0, -14px, 0) scale(1)'
                          : 'translate3d(0, 8px, 0) scale(0.97)',
                    transition: 'transform 1050ms cubic-bezier(0.22, 1, 0.36, 1)',
                    willChange: 'transform',
                  }}
                  className="absolute inset-x-3 bottom-3 top-2 z-[14] flex flex-col items-center justify-center overflow-hidden rounded-[10px] border border-[#E7DCE0] px-3 py-2 shadow-[0_10px_24px_-8px_rgba(42,36,33,0.18)]"
                >
                  <StorybookArtworkSlot
                    scene="cover"
                    src={sb?.coverImg}
                    alt="Cô dâu Thỏ Trắng dắt tay chú rể Gấu Nâu"
                    eager
                    animated={!reducedMotion && openingPhase === 'sealed'}
                    maxWidthClass="max-w-[218px]"
                  />
                </div>

                {/* 3. Front Envelope Pocket Fold (Blush-Porcelain Paper) */}
                <div
                  aria-hidden="true"
                  style={{
                    background: 'linear-gradient(180deg, #F8EFF2 0%, #F1E4E9 100%)',
                    clipPath: 'polygon(0 0, 50% 48%, 100% 0, 100% 100%, 0 100%)',
                  }}
                  className="pointer-events-none absolute inset-x-0 bottom-0 top-[22%] z-[20] rounded-b-[14px] border-x border-b border-[#DFCDD3]"
                />
                {/* Delicate Hand-Stitched Pocket Lines */}
                <svg
                  viewBox="0 0 320 235"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 z-[21] h-full w-full"
                >
                  <path
                    d="M4 54 L160 156 L316 54"
                    fill="none"
                    stroke="#2A2421"
                    strokeOpacity="0.16"
                    strokeWidth="1.2"
                    strokeDasharray="4 4"
                  />
                  <path
                    d="M6 230 L122 132 M314 230 L198 132"
                    fill="none"
                    stroke="#2A2421"
                    strokeOpacity="0.1"
                    strokeWidth="1"
                  />
                </svg>

                {/* 4. Top Triangular Stitched Envelope Flap (Hinges gently open in 3D!) */}
                <div
                  style={{
                    transformOrigin: 'center top',
                    zIndex: flapBehind ? 8 : 26,
                    transform:
                      openingPhase !== 'sealed' && !reducedMotion
                        ? 'rotateX(174deg)'
                        : 'rotateX(0deg)',
                    transition: reducedMotion
                      ? 'none'
                      : 'transform 960ms cubic-bezier(0.28, 0.06, 0.22, 1)',
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    willChange: 'transform',
                  }}
                  className="pointer-events-none absolute inset-x-0 top-0 h-[58%]"
                >
                  <div
                    style={{
                      background: 'linear-gradient(180deg, #FCF6F8 0%, #F2E4E9 100%)',
                      clipPath: 'polygon(0 0, 100% 0, 50% 98%)',
                    }}
                    className="h-full w-full rounded-t-[14px] border-t border-[#E2CFD6]"
                  >
                    <svg
                      viewBox="0 0 320 140"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="h-full w-full"
                    >
                      <path
                        d="M12 6 L160 128 L308 6"
                        fill="none"
                        stroke="#B85D43"
                        strokeOpacity="0.4"
                        strokeWidth="1.2"
                        strokeDasharray="4 4"
                      />
                    </svg>
                  </div>
                </div>

                {/* 5. Sculpted Terracotta Heart Wax Seal at V-Apex (Lifts & fades gently!) */}
                <div
                  style={{
                    transform:
                      openingPhase !== 'sealed' && !reducedMotion
                        ? 'translate3d(-50%, -62px, 0) scale(0.84)'
                        : 'translate3d(-50%, -50%, 0) scale(1)',
                    opacity: openingPhase !== 'sealed' ? 0 : 1,
                    transition:
                      'transform 720ms cubic-bezier(0.25, 0.08, 0.22, 1), opacity 460ms ease 140ms',
                    willChange: 'transform, opacity',
                  }}
                  className="pointer-events-none absolute left-1/2 top-[56%] z-[30] flex h-12 w-12 items-center justify-center rounded-full border border-[#F6D9CC]/60 bg-gradient-to-br from-[#CA6E53] via-[#B85D43] to-[#8F422D] shadow-[0_8px_20px_-4px_rgba(143,66,45,0.55)]"
                >
                  <Heart className="h-5 w-5 fill-[#FAF6F0] text-[#FAF6F0]" />
                </div>
              </div>
            </div>

            {/* Bottom Couple Names + Date + Terracotta CTA Button */}
            <div
              style={{
                opacity: openingPhase === 'sealed' ? 1 : 0,
                transform: openingPhase === 'sealed' ? 'translate3d(0,0,0)' : 'translate3d(0,12px,0)',
                transition: 'opacity 480ms ease, transform 560ms ease',
              }}
              className="relative z-10 mb-1 flex w-full flex-col items-center"
            >
              <InkStitchDivider className="mb-3" />
              <p
                style={{ fontFamily: serifFont }}
                className="text-[22px] font-semibold uppercase tracking-[0.16em] text-[#2A2421]"
              >
                {card.groom.shortName} &amp; {card.bride.shortName}
              </p>
              <p className="mt-1 text-xs font-medium tracking-[0.24em] text-[#6B5E55]">
                {dateParts.dotted}
              </p>

              <button
                type="button"
                onClick={handleOpenCover}
                className="mt-4 inline-flex min-h-[46px] cursor-pointer items-center justify-center gap-2 rounded-full bg-[#B85D43] px-8 py-2.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF6F0] shadow-[0_12px_26px_-10px_rgba(184,93,67,0.65)] transition duration-200 hover:bg-[#A14E36] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B85D43]"
              >
                <span>Mở phong bì</span>
                <span className="opacity-75">•</span>
                <span className="font-normal tracking-[0.12em]">Tap to open</span>
              </button>
            </div>
          </div>
        )}

        {/* ================================================================
            MAIN STORYBOOK WATERCOLOR BODY (PHA 1 -> PHA 9)
           ================================================================ */}
        <main
          aria-hidden={!isOpen}
          className={`relative pb-24 ${!isOpen ? 'pointer-events-none select-none' : ''}`}
        >
          {/* Optional Studio DIY Canvas Elements Layer */}
          {canvasOverlay && isOpen && (
            <CanvasElementsLayer
              elements={card.customDesign?.canvasElements}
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

          {/* --------------------------------------------------------------
              PHA 1: HERO "WE'RE GETTING MARRIED" — Băng ghế gỗ mộc
             -------------------------------------------------------------- */}
          {wrapBlock(
            'hero',
            'Bìa chính — Chúng mình cưới nhau rồi',
            <section className="relative px-6 pb-8 pt-10 text-center">
              <StorybookReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                {guestName && (
                  <p className="mb-3 inline-block rounded-full border border-[#B85D43]/30 bg-white/75 px-3.5 py-1 text-[10.5px] font-semibold text-[#B85D43]">
                    Thân mời {guestName}
                  </p>
                )}

                <StorybookArtworkSlot
                  scene="hero"
                  src={sb?.heroImg}
                  alt="Chú rể Gấu Nâu choàng vai cô dâu Thỏ Trắng trên băng ghế gỗ"
                  eager
                  animated={!reducedMotion && isOpen}
                  maxWidthClass="max-w-[295px]"
                />

                <h1
                  style={{ fontFamily: scriptFont }}
                  className="mt-3 px-2 text-[42px] font-semibold leading-[1.2] text-[#2A2421] sm:text-[46px]"
                >
                  We&apos;re getting married
                </h1>
                <p className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-[#B85D43]">
                  Chúng mình cưới nhau rồi!
                </p>

                <p
                  style={{ fontFamily: serifFont }}
                  className="mt-4 text-[24px] font-semibold uppercase tracking-[0.14em] text-[#2A2421]"
                >
                  {card.groom.shortName} &amp; {card.bride.shortName}
                </p>
                <p className="mt-1 text-xs font-semibold tracking-[0.2em] text-[#4F6352]">
                  {card.weddingTimeDisplay} • {dateParts.dotted}
                </p>
                <p className="mt-1 text-xs text-[#6B5E55]">{card.weddingDateDisplay}</p>
                {card.lunarDateDisplay && (
                  <p className="mt-0.5 text-[11px] italic text-[#7D6E64]">
                    ({card.lunarDateDisplay})
                  </p>
                )}

                <p
                  style={{ fontFamily: serifFont }}
                  className="mx-auto mt-4 max-w-[280px] text-[15px] italic leading-relaxed text-[#544A44]"
                >
                  Thật hạnh phúc khi được đón bạn đến chung vui trong ngày trọng đại của đôi mình.
                </p>

                <div className="mt-5 flex justify-center text-[#B85D43]/75">
                  <ChevronDown className={`h-4 w-4 ${reducedMotion ? '' : 'animate-bounce'}`} />
                </div>
              </StorybookReveal>
            </section>
          )}

          <InkWavyDivider className="my-1 px-6" />

          {/* --------------------------------------------------------------
              PHA 2: GIA ĐÌNH HAI BÊN "TOGETHER WITH OUR FAMILIES"
             -------------------------------------------------------------- */}
          {wrapBlock(
            'couple',
            'Gia đình hai bên',
            <section className="px-5 py-7 text-center">
              <StorybookReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <StorybookArtworkSlot
                  scene="family"
                  src={sb?.familyImg}
                  alt="Cô dâu Thỏ Trắng và chú rể Gấu Nâu nhìn qua hàng rào gỗ hoa dại"
                  animated={!reducedMotion && isOpen}
                  maxWidthClass="max-w-[280px]"
                />

                <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#4F6352]">
                  TOGETHER WITH OUR FAMILIES
                </p>
                <h2
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[26px] font-semibold leading-snug text-[#2A2421]"
                >
                  Trân Trọng Báo Tin Hôn Lễ
                </h2>

                {/* 2-Column Nhà Trai / Nhà Gái (fits cleanly on 390px) */}
                <div className="mt-5 grid grid-cols-2 divide-x divide-[#2A2421]/15 border-y border-dashed border-[#2A2421]/20 py-5">
                  <div className="px-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B85D43]">
                      NHÀ TRAI
                    </span>
                    <p className="mt-2 text-xs font-semibold leading-snug text-[#2A2421]">
                      {card.groom.fatherName}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold leading-snug text-[#2A2421]">
                      {card.groom.motherName}
                    </p>
                    {card.groom.familyAddress && (
                      <p className="mt-1.5 text-[10.5px] leading-snug text-[#6B5E55]">
                        {card.groom.familyAddress}
                      </p>
                    )}
                  </div>

                  <div className="px-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4F6352]">
                      NHÀ GÁI
                    </span>
                    <p className="mt-2 text-xs font-semibold leading-snug text-[#2A2421]">
                      {card.bride.fatherName}
                    </p>
                    <p className="mt-0.5 text-xs font-semibold leading-snug text-[#2A2421]">
                      {card.bride.motherName}
                    </p>
                    {card.bride.familyAddress && (
                      <p className="mt-1.5 text-[10.5px] leading-snug text-[#6B5E55]">
                        {card.bride.familyAddress}
                      </p>
                    )}
                  </div>
                </div>

                <p className="mx-auto mt-5 max-w-[300px] text-xs leading-relaxed text-[#5C514A]">
                  Trân trọng kính mời Quý khách tới dự buổi tiệc chung vui lễ thành hôn của hai con
                  chúng tôi:
                </p>

                <div className="mt-4 flex flex-col items-center">
                  <p style={{ fontFamily: serifFont }} className="text-[24px] font-semibold text-[#2A2421]">
                    {card.groom.fullName}
                  </p>
                  <span style={{ fontFamily: scriptFont }} className="my-0.5 text-[28px] text-[#B85D43]">
                    &amp;
                  </span>
                  <p style={{ fontFamily: serifFont }} className="text-[24px] font-semibold text-[#2A2421]">
                    {card.bride.fullName}
                  </p>
                </div>
              </StorybookReveal>
            </section>
          )}

          <InkPaperPlaneDivider className="my-1 px-6" />

          {/* --------------------------------------------------------------
              PHA 3: ĐẾM NGƯỢC "NEARLY TIME" — Đồng hồ đeo tay & Đồng hồ cát
             -------------------------------------------------------------- */}
          {wrapBlock(
            'countdown',
            'Đếm ngược ngày cưới',
            <section className="px-5 py-7 text-center">
              <StorybookReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <StorybookArtworkSlot
                  scene="countdown"
                  src={sb?.countdownImg}
                  alt="Gấu Nâu xem đồng hồ và Thỏ Trắng đứng cạnh đồng hồ cát"
                  animated={!reducedMotion && isOpen}
                  maxWidthClass="max-w-[270px]"
                />

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-2 px-2 text-[38px] font-semibold leading-[1.24] text-[#2A2421]"
                >
                  Nearly time
                </h2>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#4F6352]">
                  CÙNG ĐẾM NGƯỢC ĐẾN NGÀY CHUNG ĐÔI
                </p>

                {/* Minimalist Hand-Ruled Countdown */}
                <div className="mx-auto mt-5 grid max-w-[320px] grid-cols-4 divide-x divide-[#2A2421]/15 border-y border-[#2A2421]/18 py-4">
                  {(
                    [
                      { val: countdown.days, label: 'Ngày' },
                      { val: countdown.hours, label: 'Giờ' },
                      { val: countdown.minutes, label: 'Phút' },
                      { val: countdown.seconds, label: 'Giây' },
                    ] as const
                  ).map((item) => (
                    <div key={item.label} className="flex flex-col items-center px-1">
                      <span
                        style={{ fontFamily: serifFont }}
                        className="text-[30px] font-semibold leading-none tabular-nums text-[#2A2421]"
                      >
                        {item.val}
                      </span>
                      <span className="mt-1.5 text-[9.5px] font-semibold uppercase tracking-[0.18em] text-[#7A6B61]">
                        {item.label}
                      </span>
                    </div>
                  ))}
                </div>

                {onCalendarDateChange && isEditing && (
                  <button
                    type="button"
                    onClick={() =>
                      onCalendarDateChange({
                        year: dateParts.year,
                        month: dateParts.month,
                        day: dateParts.day,
                      })
                    }
                    className="mt-3 inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#B85D43]/40 bg-white px-3 py-1 text-[10.5px] font-semibold text-[#B85D43]"
                  >
                    Ngày cưới: {dateParts.dotted}
                  </button>
                )}
              </StorybookReveal>
            </section>
          )}

          <InkHeartbeatDivider className="my-1 px-6" />

          {/* --------------------------------------------------------------
              PHA 4: LỊCH TRÌNH "THE DAY" — Ôm chồng quà & Vẫy tay dẫn đường
             -------------------------------------------------------------- */}
          {wrapBlock(
            'events',
            'Lịch trình ngày cưới',
            <section className="px-5 py-7 text-center">
              <StorybookReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <StorybookArtworkSlot
                  scene="timeline"
                  src={sb?.timelineImg}
                  alt="Gấu Nâu ôm chồng hộp quà cưới và Thỏ Trắng dẫn đường"
                  animated={!reducedMotion && isOpen}
                  maxWidthClass="max-w-[285px]"
                />

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-2 px-2 text-[38px] font-semibold leading-[1.24] text-[#2A2421]"
                >
                  The day
                </h2>
                <p className="mt-0.5 text-[10.5px] font-semibold uppercase tracking-[0.24em] text-[#4F6352]">
                  {card.weddingDateDisplay}
                </p>

                {/* Vertical Hand-Drawn Timeline with Terracotta Dot Nodes (matches video 00:14-00:18!) */}
                <div className="relative mx-auto mt-6 max-w-[340px]">
                  <div className="mx-auto mb-3 flex justify-center">
                    <Heart className="h-3.5 w-3.5 text-[#B85D43]" />
                  </div>

                  <div className="space-y-7">
                    {card.events.map((ev, idx) => {
                      const safeMapUrl = sanitizeExternalUrl(
                        ev.mapUrl ||
                          `https://maps.google.com/?q=${encodeURIComponent(
                            `${ev.venueName} ${ev.address}`.trim()
                          )}`
                      );
                      const calPayload = {
                        title: `${ev.title} — ${card.groom.shortName} & ${card.bride.shortName}`,
                        targetIsoDate: card.targetIsoDate,
                        eventTime: ev.time,
                        venueName: ev.venueName,
                        address: ev.address,
                      };
                      return (
                        <div key={ev.id || idx} className="relative flex flex-col items-center">
                          {/* Vertical stem line + terracotta dot */}
                          <span
                            aria-hidden="true"
                            className="mb-1.5 h-6 w-px bg-[#2A2421]/30"
                          />
                          <span
                            aria-hidden="true"
                            className="mb-3 h-2.5 w-2.5 rounded-full bg-[#B85D43] shadow-[0_0_0_4px_rgba(184,93,67,0.16)]"
                          />

                          <span
                            style={{ fontFamily: serifFont }}
                            className="text-[30px] font-semibold leading-none tracking-wide text-[#2A2421]"
                          >
                            {ev.time}
                          </span>
                          <h3 className="mt-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#2A2421]">
                            {ev.title}
                          </h3>
                          <p
                            style={{ fontFamily: serifFont }}
                            className="mt-1 text-[16px] font-semibold text-[#4F6352]"
                          >
                            {ev.venueName}
                          </p>
                          <p className="mt-0.5 max-w-[290px] text-xs leading-relaxed text-[#6B5E55]">
                            {ev.address}
                          </p>

                          {/* Action Pills (>= 44px touch targets) */}
                          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
                            <a
                              href={safeMapUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#2A2421]/25 bg-white/75 px-3.5 py-2 text-[11.5px] font-semibold text-[#2A2421] transition hover:border-[#B85D43] hover:text-[#B85D43]"
                            >
                              <MapPin className="h-3.5 w-3.5 text-[#B85D43]" />
                              <span>Xem bản đồ</span>
                            </a>
                            <a
                              href={buildGoogleCalendarUrl(calPayload)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#2A2421]/25 bg-white/75 px-3.5 py-2 text-[11.5px] font-semibold text-[#2A2421] transition hover:border-[#4F6352] hover:text-[#4F6352]"
                            >
                              <CalendarPlus className="h-3.5 w-3.5 text-[#4F6352]" />
                              <span>Thêm vào lịch</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => downloadIcsFile(calPayload, card.slug || 'lich-cuoi')}
                              aria-label="Tải tệp lịch iPhone (.ics)"
                              title="Tải tệp lịch (.ics)"
                              className="inline-flex min-h-[44px] min-w-[44px] cursor-pointer items-center justify-center rounded-lg border border-[#2A2421]/20 bg-white/60 px-2.5 text-[#544A44] transition hover:border-[#2A2421]"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </StorybookReveal>
            </section>
          )}

          <InkHeartLoopDivider className="my-2 px-6" />

          {/* --------------------------------------------------------------
              PHA 5: CHUYỆN TÌNH "OUR STORY" — Gấu quỳ gối cầu hôn Thỏ
             -------------------------------------------------------------- */}
          {wrapBlock(
            'story',
            'Chuyện tình đôi mình',
            <section className="px-6 py-7 text-center">
              <StorybookReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <StorybookArtworkSlot
                  scene="story"
                  src={sb?.storyImg}
                  alt="Gấu Nâu quỳ gối mở hộp nhẫn cầu hôn Thỏ Trắng dưới tán lá"
                  animated={!reducedMotion && isOpen}
                  maxWidthClass="max-w-[275px]"
                />

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-2 px-2 text-[38px] font-semibold leading-[1.24] text-[#2A2421]"
                >
                  Our story
                </h2>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#B85D43]">
                  {card.loveStoryTitle || 'CHUYỆN TÌNH ĐÔI MÌNH'}
                </p>

                <div className="mx-auto mt-4 max-w-[330px] space-y-3">
                  <p
                    style={{ fontFamily: serifFont }}
                    className="text-[17px] italic leading-[1.68] text-[#2A2421]"
                  >
                    “{card.loveStoryText}”
                  </p>
                </div>
              </StorybookReveal>
            </section>
          )}

          <InkBotanicalVineDivider className="my-2 px-6" />

          {/* --------------------------------------------------------------
              PHA 6: QUY ĐỊNH TRANG PHỤC "DRESS CODE" — Thỏ xoay váy & Gấu chỉnh nơ
             -------------------------------------------------------------- */}
          <section className="px-5 py-7 text-center">
            <StorybookReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
              <h2
                style={{ fontFamily: scriptFont }}
                className="px-2 text-[38px] font-semibold leading-[1.24] text-[#2A2421]"
              >
                Dress code
              </h2>
              <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#4F6352]">
                GỢI Ý TRANG PHỤC DỰ TIỆC
              </p>

              {/* Hand-Drawn Extended Corner Frame Card (inspired by video 00:26!) */}
              <div className="relative mx-auto mt-5 max-w-[346px] border border-[#2A2421]/28 bg-[#FFFDF9]/65 px-5 py-6">
                <span aria-hidden="true" className="pointer-events-none absolute -left-2 top-0 h-px w-2 bg-[#2A2421]/28" />
                <span aria-hidden="true" className="pointer-events-none absolute -right-2 top-0 h-px w-2 bg-[#2A2421]/28" />
                <span aria-hidden="true" className="pointer-events-none absolute -left-2 bottom-0 h-px w-2 bg-[#2A2421]/28" />
                <span aria-hidden="true" className="pointer-events-none absolute -right-2 bottom-0 h-px w-2 bg-[#2A2421]/28" />

                <StorybookArtworkSlot
                  scene="dressCode"
                  src={sb?.dressCodeImg}
                  alt="Cô dâu Thỏ Trắng xoay váy cưới và chú rể Gấu Nâu chỉnh nơ cam đất"
                  animated={!reducedMotion && isOpen}
                  maxWidthClass="max-w-[250px]"
                />

                <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                  {dressCodeSwatches.map((sw, i) => (
                    <div key={`${sw.hex}-${i}`} className="flex flex-col items-center gap-1">
                      <span
                        style={{ backgroundColor: sw.hex }}
                        className="h-9 w-9 rounded-full border border-[#2A2421]/25 shadow-xs"
                      />
                      <span className="text-[9.5px] font-medium text-[#6B5E55]">{sw.label}</span>
                    </div>
                  ))}
                </div>

                <p className="mx-auto mt-4 max-w-[280px] text-xs leading-relaxed text-[#5C514A]">
                  {dressCodeNote}
                </p>
              </div>
            </StorybookReveal>
          </section>

          <InkStitchDivider className="my-2 px-6" />

          {/* --------------------------------------------------------------
              PHA 7: ALBUM KHOẢNH KHẮC "OUR MOMENTS" — Giơ cao khung tranh gỗ
             -------------------------------------------------------------- */}
          {wrapBlock(
            'gallery',
            'Album khoảnh khắc',
            <section className="px-5 py-7 text-center">
              <StorybookReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <StorybookArtworkSlot
                  scene="gallery"
                  src={sb?.galleryImg}
                  alt="Gấu Nâu và Thỏ Trắng cùng giơ cao khung tranh gỗ vẽ tay"
                  animated={!reducedMotion && isOpen}
                  maxWidthClass="max-w-[270px]"
                />

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 px-2 text-[38px] font-semibold leading-[1.24] text-[#2A2421]"
                >
                  Our moments
                </h2>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#B85D43]">
                  KHOẢNH KHẮC ĐÁNG NHỚ
                </p>

                {/* Hand-Stitched Crosshair Editorial Photo Grid (matches video 00:28-00:32!) */}
                <div className="mt-6 grid grid-cols-2 gap-3.5">
                  {galleryPhotos.map((src, idx) => (
                    <div
                      key={`${src}-${idx}`}
                      role="button"
                      tabIndex={0}
                      onClick={() =>
                        isEditing && onSelectImageAsset
                          ? onSelectImageAsset(`gallery:${idx}`)
                          : setLightboxIdx(idx)
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          setLightboxIdx(idx);
                        }
                      }}
                      className="group relative cursor-pointer border border-[#2A2421]/22 bg-[#FFFDF9] p-1.5 shadow-[0_8px_20px_-14px_rgba(42,36,33,0.35)]"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#EFE6D9]">
                        <img
                          src={src}
                          alt={`Ảnh cưới ${idx + 1}`}
                          loading="lazy"
                          className="h-full w-full object-cover object-top transition duration-500 group-hover:scale-[1.04]"
                        />
                        {isEditing && onSelectImageAsset && (
                          <span
                            data-studio-chrome="true"
                            className="absolute right-1.5 top-1.5 inline-flex items-center gap-1 rounded-full bg-[#2A2421]/85 px-2 py-0.5 text-[9.5px] font-semibold text-[#FAF6F0]"
                          >
                            <Camera className="h-2.5 w-2.5" /> Ảnh {idx + 1}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </StorybookReveal>
            </section>
          )}

          <InkPaperPlaneDivider className="my-2 px-6" />

          {/* --------------------------------------------------------------
              PHA 8: XÁC NHẬN THAM DỰ "KINDLY REPLY" — Bưu thiếp & Hòm thư gỗ
             -------------------------------------------------------------- */}
          {wrapBlock(
            'rsvp',
            'Xác nhận tham dự (Bưu thiếp)',
            <section className="px-5 py-7 text-center">
              <StorybookReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                <StorybookArtworkSlot
                  scene="rsvp"
                  src={sb?.rsvpImg}
                  alt="Gấu Nâu bế bổng Thỏ Trắng bên hòm thư gỗ màu cam đất"
                  animated={!reducedMotion && isOpen}
                  maxWidthClass="max-w-[275px]"
                />

                <h2
                  style={{ fontFamily: scriptFont }}
                  className="mt-1 px-2 text-[38px] font-semibold leading-[1.24] text-[#2A2421]"
                >
                  Kindly reply
                </h2>
                <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[0.26em] text-[#4F6352]">
                  XÁC NHẬN THAM DỰ &amp; LỜI CHÚC
                </p>

                {/* Vintage Postcard RSVP Box (with corner heart postage stamp!) */}
                <div className="relative mx-auto mt-5 max-w-[356px] border border-[#2A2421]/30 bg-[#FFFDF9]/82 px-5 py-6 text-left shadow-[0_16px_38px_-22px_rgba(42,36,33,0.28)]">
                  {/* Top Postcard Header + Postage Stamp */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p
                        style={{ fontFamily: scriptFont }}
                        className="text-[24px] leading-tight text-[#2A2421]"
                      >
                        Gửi {card.groom.shortName} &amp; {card.bride.shortName},
                      </p>
                      <p className="mt-0.5 text-[11px] text-[#6B5E55]">
                        Bạn sẽ đến chung vui cùng chúng mình chứ?
                      </p>
                    </div>
                    {/* Hand-drawn Heart Postage Stamp */}
                    <div
                      aria-hidden="true"
                      className="flex h-11 w-10 shrink-0 items-center justify-center border border-dashed border-[#2A2421]/45 bg-[#FAF6F0]"
                    >
                      <Heart className="h-4 w-4 fill-[#B85D43] text-[#B85D43]" />
                    </div>
                  </div>

                  {rsvpDone ? (
                    <div className="mt-6 flex flex-col items-center py-4 text-center">
                      <CheckCircle2 className="h-10 w-10 text-[#4F6352]" />
                      <p
                        style={{ fontFamily: serifFont }}
                        className="mt-2 text-xl font-semibold text-[#2A2421]"
                      >
                        Đã nhận phản hồi của bạn!
                      </p>
                      <p className="mt-1 max-w-[260px] text-xs leading-relaxed text-[#6B5E55]">
                        Cảm ơn bạn thật nhiều đã gửi lời chúc phúc tới {card.groom.shortName} &amp;{' '}
                        {card.bride.shortName}. Hẹn gặp bạn trong ngày vui nhé!
                      </p>
                      <button
                        type="button"
                        onClick={() => setRsvpDone(false)}
                        className="mt-4 inline-flex min-h-[42px] cursor-pointer items-center justify-center rounded-lg border border-[#2A2421]/25 bg-white px-5 py-2 text-xs font-semibold text-[#2A2421] transition hover:border-[#B85D43]"
                      >
                        Thay đổi / Gửi thêm lời chúc
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-4">
                      {/* Accept / Decline Handwritten Icon Buttons */}
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('attending')}
                          className={`flex min-h-[68px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition ${
                            rsvpStatus === 'attending'
                              ? 'border-[#B85D43] bg-[#B85D43]/10 text-[#2A2421]'
                              : 'border-[#2A2421]/18 bg-transparent text-[#6B5E55] hover:border-[#B85D43]/50'
                          }`}
                        >
                          <Heart
                            className={`h-5 w-5 ${
                              rsvpStatus === 'attending'
                                ? 'fill-[#B85D43] text-[#B85D43]'
                                : 'text-[#2A2421]/60'
                            }`}
                          />
                          <span className="text-[11px] font-semibold">Sẽ tham dự</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setRsvpStatus('declined')}
                          className={`flex min-h-[68px] cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition ${
                            rsvpStatus === 'declined'
                              ? 'border-[#2A2421] bg-[#2A2421]/8 text-[#2A2421]'
                              : 'border-[#2A2421]/18 bg-transparent text-[#6B5E55] hover:border-[#2A2421]/50'
                          }`}
                        >
                          <X className="h-5 w-5 text-[#2A2421]/75" />
                          <span className="text-[11px] font-semibold">Rất tiếc bận</span>
                        </button>
                      </div>

                      {/* Underlined Postcard Inputs */}
                      <div>
                        <label className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6B5E55]">
                          Họ và tên *
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={80}
                          value={rsvpName}
                          onChange={(e) => setRsvpName(e.target.value)}
                          placeholder="Nhập tên của bạn..."
                          className="mt-1 min-h-[42px] w-full border-b border-[#2A2421]/30 bg-transparent px-1 py-1.5 text-sm text-[#2A2421] outline-none placeholder:text-[#9A8D84] focus:border-[#B85D43]"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6B5E55]">
                            Khách mời bên
                          </label>
                          <select
                            value={rsvpSide}
                            onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                            className="mt-1 min-h-[42px] w-full border-b border-[#2A2421]/30 bg-transparent py-1.5 text-xs font-semibold text-[#2A2421] outline-none focus:border-[#B85D43]"
                          >
                            <option value="groom">Nhà Trai</option>
                            <option value="bride">Nhà Gái</option>
                          </select>
                        </div>

                        {rsvpStatus === 'attending' && (
                          <div>
                            <label className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6B5E55]">
                              Số người đi cùng
                            </label>
                            <input
                              type="number"
                              min={1}
                              max={20}
                              value={rsvpCount}
                              onChange={(e) =>
                                setRsvpCount(Math.max(1, Math.min(20, Number(e.target.value) || 1)))
                              }
                              className="mt-1 min-h-[42px] w-full border-b border-[#2A2421]/30 bg-transparent px-1 py-1.5 text-sm font-semibold text-[#2A2421] outline-none focus:border-[#B85D43]"
                            />
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[10.5px] font-semibold uppercase tracking-[0.16em] text-[#6B5E55]">
                          Lời chúc gửi cô dâu &amp; chú rể
                        </label>
                        <textarea
                          rows={2}
                          maxLength={600}
                          value={rsvpMessage}
                          onChange={(e) => setRsvpMessage(e.target.value)}
                          placeholder="Viết vài dòng yêu thương..."
                          className="mt-1 w-full resize-none border-b border-[#2A2421]/30 bg-transparent px-1 py-1.5 text-xs leading-relaxed text-[#2A2421] outline-none placeholder:text-[#9A8D84] focus:border-[#B85D43]"
                        />
                      </div>

                      {rsvpError && (
                        <p className="rounded-lg bg-rose-50 px-3 py-2 text-xs font-medium text-rose-700">
                          {rsvpError}
                        </p>
                      )}

                      <button
                        type="submit"
                        disabled={rsvpSubmitting}
                        className="flex min-h-[46px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-[#B85D43] text-xs font-semibold uppercase tracking-[0.18em] text-[#FAF6F0] shadow-sm transition hover:bg-[#A14E36] disabled:opacity-60"
                      >
                        <Send className="h-3.5 w-3.5" />
                        <span>{rsvpSubmitting ? 'Đang gửi bưu thiếp...' : 'Gửi phản hồi'}</span>
                      </button>
                    </form>
                  )}

                  {/* Recent Wishes Inside Postcard Footer */}
                  {wishes.length > 0 && (
                    <div className="mt-6 border-t border-dashed border-[#2A2421]/20 pt-4">
                      <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#4F6352]">
                        Sổ lưu bút ({wishes.length})
                      </p>
                      <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                        {wishes.slice(0, 12).map((w) => (
                          <div
                            key={w.id}
                            className="rounded-lg border border-[#2A2421]/10 bg-[#FAF5F7]/85 px-3 py-2"
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-xs font-semibold text-[#2A2421]">
                                {w.authorName}
                              </span>
                              <span className="text-[10px] text-[#7A6B61]">
                                {formatRelativeDateVi(w.createdAt)}
                              </span>
                            </div>
                            <p className="mt-0.5 text-xs leading-relaxed text-[#544A44]">
                              “{w.message}”
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </StorybookReveal>
            </section>
          )}

          <InkWavyDivider className="my-2 px-6" />

          {/* --------------------------------------------------------------
              PHA 9: LỜI CẢM ƠN & MỪNG CƯỚI VIETQR (Cơn mưa cánh hoa nhỏ)
             -------------------------------------------------------------- */}
          {wrapBlock(
            'gift',
            'Lời cảm ơn & Mừng cưới VietQR',
            <section className="relative overflow-hidden px-5 pb-10 pt-7 text-center">
              {/* Gentle Falling Soft Petals (active only after cover opens; disabled under prefers-reduced-motion) */}
              {!reducedMotion && isOpen && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden">
                  {FALLING_PETALS.map((petal, idx) => (
                    <span
                      key={idx}
                      style={{
                        left: petal.left,
                        width: petal.size,
                        height: petal.size * 0.72,
                        backgroundColor: petal.color,
                        borderRadius: '70% 10% 70% 10%',
                        animation: `sbPetalDrift ${petal.dur} linear ${petal.delay} infinite`,
                      }}
                      className="absolute top-0"
                    />
                  ))}
                </div>
              )}

              <StorybookReveal disabled={reducedMotion || isEditing} scrollRootRef={scrollContainerRef}>
                {/* VietQR Gift Boxes (Nhà Trai & Nhà Gái) */}
                <p className="text-[10px] font-semibold uppercase tracking-[0.26em] text-[#4F6352]">
                  HỘP MỪNG CƯỚI VIETQR
                </p>
                <h2
                  style={{ fontFamily: serifFont }}
                  className="mt-1 text-[26px] font-semibold text-[#2A2421]"
                >
                  Gửi Trao Chút Tâm Ý
                </h2>

                <div className="mt-5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {(
                    [
                      {
                        side: 'groom' as const,
                        title: 'Mừng Cưới Nhà Trai',
                        bank: card.bankGroom,
                        qr: groomQrUrl,
                      },
                      {
                        side: 'bride' as const,
                        title: 'Mừng Cưới Nhà Gái',
                        bank: card.bankBride,
                        qr: brideQrUrl,
                      },
                    ] as const
                  ).map((box) => {
                    const isCopied = copiedAccountKey === box.side;
                    return (
                      <div
                        key={box.side}
                        className="flex flex-col items-center rounded-2xl border border-[#2A2421]/20 bg-[#FFFDF9]/90 p-4 shadow-xs"
                      >
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#B85D43]">
                          {box.title}
                        </span>
                        <div className="mt-2.5 overflow-hidden rounded-xl border border-[#E6DAC9] bg-white p-1.5">
                          <img
                            src={box.qr}
                            alt={`Mã VietQR ${box.title}`}
                            loading="lazy"
                            className="h-36 w-36 object-contain"
                          />
                        </div>
                        <p className="mt-2.5 text-xs font-bold text-[#2A2421]">
                          {box.bank.bankName}
                        </p>
                        <p className="mt-0.5 font-mono text-[13px] font-bold tracking-wider text-[#B85D43]">
                          {box.bank.accountNumber}
                        </p>
                        <p className="text-[11px] text-[#6B5E55]">{box.bank.accountHolder}</p>
                        <button
                          type="button"
                          onClick={() => copyAccountNumber(box.side, box.bank.accountNumber)}
                          className={`mt-3 inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-[11px] font-semibold transition ${
                            isCopied
                              ? 'bg-[#4F6352] text-white'
                              : 'bg-[#2A2421] text-[#FAF6F0] hover:bg-[#B85D43]'
                          }`}
                        >
                          {isCopied ? (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Đã sao chép</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3.5 w-3.5" />
                              <span>Sao chép STK</span>
                            </>
                          )}
                        </button>
                      </div>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={() => setGiftModalOpen(true)}
                  className="mt-4 inline-flex min-h-[44px] cursor-pointer items-center gap-1.5 rounded-full border border-[#2A2421]/25 bg-white/80 px-5 py-2 text-xs font-semibold text-[#2A2421] transition hover:border-[#B85D43] hover:text-[#B85D43]"
                >
                  <Gift className="h-4 w-4 text-[#B85D43]" />
                  <span>Mở rộng mã VietQR</span>
                </button>

                {/* Final Thank You Watercolor Bear & Bunny Waving Goodbye */}
                <div className="mt-9 flex flex-col items-center">
                  <StorybookArtworkSlot
                    scene="thankYou"
                    src={sb?.thankYouImg}
                    alt="Thỏ Trắng giơ cao bó hoa và Gấu Nâu vẫy tay chào trong cơn mưa cánh hoa"
                    animated={!reducedMotion && isOpen}
                    maxWidthClass="max-w-[270px]"
                  />

                  <p
                    style={{ fontFamily: scriptFont }}
                    className="mt-2 px-2 text-[36px] font-semibold leading-[1.24] text-[#2A2421]"
                  >
                    With love
                  </p>
                  <p
                    style={{ fontFamily: serifFont }}
                    className="mt-1 text-[20px] font-semibold uppercase tracking-[0.16em] text-[#2A2421]"
                  >
                    {card.groom.shortName} &amp; {card.bride.shortName}
                  </p>
                  <p className="mt-1 text-xs tracking-[0.22em] text-[#6B5E55]">
                    {dateParts.dotted}
                  </p>
                  <p className="mx-auto mt-3 max-w-[290px] text-xs leading-relaxed text-[#6B5E55]">
                    Cảm ơn bạn đã dành thời gian đọc hết câu chuyện nhỏ của Gấu &amp; Thỏ. Hẹn gặp
                    bạn trong ngày hạnh phúc nhất của chúng mình!
                  </p>

                  <button
                    type="button"
                    onClick={handleReplayCover}
                    className="mt-5 inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-full border border-[#2A2421]/22 bg-white/80 px-4 py-1.5 text-[11px] font-semibold text-[#544A44] transition hover:border-[#B85D43] hover:text-[#B85D43]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>Xem lại bìa thiệp</span>
                  </button>
                </div>
              </StorybookReveal>
            </section>
          )}
        </main>

        {/* UNIVERSAL CLICK-TO-EDIT LAYER (Active ONLY when isEditing === true in Studio) */}
        <UniversalTextEditLayer
          rootRef={rootRef}
          controls={
            isOpen && isEditing
              ? resolvedSubControls
              : { ...resolvedSubControls, enabled: false }
          }
          syncKey={autoTextSyncKey}
        />

        {/* FIXED CIRCULAR MUSIC CONTROL (Bottom-right with safe-area-inset-bottom, neutral label) */}
        {isOpen && !isPreview && card.music?.enabled && musicSpec.source !== 'spotify' && (
          <button
            type="button"
            onClick={toggleMusic}
            aria-label="Bật/tắt nhạc nền"
            title="Bật/tắt nhạc nền"
            style={{
              bottom: 'max(1.25rem, calc(env(safe-area-inset-bottom) + 0.75rem))',
            }}
            className="fixed right-4 z-40 flex h-12 w-12 cursor-pointer items-center justify-center rounded-full border border-[#B85D43]/40 bg-[#FAF6F0]/92 text-[#B85D43] shadow-[0_10px_26px_rgba(42,36,33,0.2)] backdrop-blur-md transition hover:scale-105 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B85D43]"
          >
            {isMusicPlaying ? (
              <Music
                className={`h-5 w-5 ${reducedMotion ? '' : 'animate-spin [animation-duration:6s]'}`}
              />
            ) : (
              <VolumeX className="h-5 w-5 opacity-75" />
            )}
          </button>
        )}

        {/* Official Spotify Mini-Player Dock */}
        <OfficialSpotifyDock
          visible={Boolean(
            isOpen && !isPreview && card.music?.enabled && musicSpec.source === 'spotify'
          )}
          spotifyTrackId={musicSpec.spotifyTrackId}
          trackTitle={card.music?.trackTitle}
          contained={isMobileFrame}
        />

        {/* Expandable Digital Gift VietQR Modal */}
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

        {/* FULLSCREEN LIGHTBOX (Swipe + Prev/Next + Close >= 44px) */}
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
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/92 p-4"
          >
            <button
              type="button"
              aria-label="Đóng ảnh phóng to"
              onClick={() => setLightboxIdx(null)}
              className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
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

            <div className="pointer-events-none absolute bottom-5 rounded-full bg-white/15 px-4 py-1 text-xs font-medium text-white">
              {lightboxIdx + 1} / {galleryPhotos.length}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
