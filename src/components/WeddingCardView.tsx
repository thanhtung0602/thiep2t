import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'framer-motion';
import {
  ArrowUp,
  Camera,
  Car,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Crown,
  Disc3,
  Gem,
  Gift,
  Heart,
  Home,
  MessageCircleHeart,
  Music,
  Send,
  Sparkles,
  Users,
  Utensils,
  VolumeX,
  Wine,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DEFAULT_WEDDING_TIMELINE } from '../data/sampleData';
import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { resolveThemeStickerPack } from '../data/themeStickerPacks';
import { CardSectionKey, GuestbookWish, TimelineIconType, WeddingCardData } from '../types/wedding';
import { useWedding } from '../context/WeddingContext';
import { musicPlayer } from '../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../utils/officialMusicEmbed';
import { OfficialSpotifyDock } from './OfficialSpotifyDock';
import { CompactAutoScrollButton } from './CompactAutoScrollButton';
import {
  DEFAULT_SECTION_ORDER,
  getSectionLabel,
  getStyleTokens,
  isBirthdayCard,
  resolveCardVisualStyle,
} from '../utils/cardDesignSystem';
import {
  resolveCardCanvasMode,
  resolveTemplateBodyBlueprint,
} from '../utils/templateBodyBlueprints';
import { getSeamlessSheetConfig } from '../utils/seamlessSheetThemes';
import { resolveAnimationPreset } from '../utils/cardAnimations';
import { ensureCardFontLoaded, resolveCardFontCss } from '../utils/fontCatalog';
import { formatRelativeDateVi } from '../utils/slugify';
import { normalizeDressCode, toSafeYouTubeEmbedUrl } from '../utils/vipFeatures';
import {
  AmbientCelebrationLayer,
  FloatingHeartItem,
  TapSparkleBurst,
} from './AmbientCelebrationLayer';
import {
  CardCoupleSection,
  CardEventsGrid,
  CardGiftBanner,
  CardStorySection,
} from './CardBodyLayouts';
import { CanvasElementsLayer } from './CanvasElementsLayer';
import { CardHeroSection, HeroCanvasOverlayProps } from './CardHeroSection';
import { SeamlessSectionDivider, SeamlessSheetBackdropArt } from './SeamlessSheetDecor';
import {
  IllustratedScrollBackdrop,
  IllustratedSectionDivider,
  resolveIllustratedScrollSpec,
} from './IllustratedScrollDecor';
import {
  CardAutoScrollProvider,
  CardMotionReveal,
  CardMotionPerformanceProvider,
  CardScrollRootProvider,
  OpeningTransitionStage,
} from './CardMotionReveal';
import {
  getStyleSurfaceClass,
  StyleSectionHeader,
} from './CardStyleOrnaments';
import { CountdownTimer } from './CountdownTimer';
import {
  UniversalTextEditLayer,
  useAutoTextSync,
} from './UniversalTextEditLayer';
import { EditableSlot, SubElementControls } from './EditableSlot';
import { EnvelopeOverlay } from './EnvelopeOverlay';
import { CalendarDateSelection, EventCalendarCard } from './EventCalendarCard';
import { InteractiveBlockControls, InteractiveSectionBlock } from './InteractiveSectionBlock';
import { CardTextMotionProvider, KineticTextBlock } from './KineticTextMotion';
import { resolveCardVisualTokens } from './ThemeTokens';
import { WeddingGalleryCarousel } from './WeddingGalleryCarousel';
import { resolveBespokeTemplateId } from '../utils/bespokeTemplates';
import { reconcileCardData } from '../utils/cardDataIntegrity';
import { BespokeCardRenderer } from './bespoke/BespokeCardRenderer';
import { SculpturalDarkVelvetView } from './SculpturalDarkVelvetView';
import { SunlitGardenGazeboView } from './SunlitGardenGazeboView';
import { PeachRoseGoldArchView } from './PeachRoseGoldArchView';
import { QuartzAgatePearlCardView } from './QuartzAgatePearlCardView';
import { BurgundyPolygonFloralCardView } from './BurgundyPolygonFloralCardView';
import { IvoryOrganzaBowCardView } from './IvoryOrganzaBowCardView';
import { NewspaperWeddingPostCardView } from './NewspaperWeddingPostCardView';
import { BlushWatercolorBrideCardView } from './BlushWatercolorBrideCardView';
import { PeachAnemoneHexagonCardView } from './PeachAnemoneHexagonCardView';
import { KraftTwineWeSayYesCardView } from './KraftTwineWeSayYesCardView';
import { HeraldicShieldTasselCardView } from './HeraldicShieldTasselCardView';
import { SaveOurDatePearlCardView } from './SaveOurDatePearlCardView';
import { LuaNangRingCardView } from './LuaNangRingCardView';
import { SketchbookLoveCardView } from './SketchbookLoveCardView';
import { ItalianOliveVelvetCardView } from './ItalianOliveVelvetCardView';
import { ToDuyenXanhCardView } from './ToDuyenXanhCardView';

const DigitalGiftModal = lazy(() =>
  import('./DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

interface WeddingCardViewProps {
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
  onSelectImageAsset?: (asset: 'hero' | 'groom-avatar' | 'bride-avatar' | `gallery:${number}`) => void;
}

const ReadingProgressBar: React.FC<{ isY2k: boolean }> = React.memo(({ isY2k }) => {
  const { scrollYProgress } = useScroll();
  const smoothScrollProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      style={{ scaleX: smoothScrollProgress, transformOrigin: '0% 50%' }}
      className={`fixed inset-x-0 top-0 z-50 h-1 ${
        isY2k
          ? 'bg-gradient-to-r from-[#FF3D9A] via-[#A855F7] to-[#22D3EE]'
          : 'bg-gradient-to-r from-[#C5A059] via-[#F2D68A] to-[#C5A059]'
      }`}
    />
  );
});

const LiveScrollToTopButton: React.FC = React.memo(() => {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const next = window.scrollY > 560;
      setVisible((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      type="button"
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Lên đầu thiệp"
      title="Lên đầu thiệp"
      className="fixed bottom-[calc(4.6rem+env(safe-area-inset-bottom))] right-4 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#C5A059]/60 bg-white/95 text-[#9A7432] shadow-lg transition hover:-translate-y-0.5 hover:bg-[#FFFBF2] active:scale-95 sm:bottom-20 sm:right-5"
    >
      <ArrowUp className="h-4 w-4" />
    </button>
  );
});

const StandardWeddingCardView: React.FC<WeddingCardViewProps> = React.memo(({
  card: rawCard,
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
  const card: WeddingCardData = {
    ...rawCard,
    groom: {
      ...rawCard.groom,
      fullName: rawCard.groom.fullName.trim() || rawCard.groom.shortName.trim() || 'Chú Rể',
      shortName: rawCard.groom.shortName.trim() || rawCard.groom.fullName.trim() || 'Chú Rể',
    },
    bride: {
      ...rawCard.bride,
      fullName: rawCard.bride.fullName.trim() || rawCard.bride.shortName.trim() || 'Cô Dâu',
      shortName: rawCard.bride.shortName.trim() || rawCard.bride.fullName.trim() || 'Cô Dâu',
    },
  };
  const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();
  useEffect(() => {
    if (!isPreview && card.slug) {
      void syncCardFeedback(card.slug);
    }
  }, [isPreview, card.slug, syncCardFeedback]);
  const matchedCatalogTemplate = FULL_TEMPLATE_CATALOG.find(
    (tpl) => tpl.name === card.templateName || tpl.slug === card.slug
  );
  const resolvedCoverLayout = matchedCatalogTemplate?.coverLayout;
  const baseTokens = resolveCardVisualTokens(card.themeId, resolvedCoverLayout);
  const canvasMode = resolveCardCanvasMode(card);
  const isPhotoCanvas =
    canvasMode === 'photo-backdrop-full' || canvasMode === 'photo-magazine-overlay';
  const isUnifiedSheet =
    canvasMode === 'unified-card-sheet' || canvasMode === 'illustrated-stationery';
  const seamlessSheet = isUnifiedSheet ? getSeamlessSheetConfig(resolvedCoverLayout) : null;
  const isSeamlessMonolith = Boolean(seamlessSheet);
  const tokens = {
    ...baseTokens,
    // Keep internal sections completely frameless & transparent so ALL content rests cleanly on the 1 unified sheet over the cover photo
    sectionAltBg: 'bg-transparent',
    cardBg: seamlessSheet
      ? 'bg-transparent shadow-none'
      : baseTokens.isDark
        ? 'bg-gradient-to-b from-[#0F1629]/62 via-[#0B101E]/52 to-[#0F1629]/60 shadow-[0_14px_38px_rgba(0,0,0,0.28)]'
        : 'bg-gradient-to-b from-white/58 via-white/44 to-white/52 shadow-[0_12px_32px_rgba(32,24,18,0.1)]',
    cardBorder: seamlessSheet ? 'border-transparent' : baseTokens.cardBorder,
    wishItemBg: seamlessSheet
      ? seamlessSheet.isDark
        ? 'bg-white/[0.06]'
        : 'bg-white/50'
      : baseTokens.isDark
        ? 'bg-[#10182B]/56'
        : 'bg-white/54',
    inputBg: seamlessSheet
      ? seamlessSheet.isDark
        ? 'bg-white/[0.09]'
        : 'bg-white/78'
      : baseTokens.isDark
        ? 'bg-[#0C1222]/62'
        : 'bg-white/68',
  };
  const visualStyle = resolveCardVisualStyle(card.templateName, card.themeId);
  const baseStyleTokens = getStyleTokens(visualStyle);
  const customDesign = card.customDesign;
  const resolvedCardRadiusClass =
    customDesign?.cardRadius === 'sharp'
      ? 'rounded-none'
      : customDesign?.cardRadius === 'soft'
        ? 'rounded-2xl'
        : customDesign?.cardRadius === 'playful'
          ? 'rounded-[34px]'
          : baseStyleTokens.cardRadiusClass;
  const styleTokens = {
    ...baseStyleTokens,
    cardRadiusClass: resolvedCardRadiusClass,
    familyCardClass:
      customDesign?.cardRadius && customDesign.cardRadius !== 'default'
        ? resolvedCardRadiusClass
        : baseStyleTokens.familyCardClass,
  };

  const [internalEnvelopeOpen, setInternalEnvelopeOpen] = useState(isPreview);
  const [isEnvelopeOpening, setIsEnvelopeOpening] = useState(false);
  const [isEnvelopeZooming, setIsEnvelopeZooming] = useState(false);
  const [isEnvelopePeeking, setIsEnvelopePeeking] = useState(false);
  const isEnvelopeOpen =
    envelopeOpenExternal !== undefined ? envelopeOpenExternal : internalEnvelopeOpen;
  // Stagger mounting heavy post-open HUD & celebration particles slightly after envelope finishes
  // so unlocking scroll height + removing overlay never coincides with a mount/paint spike.
  const [isPostOpenHudReady, setIsPostOpenHudReady] = useState(isPreview);
  useEffect(() => {
    if (!isEnvelopeOpen) {
      setIsPostOpenHudReady(false);
      return;
    }
    if (isPreview) {
      setIsPostOpenHudReady(true);
      return;
    }
    const t = window.setTimeout(() => setIsPostOpenHudReady(true), 160);
    return () => window.clearTimeout(t);
  }, [isEnvelopeOpen, isPreview]);
  // Strictly hide the underlying wedding card until the user starts opening or dragging the envelope
  const isCardBodyVisible = isEnvelopeOpen || isEnvelopeOpening || isEnvelopeZooming || isEnvelopePeeking;

  // Reset envelope sealed state whenever navigating to a different live invitation slug
  useEffect(() => {
    if (!isPreview) {
      setInternalEnvelopeOpen(false);
      setIsEnvelopeOpening(false);
      setIsEnvelopeZooming(false);
      setIsEnvelopePeeking(false);
    }
  }, [card.slug, isPreview]);

  // Reset opening/peeking flags whenever the envelope is closed again (e.g., toggling preview envelope in Studio)
  useEffect(() => {
    if (!isEnvelopeOpen) {
      setIsEnvelopeOpening(false);
      setIsEnvelopeZooming(false);
      setIsEnvelopePeeking(false);
    }
  }, [isEnvelopeOpen]);

  const [isPlayingMusic, setIsPlayingMusic] = useState(() => musicPlayer.getPlayingState());
  const userMutedRef = useRef(false);
  const lastMusicToggleAtRef = useRef(0);
  const [isGiftModalOpen, setIsGiftModalOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxTouchStartXRef = useRef<number | null>(null);
  const [floatingHearts, setFloatingHearts] = useState<FloatingHeartItem[]>([]);
  const [tapBursts, setTapBursts] = useState<TapSparkleBurst[]>([]);
  const [heartCount, setHeartCount] = useState(0);
  const heartIdRef = useRef(1);
  const tapBurstIdRef = useRef(1);
  const rootRef = useRef<HTMLDivElement | null>(null);

  const spawnTapBurst = (clientX: number, clientY: number) => {
    const id = tapBurstIdRef.current++;
    setTapBursts((prev) => [...prev.slice(-4), { id, x: clientX, y: clientY }]);
    window.setTimeout(() => {
      setTapBursts((prev) => prev.filter((item) => item.id !== id));
    }, 950);
  };

  // Gentle cinematic auto-scroll (live guest card only, auto-pauses on any user scroll/touch/typing)
  const configuredAutoScrollSpeed = card.customDesign?.autoScrollSpeed || 'gentle';
  const [isAutoScrolling, setIsAutoScrolling] = useState(false);
  const autoScrollSubPxRef = useRef(0);
  const autoScrollUserToggledRef = useRef(false);

  // Start smooth auto-scroll shortly after OpeningTransitionStage finishes so Hero settles cleanly
  useEffect(() => {
    if (isPreview || !isEnvelopeOpen || configuredAutoScrollSpeed === 'off') {
      setIsAutoScrolling(false);
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    autoScrollUserToggledRef.current = false;
    const timer = window.setTimeout(() => {
      if (!autoScrollUserToggledRef.current) {
        setIsAutoScrolling(true);
      }
    }, 900);
    return () => window.clearTimeout(timer);
  }, [isPreview, isEnvelopeOpen, configuredAutoScrollSpeed, card.slug]);

  // Smooth 60-120fps delta-time cinema dolly scroll with snappy ease-in (0.55s) & graceful ease-out near footer
  useEffect(() => {
    if (
      !isAutoScrolling ||
      isPreview ||
      !isEnvelopeOpen ||
      isGiftModalOpen ||
      lightboxIndex !== null
    ) {
      return;
    }

    const basePxPerSec =
      configuredAutoScrollSpeed === 'fast'
        ? 260
        : configuredAutoScrollSpeed === 'gentle'
          ? 185
          : 125;
    let rafId: number | null = null;
    const startTs = performance.now();
    let lastTs = startTs;
    let firedNearBottom = false;
    let virtualY = window.scrollY;
    let lastWrittenY = Math.round(virtualY);
    let lastActualY = window.scrollY;
    let stalledFrames = 0;
    const prevScrollBehavior = document.documentElement.style.scrollBehavior;
    document.documentElement.style.scrollBehavior = 'auto';
    autoScrollSubPxRef.current = 0;

    const pauseOnUserInteract = (ev: Event) => {
      const target = ev.target as HTMLElement | null;
      if (target?.closest('[data-autoscroll-control="true"]')) return;
      autoScrollUserToggledRef.current = true;
      setIsAutoScrolling(false);
    };

    const pauseOnKey = (ev: KeyboardEvent) => {
      if (['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Space', 'Home', 'End'].includes(ev.code)) {
        autoScrollUserToggledRef.current = true;
        setIsAutoScrolling(false);
      }
    };

    const pauseOnFormFocus = (ev: FocusEvent) => {
      const tag = (ev.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
        autoScrollUserToggledRef.current = true;
        setIsAutoScrolling(false);
      }
    };

    window.addEventListener('wheel', pauseOnUserInteract, { passive: true });
    window.addEventListener('touchstart', pauseOnUserInteract, { passive: true });
    window.addEventListener('keydown', pauseOnKey, { passive: true });
    document.addEventListener('focusin', pauseOnFormFocus, { passive: true });

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - lastTs) / 1000));
      lastTs = now;

      const maxScrollY = Math.max(
        0,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const remaining = maxScrollY - window.scrollY;

      if (remaining <= 200 && !firedNearBottom) {
        firedNearBottom = true;
        window.dispatchEvent(new CustomEvent('thiep2t:autoscroll-near-bottom'));
      }

      if (remaining <= 4) {
        setIsAutoScrolling(false);
        return;
      }

      // If user dragged scrollbar directly, pause immediately without fighting them
      if (Math.abs(window.scrollY - lastWrittenY) > 24) {
        autoScrollUserToggledRef.current = true;
        setIsAutoScrolling(false);
        return;
      }

      // Snappy smoothstep ease-in over first 0.55s + feather-soft cubic ease-out over final 240px
      const elapsedSec = (now - startTs) / 1000;
      const rampT = Math.min(1, elapsedSec / 0.55);
      const easeInFactor = 0.45 + 0.55 * (rampT * rampT * (3 - 2 * rampT));
      const easeOutFactor =
        remaining < 240 ? Math.max(0.08, Math.pow(remaining / 240, 1.35)) : 1;
      const currentSpeed = basePxPerSec * easeInFactor * easeOutFactor;

      virtualY = Math.min(maxScrollY, virtualY + dt * currentSpeed);
      const targetIntY = Math.round(virtualY);
      if (targetIntY !== lastWrittenY) {
        const beforeY = window.scrollY;
        lastWrittenY = targetIntY;
        document.documentElement.scrollTop = targetIntY;
        const afterY = window.scrollY;
        // Stop cleanly if browser subpixel clamp (125%/150% Windows DPI) reached true scroll bottom
        if (Math.abs(afterY - beforeY) < 0.25 && Math.abs(afterY - lastActualY) < 0.25) {
          stalledFrames += 1;
          if (stalledFrames >= 4) {
            setIsAutoScrolling(false);
            return;
          }
        } else {
          stalledFrames = 0;
        }
        lastActualY = afterY;
      }

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      document.documentElement.style.scrollBehavior = prevScrollBehavior;
      window.removeEventListener('wheel', pauseOnUserInteract);
      window.removeEventListener('touchstart', pauseOnUserInteract);
      window.removeEventListener('keydown', pauseOnKey);
      document.removeEventListener('focusin', pauseOnFormFocus);
    };
  }, [
    isAutoScrolling,
    isPreview,
    isEnvelopeOpen,
    isGiftModalOpen,
    lightboxIndex,
    configuredAutoScrollSpeed,
  ]);

  const toggleAutoScroll = () => {
    autoScrollUserToggledRef.current = true;
    setIsAutoScrolling((prev) => {
      if (!prev) {
        const maxScrollY = Math.max(
          0,
          document.documentElement.scrollHeight - window.innerHeight
        );
        if (window.scrollY >= maxScrollY - 12) {
          window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
        }
      }
      return !prev;
    });
  };

  const handleSendHeartBurst = () => {
    const colors =
      visualStyle === 'genz-y2k'
        ? ['#FF3D9A', '#22D3EE', '#FDE047']
        : visualStyle === 'imperial-royal'
          ? ['#E11D48', '#F2D68A', '#FB7185']
          : ['#F43F5E', '#EC4899', '#F59E0B', '#FB7185'];
    const batch: FloatingHeartItem[] = Array.from({ length: 5 }, (_, idx) => ({
      id: heartIdRef.current++,
      x: 18 + Math.round(Math.random() * 64),
      size: 20 + (idx % 3) * 7,
      color: colors[idx % colors.length],
    }));
    setHeartCount((prev) => prev + 1);
    setFloatingHearts((prev) => [...prev.slice(-18), ...batch]);
    window.setTimeout(() => {
      const ids = new Set(batch.map((b) => b.id));
      setFloatingHearts((prev) => prev.filter((item) => !ids.has(item.id)));
    }, 2300);
  };

  // RSVP state
  const [rsvpName, setRsvpName] = useState('');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpGuests, setRsvpGuests] = useState<string>('1');
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpToast, setRsvpToast] = useState<string | null>(null);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const [rsvpWishTab, setRsvpWishTab] = useState<'rsvp' | 'wishes'>('rsvp');

  // Guestbook state
  const [wishAuthor, setWishAuthor] = useState('');
  const [wishRelation, setWishRelation] = useState('');
  const [wishMessage, setWishMessage] = useState('');
  const [wishToast, setWishToast] = useState<string | null>(null);
  const [optimisticWishes, setOptimisticWishes] = useState<GuestbookWish[]>([]);
  const [latestWishId, setLatestWishId] = useState<string | null>(null);
  const [wishSubmitting, setWishSubmitting] = useState(false);

  const persistedWishes: GuestbookWish[] = getWishesBySlug(card.slug);
  const wishes: GuestbookWish[] = (() => {
    const persistedKeys = new Set(
      persistedWishes.map((w) => `${w.authorName.trim().toLowerCase()}|${w.message.trim()}`)
    );
    const pendingOnly = optimisticWishes.filter(
      (w) => !persistedKeys.has(`${w.authorName.trim().toLowerCase()}|${w.message.trim()}`)
    );
    return [...pendingOnly, ...persistedWishes];
  })();
  const isVipCard = Boolean(card.isVip);
  const isBirthday = isBirthdayCard(card);
  const birthdayAge = card.customDesign?.birthdayAge || card.groom.roleTitle || 'Happy Birthday';
  const resolvedAnimPreset = resolveAnimationPreset(
    card.customDesign?.animationPreset,
    visualStyle,
    card.themeId,
    isBirthday
  );
  // Always replay smooth direction-aware animations on both scroll down and scroll up (flicker-free IntersectionObserver)
  const enableBidirectionalScroll = true;
  const styleSurfaceClass = seamlessSheet
    ? 'border-0 bg-transparent shadow-none'
    : getStyleSurfaceClass(visualStyle, tokens, true);
  const stickerPack = resolveThemeStickerPack(card);
  const effectiveGuestName = isVipCard
    ? (guestName?.trim() || (isPreview ? card.customDesign?.vipGuestPreviewName?.trim() : '') || '')
    : '';
  const safeVipVideoEmbed = isVipCard ? toSafeYouTubeEmbedUrl(card.customDesign?.vipVideoUrl) : null;
  const vipDressCode = isVipCard ? normalizeDressCode(card.customDesign?.vipDressCode) : null;
  const vipPasscode = isVipCard ? card.customDesign?.vipPasscode?.trim() : undefined;

  const musicSpec = resolveMusicPlaybackSpec(card.music);
  const resolvedTrackId =
    !isVipCard && card.music.trackId === 'custom' && musicSpec.source === 'custom'
      ? 'canon-ivory'
      : musicSpec.trackId;
  const resolvedCustomAudioUrl =
    musicSpec.source === 'custom' && isVipCard ? musicSpec.customAudioUrl : undefined;
  const resolvedYoutubeVideoId =
    musicSpec.source === 'youtube' ? musicSpec.youtubeVideoId : undefined;
  const resolvedSpotifyTrackId =
    musicSpec.source === 'spotify' ? musicSpec.spotifyTrackId : undefined;
  const resolvedClipStart = musicSpec.startSeconds;
  const resolvedClipEnd = musicSpec.endSeconds;

  // Pre-warm official YouTube IFrame Player (200px x 200px iOS-safe) before guest taps "Mở thiệp"
  useEffect(() => {
    if (isPreview || !card.music.enabled || resolvedSpotifyTrackId) return;
    musicPlayer.prepare(resolvedTrackId, resolvedCustomAudioUrl, resolvedYoutubeVideoId, {
      startSeconds: resolvedClipStart,
      endSeconds: resolvedClipEnd,
    });
  }, [
    isPreview,
    card.music.enabled,
    resolvedTrackId,
    resolvedCustomAudioUrl,
    resolvedYoutubeVideoId,
    resolvedSpotifyTrackId,
    resolvedClipStart,
    resolvedClipEnd,
  ]);

  const scrollCardToTop = () => {
    if (isPreview) {
      const scroller = rootRef.current?.closest('.overflow-y-auto, .overflow-auto');
      if (scroller) {
        scroller.scrollTop = 0;
      }
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' as ScrollBehavior });
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };

  // Keep live card locked at very top while Envelope Overlay is closed so opening always reveals the Hero cover
  useEffect(() => {
    if (isPreview) return;
    if (!isEnvelopeOpen) {
      scrollCardToTop();
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = prevOverflow;
      };
    }
    scrollCardToTop();
    const rafId = window.requestAnimationFrame(scrollCardToTop);
    return () => window.cancelAnimationFrame(rafId);
  }, [isPreview, isEnvelopeOpen]);

  const handleStartEnvelopeAudio = () => {
    setIsEnvelopeOpening(true);
    setIsEnvelopeZooming(false);
    if (card.music.enabled && !isPreview && !userMutedRef.current && !resolvedSpotifyTrackId) {
      musicPlayer.unlockAudioContext();
      if (
        !musicPlayer.matchesActiveTrack(
          resolvedTrackId,
          resolvedCustomAudioUrl,
          resolvedYoutubeVideoId,
          {
            startSeconds: resolvedClipStart,
            endSeconds: resolvedClipEnd,
          }
        )
      ) {
        musicPlayer.start(resolvedTrackId, resolvedCustomAudioUrl, resolvedYoutubeVideoId, {
          startSeconds: resolvedClipStart,
          endSeconds: resolvedClipEnd,
        });
      }
      setIsPlayingMusic(true);
    }
  };

  const handleEnvelopeFinishingStart = () => {
    scrollCardToTop();
    setIsEnvelopeZooming(true);
  };

  const handleOpenEnvelope = () => {
    scrollCardToTop();
    setIsEnvelopeZooming(false);
    if (onEnvelopeOpenChange) {
      onEnvelopeOpenChange(true);
    } else {
      setInternalEnvelopeOpen(true);
    }
    window.requestAnimationFrame(scrollCardToTop);
  };

  const toggleMusic = () => {
    const now = Date.now();
    if (now - lastMusicToggleAtRef.current < 320) return;
    lastMusicToggleAtRef.current = now;
    if (resolvedSpotifyTrackId) return;
    if (isPlayingMusic) {
      userMutedRef.current = true;
      musicPlayer.stop();
      setIsPlayingMusic(false);
    } else {
      userMutedRef.current = false;
      musicPlayer.unlockAudioContext();
      musicPlayer.start(resolvedTrackId, resolvedCustomAudioUrl, resolvedYoutubeVideoId, {
        startSeconds: resolvedClipStart,
        endSeconds: resolvedClipEnd,
      });
      setIsPlayingMusic(true);
    }
  };

  // Sync playing state for both live & preview; auto-play on live cards
  useEffect(() => {
    setIsPlayingMusic(musicPlayer.getPlayingState());
    const unsubscribe = musicPlayer.subscribe((playing) => {
      setIsPlayingMusic(playing);
    });
    if (!isPreview && card.music.enabled && !userMutedRef.current && !resolvedSpotifyTrackId) {
      musicPlayer.startAuto(resolvedTrackId, resolvedCustomAudioUrl, resolvedYoutubeVideoId, {
        startSeconds: resolvedClipStart,
        endSeconds: resolvedClipEnd,
      });
    }
    return () => {
      unsubscribe();
      if (!isPreview) {
        musicPlayer.stop();
      }
    };
  }, [
    isPreview,
    card.music.enabled,
    resolvedTrackId,
    resolvedCustomAudioUrl,
    resolvedYoutubeVideoId,
    resolvedSpotifyTrackId,
    resolvedClipStart,
    resolvedClipEnd,
  ]);

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % card.gallery.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + card.gallery.length) % card.gallery.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, card.gallery.length]);

  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);
  const lastRsvpAtRef = useRef(0);
  const lastWishAtRef = useRef(0);

  const handleSubmitRsvp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rsvpSubmitting || !rsvpName.trim()) return;
    if (Date.now() - lastRsvpAtRef.current < 5000) {
      setRsvpError('Bạn vừa gửi xác nhận, vui lòng đợi vài giây trước khi gửi lại.');
      return;
    }
    setRsvpSubmitting(true);
    setRsvpError(null);

    try {
      await submitRsvp({
        slug: card.slug,
        guestName: rsvpName.trim(),
        phone: rsvpPhone.trim() || 'Chưa cung cấp',
        status: rsvpStatus,
        guestCount:
          rsvpStatus === 'attending'
            ? Math.max(1, Math.min(50, Math.floor(Number(rsvpGuests) || 1)))
            : 0,
        side: rsvpSide,
        note: rsvpNote.trim(),
      });
      lastRsvpAtRef.current = Date.now();

      setRsvpToast(
        rsvpStatus === 'attending'
          ? isBirthday
            ? `Cảm ơn ${rsvpName.trim()}! Rất mong được đón bạn tới chung vui bữa tiệc sinh nhật!`
            : `Cảm ơn ${rsvpName.trim()}! Sự hiện diện của bạn là niềm vinh hạnh lớn của gia đình.`
          : `Cảm ơn ${rsvpName.trim()} đã phản hồi. Rất tiếc khi không thể đón tiếp bạn trong ngày vui!`
      );
      setRsvpName('');
      setRsvpPhone('');
      setRsvpNote('');
      window.setTimeout(() => setRsvpToast(null), 5000);
    } catch (err) {
      setRsvpError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể gửi xác nhận RSVP lúc này. Vui lòng thử lại.'
      );
    } finally {
      setRsvpSubmitting(false);
    }
  };

  const handleSubmitWish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (wishSubmitting || !wishAuthor.trim() || !wishMessage.trim()) return;
    if (Date.now() - lastWishAtRef.current < 5000) {
      setWishError('Bạn vừa gửi lời chúc, vui lòng chờ vài giây trước khi gửi tiếp.');
      return;
    }

    const cleanAuthor = wishAuthor.trim();
    const cleanRelation = wishRelation.trim() || 'Khách mời thân thiết';
    const cleanMessage = wishMessage.trim();
    const tempId = `optimistic-${Date.now()}`;

    const optimisticEntry: GuestbookWish = {
      id: tempId,
      slug: card.slug,
      authorName: cleanAuthor,
      relationship: cleanRelation,
      message: cleanMessage,
      createdAt: new Date().toISOString(),
    };
    setOptimisticWishes((prev) => [optimisticEntry, ...prev]);
    setLatestWishId(tempId);
    setWishSubmitting(true);
    setWishError(null);

    try {
      await submitWish({
        slug: card.slug,
        authorName: cleanAuthor,
        relationship: cleanRelation,
        message: cleanMessage,
      });
      lastWishAtRef.current = Date.now();
      setWishAuthor('');
      setWishRelation('');
      setWishMessage('');
      handleSendHeartBurst();
      setWishToast(
        isBirthday
          ? `Cảm ơn ${cleanAuthor}! Lời chúc sinh nhật ngọt ngào của bạn đã được lưu giữ ❤️`
          : `Cảm ơn ${cleanAuthor}! Lời chúc phúc ấm áp của bạn đã được gửi tới ${card.groom.shortName} & ${card.bride.shortName} ❤️`
      );
      window.setTimeout(() => setWishToast(null), 5000);
    } catch (err) {
      // Roll back optimistic wish on real server rejection (e.g. 429 spam limit or offline)
      setOptimisticWishes((prev) => prev.filter((item) => item.id !== tempId));
      setWishError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể gửi lời chúc lúc này. Vui lòng thử lại sau.'
      );
    } finally {
      setWishSubmitting(false);
    }
  };

  // Layout helpers that strictly respect BOTH actual mobile viewports AND Mobile Preview Frame (390px)
  const illustratedFrameSpec = resolveIllustratedScrollSpec(resolvedCoverLayout);
  const isIllustratedFrame = Boolean(illustratedFrameSpec);

  const useCompactGrid = isMobileFrame || isIllustratedFrame;
  const twoColClass = useCompactGrid ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-2';
  const threeColClass = useCompactGrid || isIllustratedFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-3';
  const formTwoColClass = useCompactGrid ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2';
  const cardPadClass = isIllustratedFrame
    ? 'p-2.5 sm:p-3.5'
    : isMobileFrame
      ? 'p-3.5'
      : 'p-4 sm:p-6';
  const sectionPadClass = isIllustratedFrame
    ? 'px-1 py-4 sm:px-2 sm:py-5'
    : isMobileFrame
      ? 'px-3 py-6'
      : 'px-4 py-7 sm:py-9';
  const isCrystalGlassSheet =
    resolvedCoverLayout === 'vn-canh-luon-tinh-khoi' ||
    resolvedCoverLayout === 'vn-kinh-mo-rung-thong' ||
    resolvedCoverLayout === 'vn-kinh-mo-hoang-hon';
  const isPurePaperSheet = Boolean(seamlessSheet?.purePaperSheet) && !isCrystalGlassSheet;
  const fieldClass = isPurePaperSheet
    ? `w-full min-w-0 rounded-none border-0 border-b ${tokens.inputBorder} bg-transparent px-0 py-2 text-xs sm:text-sm ${tokens.inputText} outline-none transition focus:border-current placeholder:opacity-55`
    : `w-full min-w-0 rounded-xl border ${tokens.inputBorder} ${tokens.inputBg} px-3 py-2 text-xs sm:text-sm ${tokens.inputText} outline-none transition focus:border-[#C5A059]`;

  const timelineItems =
    card.timeline && card.timeline.length > 0 ? card.timeline : DEFAULT_WEDDING_TIMELINE;

  const renderTimelineIcon = (icon?: TimelineIconType) => {
    const cls = 'h-3 w-3 shrink-0 text-[#E8CFA0]';
    switch (icon) {
      case 'home':
        return <Home className={cls} />;
      case 'car':
        return <Car className={cls} />;
      case 'rings':
        return <Gem className={cls} />;
      case 'camera':
        return <Camera className={cls} />;
      case 'wine':
        return <Wine className={cls} />;
      case 'cake':
        return <Sparkles className={cls} />;
      case 'utensils':
        return <Utensils className={cls} />;
      case 'music':
        return <Music className={cls} />;
      case 'heart':
        return <Heart className={cls} />;
      default:
        return null;
    }
  };

  const customHeadingFontCss = resolveCardFontCss(
    customDesign?.fontFamily,
    customDesign?.fontStyle
  );

  // Ensure any custom Google Font chosen in Studio loads automatically on live guest cards too
  useEffect(() => {
    ensureCardFontLoaded(customDesign?.fontFamily);
    customDesign?.canvasElements?.forEach((el) => ensureCardFontLoaded(el.fontFamily));
    Object.values(customDesign?.subElementOverrides || {}).forEach((ov) =>
      ensureCardFontLoaded(ov?.fontFamily)
    );
  }, [customDesign?.fontFamily, customDesign?.canvasElements, customDesign?.subElementOverrides]);
  const customFontScope = customHeadingFontCss ? (customDesign?.fontScope || 'headings') : undefined;
  const fontScalePercent =
    customDesign?.fontSizeScale && customDesign.fontSizeScale !== 1
      ? `${Math.round(customDesign.fontSizeScale * 100)}%`
      : undefined;

  const bodyBlueprint = resolveTemplateBodyBlueprint(card);

  const orderedSections: CardSectionKey[] = (() => {
    const baseOrder = bodyBlueprint.sectionOrder || DEFAULT_SECTION_ORDER;
    const customOrder = customDesign?.sectionOrder || [];
    const hiddenSet = new Set(customDesign?.hiddenSections || []);
    const merged =
      customOrder.length > 0
        ? [
            ...customOrder.filter((k) => DEFAULT_SECTION_ORDER.includes(k)),
            ...baseOrder.filter((k) => !customOrder.includes(k)),
          ]
        : baseOrder;
    return merged.filter((k) => !hiddenSet.has(k));
  })();

  const resolvedSubControls: SubElementControls = subElementControls || {
    enabled: false,
    selectedSlotId: null,
    overrides: card.customDesign?.subElementOverrides || {},
    onSelect: () => {},
    onUpdate: () => {},
    onReset: () => {},
  };

  const autoTextSyncKey = `${card.themeId}|${card.templateName}|${orderedSections.join(',')}|${card.groom.fullName}|${card.groom.shortName}|${card.bride.fullName}|${card.bride.shortName}|${card.weddingDateDisplay}|${card.loveStoryTitle}|${card.events.length}`;
  useAutoTextSync(rootRef, resolvedSubControls.overrides, autoTextSyncKey);

  return (
    <div
      ref={rootRef}
      data-studio-card-root="true"
      data-diy-font={customFontScope}
      onPointerDown={(e) => {
        if (!subElementControls?.enabled) return;
        const target = e.target as HTMLElement | null;
        if (
          target?.closest(
            '[data-editable-slot], [data-canvas-element="true"], [data-studio-overlay="true"], [data-studio-chrome="true"], [data-block-control="true"], [data-studio-ignore="true"]'
          )
        ) {
          return;
        }
        subElementControls.onSelect(null);
        subElementControls.onSetEditingSlotId?.(null);
      }}
      onClickCapture={(e) => {
        const targetEl = e.target instanceof HTMLElement ? e.target : null;
        if (!isPreview) {
          if (
            isEnvelopeOpen &&
            targetEl &&
            !targetEl.closest('button, a, input, textarea, select, label')
          ) {
            spawnTapBurst(e.clientX, e.clientY);
          }
          return;
        }
        if (!onSelectImageAsset || !targetEl) return;

        // Never hijack clicks on studio text/sticker controls, inputs, or floating chrome (except explicit data-image-asset buttons!)
        const explicitAssetEl = targetEl.closest('[data-image-asset]') as HTMLElement | null;
        if (
          !explicitAssetEl &&
          targetEl.closest(
            '[data-studio-overlay="true"], [data-studio-chrome="true"], [data-block-control="true"], [data-canvas-element="true"], [data-editable-slot], input, textarea, select'
          )
        ) {
          return;
        }

        // 1. Direct explicit asset tag (hero button, portrait frame, album photo button, tagged img)
        if (explicitAssetEl) {
          // If clicking an EditableSlot text label inside a portrait card (e.g. "NHÀ TRAI"), let text editing win!
          if (
            targetEl.closest('[data-editable-slot]') &&
            !targetEl.hasAttribute('data-image-asset') &&
            !(targetEl instanceof HTMLImageElement)
          ) {
            return;
          }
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
            return;
          }
        }

        // 2. Direct click on any <img> element (matching hero, groom/bride avatar, or gallery photo)
        const image =
          targetEl instanceof HTMLImageElement
            ? targetEl
            : (targetEl.closest('button, figure')?.querySelector('img') as HTMLImageElement | null);
        if (image) {
          const src = image.getAttribute('src');
          if (src) {
            const galleryIndex = card.gallery.indexOf(src);
            const asset =
              galleryIndex >= 0
                ? (`gallery:${galleryIndex}` as const)
                : src === card.heroPhotoUrl
                  ? ('hero' as const)
                  : src === card.groom.avatarUrl
                    ? ('groom-avatar' as const)
                    : src === card.bride.avatarUrl
                      ? ('bride-avatar' as const)
                      : null;
            if (asset) {
              e.preventDefault();
              e.stopPropagation();
              onSelectImageAsset(asset);
              return;
            }
          }
        }

        // 3. Click on a background/gradient overlay directly inside the Hero image frame (not on text/buttons)
        if (
          targetEl.closest('.hero-image-frame') &&
          !targetEl.closest('button, a, h1, h2, h3, p, span, [data-editable-slot]') &&
          (targetEl.textContent || '').trim().length === 0
        ) {
          e.preventDefault();
          e.stopPropagation();
          onSelectImageAsset('hero');
        }
      }}
      style={
        {
          ...(customHeadingFontCss ? { '--diy-font-family': customHeadingFontCss } : {}),
          ...(fontScalePercent ? { fontSize: fontScalePercent } : {}),
          ...(isPurePaperSheet && seamlessSheet
            ? { backgroundColor: seamlessSheet.outerBackdropHex }
            : {}),
        } as React.CSSProperties
      }
      data-wedding-card-root="true"
      className={`relative w-full overflow-x-clip ${
        !isPreview && !isEnvelopeOpen
          ? 'h-[100lvh] max-h-[100lvh] overflow-hidden sm:h-[100dvh] sm:max-h-[100dvh]'
          : 'min-h-full'
      } ${
        isPurePaperSheet ? '' : 'bg-[#121014]'
      } ${tokens.bodyColor}`}
    >
      {/* AMBIENT OUTER DESKTOP BACKDROP FOR SCROLLABLE ILLUSTRATED CARDS (wide monitors > 540px only; the actual extended artwork scrolls naturally inside the card column!) */}
      {illustratedFrameSpec && !isPreview && (
        <div
          aria-hidden="true"
          className={`pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-200 ${
            isCardBodyVisible ? 'opacity-100 visible' : 'opacity-0 invisible'
          }`}
          style={{ backgroundColor: illustratedFrameSpec.outerBgHex }}
        >
          <img
            src={illustratedFrameSpec.fullUrl}
            alt=""
            className="hidden h-full w-full scale-110 object-cover opacity-35 blur-[22px] sm:block"
          />
        </div>
      )}

      {/* CONTINUOUS FULL-CARD COVER PHOTO BACKGROUND CANVAS (Preserved on translucent templates; omitted on pure matte cotton-paper sheets so the paper itself shines cleanly!)
          - Live public page (!isPreview): fixed inset-0 (rock-solid 60fps on iOS Safari & Android Chrome!)
          - Studio preview (isPreview): sticky top-0 inside the preview scroll container */}
      {card.heroPhotoUrl && !isPurePaperSheet && (
        <div
          aria-hidden="true"
          className={`${
            isPreview
              ? 'pointer-events-none sticky top-0 z-0 -mb-[100dvh] h-[100dvh] w-full overflow-hidden'
              : 'pointer-events-none fixed inset-0 z-0 overflow-hidden'
          } transition-opacity duration-200 ${
            isCardBodyVisible ? 'opacity-100 visible' : 'opacity-0 invisible'
          }`}
        >
          <img
            src={card.heroPhotoUrl}
            alt=""
            style={{
              objectPosition: `${card.customDesign?.heroImageFocalPoint?.x ?? 50}% ${card.customDesign?.heroImageFocalPoint?.y ?? 50}%`,
            }}
            className={`h-full w-full scale-[1.04] object-cover ${
              isCrystalGlassSheet
                ? 'blur-[1.5px] brightness-[1.03] saturate-[1.06]'
                : canvasMode === 'photo-magazine-overlay'
                  ? 'blur-[2px]'
                  : canvasMode === 'photo-backdrop-full'
                    ? 'blur-[3px]'
                    : 'blur-[4px] brightness-95'
            }`}
          />
          {/* Optional subtle custom color wash (skipped on crystal-glass templates so photo stays crisp & luminous!) */}
          {customDesign?.customBgColor && !isCrystalGlassSheet && (
            <div
              className="absolute inset-0 opacity-38"
              style={{ backgroundColor: customDesign.customBgColor }}
            />
          )}
          {/* Balanced atmospheric veil so the couple's cover photo is UNMISTAKABLY visible on mobile while text stays crisp */}
          <div
            className={`absolute inset-0 bg-gradient-to-b ${
              isCrystalGlassSheet
                ? seamlessSheet?.isDark
                  ? 'from-[#081610]/38 via-[#0A1C14]/20 to-[#081610]/46'
                  : 'from-white/10 via-transparent to-white/16'
                : canvasMode === 'photo-magazine-overlay'
                  ? baseTokens.isDark
                    ? 'from-[#070A12]/44 via-[#070A12]/28 to-[#070A12]/54'
                    : 'from-[#FFFDF8]/38 via-[#FFFBF5]/26 to-[#FAF4EA]/44'
                  : canvasMode === 'photo-backdrop-full'
                    ? baseTokens.isDark
                      ? 'from-[#090D18]/44 via-[#090D18]/30 to-[#090D18]/54'
                      : 'from-[#FFFDF9]/38 via-[#FFFBF6]/26 to-[#FFF8F0]/42'
                    : baseTokens.isDark
                      ? 'from-black/44 via-black/28 to-black/52'
                      : 'from-[#2A201A]/26 via-[#2A201A]/18 to-[#2A201A]/34'
            }`}
          />
          {/* Subtle cinema edge vignette */}
          {!isCrystalGlassSheet && (
            <div
              className="absolute inset-0"
              style={{
                background:
                  'radial-gradient(circle at 50% 35%, transparent 32%, rgba(0,0,0,0.22) 100%)',
              }}
            />
          )}
        </div>
      )}

      <CardScrollRootProvider rootRef={scrollContainerRef}>
      <CardMotionPerformanceProvider disabled={false}>
      <CardAutoScrollProvider active={isAutoScrolling}>
      <CardTextMotionProvider
        visualStyle={visualStyle}
        coverLayout={resolvedCoverLayout}
        isBirthday={isBirthday}
        bidirectional={enableBidirectionalScroll}
        replayNonce={animationReplayNonce}
        disabled={false}
      >
      {/* Smooth Golden Reading Progress Bar + Back-to-Top (Live Card Only) */}
      {isPostOpenHudReady && !isPreview && (
        <>
          <ReadingProgressBar isY2k={visualStyle === 'genz-y2k'} />
          <LiveScrollToTopButton />
        </>
      )}

      {/* Celebratory Reveal Burst + Living Theme Ambient Drift + Bokeh Orbs + Tap Sparkles + Hearts */}
      <AmbientCelebrationLayer
        isOpen={isPostOpenHudReady}
        themeId={card.themeId}
        visualStyle={visualStyle}
        coverLayout={resolvedCoverLayout}
        isBirthday={isBirthday}
        contained={isPreview}
        floatingHearts={floatingHearts}
        tapBursts={tapBursts}
        vipEffect={isVipCard ? card.customDesign?.vipEffect : undefined}
        disabled={false}
      />

      {/* Envelope Intro Overlay */}
      <EnvelopeOverlay
        isOpen={isEnvelopeOpen}
        onStartOpen={handleStartEnvelopeAudio}
        onFinishingStart={handleEnvelopeFinishingStart}
        onPeekChange={setIsEnvelopePeeking}
        onOpen={handleOpenEnvelope}
        groomName={card.groom.shortName || card.groom.fullName}
        brideName={card.bride.shortName || card.bride.fullName}
        groomAvatarUrl={card.groom.avatarUrl}
        brideAvatarUrl={card.bride.avatarUrl}
        heroPhotoUrl={card.heroPhotoUrl}
        weddingDateDisplay={card.weddingDateDisplay}
        weddingTimeDisplay={card.weddingTimeDisplay}
        targetIsoDate={card.targetIsoDate}
        themeId={card.themeId}
        envelopeStyle={card.customDesign?.envelopeStyle}
        isVip={isVipCard}
        isBirthday={isBirthday}
        birthdayAge={birthdayAge}
        contained={isPreview}
        guestName={effectiveGuestName}
        vipPasscode={vipPasscode}
        heroFrame={stickerPack?.heroFrame}
        coverLayout={resolvedCoverLayout}
        venueAddress={card.events[0]?.address}
      />

      {/* Grand Choreographed Opening Transition (plays only when user explicitly clicks "Hiệu ứng mở" in Studio so live envelope opening transitions directly into Hero with ZERO double-curtain flash or stutter) */}
      {animationReplayNonce > 0 && (
        <OpeningTransitionStage
          isOpen={isEnvelopeOpen}
          replayNonce={animationReplayNonce}
          preset={resolvedAnimPreset}
          themeId={card.themeId}
          groomName={card.groom.shortName || card.groom.fullName}
          brideName={card.bride.shortName || card.bride.fullName}
          isBirthday={isBirthday}
          contained={isPreview}
        />
      )}

      {/* Compact Floating Corner Controls Stack (Top-Right: Music for Free cards + Gentle Auto-Scroll) */}
      {isPostOpenHudReady && !isPreview && (
        <div
          data-studio-ignore="true"
          className="fixed right-3.5 top-[max(0.85rem,env(safe-area-inset-top))] z-40 flex flex-col items-end gap-2 sm:right-5 sm:top-5"
        >
          {card.music.enabled && !isVipCard && (
            <button
              type="button"
              onTouchEnd={(e) => {
                e.preventDefault();
                toggleMusic();
              }}
              onClick={toggleMusic}
              aria-label={isPlayingMusic ? 'Tắt nhạc nền' : 'Mở nhạc nền'}
              title={isPlayingMusic ? `Đang phát: ${card.music.trackTitle}` : 'Bật nhạc nền'}
              className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E2C275]/65 bg-[#141414]/88 text-[#F5DFA9] shadow-[0_8px_24px_rgba(0,0,0,0.35)] backdrop-blur-md transition active:scale-90 sm:h-11 sm:w-11"
            >
              {isPlayingMusic ? (
                <div className="relative flex items-center justify-center">
                  <Disc3 className="h-5 w-5 animate-spin-slow text-[#F5DFA9]" />
                  <span className="absolute -bottom-0.5 -right-0.5 flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400" />
                  </span>
                </div>
              ) : (
                <VolumeX className="h-4 w-4 text-white/75" />
              )}
            </button>
          )}

          <CompactAutoScrollButton
            isAutoScrolling={isAutoScrolling}
            onToggle={toggleAutoScroll}
            variant="dark-gold"
          />
        </div>
      )}

      {/* Warm Celebratory Floating Toast Banner when Guest Sends a Wish */}
      <AnimatePresence>
        {wishToast && (
          <motion.div
            initial={{ opacity: 0, y: -28, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -22, scale: 0.95 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            data-studio-ignore="true"
            className="fixed left-1/2 top-[max(1rem,env(safe-area-inset-top))] z-50 w-[calc(100vw-24px)] max-w-md -translate-x-1/2 rounded-2xl border border-[#E2C275]/65 bg-[#1A1412]/94 px-4 py-3 text-white shadow-[0_18px_48px_rgba(0,0,0,0.45)] backdrop-blur-md"
          >
            <div className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-rose-500/20 text-rose-300">
                <Heart className="h-4 w-4 fill-rose-400 text-rose-400" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F5DFA9]">
                  Gửi Lời Chúc Thành Công
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-white/95">{wishToast}</p>
              </div>
              <button
                type="button"
                onClick={() => setWishToast(null)}
                aria-label="Đóng thông báo"
                className="shrink-0 cursor-pointer rounded-full p-1 text-white/60 hover:bg-white/10 hover:text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Controls: VIP gets Glassmorphic Music Equalizer + Gift Dock; Free gets simple Gift pill */}
      {isPostOpenHudReady && (
        <div
          data-studio-ignore="true"
          className={`${
            isPreview
              ? 'pointer-events-none sticky top-2 z-30 flex w-full justify-end px-2.5 pb-1 pt-2'
              : 'fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-40 max-w-[calc(100vw-20px)] -translate-x-1/2 sm:bottom-5 sm:left-auto sm:right-5 sm:translate-x-0'
          }`}
        >
          {isVipCard ? (
            <div className="pointer-events-auto inline-flex max-w-full items-center gap-1 rounded-full border border-[#C5A059]/45 bg-[#141414]/94 p-1 text-white shadow-2xl sm:gap-1.5 sm:p-1.5 md:bg-[#141414]/90 md:backdrop-blur-md">
              {card.music.enabled && (
                <button
                  type="button"
                  onClick={toggleMusic}
                  title={isPlayingMusic ? 'Tắt nhạc nền' : 'Phát nhạc nền'}
                  className="group flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-white/10 px-2.5 text-[11px] font-medium text-white transition hover:bg-white/20 sm:h-8 sm:gap-2 sm:px-3"
                >
                  <Disc3
                    className={`h-4 w-4 shrink-0 text-[#E8CFA0] ${
                      isPlayingMusic ? 'animate-spin-slow' : ''
                    }`}
                  />
                  {isPlayingMusic ? (
                    <span className="flex h-3 items-end gap-0.5">
                      <span className="h-2.5 w-0.5 rounded-full bg-[#E8CFA0] animate-eq-1" />
                      <span className="h-3 w-0.5 rounded-full bg-[#E8CFA0] animate-eq-2" />
                      <span className="h-2 w-0.5 rounded-full bg-[#E8CFA0] animate-eq-3" />
                    </span>
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-white/70" />
                  )}
                  {!isMobileFrame && (
                    <span className="hidden max-w-[110px] truncate text-[11px] text-white/90 sm:inline">
                      {isPlayingMusic ? card.music.trackTitle : 'Bật nhạc'}
                    </span>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={handleSendHeartBurst}
                title="Thả tim chúc phúc"
                className="flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-white/10 px-2.5 text-[11px] font-semibold text-rose-300 transition hover:bg-white/20 active:scale-95 sm:h-8"
              >
                <Heart className="h-3.5 w-3.5 fill-rose-400 text-rose-400" />
                {heartCount > 0 && <span className="text-[10px] text-white">{heartCount}</span>}
              </button>

              <button
                type="button"
                onClick={() => setIsGiftModalOpen(true)}
                className="flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#C81924] to-[#9E0E1A] px-3.5 text-[11px] font-semibold text-[#FFF7E2] shadow transition hover:brightness-110 sm:h-8"
              >
                <Gift className="h-3.5 w-3.5 shrink-0 text-[#F5D688]" />
                <span>{isBirthday ? 'Lì xì' : 'Lì xì cưới'}</span>
              </button>
            </div>
          ) : (
            <div className="pointer-events-auto inline-flex max-w-full items-center gap-1 rounded-full border border-[#E6DDD3] bg-white/97 p-1 shadow-lg sm:gap-1.5 md:bg-white/94 md:backdrop-blur-md">
              {card.music.enabled && (
                <button
                  type="button"
                  onClick={toggleMusic}
                  title={isPlayingMusic ? 'Tắt nhạc nền' : 'Phát nhạc nền'}
                  className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FAF8F5] px-2.5 text-[11px] font-semibold text-[#1F1F1F] transition hover:bg-[#F3ECE7] sm:h-8 sm:px-3 sm:text-xs"
                >
                  <Disc3
                    className={`h-3.5 w-3.5 shrink-0 text-[#C5A059] ${
                      isPlayingMusic ? 'animate-spin-slow' : ''
                    }`}
                  />
                  <span>{isPlayingMusic ? 'Đang phát' : 'Bật nhạc'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleSendHeartBurst}
                title="Thả tim chúc phúc"
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1 rounded-full bg-rose-50 px-2.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100 active:scale-95 sm:h-8"
              >
                <Heart className="h-3.5 w-3.5 fill-rose-500 text-rose-500" />
                {heartCount > 0 && <span className="text-[11px]">{heartCount}</span>}
              </button>

              <button
                type="button"
                onClick={() => setIsGiftModalOpen(true)}
                className="inline-flex h-9 shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-gradient-to-r from-[#C81924] to-[#9E0E1A] px-3 text-[11px] font-semibold text-[#FFF7E2] transition hover:brightness-110 sm:h-8 sm:px-3.5 sm:text-xs"
              >
                <Gift className="h-3.5 w-3.5 shrink-0 text-[#F5D688]" />
                <span>{isBirthday ? 'Lì xì' : 'Lì xì cưới'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* ONE SINGLE OUTER INVITATION SHEET (Pre-warmed at 0.78x during envelope unsealing, then zooms smoothly to 1x in sync with envelope photo expansion!) */}
      <div
        data-seamless-sheet={seamlessSheet ? 'true' : undefined}
        data-physical-card="true"
        data-card-tone={tokens.isDark ? 'dark' : 'light'}
        aria-hidden={!isCardBodyVisible || undefined}
        className={`relative z-10 ${
          isEnvelopeOpen || isEnvelopeZooming
            ? 'opacity-100 visible'
            : isEnvelopePeeking
              ? 'opacity-95 visible'
              : isEnvelopeOpening
                ? 'pointer-events-none select-none opacity-0 visible'
                : 'pointer-events-none select-none opacity-0 invisible'
        } ${
          seamlessSheet
            ? isIllustratedFrame
              ? `${
                  isMobileFrame
                    ? 'mx-0 my-0 w-full'
                    : `mx-auto my-0 w-full ${illustratedFrameSpec?.sheetMaxWidthClass || 'max-w-[680px]'} sm:my-5 sm:rounded-[18px] sm:shadow-[0_24px_72px_-16px_rgba(44,34,24,0.34)]`
                } relative overflow-hidden`
              : isPurePaperSheet
                ? `${
                    isMobileFrame
                      ? 'mx-0 my-0 rounded-none border-0'
                      : 'mx-0 my-0 max-w-[680px] sm:mx-auto sm:my-8 sm:rounded-[4px] sm:border'
                  } overflow-hidden shadow-[0_18px_56px_-18px_rgba(25,43,35,0.2)]`
              : isCrystalGlassSheet
                ? `${
                    isMobileFrame
                      ? 'mx-2 my-2 rounded-[22px]'
                      : 'mx-2.5 my-3 max-w-[760px] rounded-[24px] sm:mx-auto sm:my-7 sm:rounded-[30px]'
                  } overflow-hidden border ${
                    seamlessSheet.isDark
                      ? 'border-[#E6CE97]/22 bg-[#0C1F17]/56 ring-1 ring-inset ring-white/10'
                      : 'border-white/65 bg-white/36 ring-1 ring-inset ring-white/50'
                  } shadow-[0_24px_70px_-22px_rgba(24,18,14,0.28)] backdrop-blur-[5px]`
                : `${
                    isMobileFrame
                      ? 'mx-2 my-2 rounded-[22px]'
                      : 'mx-2.5 my-3 max-w-[760px] rounded-[24px] sm:mx-auto sm:my-7 sm:rounded-[30px]'
                  } overflow-hidden border backdrop-blur-[12px] ${
                    seamlessSheet.isDark
                      ? 'bg-[#0D111C]/78'
                      : 'bg-[#FFFDF9]/78'
                  } shadow-[0_30px_84px_-20px_rgba(24,18,14,0.36)]`
            : isUnifiedSheet
              ? `${isMobileFrame ? 'mx-2 my-2 rounded-[22px]' : 'mx-2.5 my-3 max-w-[820px] rounded-[24px] sm:mx-auto sm:my-7 sm:rounded-[30px]'} overflow-hidden border border-white/35 ${
                  baseTokens.isDark
                    ? 'bg-[#0F1320]/70'
                    : 'bg-[#FFFDF9]/68'
                } shadow-[0_28px_85px_rgba(0,0,0,0.28)] ring-1 ring-inset ring-[#C5A059]/30`
              : ''
        }`}
        style={{
          ...(seamlessSheet
            ? ({
                backgroundImage: isIllustratedFrame
                  ? 'none'
                  : isPurePaperSheet
                    ? `${seamlessSheet.ambientAuraCss}, ${seamlessSheet.sheetGradient}`
                    : seamlessSheet.ambientAuraCss,
                borderColor: seamlessSheet.softBorderHex,
                '--seamless-accent': seamlessSheet.accentHex,
                '--seamless-border': seamlessSheet.softBorderHex,
                '--seamless-surface': seamlessSheet.softSurfaceBg,
              } as React.CSSProperties)
            : canvasMode === 'illustrated-stationery'
              ? {
                  backgroundImage:
                    'radial-gradient(rgba(197,160,89,0.16) 1.2px, transparent 1.2px)',
                  backgroundSize: '22px 22px',
                }
              : {}),
          ...(isEnvelopeOpening || isEnvelopeZooming
            ? {
                transition: isEnvelopeZooming
                  ? 'opacity 1150ms cubic-bezier(0.22, 1, 0.36, 1)'
                  : 'none',
              }
            : {}),
        }}
      >
      {/* Extended Seamless Scrollable Illustrated Canvas (Top Artwork + Seamless Middle Scroll + Added Side Ornaments + Bottom Artwork) */}
      {illustratedFrameSpec && <IllustratedScrollBackdrop spec={illustratedFrameSpec} />}
      {/* Subtle 350gsm Cotton Paper Fiber Micro-Grain & Top Light-Bevel Rim (Strictly for standard cards; T2T-019 uses BespokeCardRenderer) */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 z-[2] ${
          tokens.isDark ? 'physical-paper-grain-dark opacity-55' : 'physical-paper-grain opacity-72'
        }`}
      />
      <div
        aria-hidden="true"
        style={{
          background: tokens.isDark
            ? 'linear-gradient(180deg, rgba(255,244,214,0.08) 0%, transparent 10%, transparent 92%, rgba(0,0,0,0.16) 100%)'
            : 'linear-gradient(180deg, rgba(255,255,255,0.52) 0%, transparent 8%, transparent 94%, rgba(62,48,32,0.05) 100%)',
        }}
        className="pointer-events-none absolute inset-0 z-[2]"
      />
      {/* Safe inner padding wrapper keeps EVERY section from Hero to Gift Box & Footer cleanly inside the scrollable artwork */}
      <div className={illustratedFrameSpec ? `relative z-10 ${illustratedFrameSpec.innerPadClass}` : 'contents'}>
      {/* Continuous full-sheet custom stationery texture & architectural margin frame for the 40 monolithic templates */}
      {seamlessSheet && !isIllustratedFrame && <SeamlessSheetBackdropArt config={seamlessSheet} />}
      {/* 1. HERO COVER — Distinct layout per template visual style + DIY Canvas Elements */}
      <CardMotionReveal
        preset={resolvedAnimPreset}
        role="hero"
        bidirectional={enableBidirectionalScroll}
        delay={0.08}
        replayNonce={animationReplayNonce}
      >
        <div
          className={
            isPhotoCanvas
              ? `mx-auto ${isMobileFrame ? 'px-1 pt-1' : 'max-w-[860px] px-2 pt-2 sm:px-4 sm:pt-3'}`
              : ''
          }
        >
          <div className={isPhotoCanvas ? 'overflow-hidden' : ''}>
            <CardHeroSection
              card={card}
              tokens={tokens}
              visualStyle={visualStyle}
              isVipCard={isVipCard}
              isPreview={isPreview}
              isMobileFrame={isMobileFrame}
              canvasOverlay={canvasOverlay}
              blockControls={blockControls}
              subElementControls={resolvedSubControls}
            />
          </div>
        </div>
      </CardMotionReveal>

      {/* VIP PERSONALIZED GUEST WELCOME STRIP (?khach=...) */}
      {effectiveGuestName && (
        <CardMotionReveal
          preset={resolvedAnimPreset}
          role="slide-down"
          bidirectional={enableBidirectionalScroll}
          delay={0.14}
          replayNonce={animationReplayNonce}
          className={`relative z-30 ${isSeamlessMonolith ? 'my-3' : '-mt-5 mb-4'} ${isMobileFrame ? 'px-3' : 'px-4'}`}
        >
          <div
            className={`relative mx-auto flex max-w-md flex-col items-center justify-center overflow-hidden px-6 py-3.5 text-center ${
              isSeamlessMonolith
                ? 'border-y border-current/15 bg-transparent'
                : `rounded-[22px] border shadow-[0_14px_36px_rgba(0,0,0,0.16)] backdrop-blur-xl ${
                    tokens.isDark
                      ? 'border-[#F5DFA9]/40 bg-[#141A2C]/75 text-[#FAF3E6]'
                      : 'border-[#C5A059]/45 bg-white/75 text-[#2C2420]'
                  }`
            }`}
          >
            <div className="flex items-center justify-center gap-2">
              <span className={`h-px w-6 ${tokens.isDark ? 'bg-[#F5DFA9]/55' : 'bg-[#C5A059]/60'}`} />
              <span
                className={`inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.24em] ${
                  tokens.isDark ? 'text-[#F5DFA9]' : 'text-[#8F6E2C]'
                }`}
              >
                <Crown className="h-3 w-3 shrink-0" />
                Trân trọng kính mời
              </span>
              <span className={`h-px w-6 ${tokens.isDark ? 'bg-[#F5DFA9]/55' : 'bg-[#C5A059]/60'}`} />
            </div>
            <strong
              className={`mt-1 font-serif text-lg font-bold leading-snug text-balance sm:text-xl ${
                tokens.isDark ? 'text-white' : 'text-[#2C2420]'
              }`}
            >
              {effectiveGuestName}
            </strong>
          </div>
        </CardMotionReveal>
      )}

      {/* DYNAMIC REORDERABLE & RESIZABLE BODY SECTIONS */}
      {orderedSections.map((sectionKey, sectionIndex) => {
        const chapterDivider =
          illustratedFrameSpec ? (
            <IllustratedSectionDivider variant={illustratedFrameSpec.variant} />
          ) : seamlessSheet ? (
            <SeamlessSectionDivider
              motif={seamlessSheet.divider}
              accentHex={seamlessSheet.accentHex}
            />
          ) : sectionIndex > 0 ? (
            <div
              aria-hidden="true"
              className="pointer-events-none mx-auto flex max-w-xs items-center justify-center gap-3 py-1 opacity-75"
            >
              <span className={`h-px flex-1 ${tokens.dividerColor}`} />
              <span className={`thiep-emblem-pulse text-[11px] ${tokens.accentText}`}>✦</span>
              <span className={`h-px flex-1 ${tokens.dividerColor}`} />
            </div>
          ) : null;
        const wrapInteractive = (content: React.ReactNode) => (
          <React.Fragment key={sectionKey}>
            {chapterDivider}
            <InteractiveSectionBlock
              blockId={sectionKey}
              label={getSectionLabel(sectionKey, isBirthday).title}
              transform={customDesign?.sectionTransforms?.[sectionKey]}
              controls={blockControls}
              allowReorder
              sectionIndex={sectionIndex}
              sectionCount={orderedSections.length}
            >
              {content}
            </InteractiveSectionBlock>
          </React.Fragment>
        );

        if (sectionKey === 'countdown') {
          return wrapInteractive(
            <section
              className={`relative z-20 ${
                effectiveGuestName || isSeamlessMonolith ? 'mt-0' : '-mt-6'
              } ${
                isIllustratedFrame
                  ? 'px-1 pb-6'
                  : isMobileFrame
                    ? 'px-3 pb-8'
                    : 'px-4 pb-12 sm:pb-14'
              }`}
            >
              <CardMotionReveal
                preset={resolvedAnimPreset}
                role="zoom-blur"
                delay={0.08}
                bidirectional={enableBidirectionalScroll}
                replayNonce={animationReplayNonce}
              >
                <div
                  className={`mx-auto max-w-2xl ${
                    isSeamlessMonolith
                      ? 'border-0 bg-transparent shadow-none'
                      : `${styleTokens.cardRadiusClass} border ${
                          visualStyle === 'editorial-newspaper'
                            ? 'border-2 border-[#1F1F1F]/70 bg-[#FAF8F4]/58 text-[#1F1F1F] shadow-sm'
                            : visualStyle === 'genz-y2k'
                              ? 'border-[#FF3D9A]/55 bg-[#1B1233]/64 shadow-[0_14px_38px_rgba(255,61,154,0.18)]'
                              : visualStyle === 'chibi-kawaii'
                                ? 'border-2 border-[#3B2F2F]/75 bg-white/58 shadow-[5px_5px_0_rgba(59,47,47,0.55)]'
                                : visualStyle === 'anime-manga'
                                  ? 'border-2 border-[#4C1D42]/75 bg-white/58 shadow-[4px_4px_0_rgba(236,72,153,0.55)]'
                                  : isVipCard
                                    ? tokens.isDark
                                      ? 'border-[#E2C275]/45 bg-[#111827]/62 shadow-[0_16px_42px_rgba(0,0,0,0.32)]'
                                      : 'border-[#C5A059]/45 bg-gradient-to-b from-white/58 to-white/48 shadow-[0_14px_36px_rgba(197,160,89,0.14)]'
                                    : `${tokens.cardBorder} ${tokens.cardBg} shadow-sm`
                        }`
                  } ${isMobileFrame ? 'p-3' : 'p-4 sm:p-6'} text-center`}
                >
                  <EditableSlot
                    slotId="countdown-eyebrow"
                    label="Nhãn Đếm Ngược Giờ G"
                    defaultText={`${styleTokens.heroVariantLabel} • Đếm Ngược Tới Giờ G`}
                    editableText
                    controls={resolvedSubControls}
                  >
                    {({ text, color }) => (
                      <p
                        style={
                          color
                            ? { color }
                            : customDesign?.customAccentColor
                              ? { color: customDesign.customAccentColor }
                              : undefined
                        }
                        className={`text-[10px] font-semibold uppercase tracking-[0.22em] ${
                          visualStyle === 'genz-y2k'
                            ? 'text-[#22D3EE]'
                            : visualStyle === 'editorial-newspaper'
                              ? 'text-[#8F6E2C]'
                              : tokens.accentText
                        } sm:text-[11px]`}
                      >
                        {text}
                      </p>
                    )}
                  </EditableSlot>
                  <KineticTextBlock role="subheading" delay={0.14}>
                    <h2
                      className={`mt-1 font-serif font-semibold ${
                        visualStyle === 'genz-y2k'
                          ? 'text-white'
                          : visualStyle === 'editorial-newspaper' ||
                              visualStyle === 'chibi-kawaii' ||
                              visualStyle === 'anime-manga'
                            ? 'text-[#1F1F1F]'
                            : tokens.headingColor
                      } ${isMobileFrame ? 'text-lg' : 'text-xl sm:text-2xl'}`}
                    >
                      {isBirthday
                        ? 'Cùng Chờ Đón Khoảnh Khắc Thổi Nến'
                        : 'Cùng Chúng Mình Chờ Đón Ngày Chung Đôi'}
                    </h2>
                  </KineticTextBlock>
                  <div className="mt-4 sm:mt-5">
                    <CountdownTimer
                      targetIsoDate={card.targetIsoDate}
                      themeId={card.themeId}
                      compact={useCompactGrid}
                      variant={bodyBlueprint.countdownLayout}
                    />
                  </div>
                </div>
              </CardMotionReveal>

              {/* Visual Monthly Save-The-Date Calendar with Pulsing Heart + Google Calendar Export */}
              <CardMotionReveal
                preset={resolvedAnimPreset}
                role="flip-up"
                delay={0.1}
                bidirectional={enableBidirectionalScroll}
                replayNonce={animationReplayNonce}
              >
                <EventCalendarCard
                  targetIsoDate={card.targetIsoDate}
                  eventTitle={
                    isBirthday
                      ? `Sinh nhật ${card.groom.shortName} (${birthdayAge})`
                      : `Lễ cưới ${card.groom.shortName} & ${card.bride.shortName}`
                  }
                  venueName={card.events[0]?.venueName || ''}
                  address={card.events[0]?.address || ''}
                  visualStyle={visualStyle}
                  tokens={tokens}
                  isBirthday={isBirthday}
                  isMobileFrame={useCompactGrid}
                  seamless={isSeamlessMonolith}
                  onSelectDate={isPreview ? onCalendarDateChange : undefined}
                />
              </CardMotionReveal>
            </section>
          );
        }

        const sharedBodyProps = {
          card,
          tokens,
          visualStyle,
          styleTokens,
          styleSurfaceClass,
          stickerPack,
          isVipCard,
          isBirthday,
          birthdayAge,
          isMobileFrame: useCompactGrid,
          sectionPadClass,
          cardPadClass,
          twoColClass,
          threeColClass,
          subElementControls: resolvedSubControls,
          bidirectionalMotion: enableBidirectionalScroll,
          blueprint: bodyBlueprint,
        };

        if (sectionKey === 'couple') {
          return wrapInteractive(<CardCoupleSection {...sharedBodyProps} />);
        }

        if (sectionKey === 'story') {
          return wrapInteractive(
            <CardMotionReveal
              preset={resolvedAnimPreset}
              role="fade-blur"
              bidirectional={enableBidirectionalScroll}
              replayNonce={animationReplayNonce}
            >
              <CardStorySection {...sharedBodyProps} />
            </CardMotionReveal>
          );
        }

        if (sectionKey === 'events') {
          return wrapInteractive(
            <section className={sectionPadClass}>
              <div className="mx-auto max-w-5xl">
                <CardMotionReveal
                  preset={resolvedAnimPreset}
                  role="slide-down"
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                >
                  <StyleSectionHeader
                    visualStyle={visualStyle}
                    tokens={tokens}
                    eyebrow={isBirthday ? 'Lịch Trình Tiệc Sinh Nhật' : 'Lịch Trình Hôn Lễ'}
                    title="Thời Gian & Địa Điểm"
                    isMobileFrame={useCompactGrid}
                    customAccentColor={customDesign?.customAccentColor}
                    sectionIndex="02"
                  />
                </CardMotionReveal>

                <CardMotionReveal
                  preset={resolvedAnimPreset}
                  role="slide-up"
                  tallSection
                  delay={0.06}
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                >
                  <CardEventsGrid {...sharedBodyProps} />
                </CardMotionReveal>

                {/* VIP EXCLUSIVE DRESS CODE COLOR PALETTE */}
                {vipDressCode && (
                  <CardMotionReveal
                    preset={resolvedAnimPreset}
                    role="zoom-blur"
                    bidirectional={enableBidirectionalScroll}
                    replayNonce={animationReplayNonce}
                  >
                    <div
                      className={`mx-auto mt-8 max-w-2xl ${styleSurfaceClass} p-5 text-center sm:p-6`}
                    >
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#C5A059]/18 px-3 py-0.5 text-[10px] font-bold uppercase tracking-[0.22em] text-[#9B7426]">
                      <Crown className="h-3 w-3 text-[#C5A059]" /> Dress Code VIP
                    </span>
                    <KineticTextBlock role="subheading" delay={0.1}>
                      <h3 className={`mt-2 font-serif text-xl font-semibold ${tokens.headingColor}`}>
                        {vipDressCode.title}
                      </h3>
                    </KineticTextBlock>
                    <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
                      {vipDressCode.colors.map((hex, cIdx) => (
                        <div key={`${hex}-${cIdx}`} className="flex flex-col items-center gap-1">
                          <span
                            style={{ backgroundColor: hex }}
                            className="h-10 w-10 rounded-full border-2 border-white shadow-md ring-2 ring-[#C5A059]/45 sm:h-11 sm:w-11"
                            title={hex}
                          />
                        </div>
                      ))}
                    </div>
                    {vipDressCode.note && (
                      <p className={`mx-auto mt-3 max-w-md text-xs leading-relaxed ${tokens.mutedColor}`}>
                        {vipDressCode.note}
                      </p>
                    )}
                    </div>
                  </CardMotionReveal>
                )}

                {isVipCard ? (() => {
                  const isDarkTimeline =
                    Boolean(tokens.isDark) || card.themeId === 'royal-crimson';
                  const timelineCardClasses = tokens.isDark
                    ? 'border-[#E5C67E]/45 bg-gradient-to-b from-[#111828]/42 to-[#0B101D]/34 text-[#FAF5EB]'
                    : card.themeId === 'royal-crimson'
                      ? 'border-[#DFC27E]/50 bg-gradient-to-b from-[#69121D]/48 to-[#440910]/38 text-[#FAF3E6]'
                      : 'border-[#D8B978]/55 bg-gradient-to-b from-white/30 via-[#FFFDF8]/22 to-[#FAF2E3]/28 text-[#2E231D]';
                  const timelineBadgeClass = isDarkTimeline
                    ? 'bg-[#E5C67E]/20 text-[#F2DA9F]'
                    : 'border border-[#E5CFA0] bg-[#FFFBF2] text-[#9A7228]';
                  const timelineHeadingClass = isDarkTimeline ? 'text-white' : 'text-[#2C211B]';
                  const timelineIconClass = isDarkTimeline
                    ? 'bg-white/10 text-[#F0D594]'
                    : 'border border-[#EAD6AE] bg-[#FFFBF2] text-[#A87D2E]';
                  const timelineTimeClass = isDarkTimeline ? 'text-[#FAF3E6]' : 'text-[#8C6420]';
                  const timelineTitleClass = isDarkTimeline ? 'text-[#FAF5EE]/95' : 'text-[#3A2E27]';
                  const timelineDotClass = isDarkTimeline
                    ? 'bg-[#FAF5EE] ring-[#E5C67E]/35'
                    : 'bg-[#C5A059] ring-[#C5A059]/25';
                  const timelineLineTopClass = isDarkTimeline ? 'bg-[#E5C67E]/50' : 'bg-[#D5B472]/65';
                  const timelineLineBottomClass = isDarkTimeline
                    ? 'bg-gradient-to-b from-[#E5C67E]/60 via-white/30 to-[#E5C67E]/45'
                    : 'bg-gradient-to-b from-[#C5A059]/70 via-[#DFC48C]/55 to-[#C5A059]/45';

                  return (
                  <CardMotionReveal
                    preset={resolvedAnimPreset}
                    role="flip-up"
                    tallSection
                    bidirectional={enableBidirectionalScroll}
                    replayNonce={animationReplayNonce}
                  >
                    <div
                      className={`relative mx-auto mt-10 max-w-2xl overflow-hidden rounded-3xl border-2 ${timelineCardClasses} ${
                        useCompactGrid ? 'px-3.5 py-6 sm:px-6 sm:py-7' : 'px-5 py-8 sm:px-9 sm:py-9'
                      } shadow-[0_24px_60px_-20px_rgba(36,24,18,0.28)]`}
                    >
                      <div
                        className={`pointer-events-none absolute inset-2.5 rounded-[20px] border ${
                          isDarkTimeline ? 'border-[#E5C67E]/25' : 'border-[#E2C896]/55'
                        }`}
                      />
                      <div className="relative z-10 text-center">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-3 py-0.5 text-[9px] font-semibold uppercase tracking-[0.24em] ${timelineBadgeClass}`}
                        >
                          <Crown className="h-2.5 w-2.5" /> Timeline Độc Bản VIP
                        </span>
                        <h3
                          className={`mt-2 font-serif font-semibold tracking-wide ${timelineHeadingClass} ${
                            useCompactGrid ? 'text-lg sm:text-2xl' : 'text-xl sm:text-3xl'
                          }`}
                        >
                          {isBirthday ? 'LỊCH TRÌNH TIỆC SINH NHẬT' : 'LỊCH TRÌNH NGÀY CƯỚI'}
                        </h3>
                        <div className="mx-auto mt-3 h-px w-16 bg-[#C5A059]/75" />
                      </div>

                      <div className="relative z-10 mx-auto mt-7 max-w-lg">
                        {timelineItems.map((item, idx) => {
                          const isFirst = idx === 0;
                          const isLast = idx === timelineItems.length - 1;
                          return (
                            <CardMotionReveal
                              key={item.id}
                              preset={resolvedAnimPreset}
                              role="slide-up"
                              delay={Math.min(idx * 0.08, 0.48)}
                              bidirectional={enableBidirectionalScroll}
                              replayNonce={animationReplayNonce}
                              innerClassName={`grid ${
                                useCompactGrid
                                  ? 'grid-cols-[72px_18px_minmax(0,1fr)] gap-2 sm:grid-cols-[88px_22px_minmax(0,1fr)] sm:gap-3'
                                  : 'grid-cols-[78px_20px_minmax(0,1fr)] gap-2 sm:grid-cols-[106px_26px_minmax(0,1fr)] sm:gap-3.5'
                              } items-stretch`}
                            >
                              <div className="flex items-start justify-end gap-1.5 pt-0.5 text-right sm:gap-2">
                                {item.icon && item.icon !== 'none' && (
                                  <span
                                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${timelineIconClass}`}
                                  >
                                    {renderTimelineIcon(item.icon)}
                                  </span>
                                )}
                                <span
                                  className={`whitespace-nowrap font-sans text-xs font-semibold tabular-nums tracking-wide sm:text-sm ${timelineTimeClass}`}
                                >
                                  {item.time}
                                </span>
                              </div>

                              <div className="relative flex justify-center">
                                {!isFirst && (
                                  <span className={`pointer-events-none absolute top-0 h-2.5 w-px ${timelineLineTopClass}`} />
                                )}
                                {!isLast && (
                                  <span className={`pointer-events-none absolute bottom-0 top-3.5 w-px ${timelineLineBottomClass}`} />
                                )}
                                <span
                                  className={`relative z-10 mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-4 ${timelineDotClass}`}
                                />
                              </div>

                              <div className={`${isLast ? 'pb-1' : 'pb-5 sm:pb-6'} min-w-0 break-words text-left`}>
                                <p className={`text-xs leading-relaxed sm:text-sm ${timelineTitleClass}`}>
                                  {item.title}
                                </p>
                              </div>
                            </CardMotionReveal>
                          );
                        })}
                      </div>
                    </div>
                  </CardMotionReveal>
                  );
                })() : (
                  <CardMotionReveal
                    preset={resolvedAnimPreset}
                    role="slide-up"
                    bidirectional={enableBidirectionalScroll}
                    replayNonce={animationReplayNonce}
                  >
                    <div
                      className={
                        isPurePaperSheet
                          ? `mx-auto mt-8 max-w-2xl border-t ${tokens.cardBorder} bg-transparent px-1 pt-6 shadow-none`
                          : `mx-auto mt-8 max-w-2xl rounded-2xl border ${tokens.cardBorder} ${tokens.cardBg} p-5 shadow-sm sm:p-6`
                      }
                    >
                      <h3 className={`text-center font-serif text-lg font-semibold ${tokens.headingColor}`}>
                        {isBirthday ? 'Lịch Trình Tiệc Sinh Nhật' : 'Lịch Trình Dự Kiến'}
                      </h3>
                      <div
                        className={`mt-4 divide-y ${
                          tokens.isDark ? 'divide-white/12' : 'divide-[#EFE6DA]'
                        }`}
                      >
                        {timelineItems.map((item) => (
                          <div key={item.id} className="flex items-start gap-3 py-2.5 text-xs sm:gap-4 sm:text-sm">
                            <span
                              className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${tokens.accentBg}`}
                            />
                            <span className={`w-14 shrink-0 whitespace-nowrap font-semibold tabular-nums ${tokens.accentText}`}>
                              {item.time}
                            </span>
                            <span className={`min-w-0 flex-1 leading-relaxed ${tokens.bodyColor}`}>
                              {item.title}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardMotionReveal>
                )}
              </div>
            </section>
          );
        }

        if (sectionKey === 'gallery') {
          return wrapInteractive(
            <section
              className={`${sectionPadClass} ${customDesign?.customBgColor ? '' : tokens.sectionAltBg}`}
            >
              <div className="mx-auto max-w-5xl">
                <StyleSectionHeader
                  visualStyle={visualStyle}
                  tokens={tokens}
                  eyebrow="Khoảnh Khắc Hạnh Phúc"
                  title={isBirthday ? 'Khoảnh Khắc Đáng Nhớ' : 'Album Ảnh Cưới'}
                  subtitle="Chạm vào từng bức ảnh để xem kích thước đầy đủ"
                  isMobileFrame={isMobileFrame}
                  customAccentColor={customDesign?.customAccentColor}
                  sectionIndex="03"
                />

                {/* VIP EXCLUSIVE PRE-WEDDING CINEMA VIDEO EMBED */}
                {safeVipVideoEmbed && (
                  <CardMotionReveal
                    preset={resolvedAnimPreset}
                    role="flip-up"
                    bidirectional={enableBidirectionalScroll}
                    replayNonce={animationReplayNonce}
                  >
                    <div className="mx-auto mt-7 max-w-3xl overflow-hidden rounded-3xl border-2 border-[#C5A059]/65 bg-[#0D111C] p-2 shadow-2xl">
                    <div className="mb-2 flex items-center justify-between px-2 pt-1 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F2D68A]">
                      <span className="inline-flex items-center gap-1.5">
                        <Crown className="h-3 w-3" />
                        <span>{isBirthday ? 'Video Kỷ Niệm Sinh Nhật VIP' : 'Phim Pre-Wedding Độc Bản VIP'}</span>
                      </span>
                      <span className="text-white/60">VIDEO KỶ NIỆM</span>
                    </div>
                    <div className="aspect-video w-full overflow-hidden rounded-2xl bg-black">
                      <iframe
                        src={safeVipVideoEmbed}
                        title="Video kỷ niệm VIP"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="strict-origin-when-cross-origin"
                        className="h-full w-full border-0"
                      />
                    </div>
                    </div>
                  </CardMotionReveal>
                )}

                <CardMotionReveal
                  preset={resolvedAnimPreset}
                  role="gallery-item"
                  bidirectional={enableBidirectionalScroll}
                  replayNonce={animationReplayNonce}
                >
                  <WeddingGalleryCarousel
                    gallery={card.gallery}
                    focalPoints={card.customDesign?.galleryImageFocalPoints}
                    coverLayout={resolvedCoverLayout}
                    galleryStyleOverride={card.customDesign?.galleryStyle}
                    galleryPhotoShapeOverride={card.customDesign?.galleryPhotoShape}
                    galleryTransitionOverride={card.customDesign?.galleryTransition}
                    tokens={tokens}
                    isPreview={isPreview}
                    isMobileFrame={useCompactGrid}
                    isBirthday={isBirthday}
                    pauseAutoPlay={lightboxIndex !== null || !isEnvelopeOpen}
                    onSelectPhoto={(idx) => {
                      if (isPreview && onSelectImageAsset) {
                        onSelectImageAsset(`gallery:${idx}`);
                        return;
                      }
                      setLightboxIndex(idx);
                    }}
                  />
                </CardMotionReveal>
              </div>
            </section>
          );
        }

        if (sectionKey === 'rsvp') {
          return wrapInteractive(
            <section className={sectionPadClass}>
              <div className="mx-auto max-w-xl">
                <StyleSectionHeader
                  visualStyle={visualStyle}
                  tokens={tokens}
                  eyebrow={isBirthday ? 'Phản Hồi & Chúc Mừng' : 'Phản Hồi & Lời Chúc'}
                  title={isBirthday ? 'Tham Dự & Lời Chúc' : 'Xác Nhận & Chúc Phúc'}
                  isMobileFrame={isMobileFrame}
                  customAccentColor={customDesign?.customAccentColor}
                  sectionIndex="05"
                />

                {/* Compact 2-Tab Switcher (Saves 55%+ vertical length on mobile & desktop!) */}
                <div
                  className={`mx-auto mt-3.5 grid max-w-sm grid-cols-2 gap-1.5 rounded-full border p-1 ${
                    isPurePaperSheet
                      ? `${tokens.cardBorder} bg-transparent`
                      : tokens.isDark
                        ? 'border-white/15 bg-white/8'
                        : 'border-[#DFD2BE] bg-white/75'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setRsvpWishTab('rsvp')}
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                      rsvpWishTab === 'rsvp'
                        ? `${tokens.accentBg} ${tokens.buttonTextOnAccent} shadow-xs`
                        : `${tokens.mutedColor} hover:opacity-100`
                    }`}
                  >
                    <Users className="h-3.5 w-3.5 shrink-0" />
                    <span>Xác nhận dự tiệc</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setRsvpWishTab('wishes')}
                    className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold transition ${
                      rsvpWishTab === 'wishes'
                        ? `${tokens.accentBg} ${tokens.buttonTextOnAccent} shadow-xs`
                        : `${tokens.mutedColor} hover:opacity-100`
                    }`}
                  >
                    <MessageCircleHeart className="h-3.5 w-3.5 shrink-0" />
                    <span>Lời chúc ({wishes.length})</span>
                  </button>
                </div>

                <div
                  className={`mt-4 min-w-0 ${
                    isSeamlessMonolith
                      ? 'border-0 bg-transparent px-1 py-1 shadow-none sm:px-2'
                      : `${styleTokens.cardRadiusClass} border ${tokens.cardBorder} ${tokens.cardBg} ${cardPadClass} shadow-sm`
                  }`}
                >
                  {rsvpWishTab === 'rsvp' ? (
                    <div>
                      {rsvpToast && (
                        <div className="mb-3 flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{rsvpToast}</span>
                        </div>
                      )}
                      {rsvpError && (
                        <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs text-rose-700">
                          {rsvpError}
                        </div>
                      )}

                      <form onSubmit={handleSubmitRsvp} className="space-y-2.5">
                        <div className={`grid ${formTwoColClass} gap-2.5`}>
                          <input
                            type="text"
                            required
                            value={rsvpName}
                            onChange={(e) => setRsvpName(e.target.value)}
                            placeholder="Họ và tên khách mời *"
                            className={fieldClass}
                          />
                          <input
                            type="tel"
                            value={rsvpPhone}
                            onChange={(e) => setRsvpPhone(e.target.value)}
                            placeholder="Số điện thoại / Zalo"
                            className={fieldClass}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setRsvpStatus('attending')}
                            className={`cursor-pointer rounded-xl border px-2 py-2 text-center text-xs font-semibold transition ${
                              rsvpStatus === 'attending'
                                ? `${tokens.accentBg} border-transparent ${tokens.buttonTextOnAccent} shadow-xs`
                                : `${tokens.inputBorder} ${tokens.inputBg} ${tokens.mutedColor} hover:border-[#C5A059]`
                            }`}
                          >
                            ✓ Sẽ tham dự
                          </button>
                          <button
                            type="button"
                            onClick={() => setRsvpStatus('declined')}
                            className={`cursor-pointer rounded-xl border px-2 py-2 text-center text-xs font-semibold transition ${
                              rsvpStatus === 'declined'
                                ? 'border-[#1F1F1F] bg-[#1F1F1F] text-white shadow-xs'
                                : `${tokens.inputBorder} ${tokens.inputBg} ${tokens.mutedColor} hover:border-[#C5A059]`
                            }`}
                          >
                            Rất tiếc bận việc
                          </button>
                        </div>

                        <div
                          className={`grid items-center gap-2 ${
                            useCompactGrid ? 'grid-cols-1 sm:grid-cols-[114px_minmax(0,1fr)]' : 'grid-cols-[114px_minmax(0,1fr)]'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={rsvpStatus === 'declined' || (Number(rsvpGuests) || 1) <= 1}
                              onClick={() =>
                                setRsvpGuests(String(Math.max(1, (Number(rsvpGuests) || 1) - 1)))
                              }
                              aria-label="Giảm số người"
                              className={`flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border ${tokens.inputBorder} ${tokens.inputBg} text-sm font-bold ${tokens.inputText} disabled:opacity-45`}
                            >
                              −
                            </button>
                            <input
                              type="number"
                              inputMode="numeric"
                              min={1}
                              max={50}
                              value={rsvpGuests}
                              disabled={rsvpStatus === 'declined'}
                              onChange={(e) => {
                                const raw = e.target.value;
                                if (raw === '') {
                                  setRsvpGuests('');
                                  return;
                                }
                                const num = Math.floor(Number(raw));
                                if (!Number.isNaN(num)) {
                                  setRsvpGuests(String(Math.max(1, Math.min(50, num))));
                                }
                              }}
                              onBlur={() => {
                                const num = Math.floor(Number(rsvpGuests) || 1);
                                setRsvpGuests(String(Math.max(1, Math.min(50, num))));
                              }}
                              aria-label="Số người tham dự"
                              className={`${fieldClass} h-9 px-1 text-center font-semibold tabular-nums disabled:opacity-50`}
                            />
                            <button
                              type="button"
                              disabled={rsvpStatus === 'declined' || (Number(rsvpGuests) || 1) >= 50}
                              onClick={() =>
                                setRsvpGuests(String(Math.min(50, (Number(rsvpGuests) || 1) + 1)))
                              }
                              aria-label="Tăng số người"
                              className={`flex h-9 w-8 shrink-0 cursor-pointer items-center justify-center rounded-lg border ${tokens.inputBorder} ${tokens.inputBg} text-sm font-bold ${tokens.inputText} disabled:opacity-45`}
                            >
                              +
                            </button>
                          </div>

                          <select
                            value={rsvpSide}
                            onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                            className={`${fieldClass} h-9`}
                          >
                            <option value="groom">
                              {isBirthday ? 'Bạn bè / Đồng nghiệp' : 'Khách Nhà Trai'}
                            </option>
                            <option value="bride">
                              {isBirthday ? 'Gia đình / Người thân' : 'Khách Nhà Gái'}
                            </option>
                          </select>
                        </div>

                        <input
                          type="text"
                          value={rsvpNote}
                          onChange={(e) => setRsvpNote(e.target.value)}
                          placeholder={
                            isBirthday
                              ? `Ghi chú gửi ${card.groom.shortName} (tuỳ chọn)...`
                              : 'Ghi chú thêm: ăn chay, đi cùng gia đình... (tuỳ chọn)'
                          }
                          className={fieldClass}
                        />

                        <button
                          type="submit"
                          disabled={rsvpSubmitting}
                          style={
                            customDesign?.customAccentColor
                              ? { backgroundColor: customDesign.customAccentColor, color: '#FFFFFF' }
                              : undefined
                          }
                          className={`luxury-shimmer-surface inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full ${tokens.accentBg} ${tokens.accentBgHover} py-2.5 text-xs font-semibold sm:text-sm ${tokens.buttonTextOnAccent} shadow-sm transition disabled:opacity-60`}
                        >
                          <Send className="h-3.5 w-3.5 shrink-0" />
                          <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi Xác Nhận Tham Dự'}</span>
                        </button>
                      </form>
                    </div>
                  ) : (
                    <div>
                      {wishToast && (
                        <div className="mb-3 flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 text-xs text-emerald-800">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                          <span>{wishToast}</span>
                        </div>
                      )}
                      {wishError && (
                        <div className="mb-3 rounded-xl border border-rose-200 bg-rose-50 p-2.5 text-xs font-medium text-rose-700">
                          {wishError}
                        </div>
                      )}

                      <form onSubmit={handleSubmitWish} className="space-y-2.5">
                        <div className={`grid ${formTwoColClass} gap-2.5`}>
                          <input
                            type="text"
                            required
                            maxLength={80}
                            value={wishAuthor}
                            onChange={(e) => setWishAuthor(e.target.value)}
                            placeholder="Tên của bạn *"
                            className={fieldClass}
                          />
                          <input
                            type="text"
                            maxLength={60}
                            value={wishRelation}
                            onChange={(e) => setWishRelation(e.target.value)}
                            placeholder="Mối quan hệ (vd: Bạn đại học)"
                            className={fieldClass}
                          />
                        </div>
                        <textarea
                          rows={2}
                          required
                          maxLength={600}
                          value={wishMessage}
                          onChange={(e) => setWishMessage(e.target.value)}
                          placeholder={
                            isBirthday
                              ? `Viết lời chúc sinh nhật gửi tới ${card.groom.shortName}...`
                              : `Viết lời chúc hạnh phúc gửi ${card.groom.shortName} & ${card.bride.shortName}...`
                          }
                          className={`${fieldClass} resize-none`}
                        />
                        <button
                          type="submit"
                          disabled={wishSubmitting}
                          className={`inline-flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-xs font-semibold transition disabled:opacity-60 ${
                            tokens.isDark
                              ? 'bg-[#C5A059] text-[#121824] hover:bg-[#D5B26E]'
                              : 'bg-[#1F1F1F] text-white hover:bg-[#333333]'
                          }`}
                        >
                          <Heart className="h-3.5 w-3.5" />
                          <span>
                            {wishSubmitting
                              ? 'Đang gửi...'
                              : isBirthday
                                ? 'Gửi Lời Chúc Sinh Nhật'
                                : 'Gửi Lời Chúc Phúc'}
                          </span>
                        </button>
                      </form>

                      {wishes.length > 0 && (
                        <div className="mt-4 max-h-52 space-y-2 overflow-y-auto pr-1">
                          <AnimatePresence initial={false}>
                            {wishes.map((wish) => {
                              const isNewest = wish.id === latestWishId;
                              return (
                                <motion.div
                                  key={wish.id}
                                  layout
                                  initial={{ opacity: 0, y: -10 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  exit={{ opacity: 0 }}
                                  transition={{ duration: 0.3 }}
                                  className={
                                    isPurePaperSheet
                                      ? `border-b ${
                                          isNewest ? tokens.accentBorder : tokens.cardBorder
                                        } bg-transparent px-0 py-2`
                                      : `rounded-xl border ${
                                          isNewest
                                            ? 'border-[#C5A059] ring-1 ring-[#C5A059]/30'
                                            : tokens.cardBorder
                                        } ${tokens.wishItemBg} px-3 py-2`
                                  }
                                >
                                  <div className="flex flex-wrap items-center justify-between gap-1">
                                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold ${tokens.headingColor}`}>
                                      <span>{wish.authorName}</span>
                                      {isNewest && (
                                        <span className="rounded-full bg-[#C5A059]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#9A7432]">
                                          Mới ✨
                                        </span>
                                      )}
                                    </span>
                                    <span className={`text-[10px] ${tokens.mutedColor}`}>
                                      {wish.relationship} • {formatRelativeDateVi(wish.createdAt)}
                                    </span>
                                  </div>
                                  <p className={`mt-1 text-xs leading-snug ${tokens.bodyColor}`}>
                                    “{wish.message}”
                                  </p>
                                </motion.div>
                              );
                            })}
                          </AnimatePresence>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        }

        if (sectionKey === 'gift') {
          return wrapInteractive(
            <CardMotionReveal
              preset={resolvedAnimPreset}
              role="fade-blur"
              bidirectional={false}
              replayNonce={animationReplayNonce}
            >
              <CardGiftBanner
                card={card}
                coverLayout={resolvedCoverLayout}
                tokens={tokens}
                visualStyle={visualStyle}
                styleSurfaceClass={styleSurfaceClass}
                stickerPack={stickerPack}
                isBirthday={isBirthday}
                isMobileFrame={useCompactGrid}
                sectionPadClass={sectionPadClass}
                onOpenGift={() => setIsGiftModalOpen(true)}
              />
            </CardMotionReveal>
          );
        }

        return null;
      })}

      {/* FOOTER (Rendered directly without vertical translateY reveal so desktop scrollHeight never oscillates at page bottom) */}
      <footer
        data-card-section="footer"
        style={
          seamlessSheet
            ? {
                borderColor: seamlessSheet.softBorderHex,
                color: seamlessSheet.footerTextHex,
              }
            : undefined
        }
        className={`relative z-10 border-t px-4 pt-8 text-center ${
          isIllustratedFrame ? 'pb-4' : isPreview ? 'pb-12' : 'pb-20 sm:pb-10'
        } ${
          seamlessSheet
            ? 'bg-transparent'
            : tokens.isDark
              ? 'border-white/12 bg-gradient-to-t from-[#090C14]/75 via-[#090C14]/42 to-transparent text-[#FAF5EC]'
              : 'border-[#C5A059]/20 bg-gradient-to-t from-[#1E1915]/68 via-[#1E1915]/36 to-transparent text-[#FAF5EC]'
        }`}
      >
        <KineticTextBlock role="hero-name" delay={0.08}>
          <p
            style={seamlessSheet ? { color: seamlessSheet.footerAccentHex } : undefined}
            className="font-serif text-xl italic"
          >
            {isBirthday
              ? `Happy Birthday ${card.groom.shortName}`
              : `${card.groom.shortName} & ${card.bride.shortName}`}
          </p>
        </KineticTextBlock>
        <p className="mt-1 text-xs opacity-75">
          {isBirthday
            ? 'Cảm ơn sự hiện diện và những lời chúc sinh nhật ấm áp từ bạn!'
            : 'Cảm ơn sự hiện diện và lời chúc phúc của Quý khách!'}
        </p>
        {!(isVipCard && card.hideBranding) && (
          <div
            style={
              seamlessSheet
                ? {
                    borderColor: seamlessSheet.softBorderHex,
                    backgroundColor: seamlessSheet.softSurfaceBg,
                  }
                : undefined
            }
            className={`mt-5 inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-[11px] opacity-90 ${
              seamlessSheet ? '' : 'border-white/15 bg-white/5'
            }`}
          >
            <span>
              {isVipCard ? 'Thiệp điện tử thiết kế tại' : 'Thiệp điện tử miễn phí tạo bởi'}
            </span>
            <Link
              to="/"
              style={seamlessSheet ? { color: seamlessSheet.footerAccentHex } : undefined}
              className={`font-semibold underline-offset-2 hover:underline ${
                seamlessSheet ? '' : 'text-[#E8CFA0]'
              }`}
            >
              Thiệp 2T
            </Link>
          </div>
        )}
      </footer>
      </div>
      </div>

      {/* UNIVERSAL DIRECT CLICK-TO-EDIT LAYER (Click ANY text across the entire card to edit, drag, resize, rotate & format!) */}
      <UniversalTextEditLayer
        rootRef={rootRef}
        controls={
          isEnvelopeOpen ? resolvedSubControls : { ...resolvedSubControls, enabled: false }
        }
        syncKey={autoTextSyncKey}
      />

      {/* FULL-CARD FREE-DRAG LAYER (Icons, Stickers, Photos & Text Sentences anywhere on the invitation!) */}
      <CanvasElementsLayer
        elements={(card.customDesign?.canvasElements || []).filter((el) => el.scope === 'card')}
        interactive={Boolean(canvasOverlay?.interactive)}
        instantTouchDrag={Boolean(canvasOverlay?.instantTouchDrag)}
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

      {/* Official Spotify Embed Mini-Player Dock (only when Spotify link is configured) */}
      <OfficialSpotifyDock
        spotifyTrackId={resolvedSpotifyTrackId}
        trackTitle={card.music.trackTitle}
        visible={Boolean(card.music.enabled && resolvedSpotifyTrackId && isEnvelopeOpen)}
        contained={isPreview}
      />

      {/* Digital Gift Modal (lazy-loaded on click) */}
      <Suspense fallback={null}>
        {isGiftModalOpen && (
          <DigitalGiftModal
            isOpen={isGiftModalOpen}
            onClose={() => setIsGiftModalOpen(false)}
            bankGroom={card.bankGroom}
            bankBride={card.bankBride}
            groomShortName={card.groom.shortName}
            brideShortName={card.bride.shortName}
            themeId={card.themeId}
            isBirthday={isBirthday}
          />
        )}
      </Suspense>

      {/* Photo Lightbox with Mobile Touch Swipe & Indicator Dots */}
      <AnimatePresence>
        {lightboxIndex !== null && card.gallery[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/92 p-4"
            onClick={() => setLightboxIndex(null)}
            onTouchStart={(e) => {
              lightboxTouchStartXRef.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              const startX = lightboxTouchStartXRef.current;
              lightboxTouchStartXRef.current = null;
              const endX = e.changedTouches[0]?.clientX;
              if (startX === null || endX === undefined || card.gallery.length < 2) return;
              const delta = endX - startX;
              if (Math.abs(delta) < 42) return;
              if (delta < 0) {
                setLightboxIndex((lightboxIndex + 1) % card.gallery.length);
              } else {
                setLightboxIndex(
                  (lightboxIndex - 1 + card.gallery.length) % card.gallery.length
                );
              }
            }}
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              className="absolute right-4 top-4 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:scale-95"
              aria-label="Đóng xem ảnh"
            >
              <X className="h-5 w-5" />
            </button>

            {card.gallery.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex(
                    (lightboxIndex - 1 + card.gallery.length) % card.gallery.length
                  );
                }}
                className="absolute left-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:scale-95 sm:left-6"
                aria-label="Ảnh trước"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <motion.img
              key={card.gallery[lightboxIndex]}
              initial={{ scale: 0.94, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              src={card.gallery[lightboxIndex]}
              alt={`Ảnh kỷ niệm ${lightboxIndex + 1}`}
              onClick={(e) => e.stopPropagation()}
              className="wedding-photo-vivid max-h-[80vh] max-w-[92vw] select-none rounded-2xl object-contain shadow-2xl"
            />

            {card.gallery.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((lightboxIndex + 1) % card.gallery.length);
                }}
                className="absolute right-3 z-10 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25 active:scale-95 sm:right-6"
                aria-label="Ảnh tiếp theo"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              className="absolute bottom-5 flex flex-col items-center gap-2"
            >
              {card.gallery.length > 1 && card.gallery.length <= 12 && (
                <div className="flex items-center gap-1.5">
                  {card.gallery.map((_, dotIdx) => (
                    <button
                      key={`lb-dot-${dotIdx}`}
                      type="button"
                      onClick={() => setLightboxIndex(dotIdx)}
                      aria-label={`Xem ảnh ${dotIdx + 1}`}
                      className={`h-2 cursor-pointer rounded-full transition-all ${
                        dotIdx === lightboxIndex
                          ? 'w-5 bg-[#E8CFA0]'
                          : 'w-2 bg-white/40 hover:bg-white/70'
                      }`}
                    />
                  ))}
                </div>
              )}
              <div className="rounded-full bg-white/15 px-4 py-1 text-[11px] font-medium text-white/95">
                {lightboxIndex + 1} / {card.gallery.length}
                {card.gallery.length > 1 && (
                  <span className="ml-1.5 text-white/70 sm:hidden">• Vuốt trái/phải</span>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </CardTextMotionProvider>
      </CardAutoScrollProvider>
      </CardMotionPerformanceProvider>
      </CardScrollRootProvider>
    </div>
  );
});

export const WeddingCardView: React.FC<WeddingCardViewProps> = React.memo((rawProps) => {
  const syncedCard = React.useMemo(() => reconcileCardData(rawProps.card), [rawProps.card]);
  const props = syncedCard === rawProps.card ? rawProps : { ...rawProps, card: syncedCard };

  const matchedCatalogItem = FULL_TEMPLATE_CATALOG.find(
    (tpl) =>
      tpl.name === props.card.templateName || tpl.slug === props.card.slug
  );
  const resolvedLayout =
    props.card.customDesign?.coverLayout || matchedCatalogItem?.coverLayout;

  if (
    resolvedLayout === 'vn-nhung-do-hop-nhan-3d' ||
    props.card.templateName === 'Hộp Nhẫn Nhung Đỏ — Sculptural Dark Velvet'
  ) {
    return <SculpturalDarkVelvetView {...props} />;
  }

  if (
    resolvedLayout === 'vn-vuon-hong-nang-mai' ||
    props.card.templateName === 'Vườn Hồng Nắng Mai — Sunlit Garden Gazebo'
  ) {
    return <SunlitGardenGazeboView {...props} />;
  }

  if (
    resolvedLayout === 'vn-thach-anh-ngoc-trai-cam-thach' ||
    props.card.templateName === 'Thạch Anh & Ngọc Trai — Cẩm Thạch Liền Khối'
  ) {
    return <QuartzAgatePearlCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-to-duyen-xanh-hoa-rum-lua' ||
    props.card.templateName === 'Tơ Duyên Xanh — Lụa Ngọc Bích & Hoa Rum Trắng'
  ) {
    return <ToDuyenXanhCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-o-liu-nhung-do-italian-old-money' ||
    props.card.templateName === 'Hương Lụa Ô-Liu & Dấu Sáp Đỏ Rượu — Italian Old Money'
  ) {
    return <ItalianOliveVelvetCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-so-tay-ve-tay-lets-get-married' ||
    props.card.templateName === "Let's Get Married — Sổ Tay Nét Vẽ Tay & Phong Bì Cotton"
  ) {
    return <SketchbookLoveCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-lua-nang-nhan-kim-cuong' ||
    props.card.templateName === 'Lụa Nắng — Nhẫn Kim Cương Du Hành'
  ) {
    return <LuaNangRingCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-ngoc-trai-anh-nang-save-our-date' ||
    props.card.templateName === 'Save Our Date — Giấy Ngọc Trai Ánh Nắng'
  ) {
    return <SaveOurDatePearlCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-khien-hoang-gia-tua-rua-lua' ||
    props.card.templateName === 'Huy Hiệu Khiên & Tua Rua Lụa — Imperial Crest'
  ) {
    return <HeraldicShieldTasselCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-kraft-day-day-we-say-yes' ||
    props.card.templateName === 'Giấy Kraft & Dây Đay — We Say Yes'
  ) {
    return <KraftTwineWeSayYesCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-hong-dao-hoa-anemone-luc-giac' ||
    props.card.templateName === 'Hồng Đào Hoa Anemone — Khung Lục Giác & Lụa Đào'
  ) {
    return <PeachAnemoneHexagonCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-hong-phan-co-dau-mau-nuoc' ||
    props.card.templateName === 'Hồng Phấn Cô Dâu Màu Nước — Khung Vòm Hoa Đào' ||
    props.card.templateName === 'Hồng Phấn Ánh Ngọc Trai — Nơ Lụa Satin & Cô Dâu Màu Nước'
  ) {
    return <BlushWatercolorBrideCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-bao-cuoi-the-wedding-post' ||
    props.card.templateName === 'The Wedding Post — Tờ Báo Cưới Cổ Điển & Bưu Thiếp'
  ) {
    return <NewspaperWeddingPostCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-no-lua-trang-co-hoa-toi-gian' ||
    props.card.templateName === 'Nơ Lụa Trắng & Hoa Cỏ Ép — Tối Giản Giấy Mỹ Thuật'
  ) {
    return <IvoryOrganzaBowCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-do-ruou-khung-da-giac-hoa-hong' ||
    props.card.templateName === 'Hoa Hồng Đỏ Rượu — Khung Đa Giác Vàng Hồng'
  ) {
    return <BurgundyPolygonFloralCardView {...props} />;
  }

  if (
    resolvedLayout === 'vn-vom-hoa-hong-dao-anh-kim' ||
    props.card.templateName === 'Vòm Hoa Hồng Đào — Ánh Kim Mộng Mơ' ||
    props.card.templateName === 'Ngọc Bích Sương Mai — Vòm Hoa Hồng Đào' ||
    props.card.templateName === 'Sương Mai Cẩm Tú Cầu — Porcelain Couture'
  ) {
    return <PeachRoseGoldArchView {...props} />;
  }

  const bespokeId = resolveBespokeTemplateId(props.card);
  if (bespokeId) {
    return (
      <BespokeCardRenderer
        bespokeId={bespokeId}
        card={props.card}
        isPreview={props.isPreview}
        isMobileFrame={props.isMobileFrame}
        envelopeOpenExternal={props.envelopeOpenExternal}
        onEnvelopeOpenChange={props.onEnvelopeOpenChange}
        guestName={props.guestName}
        animationReplayNonce={props.animationReplayNonce}
        scrollContainerRef={props.scrollContainerRef}
      />
    );
  }

  return <StandardWeddingCardView {...props} />;
});
