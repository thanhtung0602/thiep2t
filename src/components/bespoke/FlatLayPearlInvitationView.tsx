import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Camera,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Loader2,
  MapPin,
  MessageCircleHeart,
  Music,
  Send,
  VolumeX,
  X,
} from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { useCardAutoScroll } from '../../hooks/useCardAutoScroll';
import {
  FlatLayInfoBlock,
  FlatLayPearlBespokeData,
  WeddingCardData,
  WeddingTimelineItem,
} from '../../types/wedding';
import {
  DEFAULT_FLATLAY_TIMELINE,
  resolveFlatLayPearlData,
} from '../../utils/bespokeTemplates';
import { sanitizeExternalUrl } from '../../utils/slugify';
import { isCatalogDemoCard, shouldShowWatermark } from '../../utils/vipRules';
import { ensureCardFontLoaded, resolveCardFontCss } from '../../utils/fontCatalog';
import { musicPlayer } from '../../utils/musicPlayer';
import { resolveMusicPlaybackSpec } from '../../utils/officialMusicEmbed';
import { SmartFittedImage } from '../../utils/smartImageFraming';
import { OfficialSpotifyDock } from '../OfficialSpotifyDock';
import { CompactAutoScrollButton } from '../CompactAutoScrollButton';
import { BespokeDraggableItem, BespokeLayerControls } from './BespokeDraggableItem';
import {
  FloralEnvelopeLinerPattern,
  GoldSilkTassel,
  IvorySilkRibbonDivider,
  IvorySilkRibbonVertical,
  PearlWaxSeal,
  VintageWeddingCarOverhead,
  WhiteJasmineSprig,
} from '../FlatLayStationeryProps';

const DigitalGiftModal = lazy(() =>
  import('../DigitalGiftModal').then((m) => ({ default: m.DigitalGiftModal }))
);

export type FlatLaySectionFocusId =
  | 'envelope'
  | 'hero'
  | 'story'
  | 'rsvp'
  | 'countdown'
  | 'timeline'
  | 'info'
  | 'venue'
  | 'gifts';

export interface FlatLayPearlInvitationViewProps {
  card: WeddingCardData;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  envelopeOpenExternal?: boolean;
  onEnvelopeOpenChange?: (open: boolean) => void;
  guestName?: string;
  animationReplayNonce?: number;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  activeEditSection?: FlatLaySectionFocusId | null;
  onSelectEditSection?: (section: FlatLaySectionFocusId) => void;
  layerControls?: BespokeLayerControls;
  // Direct tap-to-edit callbacks (active in BespokeStudioEditor)
  onInlinePatchBespoke?: (patch: Partial<FlatLayPearlBespokeData>) => void;
  onInlinePatchCouple?: (patch: { groomName?: string; brideName?: string }) => void;
  onInlinePatchStory?: (text: string) => void;
  onInlinePatchTimeline?: (idx: number, patch: Partial<WeddingTimelineItem>) => void;
  onInlinePatchCircleBlock?: (idx: number, patch: Partial<FlatLayInfoBlock>) => void;
  onDirectUploadPhoto?: (
    slot: 'envelopePolaroidUrl' | 'polaroidTopUrl' | 'polaroidBottomUrl',
    file: File
  ) => void;
  uploadingPhotoSlot?: string | null;
}

const SCRIPT_FONT = 'var(--fl-script-font, "Alex Brush", "Great Vibes", "Dancing Script", cursive)';
const SANS_FONT = 'var(--fl-body-font, "Montserrat", "Be Vietnam Pro", system-ui, sans-serif)';

interface CountdownParts {
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function computeCountdownParts(targetIsoDate: string): CountdownParts {
  const targetMs = Date.parse(targetIsoDate);
  const diffMs = Number.isNaN(targetMs) ? 0 : Math.max(0, targetMs - Date.now());
  const totalSec = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSec / 86400);
  const hours = Math.floor((totalSec % 86400) / 3600);
  const minutes = Math.floor((totalSec % 3600) / 60);
  const seconds = totalSec % 60;
  return {
    days: String(days).padStart(2, '0'),
    hours: String(hours).padStart(2, '0'),
    minutes: String(minutes).padStart(2, '0'),
    seconds: String(seconds).padStart(2, '0'),
  };
}

/**
 * Direct Tap-to-Edit Inline Text component.
 * Renders plain semantic text for guests; in Bespoke Studio turns into an instant live inline editor on click.
 */
const InlineFlatLayText: React.FC<{
  value: string;
  editable: boolean;
  onCommit?: (next: string) => void;
  onActivate?: () => void;
  multiline?: boolean;
  as?: 'p' | 'span' | 'h3';
  className?: string;
  style?: React.CSSProperties;
}> = ({
  value,
  editable,
  onCommit,
  onActivate,
  multiline = false,
  as = 'p',
  className = '',
  style,
}) => {
  const [editing, setEditing] = useState(false);
  const [localVal, setLocalVal] = useState(value);

  useEffect(() => {
    if (!editing) setLocalVal(value);
  }, [value, editing]);

  if (!editable || !onCommit) {
    const Tag = as;
    return (
      <Tag className={className} style={style}>
        {value}
      </Tag>
    );
  }

  if (editing) {
    const commitAndClose = () => {
      setEditing(false);
      if (localVal !== value) {
        onCommit(localVal);
      }
    };

    if (multiline) {
      return (
        <textarea
          autoFocus
          rows={Math.max(2, Math.min(7, localVal.split('\n').length + 1))}
          value={localVal}
          onChange={(e) => {
            setLocalVal(e.target.value);
            onCommit(e.target.value);
          }}
          onClick={(e) => e.stopPropagation()}
          onBlur={commitAndClose}
          onKeyDown={(e) => {
            if (e.key === 'Escape') commitAndClose();
          }}
          style={style}
          className={`w-full resize-none rounded-md border border-[#C5A059] bg-white/95 px-1.5 py-0.5 text-center outline-none shadow-sm ${className}`}
        />
      );
    }

    return (
      <input
        type="text"
        autoFocus
        value={localVal}
        onChange={(e) => {
          setLocalVal(e.target.value);
          onCommit(e.target.value);
        }}
        onClick={(e) => e.stopPropagation()}
        onBlur={commitAndClose}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === 'Escape') {
            e.preventDefault();
            commitAndClose();
          }
        }}
        style={style}
        className={`w-full min-w-[60px] rounded-md border border-[#C5A059] bg-white/95 px-1.5 py-0 text-center outline-none shadow-sm ${className}`}
      />
    );
  }

  const Tag = as;
  return (
    <Tag
      title="Chạm để sửa chữ trực tiếp"
      onClick={(e) => {
        e.stopPropagation();
        onActivate?.();
        setEditing(true);
      }}
      style={style}
      className={`cursor-text rounded px-1 -mx-1 transition hover:bg-[#C5A059]/10 hover:outline hover:outline-1 hover:outline-dashed hover:outline-[#C5A059] ${className}`}
    >
      {value || 'Chạm để nhập...'}
    </Tag>
  );
};

/**
 * Signature Focus-Pull Blur-to-Sharp scroll reveal matching the video's gentle editorial focus pulls.
 */
const FocusBlurReveal: React.FC<{
  children: React.ReactNode;
  className?: string;
  delay?: number;
  scrollRoot?: React.RefObject<HTMLDivElement | null>;
}> = ({ children, className = '', delay = 0, scrollRoot }) => {
  const reducedMotion = useReducedMotion();
  if (reducedMotion) {
    return <div className={className}>{children}</div>;
  }
  return (
    <motion.div
      initial={{ opacity: 0, y: 14, filter: 'blur(6px)' }}
      whileInView={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2, root: scrollRoot }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

/** Whisper-light GPU-only ivory & champagne jasmine petals drifting outward when the couture seal releases */
const COUTURE_JASMINE_PETALS: ReadonlyArray<{
  x: number;
  y: number;
  rotate: number;
  size: number;
  delay: number;
  color: string;
}> = [
  { x: -112, y: -96, rotate: -48, size: 12, delay: 0.04, color: '#FFFDF8' },
  { x: 108, y: -88, rotate: 52, size: 11, delay: 0.08, color: '#F6EDE0' },
  { x: -136, y: -18, rotate: -74, size: 10, delay: 0.12, color: '#F1E3CC' },
  { x: 138, y: -24, rotate: 68, size: 11, delay: 0.1, color: '#FFFDF9' },
  { x: -86, y: -132, rotate: -24, size: 9, delay: 0.16, color: '#EAE0CE' },
  { x: 82, y: -138, rotate: 34, size: 10, delay: 0.14, color: '#FAF3E7' },
  { x: -96, y: 66, rotate: -110, size: 9, delay: 0.18, color: '#F4E8D4' },
  { x: 98, y: 58, rotate: 115, size: 9, delay: 0.2, color: '#FFFDF8' },
  { x: -32, y: -146, rotate: -14, size: 8, delay: 0.22, color: '#E6D6BC' },
  { x: 38, y: -142, rotate: 22, size: 8, delay: 0.24, color: '#F7EFE2' },
];

export const FlatLayPearlInvitationView: React.FC<FlatLayPearlInvitationViewProps> = ({
  card,
  isPreview = false,
  isMobileFrame = false,
  envelopeOpenExternal,
  onEnvelopeOpenChange,
  guestName,
  animationReplayNonce = 0,
  scrollContainerRef,
  activeEditSection = null,
  onSelectEditSection,
  layerControls,
  onInlinePatchBespoke,
  onInlinePatchCouple,
  onInlinePatchStory,
  onInlinePatchTimeline,
  onInlinePatchCircleBlock,
  onDirectUploadPhoto,
  uploadingPhotoSlot = null,
}) => {
  const { submitRsvp, submitWish, getWishesBySlug, syncCardFeedback } = useWedding();
  useEffect(() => {
    if (!isPreview && card.slug) {
      void syncCardFeedback(card.slug);
    }
  }, [isPreview, card.slug, syncCardFeedback]);
  const reducedMotion = useReducedMotion();
  const bespoke = useMemo(() => resolveFlatLayPearlData(card), [card]);
  const timelineItems = useMemo(
    () => (card.timeline && card.timeline.length > 0 ? card.timeline : DEFAULT_FLATLAY_TIMELINE),
    [card.timeline]
  );

  const canDirectEdit = Boolean(onInlinePatchBespoke) && !layerControls?.enabled;
  const resolvedOverrides = layerControls?.overrides || card.customDesign?.subElementOverrides || {};
  const effectiveLayerControls: BespokeLayerControls = layerControls || {
    enabled: false,
    selectedSlotId: null,
    overrides: resolvedOverrides,
    onSelect: () => {},
    onUpdate: () => {},
    onReset: () => {},
  };

  // Load any selected custom Google Fonts immediately
  const customScriptFontId = card.customDesign?.scriptFontFamily || card.customDesign?.fontFamily;
  const customBodyFontId = card.customDesign?.bodyFontFamily;
  useEffect(() => {
    ensureCardFontLoaded(customScriptFontId);
    ensureCardFontLoaded(customBodyFontId);
  }, [customScriptFontId, customBodyFontId]);

  const resolvedScriptFontCss = resolveCardFontCss(customScriptFontId);
  const resolvedBodyFontCss = resolveCardFontCss(customBodyFontId);
  const fontSizeScale = card.customDesign?.fontSizeScale ?? 1;

  // Envelope open state (controlled when Studio passes envelopeOpenExternal)
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;

  const [envelopePhase, setEnvelopePhase] = useState<
    'sealed' | 'unsealing' | 'rising' | 'dissolve' | 'open'
  >(isPreview ? 'open' : 'sealed');
  const [flapBehind, setFlapBehind] = useState(false);
  const [carDriving, setCarDriving] = useState(false);
  const carTimerRef = useRef<number | null>(null);
  const openTimersRef = useRef<number[]>([]);

  const clearOpenTimers = () => {
    openTimersRef.current.forEach((id) => window.clearTimeout(id));
    openTimersRef.current = [];
  };

  // Sync envelope phase when Studio toggles envelopeOpenExternal or when re-closed
  useEffect(() => {
    if (isOpen) {
      setEnvelopePhase('open');
    } else {
      clearOpenTimers();
      setEnvelopePhase('sealed');
      setFlapBehind(false);
    }
  }, [isOpen]);

  // Prevent accidental background wheel/touch scrolling on desktop while sealed WITHOUT toggling overflow/scrollbar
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

  // Interactive modals (RSVP + Wishes, VietQR Gifts, Polaroid Lightbox)
  const [rsvpModalOpen, setRsvpModalOpen] = useState(false);
  const [rsvpModalTab, setRsvpModalTab] = useState<'rsvp' | 'wishes'>('rsvp');
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const effectiveGuestName =
    (guestName || '').trim() ||
    (isPreview ? (card.customDesign?.vipGuestPreviewName || '').trim() : '');

  // RSVP form state
  const [rsvpGuestName, setRsvpGuestName] = useState(effectiveGuestName);
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpGuestCount, setRsvpGuestCount] = useState(1);
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);
  const [rsvpSubmitting, setRsvpSubmitting] = useState(false);
  const [rsvpError, setRsvpError] = useState<string | null>(null);
  const lastRsvpAtRef = useRef(0);

  // Guestbook wish form state
  const [wishAuthor, setWishAuthor] = useState(effectiveGuestName);
  const seededGuestRef = useRef(effectiveGuestName);
  useEffect(() => {
    if (effectiveGuestName && effectiveGuestName !== seededGuestRef.current) {
      seededGuestRef.current = effectiveGuestName;
      setRsvpGuestName((prev) => (prev.trim() ? prev : effectiveGuestName));
      setWishAuthor((prev) => (prev.trim() ? prev : effectiveGuestName));
    }
  }, [effectiveGuestName]);
  const [wishRelation, setWishRelation] = useState('Bạn bè thân thiết');
  const [wishMessage, setWishMessage] = useState('');
  const [wishSubmitted, setWishSubmitted] = useState(false);
  const [wishSubmitting, setWishSubmitting] = useState(false);
  const [wishError, setWishError] = useState<string | null>(null);
  const lastWishAtRef = useRef(0);

  // Music state
  const [musicPlaying, setMusicPlaying] = useState(false);

  // Live countdown ticker
  const [countdown, setCountdown] = useState<CountdownParts>(() =>
    computeCountdownParts(card.targetIsoDate)
  );

  useEffect(() => {
    setCountdown(computeCountdownParts(card.targetIsoDate));
    const timer = window.setInterval(() => {
      setCountdown(computeCountdownParts(card.targetIsoDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [card.targetIsoDate]);

  const musicSpec = useMemo(() => resolveMusicPlaybackSpec(card.music), [card.music]);

  useEffect(() => {
    const unsub = musicPlayer.subscribe((playing) => setMusicPlaying(playing));
    if (!isPreview && card.music.enabled && musicSpec.source === 'youtube' && musicSpec.youtubeVideoId) {
      musicPlayer.prepare(musicSpec.trackId, undefined, musicSpec.youtubeVideoId, {
        startSeconds: musicSpec.startSeconds,
        endSeconds: musicSpec.endSeconds,
      });
    }
    return () => {
      unsub();
    };
  }, [
    isPreview,
    card.music.enabled,
    musicSpec.source,
    musicSpec.trackId,
    musicSpec.youtubeVideoId,
    musicSpec.startSeconds,
    musicSpec.endSeconds,
  ]);

  // Guaranteed audio stop whenever T2T-019 unmounts
  useEffect(() => {
    return () => {
      musicPlayer.stop();
    };
  }, []);

  // Trigger replay of car drive-up animation when Studio clicks "Xem lại hiệu ứng"
  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      clearOpenTimers();
      if (isOpen && bespoke.showVintageCarTransition && !reducedMotion) {
        setCarDriving(true);
        if (carTimerRef.current) window.clearTimeout(carTimerRef.current);
        carTimerRef.current = window.setTimeout(() => setCarDriving(false), 2400);
      } else if (!isOpen) {
        setEnvelopePhase('sealed');
        setFlapBehind(false);
      }
    }
  }, [animationReplayNonce, isOpen, bespoke.showVintageCarTransition, reducedMotion]);

  useEffect(() => {
    return () => {
      if (carTimerRef.current) window.clearTimeout(carTimerRef.current);
      clearOpenTimers();
    };
  }, []);

  const setOpenState = (next: boolean) => {
    if (typeof envelopeOpenExternal !== 'boolean') {
      setInternalOpen(next);
    }
    onEnvelopeOpenChange?.(next);
  };

  const handleOpenEnvelope = () => {
    if (envelopePhase !== 'sealed' || isOpen) return;
    clearOpenTimers();

    if (!isPreview && card.music.enabled && musicSpec.source !== 'spotify') {
      // Synchronous user-gesture playback (triggers YT.Player.playVideo() immediately on iOS/Android)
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
      setEnvelopePhase('dissolve');
      const tReduced = window.setTimeout(() => {
        setEnvelopePhase('open');
        setOpenState(true);
      }, 180);
      openTimersRef.current = [tReduced];
      return;
    }

    // Beat 1: Pearl wax seal lifts with gentle champagne halo & 3D white cotton flap opens gracefully
    setEnvelopePhase('unsealing');

    // Mid-hinge (~90°): smoothly drop V-flap behind front pocket so inner keepsake glides out cleanly
    const tFlapDepth = window.setTimeout(() => {
      setFlapBehind(true);
    }, 520);

    // Beat 2: Arched cotton inner card rises softly from inside the envelope
    const tRise = window.setTimeout(() => {
      setEnvelopePhase('rising');
    }, 660);

    // Beat 3: Pure-GPU silky cross-dissolve straight onto pre-mounted Scene 1 underneath (0px jump!)
    const tDissolve = window.setTimeout(() => {
      setEnvelopePhase('dissolve');
    }, 1680);

    // Finalize silently after opacity has already reached 0
    const tDone = window.setTimeout(() => {
      setEnvelopePhase('open');
      setOpenState(true);
      if (bespoke.showVintageCarTransition && !reducedMotion) {
        setCarDriving(true);
        if (carTimerRef.current) window.clearTimeout(carTimerRef.current);
        carTimerRef.current = window.setTimeout(() => setCarDriving(false), 2150);
      }
    }, 2560);

    openTimersRef.current = [tFlapDepth, tRise, tDissolve, tDone];
  };

  const handleBackToEnvelope = () => {
    if (scrollContainerRef?.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
    } else if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
    window.setTimeout(() => {
      setCarDriving(false);
      setOpenState(false);
    }, 260);
  };

  const toggleMusic = () => {
    if (musicPlaying) {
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
    if (rsvpSubmitting || !rsvpGuestName.trim()) return;
    if (Date.now() - lastRsvpAtRef.current < 5000) {
      setRsvpError('Bạn vừa gửi xác nhận xong, vui lòng đợi vài giây nếu muốn gửi lại.');
      return;
    }
    setRsvpSubmitting(true);
    setRsvpError(null);
    try {
      await submitRsvp({
        slug: card.slug,
        guestName: rsvpGuestName.trim(),
        phone: rsvpPhone.trim(),
        status: rsvpStatus,
        guestCount: rsvpStatus === 'attending' ? Math.max(1, Math.min(50, rsvpGuestCount)) : 0,
        side: rsvpSide,
        note: rsvpNote.trim(),
      });
      lastRsvpAtRef.current = Date.now();
      setRsvpSubmitted(true);
    } catch (err) {
      setRsvpError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể gửi xác nhận lúc này. Vui lòng thử lại sau.'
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
    setWishSubmitting(true);
    setWishError(null);
    try {
      await submitWish({
        slug: card.slug,
        authorName: wishAuthor.trim(),
        relationship: wishRelation.trim() || 'Khách mời',
        message: wishMessage.trim(),
      });
      lastWishAtRef.current = Date.now();
      setWishMessage('');
      setWishSubmitted(true);
      window.setTimeout(() => setWishSubmitted(false), 2800);
    } catch (err) {
      setWishError(
        err instanceof Error && err.message
          ? err.message
          : 'Không thể gửi lời chúc lúc này. Vui lòng thử lại sau.'
      );
    } finally {
      setWishSubmitting(false);
    }
  };

  const wishes = getWishesBySlug(card.slug);

  const lightboxPhotos = useMemo(() => {
    const raw = [
      bespoke.envelopePolaroidUrl,
      bespoke.polaroidTopUrl,
      bespoke.polaroidBottomUrl,
      ...(card.gallery || []),
    ].filter(Boolean);
    return Array.from(new Set(raw));
  }, [bespoke.envelopePolaroidUrl, bespoke.polaroidTopUrl, bespoke.polaroidBottomUrl, card.gallery]);

  const openPhotoInLightbox = (url: string) => {
    const idx = lightboxPhotos.indexOf(url);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  useEffect(() => {
    if (lightboxIndex === null && !rsvpModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (lightboxIndex !== null) setLightboxIndex(null);
        else if (rsvpModalOpen) setRsvpModalOpen(false);
      } else if (lightboxIndex !== null && lightboxPhotos.length > 1) {
        if (e.key === 'ArrowRight') {
          setLightboxIndex((p) => (p === null ? 0 : (p + 1) % lightboxPhotos.length));
        } else if (e.key === 'ArrowLeft') {
          setLightboxIndex((p) =>
            p === null ? 0 : (p - 1 + lightboxPhotos.length) % lightboxPhotos.length
          );
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxIndex, rsvpModalOpen, lightboxPhotos.length]);

  const studioClickableClass = (section: FlatLaySectionFocusId) =>
    onSelectEditSection
      ? `group/edit relative transition-all ${
          activeEditSection === section
            ? 'ring-2 ring-[#C5A059] ring-offset-4 ring-offset-[#F7F5F2] rounded-2xl'
            : 'hover:ring-1 hover:ring-[#C5A059]/60 hover:ring-offset-2 hover:ring-offset-[#F7F5F2] rounded-2xl'
        }`
      : 'relative';

  const renderStudioBadge = (section: FlatLaySectionFocusId, label: string) => {
    if (!onSelectEditSection) return null;
    const isActive = activeEditSection === section;
    return (
      <span
        className={`pointer-events-none absolute right-2 top-2 z-40 rounded-full px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] shadow-sm transition ${
          isActive
            ? 'bg-[#C5A059] text-white opacity-100'
            : 'bg-white/95 text-[#6D5B3E] opacity-0 group-hover/edit:opacity-100'
        }`}
      >
        {label}
      </span>
    );
  };

  const renderPolaroidPhoto = (
    slot: 'envelopePolaroidUrl' | 'polaroidTopUrl' | 'polaroidBottomUrl',
    src: string,
    alt: string,
    layerId?: string
  ) => {
    const isUploading = uploadingPhotoSlot === slot;
    const photoOverride = layerId ? resolvedOverrides[layerId] : undefined;
    const imageAssetAttr =
      slot === 'envelopePolaroidUrl'
        ? 'hero'
        : slot === 'polaroidTopUrl'
          ? 'gallery-0'
          : 'gallery-1';
    if (onDirectUploadPhoto && !layerControls?.enabled) {
      return (
        <label
          data-image-asset={imageAssetAttr}
          onClick={(e) => {
            e.stopPropagation();
            onSelectEditSection?.('hero');
          }}
          title="Chạm trực tiếp để tải ảnh mới lên"
          className="group/photo relative block aspect-[4/3.75] w-full cursor-pointer overflow-hidden bg-[#EAE5DD]"
        >
          <SmartFittedImage src={src} alt={alt} override={photoOverride} className="h-full w-full" />
          <span className="absolute inset-0 flex items-center justify-center bg-black/28 opacity-0 transition group-hover/photo:opacity-100">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[9.5px] font-bold text-[#24211E] shadow">
              {isUploading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <Camera className="h-3 w-3 text-[#A5813E]" />
              )}
              <span>{isUploading ? 'Đang tải...' : 'Đổi ảnh'}</span>
            </span>
          </span>
          {isUploading && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/45">
              <Loader2 className="h-5 w-5 animate-spin text-white" />
            </span>
          )}
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) onDirectUploadPhoto(slot, f);
              e.target.value = '';
            }}
          />
        </label>
      );
    }

    return (
      <div
        data-image-asset={imageAssetAttr}
        className="aspect-[4/3.75] w-full overflow-hidden bg-[#EAE5DD]"
      >
        <SmartFittedImage src={src} alt={alt} override={photoOverride} className="h-full w-full" />
      </div>
    );
  };

  const { isAutoScrolling, toggleAutoScroll } = useCardAutoScroll({
    enabled: isOpen,
    isPreview,
    isPaused: Boolean(giftModalOpen || rsvpModalOpen || lightboxIndex !== null || carDriving),
    speed: card.customDesign?.autoScrollSpeed || 'gentle',
    scrollContainerRef,
    startDelayMs: bespoke.showVintageCarTransition ? 1400 : 600,
  });

  const cottonPaperStyle: React.CSSProperties & Record<string, string | number | undefined> = {
    backgroundColor: '#F7F5F2',
    backgroundImage:
      'radial-gradient(rgba(165,152,135,0.09) 0.75px, transparent 0.75px), radial-gradient(rgba(255,255,255,0.7) 0.75px, #F7F5F2 0.75px)',
    backgroundSize: '18px 18px',
    backgroundPosition: '0 0, 9px 9px',
    fontFamily: SANS_FONT,
    color: '#24211E',
    ...(resolvedScriptFontCss ? { '--fl-script-font': resolvedScriptFontCss } : {}),
    ...(resolvedBodyFontCss ? { '--fl-body-font': resolvedBodyFontCss } : {}),
    ...(fontSizeScale !== 1 ? { fontSize: `${Math.round(fontSizeScale * 100)}%` } : {}),
  };

  const isDemo = isCatalogDemoCard(card, undefined, isPreview);
  const groomName = card.groom.shortName.trim() || card.groom.fullName.trim() || (isDemo ? 'Minh Khôi' : 'Chú Rể');
  const brideName = card.bride.shortName.trim() || card.bride.fullName.trim() || (isDemo ? 'Thảo Nhi' : 'Cô Dâu');
  const isUnsealing = envelopePhase !== 'sealed';
  const isRising = envelopePhase === 'rising' || envelopePhase === 'dissolve';
  const isDissolving = envelopePhase === 'dissolve';

  return (
    <div
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? !isOpen
            ? 'h-full overflow-hidden bg-[#F7F5F2]'
            : 'min-h-full bg-[#F7F5F2]'
          : 'min-h-[100dvh] bg-[#EAE6DF] sm:px-4 sm:py-6'
      }`}
    >
      {/* Centered Flat-Lay Cotton Paper Column (ALWAYS stable natural height on desktop = 0px expansion jolt!) */}
      <div
        style={cottonPaperStyle}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? !isOpen
              ? 'h-full overflow-hidden'
              : 'min-h-full'
            : 'min-h-[100dvh] max-w-[440px] sm:min-h-[820px] sm:rounded-[28px] sm:shadow-[0_32px_90px_-24px_rgba(38,31,24,0.28)] sm:ring-1 sm:ring-white/80'
        }`}
      >
        {/* ========================================================================
            SCENE 0: VIEWPORT-LOCKED COUTURE ENVELOPE OVERLAY (ZERO DESKTOP JOLT!)
            On live desktop, locked to viewport at the EXACT top & width anchor of the card
            underneath so cross-dissolve reveals Scene 1 at 1:1 scale with 0px layout shift.
           ======================================================================== */}
        {!isOpen && (
          <div
            className={
              isMobileFrame
                ? 'absolute inset-0 z-50 h-full w-full overflow-hidden'
                : 'fixed inset-0 z-50 flex h-[100dvh] items-stretch justify-center overflow-hidden pb-[env(safe-area-inset-bottom)] sm:h-auto sm:px-4 sm:pt-6'
            }
            style={{
              pointerEvents: isUnsealing ? 'none' : 'auto',
              touchAction: 'none',
              overscrollBehavior: 'none',
            }}
          >
            <motion.section
              key="flatlay-envelope-cover"
              initial={false}
              animate={{
                opacity: isDissolving ? 0 : 1,
              }}
              transition={{
                duration: reducedMotion ? 0.16 : isDissolving ? 0.84 : 0.45,
                ease: [0.22, 1, 0.36, 1],
              }}
              style={{
                backgroundColor: '#F7F5F2',
                backgroundImage:
                  'radial-gradient(rgba(165,152,135,0.09) 0.75px, transparent 0.75px), radial-gradient(rgba(255,255,255,0.7) 0.75px, #F7F5F2 0.75px)',
                backgroundSize: '18px 18px',
                backgroundPosition: '0 0, 9px 9px',
                willChange: 'opacity',
              }}
              onClick={() => {
                if (onSelectEditSection) onSelectEditSection('envelope');
              }}
              className={`relative flex h-full w-full flex-col items-center justify-center gap-2.5 overflow-hidden px-5 pb-4 pt-12 text-center sm:gap-3.5 sm:pt-8 ${
                isMobileFrame
                  ? ''
                  : 'max-w-[440px] sm:rounded-t-[28px] sm:shadow-[0_32px_90px_-24px_rgba(38,31,24,0.28)] sm:ring-1 sm:ring-white/80'
              }`}
            >
              {renderStudioBadge('envelope', 'Chạm chữ để sửa')}

              {/* Soft Warm Champagne Ambient Halo Blooming on Unseal (pure GPU scale + opacity) */}
              <motion.div
                aria-hidden="true"
                initial={false}
                animate={{
                  opacity: isRising ? 0.82 : isUnsealing ? 0.56 : 0,
                  scale: isRising ? 1.24 : isUnsealing ? 0.96 : 0.62,
                }}
                transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                style={{
                  left: '50%',
                  top: '54%',
                  width: '340px',
                  height: '340px',
                  x: '-50%',
                  y: '-50%',
                  background:
                    'radial-gradient(circle, rgba(255,251,242,0.88) 0%, rgba(232,213,178,0.26) 44%, transparent 72%)',
                  willChange: 'transform, opacity',
                }}
                className="pointer-events-none absolute z-[2] rounded-full"
              />

              {/* Top Editorial Copy (Gently softens upward when unsealing) */}
              <motion.div
                initial={false}
                animate={{
                  opacity: isRising ? 0.15 : isUnsealing ? 0.55 : 1,
                  y: isRising ? -16 : isUnsealing ? -6 : 0,
                }}
                transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform, opacity' }}
                className="relative z-10 flex flex-col items-center gap-2 sm:gap-2.5"
              >
                {effectiveGuestName && (
                  <p className="rounded-full border border-[#DFD8CC] bg-white/75 px-3 py-0.5 text-[9.5px] font-medium uppercase tracking-[0.2em] text-[#6B6257]">
                    Kính gửi: {effectiveGuestName}
                  </p>
                )}

                {/* Top Minimalist Eyebrow (Inline Editable in Studio) */}
                <InlineFlatLayText
                  value={bespoke.envelopeIntroText}
                  editable={canDirectEdit}
                  onActivate={() => onSelectEditSection?.('envelope')}
                  onCommit={(v) => onInlinePatchBespoke?.({ envelopeIntroText: v })}
                  className="max-w-[320px] text-[9.5px] font-normal uppercase tracking-[0.24em] text-[#2B2723] sm:text-[10.5px]"
                />

                {/* Stacked 3-Line Editorial Calligraphy Couple Names (Fluid vh sizing so zero overflow!) */}
                <div className="flex flex-col items-center leading-[1.3] text-[#1E1C1A]">
                  <InlineFlatLayText
                    as="span"
                    value={groomName}
                    editable={Boolean(onInlinePatchCouple)}
                    onActivate={() => onSelectEditSection?.('envelope')}
                    onCommit={(v) => onInlinePatchCouple?.({ groomName: v })}
                    style={{ fontFamily: SCRIPT_FONT, fontSize: 'clamp(32px, 5.8vh, 48px)' }}
                    className="font-normal"
                  />
                  <InlineFlatLayText
                    as="span"
                    value={bespoke.connectorWord}
                    editable={canDirectEdit}
                    onActivate={() => onSelectEditSection?.('envelope')}
                    onCommit={(v) => onInlinePatchBespoke?.({ connectorWord: v })}
                    style={{ fontFamily: SCRIPT_FONT, fontSize: 'clamp(20px, 3.2vh, 28px)' }}
                    className="-my-0.5 font-normal text-[#38332E]"
                  />
                  <InlineFlatLayText
                    as="span"
                    value={brideName}
                    editable={Boolean(onInlinePatchCouple)}
                    onActivate={() => onSelectEditSection?.('envelope')}
                    onCommit={(v) => onInlinePatchCouple?.({ brideName: v })}
                    style={{ fontFamily: SCRIPT_FONT, fontSize: 'clamp(32px, 5.8vh, 48px)' }}
                    className="font-normal"
                  />
                </div>
              </motion.div>

              {/* 3D White Cotton Couture Envelope with True Flap Hinge + Rising Arched Keepsake Card */}
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEnvelope();
                }}
                whileHover={reducedMotion || isUnsealing ? undefined : { scale: 1.015 }}
                whileTap={isUnsealing ? undefined : { scale: 0.988 }}
                animate={{
                  y: isRising ? 22 : isUnsealing ? 8 : 0,
                  scale: isRising ? 0.985 : 1,
                }}
                transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                style={{ perspective: '1250px', willChange: 'transform' }}
                aria-label="Mở phong bì thiệp cưới"
                className="group relative z-20 my-1 w-[min(86%,312px)] cursor-pointer text-left focus:outline-none"
              >
                {/* Whisper-Light Jasmine Petals Drifting Outward on Unseal (pure GPU transform + opacity) */}
                {isUnsealing && !reducedMotion && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-40 flex items-center justify-center"
                  >
                    <motion.span
                      initial={{ scale: 0.48, opacity: 0.72 }}
                      animate={{ scale: 2.15, opacity: 0 }}
                      transition={{ duration: 0.95, ease: [0.22, 1, 0.36, 1] }}
                      style={{ willChange: 'transform, opacity' }}
                      className="absolute h-20 w-20 rounded-full border border-[#D8C5A2]"
                    />
                    {COUTURE_JASMINE_PETALS.map((petal, idx) => (
                      <motion.span
                        key={idx}
                        initial={{ x: 0, y: 12, scale: 0.35, rotate: 0, opacity: 0 }}
                        animate={{
                          x: petal.x,
                          y: petal.y,
                          scale: [0.35, 1, 0.75],
                          rotate: petal.rotate,
                          opacity: [0, 0.92, 0],
                        }}
                        transition={{
                          duration: 1.48,
                          delay: petal.delay,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        style={{
                          width: petal.size,
                          height: petal.size * 0.62,
                          backgroundColor: petal.color,
                          borderRadius: '72% 14% 72% 14%',
                          boxShadow: '0 2px 6px rgba(120,104,82,0.14)',
                          willChange: 'transform, opacity',
                        }}
                        className="absolute"
                      />
                    ))}
                  </div>
                )}

                {/* Envelope Cavity & Folded Pocket */}
                <div
                  className="relative aspect-[1.46/1] max-h-[33dvh] w-full overflow-visible rounded-[3px] bg-gradient-to-br from-[#F4EFE7] via-[#EFE9DF] to-[#E6DFD3] shadow-[0_18px_36px_-10px_rgba(36,30,24,0.22),0_4px_10px_rgba(36,30,24,0.08)]"
                  style={{ border: '1px solid rgba(226, 220, 210, 0.85)' }}
                >
                  {/* 1. 3D Hinged Top White Cotton V-Flap */}
                  <motion.div
                    initial={false}
                    animate={{ rotateX: isUnsealing ? 176 : 0 }}
                    transition={{ duration: 1.12, ease: [0.22, 1, 0.36, 1] }}
                    style={{
                      transformOrigin: '50% 0%',
                      transformStyle: 'preserve-3d',
                      backfaceVisibility: 'visible',
                      WebkitBackfaceVisibility: 'visible',
                      zIndex: flapBehind ? 4 : 25,
                      willChange: 'transform',
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-[63%]"
                  >
                    <svg viewBox="0 0 340 146" fill="none" aria-hidden="true" className="h-full w-full">
                      <defs>
                        <linearGradient id="fl-cotton-flap" x1="0.5" y1="0" x2="0.5" y2="1">
                          <stop offset="0%" stopColor="#FFFFFF" />
                          <stop offset="72%" stopColor="#FBF9F5" />
                          <stop offset="100%" stopColor="#F2ECE2" />
                        </linearGradient>
                      </defs>
                      <path d="M1 1 L170 145 L339 1" stroke="rgba(38,32,26,0.07)" strokeWidth="3.5" />
                      <path
                        d="M0 0 L170 142 L340 0 Z"
                        fill="url(#fl-cotton-flap)"
                        stroke="#E2DBD0"
                        strokeWidth="1.2"
                      />
                    </svg>
                  </motion.div>

                  {/* 2. Rising Arched Couture Inner Keepsake Card (Glides gently out during Beat 2) */}
                  <motion.div
                    initial={false}
                    animate={
                      isRising
                        ? { y: -74, opacity: 1, scale: 1 }
                        : { y: 12, opacity: 0, scale: 0.93 }
                    }
                    transition={{ duration: 1.18, ease: [0.22, 1, 0.36, 1] }}
                    style={{ willChange: 'transform, opacity' }}
                    className="pointer-events-none absolute inset-x-[13%] top-3 z-[12] flex flex-col items-center rounded-t-[90px] rounded-b-[4px] border border-[#E5DDD0] bg-gradient-to-b from-[#FFFFFF] via-[#FDFBF8] to-[#F6F1E9] px-4 pb-5 pt-6 text-center shadow-[0_14px_28px_-10px_rgba(40,32,22,0.22)]"
                  >
                    <span className="h-1 w-1 rounded-full bg-[#C7B08A]" />
                    <p className="mt-1.5 text-[7.5px] uppercase tracking-[0.26em] text-[#8B7D6B]">
                      Save The Date
                    </p>
                    <p
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="mt-1 break-words px-1 text-center text-[clamp(17px,4.8vw,22px)] leading-[1.3] text-[#24211E]"
                    >
                      {groomName} &amp; {brideName}
                    </p>
                    <p className="mt-1 text-[8.5px] tracking-[0.2em] text-[#6E6356]">
                      {card.weddingDateDisplay}
                    </p>
                  </motion.div>

                  {/* 3. Front Folded White Cotton Pocket (z-20 so rising arched card emerges FROM INSIDE) */}
                  <svg
                    viewBox="0 0 340 232"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 z-20 h-full w-full"
                  >
                    <defs>
                      <linearGradient id="fl-pocket-left" x1="0" y1="0" x2="1" y2="0.6">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#F5F0E8" />
                      </linearGradient>
                      <linearGradient id="fl-pocket-right" x1="1" y1="0" x2="0" y2="0.6">
                        <stop offset="0%" stopColor="#FDFBF8" />
                        <stop offset="100%" stopColor="#F1ECE3" />
                      </linearGradient>
                      <linearGradient id="fl-pocket-bottom" x1="0.5" y1="0" x2="0.5" y2="1">
                        <stop offset="0%" stopColor="#FFFFFF" />
                        <stop offset="100%" stopColor="#F4EFE7" />
                      </linearGradient>
                    </defs>
                    <polygon points="0,0 132,132 0,232" fill="url(#fl-pocket-left)" />
                    <polygon points="340,0 208,132 340,232" fill="url(#fl-pocket-right)" />
                    <polygon points="0,232 132,126 208,126 340,232" fill="url(#fl-pocket-bottom)" />
                    <path
                      d="M0 232 L132 126 L208 126 L340 232"
                      stroke="#E4DED4"
                      strokeWidth="1.1"
                    />
                  </svg>

                  {/* Tiny White Jasmine Sprig tucked right behind Wax Seal */}
                  <motion.div
                    initial={false}
                    animate={
                      isUnsealing
                        ? { x: -12, y: -6, rotate: -26, opacity: 0.15 }
                        : { x: 0, y: 0, rotate: -12, opacity: 1 }
                    }
                    transition={{ duration: 0.72, ease: [0.22, 1, 0.36, 1] }}
                    style={{ willChange: 'transform, opacity' }}
                    className="pointer-events-none absolute left-1/2 top-[43%] z-[26] -translate-x-1/2 -translate-y-1/2"
                  >
                    <WhiteJasmineSprig className="w-11 sm:w-13" />
                  </motion.div>

                  {/* Matte Embossed Pearl-Ivory Botanical Wax Seal */}
                  <motion.div
                    animate={
                      isUnsealing
                        ? { scale: 0.88, y: -16, opacity: 0 }
                        : reducedMotion
                          ? undefined
                          : { scale: [1, 1.035, 1] }
                    }
                    transition={
                      isUnsealing
                        ? { duration: 0.58, ease: [0.22, 1, 0.36, 1] }
                        : { duration: 3.1, repeat: Infinity, ease: 'easeInOut' }
                    }
                    style={{ willChange: 'transform, opacity' }}
                    className="pointer-events-none absolute left-1/2 top-[63%] z-[28] -translate-x-1/2 -translate-y-1/2"
                  >
                    <PearlWaxSeal className="h-[52px] w-[52px] sm:h-[58px] sm:w-[58px]" />
                  </motion.div>
                </div>

                {/* Lush Haute Couture White Rose, Calla Lily & Trailing Olive Amaranthus Bouquet (Top-Right Corner) */}
                <motion.div
                  initial={false}
                  animate={
                    isRising
                      ? { x: 6, y: -5, rotate: 4 }
                      : { x: 0, y: 0, rotate: 0 }
                  }
                  transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                  style={{ willChange: 'transform' }}
                  className="pointer-events-none absolute -right-7 -top-11 z-30 w-32 sm:w-36"
                >
                  <BespokeDraggableItem
                    slotId="fl-envelope-bouquet"
                    label="Bó hoa phong bì"
                    baseZIndex={30}
                    baseRotateDeg={6}
                    controls={effectiveLayerControls}
                    className="w-full"
                  >
                    <img
                      src="/images/covers/couture-white-rose-bouquet.webp"
                      alt=""
                      aria-hidden="true"
                      className="w-full object-contain drop-shadow-[0_12px_18px_rgba(32,26,20,0.2)]"
                    />
                  </BespokeDraggableItem>
                </motion.div>
              </motion.button>

              {/* Clickable "OPEN THE ENVELOPE" Text */}
              <motion.div
                initial={false}
                animate={{
                  opacity: isUnsealing ? 0 : 1,
                  y: isUnsealing ? 10 : 0,
                }}
                transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                style={{ willChange: 'transform, opacity' }}
                className="relative z-10 mt-1"
              >
                {canDirectEdit ? (
                  <div className="flex flex-col items-center gap-1.5">
                    <InlineFlatLayText
                      as="span"
                      value={bespoke.envelopeOpenLabel}
                      editable
                      onActivate={() => onSelectEditSection?.('envelope')}
                      onCommit={(v) => onInlinePatchBespoke?.({ envelopeOpenLabel: v })}
                      className="text-[10.5px] font-normal uppercase tracking-[0.28em] text-[#24211E]"
                    />
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleOpenEnvelope();
                      }}
                      className="cursor-pointer rounded-full bg-[#24211E] px-4 py-1 text-[9.5px] font-semibold uppercase tracking-[0.16em] text-white shadow-xs hover:bg-[#3A3530]"
                    >
                      Chạm để xem mở thiệp
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenEnvelope();
                    }}
                    className="cursor-pointer border-b border-transparent pb-0.5 text-[11px] font-normal uppercase tracking-[0.3em] text-[#24211E] transition hover:border-[#8F8577] hover:text-[#6B5F4F]"
                  >
                    {bespoke.envelopeOpenLabel}
                  </button>
                )}
              </motion.div>

              {/* Subtle Couture Footer Credit */}
              <motion.p
                initial={false}
                animate={{ opacity: isUnsealing ? 0 : 1 }}
                transition={{ duration: 0.35 }}
                className="relative z-10 text-[8px] font-light uppercase tracking-[0.22em] text-[#8E867B]"
              >
                {bespoke.envelopeCreditText}
              </motion.p>
            </motion.section>
          </div>
        )}

        {/* ========================================================================
           OPENED FLAT-LAY STATIONERY SUITE (Pre-mounted underneath cover for 0ms handoff!)
           ======================================================================== */}
        <main
          aria-hidden={!isOpen}
          className={`relative pb-16 pt-14 sm:pt-16 ${
            !isOpen && !isDissolving
              ? 'pointer-events-none invisible opacity-0 select-none'
              : !isOpen
                ? 'pointer-events-none select-none'
                : ''
          }`}
        >
              {/* SIGNATURE VINTAGE BRIDAL CAR OVERHEAD SWEEP (Frames 4 -> 5 -> 6!) */}
              <AnimatePresence>
                {carDriving && (
                  <motion.div
                    key="vintage-car-sweep"
                    initial={{ y: '78vh', opacity: 0.96 }}
                    animate={{ y: '-85vh', opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.05, ease: [0.32, 0.04, 0.22, 1] }}
                    className={`pointer-events-none ${
                      isMobileFrame ? 'absolute' : 'fixed'
                    } inset-x-0 top-0 z-50 flex justify-center`}
                  >
                    <VintageWeddingCarOverhead className="w-[260px] sm:w-[290px]" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* =====================================================================
                  SCENE 1: OPENED FLORAL ENVELOPE + ARCHED CARD + 2 POLAROIDS + OVAL TAG
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('hero')}
                className={`px-3.5 pt-2 ${studioClickableClass('hero')}`}
              >
                {renderStudioBadge('hero', 'Chạm chữ/ảnh để sửa')}

                {/* 1A. Top Open White Envelope (z-10, sits BEHIND the Arched Card) */}
                <div className="relative z-10 mx-auto w-[92%] max-w-[366px]">
                  <div className="relative mx-auto h-[136px] w-full overflow-visible">
                    <div
                      className="absolute inset-0 bg-[#FFFFFF] shadow-[0_-6px_18px_rgba(36,30,24,0.06)]"
                      style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
                    />
                    <div
                      className="absolute inset-x-[6px] bottom-0 top-[8px] overflow-hidden"
                      style={{ clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)' }}
                    >
                      <FloralEnvelopeLinerPattern />
                    </div>
                  </div>

                  <div className="relative -mt-px h-[136px] w-full rounded-b-[3px] bg-gradient-to-b from-[#FAF8F5] to-[#F2EEE7] shadow-[0_14px_28px_-12px_rgba(36,30,24,0.16)]">
                    {/* Left Peeking Tilted Polaroid tucked inside envelope pocket */}
                    <BespokeDraggableItem
                      slotId="fl-envelope-polaroid"
                      label="Ảnh Polaroid 1"
                      baseZIndex={10}
                      baseRotateDeg={-7}
                      isPhoto
                      controls={effectiveLayerControls}
                      className="absolute -top-[54px] left-[6%] w-[44%]"
                    >
                      <motion.div
                        onClick={(e) => {
                          if (!onDirectUploadPhoto && !layerControls?.enabled) {
                            e.stopPropagation();
                            openPhotoInLightbox(bespoke.envelopePolaroidUrl);
                          }
                        }}
                        initial={{ y: 20, opacity: 0.7 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ duration: 0.95, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                        className="w-full cursor-pointer bg-white p-1.5 pb-4 shadow-[0_10px_22px_rgba(34,28,22,0.18)] transition hover:scale-[1.03]"
                      >
                        {renderPolaroidPhoto(
                          'envelopePolaroidUrl',
                          bespoke.envelopePolaroidUrl,
                          `${groomName} & ${brideName}`,
                          'fl-envelope-polaroid'
                        )}
                      </motion.div>
                    </BespokeDraggableItem>

                    {/* White Front Diagonal Pocket Fold */}
                    <div
                      className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-br from-[#FFFFFF] via-[#FAF8F4] to-[#F1EDE6]"
                      style={{
                        clipPath: 'polygon(0 0, 56% 52%, 100% 24%, 100% 100%, 0 100%)',
                        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.9)',
                      }}
                    />
                  </div>
                </div>

                {/* 1B. Main Arched Card + Right-Side Oval Tag & Polaroids + Bottom-Left Oval Tag */}
                <div className="relative mx-auto -mt-[86px] w-full max-w-[404px] pb-32">
                  {/* Top-Right Oval Ivory Tag + Gold Silk Tassel */}
                  <BespokeDraggableItem
                    slotId="fl-top-oval"
                    label="Thẻ oval trên"
                    baseZIndex={30}
                    baseRotateDeg={10}
                    controls={effectiveLayerControls}
                    className="absolute -right-1 -top-[124px] w-[41%]"
                  >
                  <FocusBlurReveal
                    delay={0.16}
                    scrollRoot={scrollContainerRef}
                  >
                    <div className="relative flex aspect-[0.76/1] flex-col items-center justify-center rounded-full bg-[#F4F1EA] px-3 text-center shadow-[0_14px_26px_-8px_rgba(36,30,24,0.22)]">
                      <div className="pointer-events-none absolute inset-[5px] rounded-full border border-white/95" />
                      <InlineFlatLayText
                        value={bespoke.topOvalLine1}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('hero')}
                        onCommit={(v) => onInlinePatchBespoke?.({ topOvalLine1: v })}
                        className="relative z-10 text-[7px] font-normal uppercase leading-snug tracking-[0.2em] text-[#2F2B27]"
                      />
                      <InlineFlatLayText
                        value={bespoke.topOvalScript}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('hero')}
                        onCommit={(v) => onInlinePatchBespoke?.({ topOvalScript: v })}
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="relative z-10 my-0.5 text-[21px] leading-none text-[#1F1C1A]"
                      />
                      <InlineFlatLayText
                        value={bespoke.topOvalLine2}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('hero')}
                        onCommit={(v) => onInlinePatchBespoke?.({ topOvalLine2: v })}
                        className="relative z-10 text-[7px] font-normal uppercase leading-snug tracking-[0.2em] text-[#2F2B27]"
                      />
                      <div className="pointer-events-none absolute -bottom-[52px] left-1/2 -translate-x-1/2 rotate-[-10deg]">
                        <GoldSilkTassel className="h-[64px] w-5" />
                      </div>
                    </div>
                  </FocusBlurReveal>
                  </BespokeDraggableItem>

                  {/* Upper-Right Tilted Polaroid (z-10, behind right edge of Main Arched Card — user can bring forward!) */}
                  <BespokeDraggableItem
                    slotId="fl-polaroid-top"
                    label="Ảnh Polaroid 2"
                    baseZIndex={10}
                    baseRotateDeg={18}
                    isPhoto
                    controls={effectiveLayerControls}
                    className="absolute -right-1 top-[72px] w-[44%]"
                  >
                  <FocusBlurReveal
                    delay={0.2}
                    scrollRoot={scrollContainerRef}
                  >
                    <div
                      onClick={(e) => {
                        if (!onDirectUploadPhoto && !layerControls?.enabled) {
                          e.stopPropagation();
                          openPhotoInLightbox(bespoke.polaroidTopUrl);
                        }
                      }}
                      className="block w-full cursor-pointer bg-white p-1.5 pb-5 shadow-[0_14px_28px_-8px_rgba(34,28,22,0.2)] transition hover:scale-[1.03]"
                    >
                      {renderPolaroidPhoto('polaroidTopUrl', bespoke.polaroidTopUrl, 'Khoảnh khắc cưới 1', 'fl-polaroid-top')}
                    </div>
                  </FocusBlurReveal>
                  </BespokeDraggableItem>

                  {/* Main Left-Aligned Arched White Debossed Paper Card (z-20) */}
                  <BespokeDraggableItem
                    slotId="fl-main-arch"
                    label="Thiệp vòm chính"
                    baseZIndex={20}
                    controls={effectiveLayerControls}
                    className="relative ml-1 w-[67%]"
                  >
                  <FocusBlurReveal
                    delay={0.06}
                    scrollRoot={scrollContainerRef}
                    className="relative rounded-t-[150px] bg-[#FFFFFF] px-4 pb-24 pt-16 text-center shadow-[0_22px_44px_-14px_rgba(36,30,24,0.18),0_4px_12px_rgba(36,30,24,0.06)]"
                  >
                    <div className="pointer-events-none absolute inset-[8px] rounded-t-[142px] border border-[#EAE5DC]" />

                    <BespokeDraggableItem
                      slotId="fl-arch-bouquet"
                      label="Bó hoa góc thiệp"
                      baseZIndex={24}
                      baseRotateDeg={-6}
                      baseFlipX
                      controls={effectiveLayerControls}
                      className="pointer-events-none absolute -left-9 -top-9 w-32"
                    >
                      <img
                        src="/images/covers/couture-white-rose-bouquet.webp"
                        alt=""
                        aria-hidden="true"
                        className="w-full object-contain drop-shadow-[0_12px_18px_rgba(32,26,20,0.18)]"
                      />
                    </BespokeDraggableItem>

                    <InlineFlatLayText
                      value={bespoke.heroEyebrow}
                      editable={canDirectEdit}
                      onActivate={() => onSelectEditSection?.('envelope')}
                      onCommit={(v) => onInlinePatchBespoke?.({ heroEyebrow: v })}
                      className="relative z-10 text-[8.5px] font-normal uppercase tracking-[0.22em] text-[#35302B]"
                    />

                    {effectiveGuestName && (
                      <p className="relative z-10 mt-2 text-[9.5px] font-medium tracking-[0.08em] text-[#5B5248]">
                        Kính mời: <strong className="font-semibold text-[#1D1B19]">{effectiveGuestName}</strong>
                      </p>
                    )}

                    <div className="relative z-10 mt-3.5 flex flex-col items-center leading-[1.3] text-[#1D1B19]">
                      <InlineFlatLayText
                        as="span"
                        value={groomName}
                        editable={Boolean(onInlinePatchCouple)}
                        onActivate={() => onSelectEditSection?.('envelope')}
                        onCommit={(v) => onInlinePatchCouple?.({ groomName: v })}
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="break-words text-center text-[clamp(24px,6.8vw,36px)] font-normal"
                      />
                      <InlineFlatLayText
                        as="span"
                        value={bespoke.connectorWord}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('envelope')}
                        onCommit={(v) => onInlinePatchBespoke?.({ connectorWord: v })}
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="my-0.5 text-[22px] font-normal text-[#38332E]"
                      />
                      <InlineFlatLayText
                        as="span"
                        value={brideName}
                        editable={Boolean(onInlinePatchCouple)}
                        onActivate={() => onSelectEditSection?.('envelope')}
                        onCommit={(v) => onInlinePatchCouple?.({ brideName: v })}
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="break-words text-center text-[clamp(24px,6.8vw,36px)] font-normal"
                      />
                    </div>

                    <div className="relative z-10 mt-5 space-y-1">
                      <InlineFlatLayText
                        value={bespoke.heroDateLine}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('envelope')}
                        onCommit={(v) => onInlinePatchBespoke?.({ heroDateLine: v })}
                        className="text-[10.5px] font-normal uppercase tracking-[0.19em] text-[#262320]"
                      />
                      <InlineFlatLayText
                        value={bespoke.heroTimeLine}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('envelope')}
                        onCommit={(v) => onInlinePatchBespoke?.({ heroTimeLine: v })}
                        className="text-[9px] font-light uppercase tracking-[0.2em] text-[#4E4740]"
                      />
                    </div>

                    <InlineFlatLayText
                      value={bespoke.heroVenueLines}
                      editable={canDirectEdit}
                      multiline
                      onActivate={() => onSelectEditSection?.('envelope')}
                      onCommit={(v) => onInlinePatchBespoke?.({ heroVenueLines: v })}
                      className="relative z-10 mx-auto mt-4 max-w-[175px] whitespace-pre-line text-[8px] font-normal uppercase leading-[1.7] tracking-[0.15em] text-[#3A3530]"
                    />
                  </FocusBlurReveal>
                  </BespokeDraggableItem>

                  {/* Tiny White Blossom Sprig tucked between Upper & Lower Polaroids */}
                  <BespokeDraggableItem
                    slotId="fl-jasmine-sprig"
                    label="Nhành hoa nhài"
                    baseZIndex={32}
                    controls={effectiveLayerControls}
                    className="pointer-events-none absolute right-1 top-[202px]"
                  >
                    <WhiteJasmineSprig className="w-11" />
                  </BespokeDraggableItem>

                  {/* Lower-Right Tilted Polaroid */}
                  <BespokeDraggableItem
                    slotId="fl-polaroid-bottom"
                    label="Ảnh Polaroid 3"
                    baseZIndex={30}
                    baseRotateDeg={-14}
                    isPhoto
                    controls={effectiveLayerControls}
                    className="absolute bottom-[104px] -right-2 w-[40%]"
                  >
                  <FocusBlurReveal
                    delay={0.26}
                    scrollRoot={scrollContainerRef}
                  >
                    <div
                      onClick={(e) => {
                        if (!onDirectUploadPhoto && !layerControls?.enabled) {
                          e.stopPropagation();
                          openPhotoInLightbox(bespoke.polaroidBottomUrl);
                        }
                      }}
                      className="block w-full cursor-pointer bg-white p-1.5 pb-5 shadow-[0_18px_34px_-10px_rgba(34,28,22,0.24)] transition hover:scale-[1.03]"
                    >
                      {renderPolaroidPhoto(
                        'polaroidBottomUrl',
                        bespoke.polaroidBottomUrl,
                        'Khoảnh khắc cưới 2',
                        'fl-polaroid-bottom'
                      )}
                    </div>
                  </FocusBlurReveal>
                  </BespokeDraggableItem>

                  {/* Flowing Ivory Silk Ribbon */}
                  <BespokeDraggableItem
                    slotId="fl-silk-ribbon"
                    label="Dải lụa trắng"
                    baseZIndex={20}
                    baseRotateDeg={-16}
                    controls={effectiveLayerControls}
                    className="pointer-events-none absolute bottom-[52px] right-[12px]"
                  >
                    <IvorySilkRibbonDivider className="w-[215px]" withBlossom />
                  </BespokeDraggableItem>

                  {/* Bottom-Left Oval Ivory Tag + Gold Silk Tassel */}
                  <BespokeDraggableItem
                    slotId="fl-bottom-oval"
                    label="Thẻ oval dưới"
                    baseZIndex={30}
                    baseRotateDeg={-4}
                    controls={effectiveLayerControls}
                    className="absolute bottom-[10px] left-[9%] w-[39%]"
                  >
                  <FocusBlurReveal
                    delay={0.2}
                    scrollRoot={scrollContainerRef}
                  >
                    <div className="relative flex aspect-[0.76/1] flex-col items-center justify-center rounded-full bg-[#F4F1EA] px-3 text-center shadow-[0_16px_28px_-10px_rgba(36,30,24,0.22)]">
                      <div className="pointer-events-none absolute inset-[5px] rounded-full border border-white/95" />
                      <InlineFlatLayText
                        value={bespoke.bottomOvalLine1}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('hero')}
                        onCommit={(v) => onInlinePatchBespoke?.({ bottomOvalLine1: v })}
                        className="relative z-10 text-[7px] font-normal uppercase leading-snug tracking-[0.19em] text-[#2F2B27]"
                      />
                      <InlineFlatLayText
                        value={bespoke.bottomOvalScript}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('hero')}
                        onCommit={(v) => onInlinePatchBespoke?.({ bottomOvalScript: v })}
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="relative z-10 my-0.5 text-[22px] leading-none text-[#1F1C1A]"
                      />
                      <InlineFlatLayText
                        value={bespoke.bottomOvalLine2}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('hero')}
                        onCommit={(v) => onInlinePatchBespoke?.({ bottomOvalLine2: v })}
                        className="relative z-10 text-[7px] font-normal uppercase leading-snug tracking-[0.19em] text-[#2F2B27]"
                      />
                      <div className="pointer-events-none absolute -bottom-[54px] left-1/2 -translate-x-1/2 rotate-[4deg]">
                        <GoldSilkTassel className="h-[68px] w-5" />
                      </div>
                    </div>
                  </FocusBlurReveal>
                  </BespokeDraggableItem>
                </div>
              </section>

              {/* =====================================================================
                  SCENE 2: TILTED "OUR LOVE STORY" WHITE CARD
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('story')}
                className={`mt-4 px-6 ${studioClickableClass('story')}`}
              >
                {renderStudioBadge('story', 'Chạm để sửa chữ')}

                <FocusBlurReveal scrollRoot={scrollContainerRef} className="relative mx-auto max-w-[348px]">
                  <BespokeDraggableItem
                    slotId="fl-story-bouquet"
                    label="Bó hoa chuyện tình"
                    baseZIndex={22}
                    baseRotateDeg={-10}
                    baseFlipX
                    controls={effectiveLayerControls}
                    className="pointer-events-none absolute -left-9 -top-10 w-32"
                  >
                    <img
                      src="/images/covers/couture-white-rose-bouquet.webp"
                      alt=""
                      aria-hidden="true"
                      className="w-full object-contain drop-shadow-[0_12px_18px_rgba(32,26,20,0.18)]"
                    />
                  </BespokeDraggableItem>

                  <div className="relative -rotate-[7deg] bg-[#FFFFFF] px-7 pb-10 pt-14 text-center shadow-[0_20px_42px_-14px_rgba(36,30,24,0.18),0_4px_10px_rgba(36,30,24,0.05)]">
                    <div className="pointer-events-none absolute inset-[8px] border border-[#ECE7DE]" />

                    <div className="relative z-10 flex flex-wrap items-baseline justify-center gap-x-2 text-[#221F1C]">
                      <InlineFlatLayText
                        as="span"
                        value={bespoke.storyPrefix}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('story')}
                        onCommit={(v) => onInlinePatchBespoke?.({ storyPrefix: v })}
                        className="text-[11px] font-normal uppercase tracking-[0.24em]"
                      />
                      <InlineFlatLayText
                        as="span"
                        value={bespoke.storyScript}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('story')}
                        onCommit={(v) => onInlinePatchBespoke?.({ storyScript: v })}
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="text-[31px] leading-none"
                      />
                      <InlineFlatLayText
                        as="span"
                        value={bespoke.storySuffix}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('story')}
                        onCommit={(v) => onInlinePatchBespoke?.({ storySuffix: v })}
                        className="text-[11px] font-normal uppercase tracking-[0.24em]"
                      />
                    </div>

                    <InlineFlatLayText
                      value={card.loveStoryText}
                      editable={Boolean(onInlinePatchStory)}
                      multiline
                      onActivate={() => onSelectEditSection?.('story')}
                      onCommit={(v) => onInlinePatchStory?.(v)}
                      className="relative z-10 mt-5 whitespace-pre-line text-[9.5px] font-normal uppercase leading-[2] tracking-[0.17em] text-[#35302B]"
                    />
                  </div>

                  <div className="pointer-events-none relative z-20 -mt-4 flex justify-end pr-2">
                    <IvorySilkRibbonDivider className="w-[235px] -rotate-[4deg]" withBlossom={false} />
                  </div>
                </FocusBlurReveal>
              </section>

              {/* =====================================================================
                  SCENE 3: SIDE-OPENING INTERACTIVE RSVP ENVELOPE
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('rsvp')}
                className={`mt-12 px-4 ${studioClickableClass('rsvp')}`}
              >
                {renderStudioBadge('rsvp', 'Phong Bì RSVP')}

                <div className="relative mx-auto max-w-[376px] pt-4">
                  <div
                    className="pointer-events-none absolute right-[-2px] top-[56px] z-0 h-[150px] w-[90px] overflow-hidden opacity-90"
                    style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }}
                  >
                    <FloralEnvelopeLinerPattern />
                  </div>

                  <motion.div
                    initial={reducedMotion ? { x: 0, opacity: 1 } : { x: -42, opacity: 0.45 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    viewport={{ once: true, amount: 0.3, root: scrollContainerRef }}
                    transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 ml-auto w-[74%] bg-[#F4F0E8] py-10 pl-[24%] pr-4 text-center shadow-[0_18px_36px_-12px_rgba(36,30,24,0.2)]"
                  >
                    <div className="pointer-events-none absolute inset-[7px] border border-white/95" />
                    <div className="relative z-10">
                      <InlineFlatLayText
                        value={bespoke.rsvpScriptHeading}
                        editable={canDirectEdit}
                        onActivate={() => onSelectEditSection?.('rsvp')}
                        onCommit={(v) => onInlinePatchBespoke?.({ rsvpScriptHeading: v })}
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="text-[44px] leading-none text-[#1E1C1A]"
                      />

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setRsvpSubmitted(false);
                          setRsvpModalTab('rsvp');
                          setRsvpModalOpen(true);
                        }}
                        className="mt-3.5 inline-flex cursor-pointer items-center justify-center rounded-full bg-white px-4 py-1.5 text-[9px] font-medium uppercase tracking-[0.2em] text-[#2A2622] shadow-[0_4px_12px_rgba(36,30,24,0.08)] transition hover:scale-[1.04] hover:bg-[#FAF8F4] active:scale-95"
                      >
                        {bespoke.rsvpButtonLabel}
                      </button>

                      <div className="mt-4 space-y-0.5 text-[#302C28]">
                        <InlineFlatLayText
                          value={bespoke.rsvpSubLine1}
                          editable={canDirectEdit}
                          onActivate={() => onSelectEditSection?.('rsvp')}
                          onCommit={(v) => onInlinePatchBespoke?.({ rsvpSubLine1: v })}
                          className="text-[8px] font-normal uppercase tracking-[0.16em]"
                        />
                        <InlineFlatLayText
                          value={bespoke.rsvpSubScript}
                          editable={canDirectEdit}
                          onActivate={() => onSelectEditSection?.('rsvp')}
                          onCommit={(v) => onInlinePatchBespoke?.({ rsvpSubScript: v })}
                          style={{ fontFamily: SCRIPT_FONT }}
                          className="text-[24px] leading-[1.08] text-[#1F1C1A]"
                        />
                        <InlineFlatLayText
                          value={bespoke.rsvpSubLine2}
                          editable={canDirectEdit}
                          onActivate={() => onSelectEditSection?.('rsvp')}
                          onCommit={(v) => onInlinePatchBespoke?.({ rsvpSubLine2: v })}
                          className="text-[8px] font-normal uppercase tracking-[0.16em]"
                        />
                      </div>
                    </div>
                  </motion.div>

                  <div className="pointer-events-none absolute left-0 top-[8px] z-20 h-[244px] w-[46%]">
                    <div
                      className="h-full w-full bg-gradient-to-br from-[#FFFFFF] via-[#FBF9F6] to-[#F1EDE6] shadow-[8px_12px_26px_-10px_rgba(36,30,24,0.22)]"
                      style={{
                        clipPath: 'polygon(0 0, 98% 0, 66% 50%, 98% 100%, 0 100%)',
                        borderLeft: '1px solid rgba(226,220,210,0.8)',
                      }}
                    />
                    <img
                      src="/images/covers/couture-white-rose-bouquet.webp"
                      alt=""
                      aria-hidden="true"
                      className="absolute -left-6 -top-8 z-20 w-32 -scale-x-100 rotate-[-6deg] object-contain drop-shadow-[0_12px_18px_rgba(32,26,20,0.2)]"
                    />
                    <div className="absolute left-[56%] top-[50%] z-30 -translate-x-1/2 -translate-y-1/2">
                      <PearlWaxSeal className="h-[52px] w-[52px]" />
                    </div>
                  </div>

                  <div className="pointer-events-none relative z-30 -mt-4 flex justify-center">
                    <IvorySilkRibbonDivider className="w-[230px] rotate-[6deg]" withBlossom />
                  </div>
                </div>
              </section>

              {/* =====================================================================
                  SCENE 4: MINIMALIST COUNTDOWN ON COTTON PAPER
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('countdown')}
                className={`mt-12 px-6 text-center ${studioClickableClass('countdown')}`}
              >
                {renderStudioBadge('countdown', 'Đếm Ngược')}

                <FocusBlurReveal scrollRoot={scrollContainerRef} className="relative mx-auto max-w-[330px] py-2">
                  <div className="pointer-events-none absolute -right-2 top-3">
                    <WhiteJasmineSprig className="w-14" />
                  </div>

                  <InlineFlatLayText
                    value={bespoke.countdownEyebrow}
                    editable={canDirectEdit}
                    onActivate={() => onSelectEditSection?.('countdown')}
                    onCommit={(v) => onInlinePatchBespoke?.({ countdownEyebrow: v })}
                    className="text-[11px] font-normal uppercase tracking-[0.28em] text-[#2B2723]"
                  />
                  <InlineFlatLayText
                    value={bespoke.countdownScript}
                    editable={canDirectEdit}
                    onActivate={() => onSelectEditSection?.('countdown')}
                    onCommit={(v) => onInlinePatchBespoke?.({ countdownScript: v })}
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="-mt-1 text-[34px] leading-none text-[#1E1C1A]"
                  />

                  <div className="mt-5 flex items-baseline justify-center gap-2 font-light tabular-nums text-[#221F1C]">
                    {[
                      { val: countdown.days, label: 'NGÀY' },
                      { val: countdown.hours, label: 'GIỜ' },
                      { val: countdown.minutes, label: 'PHÚT' },
                      { val: countdown.seconds, label: 'GIÂY' },
                    ].map((unit, idx) => (
                      <React.Fragment key={unit.label}>
                        {idx > 0 && (
                          <span className="-translate-y-3 text-[24px] font-light text-[#6B6257]">:</span>
                        )}
                        <div className="flex min-w-[52px] flex-col items-center">
                          <span className="text-[28px] font-light tracking-[0.06em] sm:text-[31px]">
                            {unit.val}
                          </span>
                          <span className="mt-1 text-[7px] font-normal uppercase tracking-[0.22em] text-[#6B6257]">
                            {unit.label}
                          </span>
                        </div>
                      </React.Fragment>
                    ))}
                  </div>
                </FocusBlurReveal>
              </section>

              {/* =====================================================================
                  SCENE 5: TALL ARCHED CREAM "WEDDING TIMELINE" CARD
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('timeline')}
                className={`mt-8 px-6 ${studioClickableClass('timeline')}`}
              >
                {renderStudioBadge('timeline', 'Chạm mốc giờ để sửa')}

                <div className="relative mx-auto max-w-[330px]">
                  <div className="pointer-events-none relative z-20 -mb-10 flex justify-start">
                    <IvorySilkRibbonDivider className="w-[245px] -rotate-[14deg]" flip withBlossom={false} />
                  </div>

                  <FocusBlurReveal
                    scrollRoot={scrollContainerRef}
                    className="relative z-10 rounded-t-[165px] bg-[#F3EFE9] px-7 pb-20 pt-16 text-center shadow-[0_22px_44px_-14px_rgba(36,30,24,0.16)]"
                  >
                    <div className="pointer-events-none absolute inset-[8px] rounded-t-[157px] border border-white/95" />

                    <img
                      src="/images/covers/couture-white-rose-bouquet.webp"
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-10 -top-2 z-20 w-36 rotate-[6deg] object-contain drop-shadow-[0_12px_18px_rgba(32,26,20,0.19)]"
                    />

                    <InlineFlatLayText
                      value={bespoke.timelineEyebrow}
                      editable={canDirectEdit}
                      onActivate={() => onSelectEditSection?.('timeline')}
                      onCommit={(v) => onInlinePatchBespoke?.({ timelineEyebrow: v })}
                      className="relative z-10 text-[11px] font-normal uppercase tracking-[0.26em] text-[#282420]"
                    />
                    <InlineFlatLayText
                      value={bespoke.timelineScript}
                      editable={canDirectEdit}
                      onActivate={() => onSelectEditSection?.('timeline')}
                      onCommit={(v) => onInlinePatchBespoke?.({ timelineScript: v })}
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="relative z-10 -mt-1 text-[34px] leading-none text-[#1E1C1A]"
                    />

                    <div className="relative z-10 mt-8 space-y-6">
                      {timelineItems.map((item, idx) => (
                        <div key={item.id} className="flex flex-col items-center">
                          <InlineFlatLayText
                            as="span"
                            value={item.time}
                            editable={Boolean(onInlinePatchTimeline)}
                            onActivate={() => onSelectEditSection?.('timeline')}
                            onCommit={(v) => onInlinePatchTimeline?.(idx, { time: v })}
                            className="text-[11px] font-normal uppercase tracking-[0.22em] text-[#2A2622]"
                          />
                          <InlineFlatLayText
                            as="span"
                            value={item.title}
                            editable={Boolean(onInlinePatchTimeline)}
                            onActivate={() => onSelectEditSection?.('timeline')}
                            onCommit={(v) => onInlinePatchTimeline?.(idx, { title: v })}
                            style={{ fontFamily: SCRIPT_FONT }}
                            className="-mt-0.5 text-[26px] leading-snug text-[#221F1C]"
                          />
                        </div>
                      ))}
                    </div>
                  </FocusBlurReveal>
                </div>
              </section>

              {/* =====================================================================
                  SCENE 6: LARGE CIRCULAR WHITE INFO CARD
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('info')}
                className={`relative z-20 -mt-6 px-5 ${studioClickableClass('info')}`}
              >
                {renderStudioBadge('info', 'Chạm để sửa')}

                <FocusBlurReveal scrollRoot={scrollContainerRef} className="relative mx-auto max-w-[356px]">
                  <div className="pointer-events-none absolute -top-3 right-2 z-10 rotate-12">
                    <WhiteJasmineSprig className="w-12" />
                  </div>

                  <div className="pointer-events-none absolute right-2 top-3 z-30">
                    <PearlWaxSeal className="h-[54px] w-[54px]" />
                  </div>

                  <div className="relative flex aspect-square w-full flex-col items-center justify-center rounded-full bg-[#FFFFFF] px-10 py-11 text-center shadow-[0_22px_48px_-14px_rgba(36,30,24,0.18),0_4px_10px_rgba(36,30,24,0.05)]">
                    <div className="pointer-events-none absolute inset-[9px] rounded-full border border-[#ECE7DE]" />

                    <div className="relative z-10 space-y-5">
                      {bespoke.circleInfoBlocks.map((block, idx) => (
                        <div key={block.id} className="space-y-1.5">
                          <InlineFlatLayText
                            as="h3"
                            value={block.heading}
                            editable={Boolean(onInlinePatchCircleBlock)}
                            onActivate={() => onSelectEditSection?.('info')}
                            onCommit={(v) => onInlinePatchCircleBlock?.(idx, { heading: v })}
                            className="text-[11px] font-normal uppercase tracking-[0.26em] text-[#221F1C]"
                          />
                          <InlineFlatLayText
                            value={block.body}
                            editable={Boolean(onInlinePatchCircleBlock)}
                            multiline
                            onActivate={() => onSelectEditSection?.('info')}
                            onCommit={(v) => onInlinePatchCircleBlock?.(idx, { body: v })}
                            className="mx-auto max-w-[235px] text-[8.5px] font-normal uppercase leading-[1.7] tracking-[0.15em] text-[#3F3A35]"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </FocusBlurReveal>
              </section>

              {/* =====================================================================
                  SCENE 7: VERTICAL RIBBON + RIGHT OVAL VENUE TAG + LEFT TILTED GIFTS CARD
                 ===================================================================== */}
              <section className="relative mx-auto mt-2 max-w-[396px] px-4 pt-4">
                <div className="relative min-h-[372px]">
                  <div className="pointer-events-none absolute -left-1 -top-6 z-10">
                    <IvorySilkRibbonVertical className="w-[116px]" />
                    <div className="absolute left-5 top-[72px]">
                      <WhiteJasmineSprig className="w-14" />
                    </div>
                  </div>

                  {/* Right Tilted Oval Pure White Embossed Venue Tag */}
                  <div
                    onClick={() => onSelectEditSection?.('venue')}
                    className={`relative z-20 ml-auto w-[57%] rotate-[9deg] ${studioClickableClass('venue')}`}
                  >
                    {renderStudioBadge('venue', 'Thẻ Chỉ Đường')}
                    <FocusBlurReveal scrollRoot={scrollContainerRef}>
                      <div className="pointer-events-none absolute -right-2 -top-2 z-20 rotate-12">
                        <WhiteJasmineSprig className="w-11" />
                      </div>

                      <div className="relative flex aspect-[0.74/1] flex-col items-center justify-center rounded-full bg-[#FFFFFF] px-5 text-center shadow-[0_20px_38px_-12px_rgba(36,30,24,0.2)]">
                        <div className="pointer-events-none absolute inset-[7px] rounded-full border border-[#ECE7DE]" />

                        <InlineFlatLayText
                          value={bespoke.venueTagTitle}
                          editable={canDirectEdit}
                          multiline
                          onActivate={() => onSelectEditSection?.('venue')}
                          onCommit={(v) => onInlinePatchBespoke?.({ venueTagTitle: v })}
                          className="relative z-10 whitespace-pre-line text-[10.5px] font-normal uppercase leading-[1.55] tracking-[0.2em] text-[#221F1C]"
                        />

                        <InlineFlatLayText
                          value={bespoke.venueTagAddress}
                          editable={canDirectEdit}
                          multiline
                          onActivate={() => onSelectEditSection?.('venue')}
                          onCommit={(v) => onInlinePatchBespoke?.({ venueTagAddress: v })}
                          className="relative z-10 mt-2.5 whitespace-pre-line text-[8px] font-light uppercase leading-[1.65] tracking-[0.16em] text-[#4C4640]"
                        />

                        <a
                          href={sanitizeExternalUrl(bespoke.venueMapUrl)}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={(e) => {
                            if (onSelectEditSection) {
                              e.preventDefault();
                              onSelectEditSection('venue');
                            }
                          }}
                          className="relative z-10 mt-3.5 inline-flex items-center gap-1 rounded-full bg-[#F1EDE6] px-4 py-1.5 text-[8.5px] font-medium uppercase tracking-[0.2em] text-[#2A2622] transition hover:bg-[#E7E0D5]"
                        >
                          <MapPin className="h-2.5 w-2.5" />
                          <span>{bespoke.venueDirectionsLabel}</span>
                        </a>

                        <div className="pointer-events-none absolute -bottom-[62px] left-1/2 -translate-x-1/2 -rotate-[9deg]">
                          <GoldSilkTassel className="h-[78px] w-6" />
                        </div>
                      </div>
                    </FocusBlurReveal>
                  </div>

                  {/* Bottom-Left Tilted Rectangular Cream "Gifts" Card */}
                  <div
                    onClick={() => {
                      if (onSelectEditSection) {
                        onSelectEditSection('gifts');
                      } else {
                        setGiftModalOpen(true);
                      }
                    }}
                    className={`relative z-30 -mt-10 w-[56%] -rotate-[6.5deg] cursor-pointer ${studioClickableClass('gifts')}`}
                  >
                    {renderStudioBadge('gifts', 'Thẻ Quà Mừng')}
                    <FocusBlurReveal scrollRoot={scrollContainerRef}>
                      <div className="pointer-events-none absolute -top-7 left-[24%] z-30">
                        <PearlWaxSeal className="h-[54px] w-[54px]" />
                      </div>

                      <div className="relative bg-[#F3EFE8] px-5 pb-7 pt-10 text-center shadow-[0_18px_36px_-12px_rgba(36,30,24,0.2)] transition hover:shadow-[0_22px_40px_-10px_rgba(36,30,24,0.25)]">
                        <div className="pointer-events-none absolute inset-[6px] border border-white/95" />

                        <InlineFlatLayText
                          value={bespoke.giftsScriptHeading}
                          editable={canDirectEdit}
                          onActivate={() => onSelectEditSection?.('gifts')}
                          onCommit={(v) => onInlinePatchBespoke?.({ giftsScriptHeading: v })}
                          style={{ fontFamily: SCRIPT_FONT }}
                          className="relative z-10 text-[34px] leading-none text-[#1E1C1A]"
                        />

                        <InlineFlatLayText
                          value={bespoke.giftsNoteText}
                          editable={canDirectEdit}
                          multiline
                          onActivate={() => onSelectEditSection?.('gifts')}
                          onCommit={(v) => onInlinePatchBespoke?.({ giftsNoteText: v })}
                          className="relative z-10 mt-2.5 whitespace-pre-line text-[8px] font-normal uppercase leading-[1.75] tracking-[0.16em] text-[#3B3631]"
                        />

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setGiftModalOpen(true);
                          }}
                          className="relative z-10 mt-3 inline-flex cursor-pointer items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-[8px] font-medium uppercase tracking-[0.18em] text-[#5B5247] hover:bg-white"
                        >
                          <Gift className="h-2.5 w-2.5" />
                          <span>Mở hộp mừng cưới</span>
                        </button>
                      </div>

                      <div className="pointer-events-none absolute -bottom-3 -left-3 z-20">
                        <WhiteJasmineSprig className="w-11" />
                      </div>
                    </FocusBlurReveal>
                  </div>
                </div>
              </section>

              {/* =====================================================================
                  SCENE 8: FOOTER COUPLE SIGNATURE & "< BACK TO THE ENVELOPE"
                 ===================================================================== */}
              <footer className="mt-14 px-6 pb-8 text-center">
                <FocusBlurReveal scrollRoot={scrollContainerRef} className="flex flex-col items-center">
                  <div className="flex flex-col items-center leading-[1.3] text-[#1E1C1A]">
                    <span
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="text-[44px] font-normal sm:text-[48px]"
                    >
                      {groomName}
                    </span>
                    <span
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="-my-1 text-[26px] font-normal text-[#38332E]"
                    >
                      {bespoke.connectorWord}
                    </span>
                    <span
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="text-[44px] font-normal sm:text-[48px]"
                    >
                      {brideName}
                    </span>
                  </div>

                  <p className="mt-5 text-[11px] font-normal uppercase tracking-[0.24em] text-[#35302B]">
                    {bespoke.heroDateLine}
                  </p>

                  <button
                    type="button"
                    onClick={handleBackToEnvelope}
                    className="mt-8 inline-flex cursor-pointer items-center gap-1.5 text-[9.5px] font-normal uppercase tracking-[0.26em] text-[#7D756A] transition hover:text-[#221F1C]"
                  >
                    <span>&lt;</span>
                    <span>{bespoke.backToEnvelopeLabel}</span>
                  </button>

                  {shouldShowWatermark(card) && (
                    <p className="mt-5 text-[8px] font-light uppercase tracking-[0.22em] text-[#A29A8F]">
                      {bespoke.envelopeCreditText}
                    </p>
                  )}
                </FocusBlurReveal>
              </footer>
            </main>

        {/* Minimalist Floating Pearl Controls: Auto-Scroll + Music Toggle */}
        {isOpen && !isPreview && (
          <div
            className={`${
              isMobileFrame
                ? 'sticky bottom-3 ml-auto mr-3 w-fit'
                : 'fixed bottom-[max(1.25rem,calc(0.75rem+env(safe-area-inset-bottom)))] right-4'
            } z-40 flex flex-col items-end gap-2`}
          >
            {(card.customDesign?.autoScrollSpeed || 'gentle') !== 'off' && (
              <CompactAutoScrollButton
                isAutoScrolling={isAutoScrolling}
                onToggle={toggleAutoScroll}
                variant="ivory-gold"
              />
            )}

            {card.music?.enabled && musicSpec.source !== 'spotify' && (
              <button
                type="button"
                onClick={toggleMusic}
                aria-label={musicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
                className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E2DBD0] bg-white/92 text-[#3B352E] shadow-[0_8px_22px_rgba(36,30,24,0.16)] backdrop-blur-md transition hover:scale-105 active:scale-95"
              >
                {musicPlaying ? (
                  <Music className="h-4 w-4 animate-pulse text-[#8D7650]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#8E867B]" />
                )}
              </button>
            )}
          </div>
        )}
      </div>

      {/* HAUTE COUTURE COTTON-PAPER RSVP & GUESTBOOK MODAL */}
      <AnimatePresence>
        {rsvpModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRsvpModalOpen(false)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/45 p-4 backdrop-blur-[2px]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              style={{ fontFamily: SANS_FONT }}
              className="relative max-h-[88dvh] w-full max-w-[420px] overflow-y-auto rounded-[20px] border border-[#E6DFD4] bg-[#FAF8F4] p-6 text-[#24211E] shadow-[0_28px_70px_-16px_rgba(24,20,16,0.4)]"
            >
              <button
                type="button"
                onClick={() => setRsvpModalOpen(false)}
                aria-label="Đóng"
                className="absolute right-4 top-4 flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-[#E5DDD2] bg-white text-[#5D544A] hover:bg-[#F3EFE8]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="text-center">
                <p
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="text-[40px] leading-none text-[#1F1C1A]"
                >
                  {rsvpModalTab === 'rsvp' ? bespoke.rsvpScriptHeading : 'Lời chúc'}
                </p>
                <p className="mt-1 text-[9.5px] uppercase tracking-[0.22em] text-[#6B6257]">
                  {groomName} &amp; {brideName}
                </p>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-1.5 rounded-full border border-[#E5DDD2] bg-[#F1ECE4] p-1">
                <button
                  type="button"
                  onClick={() => setRsvpModalTab('rsvp')}
                  className={`cursor-pointer rounded-full py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] transition ${
                    rsvpModalTab === 'rsvp'
                      ? 'bg-white text-[#221F1C] shadow-sm'
                      : 'text-[#6F665B] hover:text-[#221F1C]'
                  }`}
                >
                  Xác nhận tham dự
                </button>
                <button
                  type="button"
                  onClick={() => setRsvpModalTab('wishes')}
                  className={`flex cursor-pointer items-center justify-center gap-1 rounded-full py-1.5 text-[10px] font-medium uppercase tracking-[0.16em] transition ${
                    rsvpModalTab === 'wishes'
                      ? 'bg-white text-[#221F1C] shadow-sm'
                      : 'text-[#6F665B] hover:text-[#221F1C]'
                  }`}
                >
                  <MessageCircleHeart className="h-3 w-3" />
                  <span>Lời chúc ({wishes.length})</span>
                </button>
              </div>

              {rsvpModalTab === 'rsvp' ? (
                rsvpSubmitted ? (
                  <div className="mt-6 rounded-2xl border border-[#E6DFD4] bg-white p-6 text-center">
                    <CheckCircle2 className="mx-auto h-9 w-9 text-[#8D7650]" />
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#24211E]">
                      Cảm ơn bạn đã phản hồi!
                    </p>
                    <p className="mt-1.5 text-xs text-[#6B6257]">
                      Sự hiện diện của bạn là niềm hạnh phúc lớn nhất của {groomName} &amp; {brideName}.
                    </p>
                    <button
                      type="button"
                      onClick={() => setRsvpModalTab('wishes')}
                      className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[#24211E] px-5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] text-white hover:bg-[#3A3530]"
                    >
                      <Heart className="h-3 w-3" />
                      <span>Gửi thêm lời chúc phúc</span>
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleSubmitRsvp} className="mt-5 space-y-3.5">
                    <div>
                      <label className="mb-1 block text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#5C5349]">
                        Họ và tên khách mời *
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={rsvpGuestName}
                        onChange={(e) => setRsvpGuestName(e.target.value)}
                        placeholder="VD: Nguyễn Minh Anh"
                        className="w-full rounded-xl border border-[#E2DAD0] bg-white px-3.5 py-2.5 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                      <div>
                        <label className="mb-1 block text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#5C5349]">
                          Số điện thoại
                        </label>
                        <input
                          type="tel"
                          maxLength={25}
                          value={rsvpPhone}
                          onChange={(e) => setRsvpPhone(e.target.value)}
                          placeholder="09xx xxx xxx"
                          className="w-full rounded-xl border border-[#E2DAD0] bg-white px-3.5 py-2.5 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                        />
                      </div>
                      <div>
                        <label className="mb-1 block text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#5C5349]">
                          Khách của
                        </label>
                        <select
                          value={rsvpSide}
                          onChange={(e) => setRsvpSide(e.target.value as 'groom' | 'bride')}
                          className="w-full rounded-xl border border-[#E2DAD0] bg-white px-3 py-2.5 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                        >
                          <option value="groom">Nhà Trai ({groomName})</option>
                          <option value="bride">Nhà Gái ({brideName})</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('attending')}
                        className={`cursor-pointer rounded-xl border py-2.5 text-[10px] font-medium uppercase tracking-[0.14em] transition ${
                          rsvpStatus === 'attending'
                            ? 'border-[#24211E] bg-[#24211E] text-white'
                            : 'border-[#E2DAD0] bg-white text-[#5A5248]'
                        }`}
                      >
                        Sẽ tham dự
                      </button>
                      <button
                        type="button"
                        onClick={() => setRsvpStatus('declined')}
                        className={`cursor-pointer rounded-xl border py-2.5 text-[10px] font-medium uppercase tracking-[0.14em] transition ${
                          rsvpStatus === 'declined'
                            ? 'border-[#24211E] bg-[#24211E] text-white'
                            : 'border-[#E2DAD0] bg-white text-[#5A5248]'
                        }`}
                      >
                        Rất tiếc bận việc
                      </button>
                    </div>

                    {rsvpStatus === 'attending' && (
                      <div>
                        <label className="mb-1 block text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#5C5349]">
                          Số lượng người đi cùng
                        </label>
                        <input
                          type="number"
                          min={1}
                          max={10}
                          value={rsvpGuestCount}
                          onChange={(e) => setRsvpGuestCount(Number(e.target.value) || 1)}
                          className="w-full rounded-xl border border-[#E2DAD0] bg-white px-3.5 py-2 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                        />
                      </div>
                    )}

                    <div>
                      <label className="mb-1 block text-[9.5px] font-medium uppercase tracking-[0.18em] text-[#5C5349]">
                        Ghi chú (xe đưa đón, ăn chay, lời nhắn)
                      </label>
                      <textarea
                        rows={2}
                        maxLength={400}
                        value={rsvpNote}
                        onChange={(e) => setRsvpNote(e.target.value)}
                        placeholder="VD: Mình cần xe đưa đón từ trung tâm..."
                        className="w-full resize-none rounded-xl border border-[#E2DAD0] bg-white px-3.5 py-2 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                      />
                    </div>

                    {rsvpError && (
                      <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
                        {rsvpError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={rsvpSubmitting}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#24211E] py-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-white transition hover:bg-[#3A3530] active:scale-[0.99] disabled:opacity-60"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>{rsvpSubmitting ? 'Đang gửi...' : 'Gửi xác nhận'}</span>
                    </button>
                  </form>
                )
              ) : (
                <div className="mt-5 space-y-4">
                  <form onSubmit={handleSubmitWish} className="space-y-2.5">
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        maxLength={80}
                        value={wishAuthor}
                        onChange={(e) => setWishAuthor(e.target.value)}
                        placeholder="Tên của bạn *"
                        className="rounded-xl border border-[#E2DAD0] bg-white px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                      />
                      <input
                        type="text"
                        maxLength={60}
                        value={wishRelation}
                        onChange={(e) => setWishRelation(e.target.value)}
                        placeholder="Quan hệ (Bạn thân...)"
                        className="rounded-xl border border-[#E2DAD0] bg-white px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      maxLength={600}
                      value={wishMessage}
                      onChange={(e) => setWishMessage(e.target.value)}
                      placeholder="Viết lời chúc hạnh phúc tới cô dâu & chú rể..."
                      className="w-full resize-none rounded-xl border border-[#E2DAD0] bg-white px-3.5 py-2 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                    />
                    {wishError && (
                      <p className="rounded-xl bg-rose-50 px-3 py-2 text-[11px] font-medium text-rose-700">
                        {wishError}
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={wishSubmitting}
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#24211E] py-2.5 text-[10.5px] font-medium uppercase tracking-[0.22em] text-white hover:bg-[#3A3530] disabled:opacity-60"
                    >
                      <Heart className="h-3.5 w-3.5" />
                      <span>{wishSubmitted ? 'Đã gửi lời chúc!' : 'Gửi lời chúc phúc'}</span>
                    </button>
                  </form>

                  <div className="max-h-48 space-y-2 overflow-y-auto pr-1">
                    {wishes.length === 0 ? (
                      <p className="py-4 text-center text-xs text-[#7D7469]">
                        Hãy là người đầu tiên gửi lời chúc tới {groomName} &amp; {brideName}.
                      </p>
                    ) : (
                      wishes.map((w) => (
                        <div
                          key={w.id}
                          className="rounded-xl border border-[#EAE3D8] bg-white px-3.5 py-2.5"
                        >
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="font-semibold text-[#24211E]">{w.authorName}</span>
                            <span className="text-[#8B8276]">{w.relationship}</span>
                          </div>
                          <p className="mt-1 text-xs leading-relaxed text-[#4E4740]">{w.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* OFFICIAL SPOTIFY EMBED MINI-PLAYER DOCK (when Spotify track link is selected) */}
      {musicSpec.source === 'spotify' && musicSpec.spotifyTrackId && (
        <OfficialSpotifyDock
          spotifyTrackId={musicSpec.spotifyTrackId}
          trackTitle={card.music.trackTitle}
          visible={card.music.enabled && isOpen}
          contained={isMobileFrame}
        />
      )}

      {/* REAL VIETQR DIGITAL GIFT MODAL */}
      {giftModalOpen && (
        <Suspense fallback={null}>
          <DigitalGiftModal
            isOpen={giftModalOpen}
            onClose={() => setGiftModalOpen(false)}
            bankGroom={card.bankGroom}
            bankBride={card.bankBride}
            groomShortName={groomName}
            brideShortName={brideName}
            themeId={card.themeId}
          />
        </Suspense>
      )}

      {/* POLAROID PHOTO LIGHTBOX */}
      <AnimatePresence>
        {lightboxIndex !== null && lightboxPhotos[lightboxIndex] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIndex(null)}
            className="fixed inset-0 z-[90] flex items-center justify-center bg-black/82 p-4 backdrop-blur-sm"
          >
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Đóng ảnh"
              className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
            >
              <X className="h-5 w-5" />
            </button>

            {lightboxPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) =>
                    prev === null ? 0 : (prev - 1 + lightboxPhotos.length) % lightboxPhotos.length
                  );
                }}
                aria-label="Ảnh trước"
                className="absolute left-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:left-6"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
            )}

            <motion.div
              key={lightboxPhotos[lightboxIndex]}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              className="max-w-[90vw] bg-white p-2.5 pb-8 shadow-2xl sm:max-w-[460px]"
            >
              <img
                src={lightboxPhotos[lightboxIndex]}
                alt={`${groomName} & ${brideName}`}
                className="max-h-[72dvh] w-full object-contain"
              />
              <p
                style={{ fontFamily: SCRIPT_FONT }}
                className="mt-2 text-center text-2xl text-[#2A2520]"
              >
                {groomName} {bespoke.connectorWord} {brideName}
              </p>
            </motion.div>

            {lightboxPhotos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setLightboxIndex((prev) =>
                    prev === null ? 0 : (prev + 1) % lightboxPhotos.length
                  );
                }}
                aria-label="Ảnh tiếp theo"
                className="absolute right-3 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25 sm:right-6"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
