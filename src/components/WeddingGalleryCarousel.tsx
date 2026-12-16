import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion, PanInfo } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, Expand, Pause, Play } from 'lucide-react';
import { GalleryLayoutVariant } from '../utils/templateBodyBlueprints';
import { ThemeVisualTokens } from './ThemeTokens';

interface WeddingGalleryCarouselProps {
  gallery: string[];
  focalPoints?: Record<string, { x: number; y: number }>;
  galleryLayout: GalleryLayoutVariant;
  tokens: ThemeVisualTokens;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  isBirthday?: boolean;
  pauseAutoPlay?: boolean;
  onSelectPhoto: (index: number) => void;
}

const SLIDE_INTERVAL_MS = 4200;

const slideVariants = {
  enter: (dir: number) => ({
    x: dir >= 0 ? '100%' : '-100%',
    opacity: 0.25,
    scale: 1.05,
  }),
  center: {
    x: '0%',
    opacity: 1,
    scale: 1,
  },
  exit: (dir: number) => ({
    x: dir >= 0 ? '-100%' : '100%',
    opacity: 0.25,
    scale: 0.97,
  }),
};

export const WeddingGalleryCarousel: React.FC<WeddingGalleryCarouselProps> = React.memo(
  ({
    gallery,
    focalPoints,
    galleryLayout,
    tokens,
    isPreview = false,
    isMobileFrame = false,
    isBirthday = false,
    pauseAutoPlay = false,
    onSelectPhoto,
  }) => {
    const total = gallery.length;
    const [activeIndex, setActiveIndex] = useState(0);
    const [direction, setDirection] = useState(1);
    const [isPlaying, setIsPlaying] = useState(true);
    const [isHoverPaused, setIsHoverPaused] = useState(false);

    // Clamp index cleanly if user adds/removes gallery photos in Studio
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
      }, SLIDE_INTERVAL_MS);
      return () => window.clearInterval(timer);
    }, [shouldAutoAdvance, total]);

    if (total === 0) return null;

    const currentPhoto = gallery[safeIndex];
    const focal = focalPoints?.[currentPhoto] || { x: 50, y: 50 };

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

    const isFilmstrip = galleryLayout === 'filmstrip-contact';
    const isPolaroid = galleryLayout === 'polaroid-scatter';
    const isArch = galleryLayout === 'arch-arcade';
    const isMuseum = galleryLayout === 'museum-frames';

    const outerFrameClass = isFilmstrip
      ? 'rounded-2xl border-2 border-[#332E29] bg-[#141210] p-3 shadow-2xl sm:p-4'
      : isPolaroid
        ? 'rounded-sm border border-[#E5DEC9] bg-white p-3 pb-10 shadow-[0_22px_50px_rgba(0,0,0,0.14)] sm:p-4 sm:pb-12'
        : isArch
          ? `rounded-t-[230px] rounded-b-3xl border-2 ${tokens.cardBorder} ${tokens.cardBg} p-2.5 shadow-xl sm:p-3.5`
          : isMuseum
            ? `rounded-none border-2 ${tokens.cardBorder} bg-white p-3 shadow-lg sm:p-4`
            : `rounded-[26px] border ${tokens.cardBorder} ${tokens.cardBg} p-2.5 shadow-[0_20px_50px_rgba(0,0,0,0.12)] sm:p-3.5`;

    const viewportShapeClass = isArch
      ? 'aspect-[3/4] rounded-t-[218px] rounded-b-2xl'
      : isFilmstrip
        ? 'aspect-[4/3] rounded-md'
        : isMuseum
          ? 'aspect-[4/5] rounded-none'
          : 'aspect-[4/5] rounded-[20px]';

    const maxContainerWidth = isMobileFrame
      ? 'max-w-[330px]'
      : isFilmstrip
        ? 'max-w-[540px]'
        : 'max-w-[440px]';

    return (
      <div
        className={`mx-auto mt-7 w-full ${maxContainerWidth}`}
        onMouseEnter={() => setIsHoverPaused(true)}
        onMouseLeave={() => setIsHoverPaused(false)}
      >
        {/* Single-Photo Framed Stage */}
        <div className={`relative ${outerFrameClass}`}>
          {/* Analog Film Sprocket Holes Top */}
          {isFilmstrip && (
            <div className="mb-2.5 flex justify-between gap-1.5 px-1">
              {Array.from({ length: 10 }).map((_, i) => (
                <span key={i} className="h-2.5 w-4 rounded-[2px] bg-[#2D2924]" />
              ))}
            </div>
          )}

          {/* Sliding Viewport (1 photo at a time) */}
          <div
            className={`relative w-full overflow-hidden bg-black/5 ${viewportShapeClass}`}
          >
            <AnimatePresence initial={false} custom={direction} mode="popLayout">
              <motion.div
                key={`${currentPhoto}-${safeIndex}`}
                custom={direction}
                variants={slideVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{
                  x: { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
                  opacity: { duration: 0.72, ease: 'easeOut' },
                  scale: { duration: 1.05, ease: [0.16, 1, 0.3, 1] },
                }}
                drag={total > 1 ? 'x' : false}
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.22}
                onDragEnd={handleDragEnd}
                style={{ touchAction: 'pan-y' }}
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
                  initial={{ scale: 1.06 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 4.1, ease: 'easeOut' }}
                  style={{
                    objectPosition: `${focal.x}% ${focal.y}%`,
                  }}
                  className="h-full w-full select-none object-cover"
                />
                {/* Soft bottom vignette for pill legibility */}
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/45 via-black/10 to-transparent" />
              </motion.div>
            </AnimatePresence>

            {/* Top Overlay Pills: Slide Counter + Auto-Slide Play/Pause */}
            <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2">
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

            {/* Live Golden Auto-Slide Progress Bar */}
            {shouldAutoAdvance && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/20">
                <motion.div
                  key={`progress-${safeIndex}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: SLIDE_INTERVAL_MS / 1000, ease: 'linear' }}
                  style={{ transformOrigin: 'left center' }}
                  className="h-full w-full bg-gradient-to-r from-[#E2C275] via-[#FFF1C2] to-[#C5A059]"
                />
              </div>
            )}
          </div>

          {/* Style-Specific Footer Caption */}
          {isFilmstrip && (
            <div className="mt-2.5 flex items-center justify-between px-1 font-mono text-[9.5px] font-bold tracking-widest text-[#F59E0B]">
              <span>FRAME {String(safeIndex + 1).padStart(2, '0')}A</span>
              <span>KODAK PORTRA 400</span>
            </div>
          )}

          {isPolaroid && (
            <div className="pointer-events-none absolute inset-x-4 bottom-2.5 flex items-center justify-between font-serif text-xs italic text-[#6B645C]">
              <span>{isBirthday ? 'Sweet Memories' : 'Forever Moment'}</span>
              <span>#{String(safeIndex + 1).padStart(2, '0')}</span>
            </div>
          )}
        </div>

        {/* Minimalist Editorial Capsule Progress Indicators (Single-Row, No Multi-Photo Clutter) */}
        {total > 1 && (
          <div className="mt-4 flex flex-col items-center gap-2">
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
            <p className={`text-[11px] font-medium ${tokens.mutedColor}`}>
              {isPreview
                ? `Chạm vào ảnh để thay đổi ảnh #${safeIndex + 1} • Vuốt trái/phải để xem ảnh khác`
                : 'Tự động lướt từng ảnh • Vuốt hoặc chạm ảnh để phóng to'}
            </p>
          </div>
        )}
      </div>
    );
  }
);
