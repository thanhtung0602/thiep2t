import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  MapPin,
  MessageCircleHeart,
  Music,
  Send,
  VolumeX,
  X,
} from 'lucide-react';
import { useWedding } from '../../context/WeddingContext';
import { WeddingCardData } from '../../types/wedding';
import {
  DEFAULT_FLATLAY_TIMELINE,
  resolveFlatLayPearlData,
} from '../../utils/bespokeTemplates';
import { musicPlayer } from '../../utils/musicPlayer';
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
}

const SCRIPT_FONT = '"Alex Brush", "Great Vibes", "Dancing Script", cursive';
const SANS_FONT = '"Montserrat", "Be Vietnam Pro", system-ui, sans-serif';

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
      viewport={{ once: true, amount: 0.22, root: scrollRoot }}
      transition={{ duration: 0.85, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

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
}) => {
  const { submitRsvp, submitWish, getWishesBySlug } = useWedding();
  const reducedMotion = useReducedMotion();
  const bespoke = useMemo(() => resolveFlatLayPearlData(card), [card]);
  const timelineItems = useMemo(
    () => (card.timeline && card.timeline.length > 0 ? card.timeline : DEFAULT_FLATLAY_TIMELINE),
    [card.timeline]
  );

  // Envelope open state (controlled when Studio passes envelopeOpenExternal)
  const [internalOpen, setInternalOpen] = useState<boolean>(Boolean(isPreview));
  const isOpen =
    typeof envelopeOpenExternal === 'boolean' ? envelopeOpenExternal : internalOpen;

  const [isOpeningEnvelope, setIsOpeningEnvelope] = useState(false);
  const [carDriving, setCarDriving] = useState(false);
  const carTimerRef = useRef<number | null>(null);
  const openTimerRef = useRef<number | null>(null);

  // Interactive modals (RSVP + Wishes, VietQR Gifts, Polaroid Lightbox)
  const [rsvpModalOpen, setRsvpModalOpen] = useState(false);
  const [rsvpModalTab, setRsvpModalTab] = useState<'rsvp' | 'wishes'>('rsvp');
  const [giftModalOpen, setGiftModalOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  // RSVP form state
  const [rsvpGuestName, setRsvpGuestName] = useState(guestName || '');
  const [rsvpPhone, setRsvpPhone] = useState('');
  const [rsvpStatus, setRsvpStatus] = useState<'attending' | 'declined'>('attending');
  const [rsvpGuestCount, setRsvpGuestCount] = useState(1);
  const [rsvpSide, setRsvpSide] = useState<'groom' | 'bride'>('groom');
  const [rsvpNote, setRsvpNote] = useState('');
  const [rsvpSubmitted, setRsvpSubmitted] = useState(false);

  // Guestbook wish form state
  const [wishAuthor, setWishAuthor] = useState(guestName || '');
  const [wishRelation, setWishRelation] = useState('Bạn bè thân thiết');
  const [wishMessage, setWishMessage] = useState('');
  const [wishSubmitted, setWishSubmitted] = useState(false);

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

  useEffect(() => {
    const unsub = musicPlayer.subscribe((playing) => setMusicPlaying(playing));
    return () => {
      unsub();
      if (!isPreview) {
        musicPlayer.stop();
      }
    };
  }, [isPreview]);

  // Trigger replay of car drive-up animation when Studio clicks "Xem lại hiệu ứng"
  const prevReplayRef = useRef(animationReplayNonce);
  useEffect(() => {
    if (animationReplayNonce !== prevReplayRef.current) {
      prevReplayRef.current = animationReplayNonce;
      setIsOpeningEnvelope(false);
      if (isOpen && bespoke.showVintageCarTransition && !reducedMotion) {
        setCarDriving(true);
        if (carTimerRef.current) window.clearTimeout(carTimerRef.current);
        carTimerRef.current = window.setTimeout(() => setCarDriving(false), 2400);
      }
    }
  }, [animationReplayNonce, isOpen, bespoke.showVintageCarTransition, reducedMotion]);

  useEffect(() => {
    return () => {
      if (carTimerRef.current) window.clearTimeout(carTimerRef.current);
      if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    };
  }, []);

  const setOpenState = (next: boolean) => {
    if (typeof envelopeOpenExternal !== 'boolean') {
      setInternalOpen(next);
    }
    onEnvelopeOpenChange?.(next);
  };

  const handleOpenEnvelope = () => {
    if (isOpeningEnvelope) return;
    setIsOpeningEnvelope(true);

    if (!isPreview && card.music.enabled) {
      musicPlayer.startAuto(card.music.trackId, card.music.customAudioUrl);
    }

    const revealDelay = reducedMotion ? 80 : 540;
    if (openTimerRef.current) window.clearTimeout(openTimerRef.current);
    openTimerRef.current = window.setTimeout(() => {
      setOpenState(true);
      setIsOpeningEnvelope(false);
      if (bespoke.showVintageCarTransition && !reducedMotion) {
        setCarDriving(true);
        if (carTimerRef.current) window.clearTimeout(carTimerRef.current);
        carTimerRef.current = window.setTimeout(() => setCarDriving(false), 2350);
      }
    }, revealDelay);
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
    } else {
      musicPlayer.startAuto(card.music.trackId, card.music.customAudioUrl);
    }
  };

  const handleSubmitRsvp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rsvpGuestName.trim()) return;
    submitRsvp({
      slug: card.slug,
      guestName: rsvpGuestName.trim(),
      phone: rsvpPhone.trim(),
      status: rsvpStatus,
      guestCount: rsvpStatus === 'attending' ? Math.max(1, rsvpGuestCount) : 0,
      side: rsvpSide,
      note: rsvpNote.trim(),
    });
    setRsvpSubmitted(true);
  };

  const handleSubmitWish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wishAuthor.trim() || !wishMessage.trim()) return;
    submitWish({
      slug: card.slug,
      authorName: wishAuthor.trim(),
      relationship: wishRelation.trim() || 'Khách mời',
      message: wishMessage.trim(),
    });
    setWishMessage('');
    setWishSubmitted(true);
    window.setTimeout(() => setWishSubmitted(false), 2800);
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

  const studioClickableClass = (section: FlatLaySectionFocusId) =>
    onSelectEditSection
      ? `group/edit relative cursor-pointer transition-all ${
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

  const cottonPaperStyle: React.CSSProperties = {
    backgroundColor: '#F7F5F2',
    backgroundImage:
      'radial-gradient(rgba(165,152,135,0.09) 0.75px, transparent 0.75px), radial-gradient(rgba(255,255,255,0.7) 0.75px, #F7F5F2 0.75px)',
    backgroundSize: '18px 18px',
    backgroundPosition: '0 0, 9px 9px',
    fontFamily: SANS_FONT,
    color: '#24211E',
  };

  const groomName = card.groom.shortName.trim() || card.groom.fullName.trim() || 'Minh Khôi';
  const brideName = card.bride.shortName.trim() || card.bride.fullName.trim() || 'Thảo Nhi';

  return (
    <div
      className={`relative w-full overflow-x-clip ${
        isMobileFrame
          ? 'min-h-full bg-[#F7F5F2]'
          : 'min-h-[100dvh] bg-[#EAE6DF] sm:py-6 sm:px-4'
      }`}
    >
      {/* Centered Flat-Lay Cotton Paper Column (Exact 9:16 editorial phone canvas on desktop & full-bleed on mobile) */}
      <div
        style={cottonPaperStyle}
        className={`relative mx-auto w-full overflow-x-clip ${
          isMobileFrame
            ? 'min-h-full'
            : 'max-w-[440px] min-h-[100dvh] sm:min-h-[820px] sm:rounded-[28px] sm:shadow-[0_32px_90px_-24px_rgba(38,31,24,0.28)] sm:ring-1 sm:ring-white/80'
        }`}
      >
        {/* ========================================================================
            SCENE 0: CLOSED ENVELOPE COVER (Exact Match to Video Frames 1 - 3)
           ======================================================================== */}
        <AnimatePresence mode="wait">
          {!isOpen ? (
            <motion.section
              key="flatlay-envelope-cover"
              initial={{ opacity: 0, filter: reducedMotion ? 'none' : 'blur(8px)' }}
              animate={{
                opacity: isOpeningEnvelope ? 0 : 1,
                filter: isOpeningEnvelope
                  ? 'blur(5px)'
                  : 'blur(0px)',
              }}
              exit={{ opacity: 0, filter: reducedMotion ? 'none' : 'blur(6px)' }}
              transition={{ duration: isOpeningEnvelope ? 0.52 : 0.95, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => {
                if (onSelectEditSection) onSelectEditSection('envelope');
              }}
              className={`relative flex flex-col items-center justify-center px-6 py-14 text-center ${
                isMobileFrame ? 'min-h-[740px]' : 'min-h-[100dvh] sm:min-h-[820px]'
              }`}
            >
              {renderStudioBadge('envelope', 'Bìa Phong Bì')}

              {guestName && (
                <p className="mb-3 rounded-full border border-[#DFD8CC] bg-white/70 px-3.5 py-1 text-[10px] font-medium uppercase tracking-[0.22em] text-[#6B6257]">
                  Kính gửi: {guestName}
                </p>
              )}

              {/* Top Minimalist Eyebrow */}
              <p className="max-w-[320px] text-[10px] font-normal uppercase tracking-[0.26em] text-[#2B2723] sm:text-[11px]">
                {bespoke.envelopeIntroText}
              </p>

              {/* Stacked 3-Line Editorial Calligraphy Couple Names */}
              <div className="mt-6 flex flex-col items-center leading-[0.86] text-[#1E1C1A]">
                <span
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="text-[48px] font-normal sm:text-[56px]"
                >
                  {groomName}
                </span>
                <span
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="-my-1 text-[28px] font-normal text-[#38332E] sm:text-[32px]"
                >
                  {bespoke.connectorWord}
                </span>
                <span
                  style={{ fontFamily: SCRIPT_FONT }}
                  className="text-[48px] font-normal sm:text-[56px]"
                >
                  {brideName}
                </span>
              </div>

              {/* Crisp White Cotton Horizontal Envelope + Top-Right Floral Bouquet + Pearl Wax Seal */}
              <motion.button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEnvelope();
                }}
                whileHover={reducedMotion ? undefined : { scale: 1.018 }}
                whileTap={{ scale: 0.985 }}
                aria-label="Mở phong bì thiệp cưới"
                className="group relative mt-8 w-[88%] max-w-[332px] cursor-pointer text-left focus:outline-none"
              >
                {/* Envelope Outer Body */}
                <div
                  className="relative aspect-[1.46/1] w-full rounded-[3px] bg-gradient-to-br from-[#FFFFFF] via-[#FBF9F6] to-[#F2EEE7] shadow-[0_18px_36px_-10px_rgba(36,30,24,0.22),0_4px_10px_rgba(36,30,24,0.08)]"
                  style={{ border: '1px solid rgba(226, 220, 210, 0.85)' }}
                >
                  {/* Subtle Diagonal Envelope Flap & Side Creases */}
                  <svg
                    viewBox="0 0 340 232"
                    fill="none"
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full"
                  >
                    {/* Bottom pocket seams */}
                    <path d="M0 232 L132 132 M340 232 L208 132" stroke="#E4DED4" strokeWidth="1" />
                    {/* Top V-flap subtle shading */}
                    <path
                      d="M0 0 L170 144 L340 0 Z"
                      fill="#FDFCF9"
                      fillOpacity="0.65"
                      stroke="#E2DBD0"
                      strokeWidth="1.2"
                    />
                    <path
                      d="M1 1 L170 145 L339 1"
                      stroke="rgba(38,32,26,0.06)"
                      strokeWidth="3"
                    />
                  </svg>

                  {/* Tiny White Jasmine Sprig tucked right behind Wax Seal */}
                  <div className="pointer-events-none absolute left-1/2 top-[43%] z-10 -translate-x-1/2 -translate-y-1/2 -rotate-12">
                    <WhiteJasmineSprig className="w-12 sm:w-14" />
                  </div>

                  {/* Matte Embossed Pearl-Ivory Botanical Wax Seal */}
                  <motion.div
                    animate={reducedMotion ? undefined : { scale: [1, 1.04, 1] }}
                    transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
                    className="pointer-events-none absolute left-1/2 top-[63%] z-20 -translate-x-1/2 -translate-y-1/2"
                  >
                    <PearlWaxSeal className="h-[58px] w-[58px] sm:h-[64px] sm:w-[64px]" />
                  </motion.div>
                </div>

                {/* Lush White Rose & Trailing Sage Greenery Bouquet on Top-Right Corner */}
                <img
                  src="/images/covers/floral-nordic-sage.webp"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-7 -top-11 z-30 w-36 -scale-x-100 rotate-[18deg] object-contain drop-shadow-[0_10px_14px_rgba(32,28,24,0.16)] sm:w-40"
                />
              </motion.button>

              {/* Clickable "OPEN THE ENVELOPE" Text */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleOpenEnvelope();
                }}
                className="mt-9 cursor-pointer border-b border-transparent pb-0.5 text-[11px] font-normal uppercase tracking-[0.3em] text-[#24211E] transition hover:border-[#8F8577] hover:text-[#6B5F4F]"
              >
                {bespoke.envelopeOpenLabel}
              </button>

              {/* Subtle Couture Footer Credit */}
              <p className="mt-5 text-[8.5px] font-light uppercase tracking-[0.24em] text-[#8E867B]">
                {bespoke.envelopeCreditText}
              </p>
            </motion.section>
          ) : (
            /* ========================================================================
               OPENED FLAT-LAY STATIONERY SUITE (Exact Match to Video Frames 4 - 15)
               ======================================================================== */
            <motion.main
              key="flatlay-open-suite"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
              className="relative pb-16 pt-14 sm:pt-16"
            >
              {/* SIGNATURE VINTAGE BRIDAL CAR OVERHEAD SWEEP (Frames 4 -> 5 -> 6!) */}
              <AnimatePresence>
                {carDriving && (
                  <motion.div
                    key="vintage-car-sweep"
                    initial={{ y: '78vh', opacity: 0.96 }}
                    animate={{ y: '-85vh', opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 2.15, ease: [0.36, 0.04, 0.24, 1] }}
                    className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center"
                  >
                    <VintageWeddingCarOverhead className="w-[260px] sm:w-[290px]" />
                  </motion.div>
                )}
              </AnimatePresence>

              {/* =====================================================================
                  SCENE 1: OPENED FLORAL ENVELOPE + ARCHED CARD + 2 POLAROIDS + OVAL TAG
                  Exact z-order matching Video Frame 6:
                  - z-10: Open floral-lined envelope & peeking polaroid (BEHIND main arch!)
                  - z-15: Upper-right tilted polaroid (tucked BEHIND right edge of main arch!)
                  - z-20: Main arched white invitation card (100% unobstructed text!)
                  - z-30: Top-right oval tag + tassel, lower-right polaroid, bottom-left oval tag + tassel
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('hero')}
                className={`px-3.5 pt-2 ${studioClickableClass('hero')}`}
              >
                {renderStudioBadge('hero', 'Bìa & 3 Ảnh Polaroid')}

                {/* 1A. Top Open White Envelope (z-10, sits BEHIND the Arched Card just like Frame 6!) */}
                <div className="relative z-10 mx-auto w-[92%] max-w-[366px]">
                  {/* Open Pointed Envelope Flap with Watercolor Botanical Liner */}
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

                  {/* Envelope Body Pocket */}
                  <div className="relative -mt-px h-[136px] w-full rounded-b-[3px] bg-gradient-to-b from-[#FAF8F5] to-[#F2EEE7] shadow-[0_14px_28px_-12px_rgba(36,30,24,0.16)]">
                    {/* Left Peeking Tilted Polaroid tucked inside envelope pocket */}
                    <motion.button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onSelectEditSection) {
                          onSelectEditSection('hero');
                        } else {
                          openPhotoInLightbox(bespoke.envelopePolaroidUrl);
                        }
                      }}
                      initial={{ y: 20, opacity: 0.7 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ duration: 0.95, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
                      className="absolute -top-[54px] left-[6%] z-10 w-[44%] -rotate-[7deg] cursor-pointer bg-white p-1.5 pb-4 shadow-[0_10px_22px_rgba(34,28,22,0.18)] transition hover:scale-[1.03]"
                    >
                      <div className="aspect-[4/3.6] w-full overflow-hidden bg-[#EAE5DD]">
                        <img
                          src={bespoke.envelopePolaroidUrl}
                          alt={`${groomName} & ${brideName}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </motion.button>

                    {/* White Front Diagonal Pocket Fold covering lower half of peeking Polaroid */}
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
                  {/* Top-Right Oval Ivory Tag + Gold Silk Tassel (z-30, sits high on envelope right so tassel hangs cleanly over upper Polaroid) */}
                  <FocusBlurReveal
                    delay={0.16}
                    scrollRoot={scrollContainerRef}
                    className="absolute -right-1 -top-[124px] z-30 w-[41%] rotate-[10deg]"
                  >
                    <div className="relative flex aspect-[0.76/1] flex-col items-center justify-center rounded-full bg-[#F4F1EA] px-3 text-center shadow-[0_14px_26px_-8px_rgba(36,30,24,0.22)]">
                      <div className="pointer-events-none absolute inset-[5px] rounded-full border border-white/95" />
                      <p className="text-[7px] font-normal uppercase leading-snug tracking-[0.2em] text-[#2F2B27]">
                        {bespoke.topOvalLine1}
                      </p>
                      <p
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="my-0.5 text-[21px] leading-none text-[#1F1C1A]"
                      >
                        {bespoke.topOvalScript}
                      </p>
                      <p className="text-[7px] font-normal uppercase leading-snug tracking-[0.2em] text-[#2F2B27]">
                        {bespoke.topOvalLine2}
                      </p>
                      {/* Hanging Gold Silk Tassel dangling neatly over the upper Polaroid edge */}
                      <div className="pointer-events-none absolute -bottom-[52px] left-1/2 -translate-x-1/2 rotate-[-10deg]">
                        <GoldSilkTassel className="h-[64px] w-5" />
                      </div>
                    </div>
                  </FocusBlurReveal>

                  {/* Upper-Right Tilted Polaroid (z-10: tucked cleanly BEHIND the right edge of the Main Arched Card!) */}
                  <FocusBlurReveal
                    delay={0.2}
                    scrollRoot={scrollContainerRef}
                    className="absolute -right-1 top-[72px] z-10 w-[44%] rotate-[18deg]"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onSelectEditSection) {
                          onSelectEditSection('hero');
                        } else {
                          openPhotoInLightbox(bespoke.polaroidTopUrl);
                        }
                      }}
                      className="block w-full cursor-pointer bg-white p-1.5 pb-5 shadow-[0_14px_28px_-8px_rgba(34,28,22,0.2)] transition hover:scale-[1.03]"
                    >
                      <div className="aspect-[4/3.8] w-full overflow-hidden bg-[#EAE5DD]">
                        <img
                          src={bespoke.polaroidTopUrl}
                          alt="Khoảnh khắc cưới 1"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </button>
                  </FocusBlurReveal>

                  {/* Main Left-Aligned Arched White Debossed Paper Card (z-20: IN FRONT of both envelope & upper Polaroid!) */}
                  <FocusBlurReveal
                    delay={0.06}
                    scrollRoot={scrollContainerRef}
                    className="relative z-20 ml-1 w-[67%] rounded-t-[150px] bg-[#FFFFFF] px-4 pb-24 pt-16 text-center shadow-[0_22px_44px_-14px_rgba(36,30,24,0.18),0_4px_12px_rgba(36,30,24,0.06)]"
                  >
                    {/* Embossed Recessed Inner Arch Frame */}
                    <div className="pointer-events-none absolute inset-[8px] rounded-t-[142px] border border-[#EAE5DC]" />

                    {/* Top-Left White Rose & Trailing Sage Greenery Bouquet */}
                    <img
                      src="/images/covers/floral-nordic-sage.webp"
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -left-8 -top-7 z-20 w-28 rotate-[10deg] object-contain drop-shadow-[0_10px_14px_rgba(32,28,24,0.14)]"
                    />

                    <p className="relative z-10 text-[8.5px] font-normal uppercase tracking-[0.22em] text-[#35302B]">
                      {bespoke.heroEyebrow}
                    </p>

                    <div className="relative z-10 mt-3.5 flex flex-col items-center leading-[0.94] text-[#1D1B19]">
                      <span
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="whitespace-nowrap text-[34px] font-normal sm:text-[38px]"
                      >
                        {groomName}
                      </span>
                      <span
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="my-0.5 text-[22px] font-normal text-[#38332E]"
                      >
                        {bespoke.connectorWord}
                      </span>
                      <span
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="whitespace-nowrap text-[34px] font-normal sm:text-[38px]"
                      >
                        {brideName}
                      </span>
                    </div>

                    <div className="relative z-10 mt-5 space-y-1">
                      <p className="text-[10.5px] font-normal uppercase tracking-[0.19em] text-[#262320]">
                        {bespoke.heroDateLine}
                      </p>
                      <p className="text-[9px] font-light uppercase tracking-[0.2em] text-[#4E4740]">
                        {bespoke.heroTimeLine}
                      </p>
                    </div>

                    <p className="relative z-10 mx-auto mt-4 max-w-[175px] whitespace-pre-line text-[8px] font-normal uppercase leading-[1.7] tracking-[0.15em] text-[#3A3530]">
                      {bespoke.heroVenueLines}
                    </p>
                  </FocusBlurReveal>

                  {/* Tiny White Blossom Sprig tucked between Upper & Lower Polaroids */}
                  <div className="pointer-events-none absolute right-1 top-[202px] z-30">
                    <WhiteJasmineSprig className="w-11" />
                  </div>

                  {/* Lower-Right Tilted Polaroid (starts cleanly below the date line, NEVER covering date/venue!) */}
                  <FocusBlurReveal
                    delay={0.26}
                    scrollRoot={scrollContainerRef}
                    className="absolute bottom-[104px] -right-2 z-30 w-[40%] -rotate-[14deg]"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        if (onSelectEditSection) {
                          onSelectEditSection('hero');
                        } else {
                          openPhotoInLightbox(bespoke.polaroidBottomUrl);
                        }
                      }}
                      className="block w-full cursor-pointer bg-white p-1.5 pb-5 shadow-[0_18px_34px_-10px_rgba(34,28,22,0.24)] transition hover:scale-[1.03]"
                    >
                      <div className="aspect-[4/3.8] w-full overflow-hidden bg-[#EAE5DD]">
                        <img
                          src={bespoke.polaroidBottomUrl}
                          alt="Khoảnh khắc cưới 2"
                          className="h-full w-full object-cover"
                        />
                      </div>
                    </button>
                  </FocusBlurReveal>

                  {/* Flowing Ivory Silk Ribbon curving from Lower Polaroid toward Bottom Oval Tag */}
                  <div className="pointer-events-none absolute bottom-[52px] right-[12px] z-20">
                    <IvorySilkRibbonDivider className="w-[215px] -rotate-[16deg]" withBlossom />
                  </div>

                  {/* Bottom-Left Oval Ivory Tag + Gold Silk Tassel (sits cleanly BELOW venue text in the empty lower arch margin!) */}
                  <FocusBlurReveal
                    delay={0.2}
                    scrollRoot={scrollContainerRef}
                    className="absolute bottom-[10px] left-[9%] z-30 w-[39%] -rotate-[4deg]"
                  >
                    <div className="relative flex aspect-[0.76/1] flex-col items-center justify-center rounded-full bg-[#F4F1EA] px-3 text-center shadow-[0_16px_28px_-10px_rgba(36,30,24,0.22)]">
                      <div className="pointer-events-none absolute inset-[5px] rounded-full border border-white/95" />
                      <p className="text-[7px] font-normal uppercase leading-snug tracking-[0.19em] text-[#2F2B27]">
                        {bespoke.bottomOvalLine1}
                      </p>
                      <p
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="my-0.5 text-[22px] leading-none text-[#1F1C1A]"
                      >
                        {bespoke.bottomOvalScript}
                      </p>
                      <p className="text-[7px] font-normal uppercase leading-snug tracking-[0.19em] text-[#2F2B27]">
                        {bespoke.bottomOvalLine2}
                      </p>
                      {/* Hanging Gold Silk Tassel extending cleanly into top white margin of Love Story card */}
                      <div className="pointer-events-none absolute -bottom-[54px] left-1/2 -translate-x-1/2 rotate-[4deg]">
                        <GoldSilkTassel className="h-[68px] w-5" />
                      </div>
                    </div>
                  </FocusBlurReveal>
                </div>
              </section>

              {/* =====================================================================
                  SCENE 2: TILTED "OUR LOVE STORY" WHITE CARD (Frames 6 - 7 & 15)
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('story')}
                className={`mt-4 px-6 ${studioClickableClass('story')}`}
              >
                {renderStudioBadge('story', 'Chuyện Tình Yêu')}

                <FocusBlurReveal scrollRoot={scrollContainerRef} className="relative mx-auto max-w-[348px]">
                  {/* Top-Left White Rose & Sage Bouquet overlapping outer corner only */}
                  <img
                    src="/images/covers/floral-nordic-sage.webp"
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-8 -top-9 z-20 w-28 rotate-[8deg] object-contain drop-shadow-[0_10px_14px_rgba(32,28,24,0.14)]"
                  />

                  <div className="relative -rotate-[7deg] bg-[#FFFFFF] px-7 pb-10 pt-14 text-center shadow-[0_20px_42px_-14px_rgba(36,30,24,0.18),0_4px_10px_rgba(36,30,24,0.05)]">
                    {/* Embossed inner rectangular hairline */}
                    <div className="pointer-events-none absolute inset-[8px] border border-[#ECE7DE]" />

                    <h2 className="relative z-10 flex flex-wrap items-baseline justify-center gap-x-2 text-[#221F1C]">
                      <span className="text-[11px] font-normal uppercase tracking-[0.24em]">
                        {bespoke.storyPrefix}
                      </span>
                      <span style={{ fontFamily: SCRIPT_FONT }} className="text-[31px] leading-none">
                        {bespoke.storyScript}
                      </span>
                      <span className="text-[11px] font-normal uppercase tracking-[0.24em]">
                        {bespoke.storySuffix}
                      </span>
                    </h2>

                    <p className="relative z-10 mt-5 whitespace-pre-line text-[9.5px] font-normal uppercase leading-[2] tracking-[0.17em] text-[#35302B]">
                      {card.loveStoryText}
                    </p>
                  </div>

                  {/* Flowing Ivory Silk Ribbon sweeping beneath the tilted Love Story card */}
                  <div className="pointer-events-none relative z-20 -mt-4 flex justify-end pr-2">
                    <IvorySilkRibbonDivider className="w-[235px] -rotate-[4deg]" withBlossom={false} />
                  </div>
                </FocusBlurReveal>
              </section>

              {/* =====================================================================
                  SCENE 3: SIDE-OPENING INTERACTIVE RSVP ENVELOPE (Frames 7 - 8 & 15)
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('rsvp')}
                className={`mt-12 px-4 ${studioClickableClass('rsvp')}`}
              >
                {renderStudioBadge('rsvp', 'Phong Bì RSVP')}

                <div className="relative mx-auto max-w-[376px] pt-4">
                  {/* Peeking Botanical Floral Liner Wing on Far Right */}
                  <div
                    className="pointer-events-none absolute right-[-2px] top-[56px] z-0 h-[150px] w-[90px] overflow-hidden opacity-90"
                    style={{ clipPath: 'polygon(0 0, 100% 50%, 0 100%)' }}
                  >
                    <FloralEnvelopeLinerPattern />
                  </div>

                  {/* Sliding Cream Debossed RSVP Card (slides out cleanly to the right with safe left inset!) */}
                  <motion.div
                    initial={reducedMotion ? { x: 0, opacity: 1 } : { x: -42, opacity: 0.45 }}
                    whileInView={{ x: 0, opacity: 1 }}
                    viewport={{ once: true, amount: 0.3, root: scrollContainerRef }}
                    transition={{ duration: 1.05, ease: [0.22, 1, 0.36, 1] }}
                    className="relative z-10 ml-auto w-[74%] bg-[#F4F0E8] py-10 pl-[24%] pr-4 text-center shadow-[0_18px_36px_-12px_rgba(36,30,24,0.2)]"
                  >
                    <div className="pointer-events-none absolute inset-[7px] border border-white/95" />
                    <div className="relative z-10">
                      <p
                        style={{ fontFamily: SCRIPT_FONT }}
                        className="text-[44px] leading-none text-[#1E1C1A]"
                      >
                        {bespoke.rsvpScriptHeading}
                      </p>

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
                        <p className="text-[8px] font-normal uppercase tracking-[0.16em]">
                          {bespoke.rsvpSubLine1}
                        </p>
                        <p
                          style={{ fontFamily: SCRIPT_FONT }}
                          className="text-[24px] leading-[1.08] text-[#1F1C1A]"
                        >
                          {bespoke.rsvpSubScript}
                        </p>
                        <p className="text-[8px] font-normal uppercase tracking-[0.16em]">
                          {bespoke.rsvpSubLine2}
                        </p>
                      </div>
                    </div>
                  </motion.div>

                  {/* Left Side-Opening White Cotton Envelope Sleeve (sized strictly so it NEVER overlaps RSVP text!) */}
                  <div className="pointer-events-none absolute left-0 top-[8px] z-20 h-[244px] w-[46%]">
                    <div
                      className="h-full w-full bg-gradient-to-br from-[#FFFFFF] via-[#FBF9F6] to-[#F1EDE6] shadow-[8px_12px_26px_-10px_rgba(36,30,24,0.22)]"
                      style={{
                        clipPath: 'polygon(0 0, 98% 0, 66% 50%, 98% 100%, 0 100%)',
                        borderLeft: '1px solid rgba(226,220,210,0.8)',
                      }}
                    />
                    {/* Top-Left White Rose & Trailing Greenery Bouquet */}
                    <img
                      src="/images/covers/floral-nordic-sage.webp"
                      alt=""
                      aria-hidden="true"
                      className="absolute -left-5 -top-7 z-20 w-28 rotate-[12deg] object-contain drop-shadow-[0_10px_14px_rgba(32,28,24,0.16)]"
                    />
                    {/* Matte Pearl-Ivory Embossed Wax Seal at Envelope Notch */}
                    <div className="absolute left-[56%] top-[50%] z-30 -translate-x-1/2 -translate-y-1/2">
                      <PearlWaxSeal className="h-[52px] w-[52px]" />
                    </div>
                  </div>

                  {/* Flowing Ivory Silk Ribbon & White Blossom below RSVP Envelope */}
                  <div className="pointer-events-none relative z-30 -mt-4 flex justify-center">
                    <IvorySilkRibbonDivider className="w-[230px] rotate-[6deg]" withBlossom />
                  </div>
                </div>
              </section>

              {/* =====================================================================
                  SCENE 4: MINIMALIST COUNTDOWN ON COTTON PAPER (Frames 8, 9, 14)
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('countdown')}
                className={`mt-12 px-6 text-center ${studioClickableClass('countdown')}`}
              >
                {renderStudioBadge('countdown', 'Đếm Ngược')}

                <FocusBlurReveal scrollRoot={scrollContainerRef} className="relative mx-auto max-w-[330px] py-2">
                  {/* Delicate White Blossom Sprig floating to the right */}
                  <div className="pointer-events-none absolute -right-2 top-3">
                    <WhiteJasmineSprig className="w-14" />
                  </div>

                  <p className="text-[11px] font-normal uppercase tracking-[0.28em] text-[#2B2723]">
                    {bespoke.countdownEyebrow}
                  </p>
                  <p
                    style={{ fontFamily: SCRIPT_FONT }}
                    className="-mt-1 text-[34px] leading-none text-[#1E1C1A]"
                  >
                    {bespoke.countdownScript}
                  </p>

                  {/* Thin Editorial Tabular Countdown Digits */}
                  <div className="mt-5 flex items-baseline justify-center gap-2 font-light tabular-nums text-[#221F1C]">
                    {[
                      { val: countdown.days, label: 'NGÀY' },
                      { val: countdown.hours, label: 'GIỜ' },
                      { val: countdown.minutes, label: 'PHÚT' },
                      { val: countdown.seconds, label: 'GIÂY' },
                    ].map((unit, idx) => (
                      <React.Fragment key={unit.label}>
                        {idx > 0 && (
                          <span className="-translate-y-3 text-[24px] font-light text-[#6B6257]">
                            :
                          </span>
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
                  SCENE 5: TALL ARCHED CREAM "WEDDING TIMELINE" CARD (Frames 9, 13, 14)
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('timeline')}
                className={`mt-8 px-6 ${studioClickableClass('timeline')}`}
              >
                {renderStudioBadge('timeline', 'Lịch Trình Ngày Cưới')}

                <div className="relative mx-auto max-w-[330px]">
                  {/* Flowing Ivory Silk Ribbon arching gracefully above top-left */}
                  <div className="pointer-events-none relative z-20 -mb-10 flex justify-start">
                    <IvorySilkRibbonDivider className="w-[245px] -rotate-[14deg]" flip withBlossom={false} />
                  </div>

                  {/* Tall Arched Soft-Cream Debossed Card */}
                  <FocusBlurReveal
                    scrollRoot={scrollContainerRef}
                    className="relative z-10 rounded-t-[165px] bg-[#F3EFE9] px-7 pb-20 pt-16 text-center shadow-[0_22px_44px_-14px_rgba(36,30,24,0.16)]"
                  >
                    {/* Crisp White Embossed Inner Arch Line */}
                    <div className="pointer-events-none absolute inset-[8px] rounded-t-[157px] border border-white/95" />

                    {/* Top-Right White Rose & Trailing Sage Bouquet */}
                    <img
                      src="/images/covers/floral-nordic-sage.webp"
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-9 top-2 z-20 w-32 -scale-x-100 rotate-[14deg] object-contain drop-shadow-[0_10px_14px_rgba(32,28,24,0.15)]"
                    />

                    <p className="relative z-10 text-[11px] font-normal uppercase tracking-[0.26em] text-[#282420]">
                      {bespoke.timelineEyebrow}
                    </p>
                    <p
                      style={{ fontFamily: SCRIPT_FONT }}
                      className="relative z-10 -mt-1 text-[34px] leading-none text-[#1E1C1A]"
                    >
                      {bespoke.timelineScript}
                    </p>

                    {/* Centered Vertical Editorial Schedule */}
                    <div className="relative z-10 mt-8 space-y-6">
                      {timelineItems.map((item) => (
                        <div key={item.id} className="flex flex-col items-center">
                          <span className="text-[11px] font-normal uppercase tracking-[0.22em] text-[#2A2622]">
                            {item.time}
                          </span>
                          <span
                            style={{ fontFamily: SCRIPT_FONT }}
                            className="-mt-0.5 text-[26px] leading-snug text-[#221F1C]"
                          >
                            {item.title}
                          </span>
                        </div>
                      ))}
                    </div>
                  </FocusBlurReveal>
                </div>
              </section>

              {/* =====================================================================
                  SCENE 6: LARGE CIRCULAR WHITE INFO CARD (Frames 10, 11, 13)
                 ===================================================================== */}
              <section
                onClick={() => onSelectEditSection?.('info')}
                className={`relative z-20 -mt-6 px-5 ${studioClickableClass('info')}`}
              >
                {renderStudioBadge('info', 'Lưu Trú • Dress Code')}

                <FocusBlurReveal scrollRoot={scrollContainerRef} className="relative mx-auto max-w-[356px]">
                  {/* Tiny White Blossom Sprig tucked behind top-right wax seal */}
                  <div className="pointer-events-none absolute right-2 -top-3 z-10 rotate-12">
                    <WhiteJasmineSprig className="w-12" />
                  </div>

                  {/* Matte Pearl Wax Seal resting on Top-Right Rim of Circular Card */}
                  <div className="pointer-events-none absolute right-2 top-3 z-30">
                    <PearlWaxSeal className="h-[54px] w-[54px]" />
                  </div>

                  {/* Pure White Embossed Circular Card */}
                  <div className="relative flex aspect-square w-full flex-col items-center justify-center rounded-full bg-[#FFFFFF] px-10 py-11 text-center shadow-[0_22px_48px_-14px_rgba(36,30,24,0.18),0_4px_10px_rgba(36,30,24,0.05)]">
                    {/* Recessed inner circle hairline */}
                    <div className="pointer-events-none absolute inset-[9px] rounded-full border border-[#ECE7DE]" />

                    <div className="relative z-10 space-y-5">
                      {bespoke.circleInfoBlocks.map((block) => (
                        <div key={block.id} className="space-y-1.5">
                          <h3 className="text-[11px] font-normal uppercase tracking-[0.26em] text-[#221F1C]">
                            {block.heading}
                          </h3>
                          <p className="mx-auto max-w-[235px] text-[8.5px] font-normal uppercase leading-[1.7] tracking-[0.15em] text-[#3F3A35]">
                            {block.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </FocusBlurReveal>
              </section>

              {/* =====================================================================
                  SCENE 7: VERTICAL RIBBON + RIGHT OVAL VENUE TAG + LEFT TILTED GIFTS CARD
                  (Exact Match to Video Frames 10 - 13)
                 ===================================================================== */}
              <section className="relative mx-auto mt-2 max-w-[396px] px-4 pt-4">
                <div className="relative min-h-[372px]">
                  {/* Left Vertical Curling Ivory Satin Ribbon + White Blossom */}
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
                      {/* Tiny White Blossom Sprig tucked at Top-Right Rim */}
                      <div className="pointer-events-none absolute -right-2 -top-2 z-20 rotate-12">
                        <WhiteJasmineSprig className="w-11" />
                      </div>

                      <div className="relative flex aspect-[0.74/1] flex-col items-center justify-center rounded-full bg-[#FFFFFF] px-5 text-center shadow-[0_20px_38px_-12px_rgba(36,30,24,0.2)]">
                        <div className="pointer-events-none absolute inset-[7px] rounded-full border border-[#ECE7DE]" />

                        <p className="relative z-10 whitespace-pre-line text-[10.5px] font-normal uppercase leading-[1.55] tracking-[0.2em] text-[#221F1C]">
                          {bespoke.venueTagTitle}
                        </p>

                        <p className="relative z-10 mt-2.5 whitespace-pre-line text-[8px] font-light uppercase leading-[1.65] tracking-[0.16em] text-[#4C4640]">
                          {bespoke.venueTagAddress}
                        </p>

                        <a
                          href={bespoke.venueMapUrl}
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

                        {/* Hanging Gold Silk Tassel draping cleanly alongside the Gifts Card */}
                        <div className="pointer-events-none absolute -bottom-[62px] left-1/2 -translate-x-1/2 -rotate-[9deg]">
                          <GoldSilkTassel className="h-[78px] w-6" />
                        </div>
                      </div>
                    </FocusBlurReveal>
                  </div>

                  {/* Bottom-Left Tilted Rectangular Cream "Gifts" Card + Top Pearl Wax Seal */}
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
                      {/* Pearl Wax Seal perched on upper-left edge of Gifts Card */}
                      <div className="pointer-events-none absolute left-[24%] -top-7 z-30">
                        <PearlWaxSeal className="h-[54px] w-[54px]" />
                      </div>

                      <div className="relative bg-[#F3EFE8] px-5 pb-7 pt-10 text-center shadow-[0_18px_36px_-12px_rgba(36,30,24,0.2)] transition hover:shadow-[0_22px_40px_-10px_rgba(36,30,24,0.25)]">
                        <div className="pointer-events-none absolute inset-[6px] border border-white/95" />

                        <p
                          style={{ fontFamily: SCRIPT_FONT }}
                          className="relative z-10 text-[34px] leading-none text-[#1E1C1A]"
                        >
                          {bespoke.giftsScriptHeading}
                        </p>

                        <p className="relative z-10 mt-2.5 whitespace-pre-line text-[8px] font-normal uppercase leading-[1.75] tracking-[0.16em] text-[#3B3631]">
                          {bespoke.giftsNoteText}
                        </p>

                        <span className="relative z-10 mt-3 inline-flex items-center gap-1 rounded-full bg-white/85 px-3 py-1 text-[8px] font-medium uppercase tracking-[0.18em] text-[#5B5247]">
                          <Gift className="h-2.5 w-2.5" />
                          <span>Mở hộp mừng cưới</span>
                        </span>
                      </div>

                      {/* Tiny White Blossom Sprig at bottom-left corner */}
                      <div className="pointer-events-none absolute -bottom-3 -left-3 z-20">
                        <WhiteJasmineSprig className="w-11" />
                      </div>
                    </FocusBlurReveal>
                  </div>
                </div>
              </section>

              {/* =====================================================================
                  SCENE 8: FOOTER COUPLE SIGNATURE & "< BACK TO THE ENVELOPE" (Frame 12)
                 ===================================================================== */}
              <footer className="mt-14 px-6 pb-8 text-center">
                <FocusBlurReveal scrollRoot={scrollContainerRef} className="flex flex-col items-center">
                  <div className="flex flex-col items-center leading-[0.86] text-[#1E1C1A]">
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

                  {!card.hideBranding && (
                    <p className="mt-5 text-[8px] font-light uppercase tracking-[0.22em] text-[#A29A8F]">
                      {bespoke.envelopeCreditText}
                    </p>
                  )}
                </FocusBlurReveal>
              </footer>
            </motion.main>
          )}
        </AnimatePresence>

        {/* Minimalist Floating Pearl Music Toggle (unobtrusive, matches cotton-pearl palette) */}
        {card.music.enabled && isOpen && !isPreview && (
          <button
            type="button"
            onClick={toggleMusic}
            aria-label={musicPlaying ? 'Tắt nhạc nền' : 'Bật nhạc nền'}
            className="fixed bottom-5 right-4 z-40 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-[#E2DBD0] bg-white/92 text-[#3B352E] shadow-[0_8px_22px_rgba(36,30,24,0.16)] backdrop-blur-md transition hover:scale-105 active:scale-95"
          >
            {musicPlaying ? (
              <Music className="h-4 w-4 animate-pulse text-[#8D7650]" />
            ) : (
              <VolumeX className="h-4 w-4 text-[#8E867B]" />
            )}
          </button>
        )}
      </div>

      {/* ========================================================================
          HAUTE COUTURE COTTON-PAPER RSVP & GUESTBOOK MODAL
         ======================================================================== */}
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

              {/* Clean Pill Tab Switcher: RSVP / Sổ Lưu Bút */}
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
                          value={rsvpPhone}
                          onChange={(e) => setRsvpPhone(e.target.value)}
                          placeholder="09xx xxx xxx"
                          className="w-full rounded-xl border border-[#E2DAD0] bg-white px-3 py-2.5 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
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
                        value={rsvpNote}
                        onChange={(e) => setRsvpNote(e.target.value)}
                        placeholder="VD: Mình cần xe đưa đón từ trung tâm..."
                        className="w-full resize-none rounded-xl border border-[#E2DAD0] bg-white px-3.5 py-2 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                      />
                    </div>

                    <button
                      type="submit"
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#24211E] py-3 text-[10.5px] font-medium uppercase tracking-[0.22em] text-white transition hover:bg-[#3A3530] active:scale-[0.99]"
                    >
                      <Send className="h-3.5 w-3.5" />
                      <span>Gửi xác nhận</span>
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
                        value={wishAuthor}
                        onChange={(e) => setWishAuthor(e.target.value)}
                        placeholder="Tên của bạn *"
                        className="rounded-xl border border-[#E2DAD0] bg-white px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                      />
                      <input
                        type="text"
                        value={wishRelation}
                        onChange={(e) => setWishRelation(e.target.value)}
                        placeholder="Quan hệ (Bạn thân...)"
                        className="rounded-xl border border-[#E2DAD0] bg-white px-3 py-2 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                      />
                    </div>
                    <textarea
                      rows={2}
                      required
                      value={wishMessage}
                      onChange={(e) => setWishMessage(e.target.value)}
                      placeholder="Viết lời chúc hạnh phúc tới cô dâu & chú rể..."
                      className="w-full resize-none rounded-xl border border-[#E2DAD0] bg-white px-3.5 py-2 text-xs text-[#24211E] outline-none focus:border-[#A89373]"
                    />
                    <button
                      type="submit"
                      className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-full bg-[#24211E] py-2.5 text-[10px] font-medium uppercase tracking-[0.22em] text-white hover:bg-[#3A3530]"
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

      {/* ========================================================================
          REAL VIETQR DIGITAL GIFT MODAL
         ======================================================================== */}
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

      {/* ========================================================================
          POLAROID PHOTO LIGHTBOX
         ======================================================================== */}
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
              className="absolute right-4 top-4 flex h-10 w-10 cursor-pointer items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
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
