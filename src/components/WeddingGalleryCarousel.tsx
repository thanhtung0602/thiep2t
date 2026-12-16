import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, PanInfo, Target, TargetAndTransition, Transition } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, Expand, Pause, Play } from 'lucide-react';
import { TemplateCoverLayout } from '../types/wedding';
import {
  GalleryFrameStyle,
  GalleryKenBurnsMotion,
  GalleryTransitionStyle,
  resolveTemplateGallerySignature,
} from '../utils/templateGallerySignatures';
import { ThemeVisualTokens } from './ThemeTokens';

interface WeddingGalleryCarouselProps {
  gallery: string[];
  focalPoints?: Record<string, { x: number; y: number }>;
  coverLayout?: TemplateCoverLayout;
  tokens: ThemeVisualTokens;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  isBirthday?: boolean;
  pauseAutoPlay?: boolean;
  onSelectPhoto: (index: number) => void;
}

function getSlideAnimation(
  style: GalleryTransitionStyle,
  dir: number
): {
  enter: Target;
  center: TargetAndTransition;
  exit: TargetAndTransition;
  transition: Transition;
  needs3D?: boolean;
} {
  const easeCinema: [number, number, number, number] = [0.22, 1, 0.36, 1];
  const sign = dir >= 0 ? 1 : -1;

  switch (style) {
    case 'vertical-elevator':
      return {
        enter: { y: `${sign * 100}%`, opacity: 0.3, scale: 1.04 },
        center: { y: '0%', opacity: 1, scale: 1 },
        exit: { y: `${-sign * 100}%`, opacity: 0.25, scale: 0.96 },
        transition: { duration: 0.95, ease: easeCinema },
      };
    case 'book-page-turn':
      return {
        enter: { rotateY: sign * 74, opacity: 0, scale: 0.92 },
        center: { rotateY: 0, opacity: 1, scale: 1 },
        exit: { rotateY: -sign * 74, opacity: 0, scale: 0.92 },
        transition: { duration: 0.95, ease: easeCinema },
        needs3D: true,
      };
    case 'tilt-card-3d':
      return {
        enter: { rotateX: -sign * 52, y: `${sign * 24}%`, opacity: 0, scale: 0.92 },
        center: { rotateX: 0, y: '0%', opacity: 1, scale: 1 },
        exit: { rotateX: sign * 52, y: `${-sign * 24}%`, opacity: 0, scale: 0.92 },
        transition: { duration: 0.95, ease: easeCinema },
        needs3D: true,
      };
    case 'iris-circle-bloom':
      return {
        enter: { clipPath: 'circle(8% at 50% 50%)', opacity: 0.4, scale: 1.1 },
        center: { clipPath: 'circle(85% at 50% 50%)', opacity: 1, scale: 1 },
        exit: { clipPath: 'circle(10% at 50% 50%)', opacity: 0.2, scale: 0.96 },
        transition: { duration: 1.05, ease: easeCinema },
      };
    case 'curtain-split':
      return {
        enter: { clipPath: 'inset(0% 50% 0% 50%)', opacity: 0.45, scale: 1.06 },
        center: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 },
        exit: { clipPath: 'inset(0% 50% 0% 50%)', opacity: 0.2, scale: 0.98 },
        transition: { duration: 0.98, ease: easeCinema },
      };
    case 'venetian-shutter':
      return {
        enter: { clipPath: 'inset(50% 0% 50% 0%)', opacity: 0.45, scale: 1.05 },
        center: { clipPath: 'inset(0% 0% 0% 0%)', opacity: 1, scale: 1 },
        exit: { clipPath: 'inset(50% 0% 50% 0%)', opacity: 0.2, scale: 0.98 },
        transition: { duration: 0.96, ease: easeCinema },
      };
    case 'diamond-unfold':
      return {
        enter: {
          clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)',
          opacity: 0.5,
          scale: 1.08,
        },
        center: {
          clipPath: 'polygon(50% -35%, 135% 50%, 50% 135%, -35% 50%)',
          opacity: 1,
          scale: 1,
        },
        exit: {
          clipPath: 'polygon(50% 50%, 50% 50%, 50% 50%, 50% 50%)',
          opacity: 0.2,
          scale: 0.96,
        },
        transition: { duration: 1.05, ease: easeCinema },
      };
    case 'polaroid-toss':
      return {
        enter: { x: `${sign * 92}%`, y: '10%', rotate: sign * 11, opacity: 0, scale: 0.92 },
        center: { x: '0%', y: '0%', rotate: 0, opacity: 1, scale: 1 },
        exit: { x: `${-sign * 92}%`, y: '-8%', rotate: -sign * 11, opacity: 0, scale: 0.9 },
        transition: { duration: 0.9, ease: easeCinema },
      };
    case 'silk-crossfade':
      return {
        enter: { opacity: 0, scale: 1.08 },
        center: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.97 },
        transition: { duration: 1.15, ease: easeCinema },
      };
    case 'diagonal-sweep':
      return {
        enter: { x: `${sign * 65}%`, y: '28%', opacity: 0, scale: 1.06 },
        center: { x: '0%', y: '0%', opacity: 1, scale: 1 },
        exit: { x: `${-sign * 65}%`, y: '-24%', opacity: 0, scale: 0.95 },
        transition: { duration: 0.94, ease: easeCinema },
      };
    case 'zoom-portal':
      return {
        enter: { scale: 0.78, opacity: 0 },
        center: { scale: 1, opacity: 1 },
        exit: { scale: 1.18, opacity: 0 },
        transition: { duration: 0.98, ease: easeCinema },
      };
    case 'swing-pendulum':
      return {
        enter: { rotate: sign * 8, y: '-16%', opacity: 0, scale: 0.94 },
        center: { rotate: 0, y: '0%', opacity: 1, scale: 1 },
        exit: { rotate: -sign * 8, y: '14%', opacity: 0, scale: 0.94 },
        transition: { duration: 0.92, ease: easeCinema },
      };
    case 'accordion-fold':
      return {
        enter: { scaleX: 0.18, opacity: 0 },
        center: { scaleX: 1, opacity: 1 },
        exit: { scaleX: 0.18, opacity: 0 },
        transition: { duration: 0.88, ease: easeCinema },
      };
    case 'cinema-glide':
    default:
      return {
        enter: { x: `${sign * 100}%`, opacity: 0.3, scale: 1.05 },
        center: { x: '0%', opacity: 1, scale: 1 },
        exit: { x: `${-sign * 100}%`, opacity: 0.25, scale: 0.97 },
        transition: { duration: 0.92, ease: easeCinema },
      };
  }
}

function getKenBurnsProps(
  motionType: GalleryKenBurnsMotion,
  durationSec: number
): {
  initial: Target;
  animate: TargetAndTransition;
  transition: Transition;
} {
  switch (motionType) {
    case 'zoom-in':
      return {
        initial: { scale: 1 },
        animate: { scale: 1.075 },
        transition: { duration: durationSec, ease: 'easeOut' },
      };
    case 'pan-right':
      return {
        initial: { scale: 1.08, x: '-2.6%' },
        animate: { scale: 1.08, x: '2.6%' },
        transition: { duration: durationSec, ease: 'linear' },
      };
    case 'pan-left':
      return {
        initial: { scale: 1.08, x: '2.6%' },
        animate: { scale: 1.08, x: '-2.6%' },
        transition: { duration: durationSec, ease: 'linear' },
      };
    case 'pan-up':
      return {
        initial: { scale: 1.08, y: '2.6%' },
        animate: { scale: 1.08, y: '-2.6%' },
        transition: { duration: durationSec, ease: 'linear' },
      };
    case 'breathe-soft':
      return {
        initial: { scale: 1.02 },
        animate: { scale: [1.02, 1.065, 1.02] },
        transition: { duration: durationSec, ease: 'easeInOut' },
      };
    case 'zoom-out':
    default:
      return {
        initial: { scale: 1.075 },
        animate: { scale: 1 },
        transition: { duration: durationSec, ease: 'easeOut' },
      };
  }
}

function getFrameGeometry(
  frame: GalleryFrameStyle,
  tokens: ThemeVisualTokens,
  isMobileFrame: boolean
): {
  outerClass: string;
  viewportClass: string;
  maxWidthClass: string;
} {
  const narrow = isMobileFrame;
  switch (frame) {
    case 'cathedral-arch':
      return {
        outerClass: `rounded-t-[230px] rounded-b-3xl border-2 ${tokens.cardBorder} ${tokens.cardBg} p-2.5 shadow-[0_22px_50px_rgba(0,0,0,0.13)] sm:p-3.5`,
        viewportClass: 'aspect-[3/4] rounded-t-[218px] rounded-b-2xl',
        maxWidthClass: narrow ? 'max-w-[325px]' : 'max-w-[420px]',
      };
    case 'polaroid-handwritten':
      return {
        outerClass:
          'rounded-sm border border-[#E5DEC9] bg-white p-3 pb-11 shadow-[0_24px_52px_rgba(0,0,0,0.16)] sm:p-4 sm:pb-12',
        viewportClass: 'aspect-[4/4.6] rounded-[2px]',
        maxWidthClass: narrow ? 'max-w-[325px]' : 'max-w-[425px]',
      };
    case 'filmstrip-35mm':
      return {
        outerClass:
          'rounded-2xl border-2 border-[#332E29] bg-[#141210] p-3 shadow-2xl sm:p-4',
        viewportClass: 'aspect-[4/3] rounded-md',
        maxWidthClass: narrow ? 'max-w-[340px]' : 'max-w-[520px]',
      };
    case 'imperial-lacquer':
      return {
        outerClass:
          'rounded-2xl border-2 border-[#E2C275]/80 bg-gradient-to-b from-[#6C0E16] to-[#46070D] p-3 pb-10 shadow-[0_24px_58px_rgba(74,7,13,0.4)] sm:p-4 sm:pb-11',
        viewportClass: 'aspect-[4/5] rounded-xl border border-[#F5DFA9]/45',
        maxWidthClass: narrow ? 'max-w-[330px]' : 'max-w-[435px]',
      };
    case 'museum-double-bevel':
      return {
        outerClass: `rounded-none border-2 ${tokens.cardBorder} bg-[#FFFDF9] p-3.5 pb-9 shadow-[0_18px_44px_rgba(0,0,0,0.1)] sm:p-5 sm:pb-10`,
        viewportClass: 'aspect-[4/4.6] rounded-none border border-[#D8CFC2]',
        maxWidthClass: narrow ? 'max-w-[330px]' : 'max-w-[445px]',
      };
    case 'oval-cameo':
      return {
        outerClass: `rounded-[46%] border-2 border-dashed ${tokens.accentBorder} ${tokens.cardBg} p-3 shadow-[0_20px_48px_rgba(0,0,0,0.12)] sm:p-4`,
        viewportClass: 'aspect-[4/4.8] rounded-[46%]',
        maxWidthClass: narrow ? 'max-w-[315px]' : 'max-w-[395px]',
      };
    case 'vintage-postage-stamp':
      return {
        outerClass:
          'rounded-lg border-[3px] border-dotted border-[#A1815B] bg-[#F5EBDC] p-3 pb-9 shadow-[0_20px_46px_rgba(63,46,30,0.18)] sm:p-4 sm:pb-10',
        viewportClass: 'aspect-[4/4.8] rounded-sm border border-[#C6A882]',
        maxWidthClass: narrow ? 'max-w-[330px]' : 'max-w-[435px]',
      };
    case 'neon-cyber-hud':
      return {
        outerClass:
          'rounded-2xl border-2 border-[#22D3EE]/70 bg-[#120A24] p-2.5 pb-9 shadow-[0_0_40px_rgba(255,61,154,0.28)] sm:p-3.5 sm:pb-10',
        viewportClass: 'aspect-[4/5] rounded-xl border border-[#FF3D9A]/50',
        maxWidthClass: narrow ? 'max-w-[330px]' : 'max-w-[435px]',
      };
    case 'newspaper-broadsheet':
      return {
        outerClass:
          'rounded-none border-y-4 border-x border-double border-[#161513] bg-[#FAF8F3] p-3 pb-9 shadow-xl sm:p-4 sm:pb-10',
        viewportClass: 'aspect-[4/4.5] rounded-none border border-[#161513]',
        maxWidthClass: narrow ? 'max-w-[335px]' : 'max-w-[460px]',
      };
    case 'glass-frosted-card':
      return {
        outerClass:
          'rounded-[28px] border border-white/55 bg-white/30 p-2.5 shadow-[0_24px_56px_rgba(15,23,42,0.18)] backdrop-blur-md sm:p-3.5',
        viewportClass: 'aspect-[4/5] rounded-[22px]',
        maxWidthClass: narrow ? 'max-w-[330px]' : 'max-w-[440px]',
      };
    case 'scroll-silk-rods':
      return {
        outerClass:
          'rounded-xl border-x-4 border-[#D4AF37]/75 bg-[#FAF4E8] px-3 py-5 shadow-[0_22px_50px_rgba(110,73,13,0.22)] sm:px-4 sm:py-6',
        viewportClass: 'aspect-[4/5] rounded-lg border border-[#D4AF37]/45',
        maxWidthClass: narrow ? 'max-w-[325px]' : 'max-w-[430px]',
      };
    case 'bridal-gold-mat':
    default:
      return {
        outerClass: `rounded-[26px] border ${tokens.cardBorder} ${tokens.cardBg} p-2.5 shadow-[0_22px_52px_rgba(197,160,89,0.18)] sm:p-3.5`,
        viewportClass: 'aspect-[4/5] rounded-[20px] ring-1 ring-[#C5A059]/35',
        maxWidthClass: narrow ? 'max-w-[330px]' : 'max-w-[440px]',
      };
  }
}

export const WeddingGalleryCarousel: React.FC<WeddingGalleryCarouselProps> = React.memo(
  ({
    gallery,
    focalPoints,
    coverLayout,
    tokens,
    isPreview = false,
    isMobileFrame = false,
    isBirthday = false,
    pauseAutoPlay = false,
    onSelectPhoto,
  }) => {
    const signature = resolveTemplateGallerySignature(coverLayout);
    const total = gallery.length;
    const [activeIndex, setActiveIndex] = useState(0);
    const [direction, setDirection] = useState(1);
    const [isPlaying, setIsPlaying] = useState(true);
    const [isHoverPaused, setIsHoverPaused] = useState(false);

    const safeIndex = total > 0 ? activeIndex % total : 0;

    useEffect(() => {
      if (total > 0 && activeIndex >= total) {
        setActiveIndex(0);
      }
    }, [total, activeIndex]);

    // Preload next photo so every auto-slide transition is instantaneous with zero flash
    useEffect(() => {
      if (total <= 1) return;
      const nextUrl = gallery[(safeIndex + 1) % total];
      if (!nextUrl) return;
      const img = new Image();
      img.decoding = 'async';
      img.src = nextUrl;
    }, [gallery, safeIndex, total]);

    const goTo = useCallback(
      (nextIdx: number, nextDir: number) => {
        if (total <= 1) return;
        const wrapped = ((nextIdx % total) + total) % total;
        setDirection(nextDir);
        setActiveIndex(wrapped);
      },
      [total]
    );

    const handleNext = useCallback(() => {
      goTo(safeIndex + 1, 1);
    }, [goTo, safeIndex]);

    const handlePrev = useCallback(() => {
      goTo(safeIndex - 1, -1);
    }, [goTo, safeIndex]);

    const shouldAutoAdvance =
      total > 1 && isPlaying && !isHoverPaused && !pauseAutoPlay;

    useEffect(() => {
      if (!shouldAutoAdvance) return;
      const timer = window.setInterval(() => {
        setDirection(1);
        setActiveIndex((prev) => (prev + 1) % total);
      }, signature.intervalMs);
      return () => window.clearInterval(timer);
    }, [shouldAutoAdvance, total, signature.intervalMs]);

    if (total === 0) return null;

    const currentPhoto = gallery[safeIndex];
    const focal = focalPoints?.[currentPhoto] || { x: 50, y: 50 };
    const slideAnim = getSlideAnimation(signature.transition, direction);
    const kenBurns = getKenBurnsProps(signature.kenBurns, signature.intervalMs / 1000);
    const geom = getFrameGeometry(signature.frame, tokens, isMobileFrame);

    const handleDragEnd = (
      _event: MouseEvent | TouchEvent | PointerEvent,
      info: PanInfo
    ) => {
      if (total <= 1) return;
      if (info.offset.x < -42 || info.velocity.x < -300) {
        handleNext();
      } else if (info.offset.x > 42 || info.velocity.x > 300) {
        handlePrev();
      }
    };

    return (
      <div
        className={`mx-auto mt-7 w-full ${geom.maxWidthClass}`}
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
      >
        {/* Unique Per-Template Single-Photo Framed Stage */}
        <div className={`relative ${geom.outerClass}`}>
          {/* Top Golden Scroll Rod for scroll-silk-rods */}
          {signature.frame === 'scroll-silk-rods' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-2.5 inset-x-0 z-30 flex h-5 items-center justify-between rounded-full border border-[#FFF3C4]/70 bg-gradient-to-b from-[#F6E1A4] via-[#C59B3F] to-[#6E490D] px-0.5 shadow-md"
            >
              <span className="h-6 w-3 rounded-sm bg-gradient-to-b from-[#FFF3C4] to-[#6E490D]" />
              <span className="text-[8px] font-bold uppercase tracking-[0.26em] text-[#3B2305]/90">
                {signature.captionLabel}
              </span>
              <span className="h-6 w-3 rounded-sm bg-gradient-to-b from-[#FFF3C4] to-[#6E490D]" />
            </div>
          )}

          {/* Top 35mm Analog Film Sprocket Holes */}
          {signature.frame === 'filmstrip-35mm' && (
            <div className="mb-2.5 flex justify-between gap-1.5 px-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="h-2.5 w-4 rounded-[2px] bg-[#2D2924]" />
              ))}
            </div>
          )}

          {/* Top Newspaper Masthead Strip */}
          {signature.frame === 'newspaper-broadsheet' && (
            <div className="mb-2 flex items-center justify-between border-b border-[#161513]/40 pb-1.5 font-mono text-[9px] font-bold uppercase tracking-[0.2em] text-[#161513]">
              <span>{signature.captionLabel}</span>
              <span>NO. {String(safeIndex + 1).padStart(2, '0')}</span>
            </div>
          )}

          {/* Imperial Lacquer Gold Corner Brackets */}
          {signature.frame === 'imperial-lacquer' && (
            <>
              <span className="pointer-events-none absolute left-2 top-2 h-4 w-4 border-l-2 border-t-2 border-[#F5D688]" />
              <span className="pointer-events-none absolute right-2 top-2 h-4 w-4 border-r-2 border-t-2 border-[#F5D688]" />
              <span className="pointer-events-none absolute bottom-2 left-2 h-4 w-4 border-b-2 border-l-2 border-[#F5D688]" />
              <span className="pointer-events-none absolute bottom-2 right-2 h-4 w-4 border-b-2 border-r-2 border-[#F5D688]" />
            </>
          )}

          {/* Neon Cyber HUD Corner Ticks */}
          {signature.frame === 'neon-cyber-hud' && (
            <>
              <span className="pointer-events-none absolute left-1.5 top-1.5 h-3.5 w-3.5 border-l-2 border-t-2 border-[#22D3EE]" />
              <span className="pointer-events-none absolute right-1.5 top-1.5 h-3.5 w-3.5 border-r-2 border-t-2 border-[#FF3D9A]" />
              <span className="pointer-events-none absolute bottom-1.5 left-1.5 h-3.5 w-3.5 border-b-2 border-l-2 border-[#FF3D9A]" />
              <span className="pointer-events-none absolute bottom-1.5 right-1.5 h-3.5 w-3.5 border-b-2 border-r-2 border-[#22D3EE]" />
            </>
          )}

          {/* Sliding Viewport (STRICTLY 1 PHOTO AT A TIME) */}
          <div
            style={slideAnim.needs3D ? { perspective: '1200px' } : undefined}
            className={`relative w-full overflow-hidden bg-black/5 ${geom.viewportClass}`}
          >
            {/* Story-Bars Indicator at Top Edge of Viewport */}
            {signature.indicator === 'story-bars' && total > 1 && (
              <div className="pointer-events-auto absolute inset-x-3 top-2.5 z-30 flex gap-1">
                {gallery.map((_, idx) => {
                  const isActive = idx === safeIndex;
                  const isPast = idx < safeIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        goTo(idx, idx >= safeIndex ? 1 : -1);
                      }}
                      aria-label={`Xem ảnh ${idx + 1}`}
                      className="relative h-1 flex-1 cursor-pointer overflow-hidden rounded-full bg-white/30"
                    >
                      {isPast && <span className="absolute inset-0 bg-white/90" />}
                      {isActive && (
                        <motion.span
                          key={`story-bar-${safeIndex}-${shouldAutoAdvance}`}
                          initial={{ scaleX: shouldAutoAdvance ? 0 : 1 }}
                          animate={{ scaleX: 1 }}
                          transition={{
                            duration: shouldAutoAdvance ? signature.intervalMs / 1000 : 0.2,
                            ease: 'linear',
                          }}
                          style={{ transformOrigin: 'left center' }}
                          className="absolute inset-0 bg-gradient-to-r from-[#FFF1C2] to-[#E2C275]"
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={`${currentPhoto}-${safeIndex}`}
                initial={slideAnim.enter}
                animate={slideAnim.center}
                exit={slideAnim.exit}
                transition={slideAnim.transition}
                drag={total > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={handleDragEnd}
                style={{
                  touchAction: 'pan-y',
                  ...(slideAnim.needs3D ? { transformStyle: 'preserve-3d' } : {}),
                }}
                className="absolute inset-0 cursor-pointer"
                onClick={(e) => {
                  if (isPreview) e.stopPropagation();
                  onSelectPhoto(safeIndex);
                }}
                data-image-asset={`gallery:${safeIndex}`}
              >
                <motion.img
                  src={currentPhoto}
                  data-image-asset={`gallery:${safeIndex}`}
                  alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${safeIndex + 1}`}
                  draggable={false}
                  initial={kenBurns.initial}
                  animate={kenBurns.animate}
                  transition={kenBurns.transition}
                  style={{
                    objectPosition: `${focal.x}% ${focal.y}%`,
                  }}
                  className="h-full w-full select-none object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
              </motion.div>
            </AnimatePresence>

            {/* Top Overlay Controls (shifted slightly lower when story-bars sits at top) */}
            <div
              className={`pointer-events-none absolute inset-x-3 z-20 flex items-center justify-between gap-2 ${
                signature.indicator === 'story-bars' ? 'top-6' : 'top-3'
              }`}
            >
              <span className="inline-flex items-center rounded-full bg-black/48 px-2.5 py-1 font-mono text-[10px] font-bold tracking-widest text-white backdrop-blur-md">
                {String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>

              <div className="pointer-events-auto flex items-center gap-1.5">
                {total > 1 && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPlaying((prev) => !prev);
                    }}
                    aria-label={isPlaying ? 'Tạm dừng tự lướt ảnh' : 'Tiếp tục tự lướt ảnh'}
                    title={isPlaying ? 'Tạm dừng tự lướt ảnh' : 'Tiếp tục tự lướt ảnh'}
                    className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-black/48 text-white backdrop-blur-md transition hover:bg-black/70 active:scale-90"
                  >
                    {isPlaying ? (
                      <Pause className="h-3 w-3" />
                    ) : (
                      <Play className="ml-0.5 h-3 w-3 fill-current" />
                    )}
                  </button>
                )}

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectPhoto(safeIndex);
                  }}
                  aria-label={isPreview ? 'Đổi ảnh này' : 'Xem ảnh toàn màn hình'}
                  title={isPreview ? 'Đổi ảnh này' : 'Xem ảnh toàn màn hình'}
                  className="flex h-7 cursor-pointer items-center gap-1 rounded-full bg-black/48 px-2.5 text-[10px] font-semibold text-white backdrop-blur-md transition hover:bg-black/70 active:scale-95"
                >
                  {isPreview ? (
                    <>
                      <Camera className="h-3 w-3 text-[#F5DFA9]" />
                      <span className="text-[#F5DFA9]">Đổi ảnh</span>
                    </>
                  ) : (
                    <Expand className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>

            {/* Subtle Prev / Next Navigation Buttons */}
            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/38 text-white shadow-md backdrop-blur-md transition hover:bg-black/62 active:scale-90"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-2.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-black/38 text-white shadow-md backdrop-blur-md transition hover:bg-black/62 active:scale-90"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </>
            )}

            {/* Live Golden Bottom Progress Bar (for non-story-bar styles) */}
            {shouldAutoAdvance && signature.indicator !== 'story-bars' && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/20">
                <motion.div
                  key={`progress-${safeIndex}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: signature.intervalMs / 1000, ease: 'linear' }}
                  style={{ transformOrigin: 'left center' }}
                  className="h-full w-full bg-gradient-to-r from-[#E2C275] via-[#FFF1C2] to-[#C5A059]"
                />
              </div>
            )}
          </div>

          {/* Frame-Specific Footer Caption / Ornament */}
          {signature.frame === 'filmstrip-35mm' && (
            <div className="mt-2.5 flex items-center justify-between px-1 font-mono text-[9.5px] font-bold tracking-widest text-[#F59E0B]">
              <span>FRAME {String(safeIndex + 1).padStart(2, '0')}A</span>
              <span className="truncate pl-2">{signature.captionLabel}</span>
            </div>
          )}

          {signature.frame === 'polaroid-handwritten' && (
            <div className="pointer-events-none absolute inset-x-4 bottom-2.5 flex items-center justify-between font-serif text-xs italic text-[#5C5349]">
              <span className="truncate">{signature.captionLabel}</span>
              <span className="shrink-0 pl-2">#{String(safeIndex + 1).padStart(2, '0')}</span>
            </div>
          )}

          {signature.frame === 'imperial-lacquer' && (
            <div className="pointer-events-none absolute inset-x-4 bottom-2.5 flex items-center justify-center gap-2 text-[10px] font-bold uppercase tracking-[0.22em] text-[#F5D688]">
              <span>囍</span>
              <span className="truncate">{signature.captionLabel}</span>
              <span>囍</span>
            </div>
          )}

          {signature.frame === 'museum-double-bevel' && (
            <div className="pointer-events-none absolute inset-x-4 bottom-2.5 flex items-center justify-between text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#6B645C]">
              <span className="truncate">{signature.captionLabel}</span>
              <span>PLATE {String(safeIndex + 1).padStart(2, '0')}</span>
            </div>
          )}

          {signature.frame === 'vintage-postage-stamp' && (
            <div className="pointer-events-none absolute inset-x-4 bottom-2 flex items-center justify-between font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#7A5B3E]">
              <span className="truncate">{signature.captionLabel}</span>
              <span>AIR MAIL • {String(safeIndex + 1).padStart(2, '0')}</span>
            </div>
          )}

          {signature.frame === 'neon-cyber-hud' && (
            <div className="pointer-events-none absolute inset-x-3.5 bottom-2 flex items-center justify-between font-mono text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#67E8F9]">
              <span className="truncate">▶ {signature.captionLabel}</span>
              <span className="text-[#F472B6]">REC ●</span>
            </div>
          )}

          {signature.frame === 'newspaper-broadsheet' && (
            <div className="pointer-events-none absolute inset-x-4 bottom-2 flex items-center justify-between font-serif text-[10.5px] italic text-[#383530]">
              <span className="truncate">“{signature.captionLabel}”</span>
              <span className="font-mono text-[9px] not-italic">FIG. {safeIndex + 1}</span>
            </div>
          )}

          {signature.frame === 'scroll-silk-rods' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-2.5 inset-x-0 z-30 flex h-5 items-center justify-between rounded-full border border-[#FFF3C4]/70 bg-gradient-to-b from-[#F6E1A4] via-[#C59B3F] to-[#6E490D] px-0.5 shadow-md"
            >
              <span className="h-6 w-3 rounded-sm bg-gradient-to-b from-[#FFF3C4] to-[#6E490D]" />
              <span className="text-[8px] font-bold uppercase tracking-[0.24em] text-[#3B2305]/90">
                #{String(safeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
              <span className="h-6 w-3 rounded-sm bg-gradient-to-b from-[#FFF3C4] to-[#6E490D]" />
            </div>
          )}
        </div>

        {/* Distinct Per-Template Indicator Controls Below Single Photo */}
        {total > 1 && (
          <div className="mt-5 flex flex-col items-center gap-2">
            {signature.indicator === 'numbered-chips' ? (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {gallery.map((_, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-image-asset={`gallery:${idx}`}
                      onClick={() => goTo(idx, idx >= safeIndex ? 1 : -1)}
                      aria-label={`Xem ảnh ${idx + 1}`}
                      className={`h-6 min-w-6 cursor-pointer rounded-md px-1.5 font-mono text-[10px] font-bold transition-all ${
                        isActive
                          ? `${tokens.accentBg} ${tokens.buttonTextOnAccent} scale-105 shadow-xs`
                          : `border ${tokens.cardBorder} opacity-60 hover:opacity-100`
                      }`}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </button>
                  );
                })}
              </div>
            ) : signature.indicator === 'diamond-dots' ? (
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {gallery.map((_, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-image-asset={`gallery:${idx}`}
                      onClick={() => goTo(idx, idx >= safeIndex ? 1 : -1)}
                      aria-label={`Xem ảnh ${idx + 1}`}
                      className={`cursor-pointer rotate-45 transition-all duration-300 ${
                        isActive
                          ? `h-2.5 w-2.5 ${tokens.accentBg} ring-2 ring-[#C5A059]/40`
                          : 'h-2 w-2 bg-current opacity-25 hover:opacity-60'
                      }`}
                    />
                  );
                })}
              </div>
            ) : signature.indicator === 'minimal-fraction' ? (
              <div className="flex w-full max-w-[240px] items-center gap-3">
                <span className={`font-serif text-xs font-semibold ${tokens.headingColor}`}>
                  {String(safeIndex + 1).padStart(2, '0')}
                </span>
                <div className="relative h-px flex-1 overflow-hidden bg-current/20">
                  <motion.div
                    animate={{ width: `${((safeIndex + 1) / total) * 100}%` }}
                    transition={{ duration: 0.45, ease: 'easeOut' }}
                    className={`h-full ${tokens.accentBg}`}
                  />
                </div>
                <span className={`font-serif text-xs opacity-60 ${tokens.headingColor}`}>
                  {String(total).padStart(2, '0')}
                </span>
              </div>
            ) : (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {gallery.map((_, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-image-asset={`gallery:${idx}`}
                      onClick={() => goTo(idx, idx >= safeIndex ? 1 : -1)}
                      aria-label={`Xem ảnh ${idx + 1}`}
                      className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                        isActive
                          ? `w-7 ${tokens.accentBg} shadow-xs`
                          : 'w-2 bg-current opacity-25 hover:opacity-55'
                      }`}
                    />
                  );
                })}
              </div>
            )}

            <p className={`text-[11px] font-medium ${tokens.mutedColor}`}>
              {isPreview
                ? `Chạm vào ảnh để thay đổi ảnh #${safeIndex + 1} • Vuốt trái/phải để xem ảnh khác`
                : `${signature.captionLabel} • Vuốt hoặc chạm ảnh để phóng to`}
            </p>
          </div>
        )}
      </div>
    );
  }
);
