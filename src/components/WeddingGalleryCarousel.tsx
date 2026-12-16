import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Camera, ChevronLeft, ChevronRight, Expand, Pause, Play } from 'lucide-react';
import { TemplateCoverLayout } from '../types/wedding';
import {
  Gallery3DStageMode,
  GalleryFrameStyle,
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

interface Card3DPose {
  x: number;
  y: number;
  scale: number;
  rotateY: number;
  rotateX: number;
  rotateZ: number;
  opacity: number;
  zIndex: number;
  dimOpacity: number;
}

/**
 * Computes exact GPU-composited 3D coordinates for every card in the ring
 * across 8 distinct spatial album architectures (Coverflow 3D, Fan Arc,
 * Stacked Depth Deck, Cylinder Orbit, Polaroid Rail, Filmstrip Panorama,
 * Open Book Spread 3D, and Vertical Cascade 3D).
 */
function computeCard3DPose(
  mode: Gallery3DStageMode,
  offset: number,
  cardW: number,
  compact: boolean
): Card3DPose {
  const abs = Math.abs(offset);
  const sign = offset === 0 ? 0 : offset > 0 ? 1 : -1;
  const zIndex = 60 - abs * 12;

  // Offstage enter/exit pose (smooth invisible glide from/to outer edge)
  const maxVisible = compact ? 2 : 3;
  if (abs > maxVisible) {
    return {
      x: sign * cardW * (compact ? 1.45 : 2.15),
      y: mode === 'vertical-cascade-3d' ? sign * 58 : 10,
      scale: 0.46,
      rotateY: -sign * 56,
      rotateX: 0,
      rotateZ: 0,
      opacity: 0,
      zIndex: 1,
      dimOpacity: 0.45,
    };
  }

  switch (mode) {
    // 1. COVERFLOW 3D — Tall crisp hero center flanked by curved 3D perspective wings
    case 'coverflow-3d': {
      const xSteps = compact ? [0, cardW * 0.56, cardW * 0.98] : [0, cardW * 0.64, cardW * 1.15, cardW * 1.56];
      const scales = [1, 0.84, 0.69, 0.55];
      const rotY = [0, -38, -48, -55];
      const opacities = [1, 0.92, 0.72, 0.44];
      const dims = [0, 0.16, 0.3, 0.42];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.8),
        y: abs * (compact ? 3 : 4),
        scale: scales[abs] ?? 0.5,
        rotateY: sign * (rotY[abs] ?? -56),
        rotateX: 0,
        rotateZ: 0,
        opacity: opacities[abs] ?? 0,
        zIndex,
        dimOpacity: dims[abs] ?? 0.42,
      };
    }

    // 2. FAN DECK ARC — Romantic fanned bridal photo deck curved along an arc
    case 'fan-deck-arc': {
      const xSteps = compact ? [0, cardW * 0.46, cardW * 0.84] : [0, cardW * 0.56, cardW * 1.04, cardW * 1.44];
      const ySteps = [0, 14, 34, 60];
      const rotZ = [0, 9, 17, 24];
      const scales = [1, 0.88, 0.76, 0.64];
      const opacities = [1, 0.94, 0.78, 0.52];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.6),
        y: ySteps[abs] ?? 68,
        scale: scales[abs] ?? 0.55,
        rotateY: -sign * abs * 12,
        rotateX: 0,
        rotateZ: sign * (rotZ[abs] ?? 26),
        opacity: opacities[abs] ?? 0,
        zIndex,
        dimOpacity: abs * 0.11,
      };
    }

    // 3. STACKED DEPTH DECK — Luxury overlapping lookbook cards cascading into depth
    case 'stacked-depth-deck': {
      const xSteps = compact ? [0, cardW * 0.28, cardW * 0.52] : [0, cardW * 0.36, cardW * 0.68, cardW * 0.94];
      const scales = [1, 0.9, 0.8, 0.7];
      const opacities = [1, 0.92, 0.74, 0.46];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.1),
        y: abs * 8,
        scale: scales[abs] ?? 0.62,
        rotateY: -sign * abs * 10,
        rotateX: 0,
        rotateZ: sign * abs * 3.5,
        opacity: opacities[abs] ?? 0,
        zIndex,
        dimOpacity: abs * 0.14,
      };
    }

    // 4. CYLINDER ORBIT 3D — Curved 360° cinema pavilion rotunda
    case 'cylinder-orbit-3d': {
      const angleDeg = offset * (compact ? 32 : 28);
      const rad = (angleDeg * Math.PI) / 180;
      const radius = cardW * (compact ? 1.15 : 1.55);
      const cos = Math.cos(rad);
      return {
        x: Math.sin(rad) * radius,
        y: (1 - cos) * 26,
        scale: 0.58 + 0.42 * Math.max(0, cos),
        rotateY: -angleDeg * 1.08,
        rotateX: 0,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.9 : abs === 2 ? 0.68 : 0.4,
        zIndex,
        dimOpacity: abs * 0.13,
      };
    }

    // 5. TILTED POLAROID RAIL — Playful Kinfolk floating Polaroid wave
    case 'tilted-polaroid-rail': {
      const xSteps = compact ? [0, cardW * 0.58, cardW * 1.04] : [0, cardW * 0.72, cardW * 1.32, cardW * 1.82];
      const yWave = offset === 0 ? 0 : offset % 2 === 0 ? 14 : -10;
      const rotZ = offset === 0 ? 0 : sign * (abs === 1 ? 7 : abs === 2 ? -5 : 9);
      const scales = [1, 0.85, 0.72, 0.58];
      return {
        x: sign * (xSteps[abs] ?? cardW * 2),
        y: yWave,
        scale: scales[abs] ?? 0.52,
        rotateY: -sign * abs * 16,
        rotateX: 0,
        rotateZ: rotZ,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.93 : abs === 2 ? 0.74 : 0.46,
        zIndex,
        dimOpacity: abs * 0.12,
      };
    }

    // 6. FILMSTRIP PANORAMA — Continuous horizontal 35mm cinema strip
    case 'filmstrip-panorama': {
      const xSteps = compact ? [0, cardW * 0.76, cardW * 1.44] : [0, cardW * 0.92, cardW * 1.72, cardW * 2.38];
      const scales = [1, 0.86, 0.75, 0.65];
      return {
        x: sign * (xSteps[abs] ?? cardW * 2.5),
        y: 0,
        scale: scales[abs] ?? 0.6,
        rotateY: -sign * abs * 10,
        rotateX: 0,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.88 : abs === 2 ? 0.64 : 0.36,
        zIndex,
        dimOpacity: abs * 0.16,
      };
    }

    // 7. BOOK SPREAD 3D — Hardcover fine-art wedding book angled pages
    case 'book-spread-3d': {
      const xSteps = compact ? [0, cardW * 0.52, cardW * 0.9] : [0, cardW * 0.64, cardW * 1.12, cardW * 1.48];
      const rotY = [0, -52, -62, -68];
      const scales = [1, 0.88, 0.75, 0.62];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.65),
        y: abs * 3,
        scale: scales[abs] ?? 0.55,
        rotateY: sign * (rotY[abs] ?? -68),
        rotateX: 0,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.94 : abs === 2 ? 0.7 : 0.4,
        zIndex,
        dimOpacity: abs * 0.14,
      };
    }

    // 8. VERTICAL CASCADE 3D — Depth-layered floating photo wings with subtle X-tilt
    case 'vertical-cascade-3d':
    default: {
      const xSteps = compact ? [0, cardW * 0.42, cardW * 0.78] : [0, cardW * 0.54, cardW * 0.98, cardW * 1.36];
      const ySteps = [0, 18, 34, 48];
      const scales = [1, 0.86, 0.72, 0.58];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.55),
        y: sign * (ySteps[abs] ?? 52),
        scale: scales[abs] ?? 0.52,
        rotateY: -sign * abs * 24,
        rotateX: sign * abs * 7,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.9 : abs === 2 ? 0.7 : 0.42,
        zIndex,
        dimOpacity: abs * 0.14,
      };
    }
  }
}

function getCardFrameStyling(
  frame: GalleryFrameStyle,
  tokens: ThemeVisualTokens,
  isCenter: boolean
): {
  shellClass: string;
  innerClass: string;
  shadowStyle: string;
} {
  const centerShadow = isCenter
    ? '0 26px 56px -12px rgba(0,0,0,0.42), 0 8px 20px rgba(0,0,0,0.18)'
    : '0 14px 30px -10px rgba(0,0,0,0.3)';

  switch (frame) {
    case 'imperial-lacquer':
      return {
        shellClass:
          'rounded-[18px] border-[1.5px] border-[#F5D688]/80 bg-gradient-to-b from-[#6C0E16] to-[#44060C] p-1.5',
        innerClass: 'rounded-[13px]',
        shadowStyle: isCenter
          ? '0 26px 60px -10px rgba(68,6,12,0.58), 0 0 24px rgba(245,214,136,0.28)'
          : centerShadow,
      };
    case 'cathedral-arch':
      return {
        shellClass: `rounded-t-[160px] rounded-b-[20px] border-2 ${tokens.cardBorder} ${tokens.cardBg} p-1.5`,
        innerClass: 'rounded-t-[152px] rounded-b-[15px]',
        shadowStyle: centerShadow,
      };
    case 'polaroid-handwritten':
      return {
        shellClass: 'rounded-[6px] border border-[#E5DEC9] bg-white p-2 pb-8',
        innerClass: 'rounded-[2px]',
        shadowStyle: centerShadow,
      };
    case 'filmstrip-35mm':
      return {
        shellClass: 'rounded-xl border-2 border-[#3A342E] bg-[#141210] px-2 py-3.5',
        innerClass: 'rounded-[4px]',
        shadowStyle: centerShadow,
      };
    case 'museum-double-bevel':
      return {
        shellClass: `rounded-[4px] border-2 ${tokens.cardBorder} bg-[#FFFDF9] p-2.5`,
        innerClass: 'rounded-none border border-[#D8CFC2]',
        shadowStyle: centerShadow,
      };
    case 'oval-cameo':
      return {
        shellClass: `rounded-[44%] border-2 border-dashed ${tokens.accentBorder} ${tokens.cardBg} p-2`,
        innerClass: 'rounded-[44%]',
        shadowStyle: centerShadow,
      };
    case 'vintage-postage-stamp':
      return {
        shellClass: 'rounded-lg border-[2.5px] border-dotted border-[#A1815B] bg-[#F5EBDC] p-2',
        innerClass: 'rounded-[3px]',
        shadowStyle: centerShadow,
      };
    case 'neon-cyber-hud':
      return {
        shellClass: 'rounded-[18px] border-[1.5px] border-[#22D3EE]/80 bg-[#120A24] p-1.5',
        innerClass: 'rounded-[13px] border border-[#FF3D9A]/50',
        shadowStyle: isCenter
          ? '0 22px 54px rgba(255,61,154,0.35), 0 0 24px rgba(34,211,238,0.28)'
          : centerShadow,
      };
    case 'newspaper-broadsheet':
      return {
        shellClass: 'rounded-none border-2 border-[#161513] bg-[#FAF8F3] p-2 pb-6',
        innerClass: 'rounded-none border border-[#161513]',
        shadowStyle: centerShadow,
      };
    case 'glass-frosted-card':
      return {
        shellClass: 'rounded-[22px] border border-white/60 bg-white/30 p-1.5 backdrop-blur-md',
        innerClass: 'rounded-[17px]',
        shadowStyle: centerShadow,
      };
    case 'scroll-silk-rods':
      return {
        shellClass: 'rounded-xl border-x-[3px] border-y-[5px] border-[#D4AF37]/85 bg-[#FAF4E8] p-1.5',
        innerClass: 'rounded-lg',
        shadowStyle: centerShadow,
      };
    case 'bridal-gold-mat':
    default:
      return {
        shellClass: `rounded-[20px] border border-[#E5CFA0]/85 ${tokens.cardBg} p-1.5`,
        innerClass: 'rounded-[15px]',
        shadowStyle: isCenter
          ? '0 26px 56px -12px rgba(40,28,12,0.34), 0 0 22px rgba(197,160,89,0.22)'
          : centerShadow,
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
    const stageRef = useRef<HTMLDivElement | null>(null);
    const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
    const didSwipeRef = useRef(false);

    // Monotonic step counter guarantees continuous 120fps 3D physics with ZERO wrap-around jumps!
    const [activeStep, setActiveStep] = useState(0);
    const [isPlaying, setIsPlaying] = useState(true);
    const [stageWidth, setStageWidth] = useState(isMobileFrame ? 360 : 760);

    // Measure live container width so 3D wing spacing scales identically on 360px phones & 1000px desktops
    useEffect(() => {
      const el = stageRef.current;
      if (!el) return;
      const update = () => {
        if (el.clientWidth > 0) {
          setStageWidth((prev) => (Math.abs(el.clientWidth - prev) >= 6 ? el.clientWidth : prev));
        }
      };
      update();
      if (typeof ResizeObserver === 'undefined') return;
      const ro = new ResizeObserver(update);
      ro.observe(el);
      return () => ro.disconnect();
    }, []);

    const safeIndex = total > 0 ? ((activeStep % total) + total) % total : 0;

    // Preload adjacent photos so every 3D slide transition is 100% instant
    useEffect(() => {
      if (total <= 1) return;
      for (const delta of [1, 2, -1]) {
        const u = gallery[((safeIndex + delta) % total + total) % total];
        if (!u) continue;
        const img = new Image();
        img.decoding = 'async';
        img.src = u;
      }
    }, [gallery, safeIndex, total]);

    const handleNext = useCallback(() => {
      if (total <= 1) return;
      setActiveStep((s) => s + 1);
    }, [total]);

    const handlePrev = useCallback(() => {
      if (total <= 1) return;
      setActiveStep((s) => s - 1);
    }, [total]);

    const jumpToIndex = useCallback(
      (targetIdx: number) => {
        if (total <= 1) return;
        setActiveStep((prev) => {
          const currentMod = ((prev % total) + total) % total;
          let diff = targetIdx - currentMod;
          if (diff > total / 2) diff -= total;
          if (diff < -total / 2) diff += total;
          return prev + diff;
        });
      },
      [total]
    );

    // Standardize auto-slide cadence cleanly to 2.2s–3.0s across all invitations
    const autoIntervalMs = Math.max(
      2200,
      Math.min(3000, Math.round(signature.intervalMs * 0.62))
    );
    const shouldAutoAdvance = total > 1 && isPlaying && !pauseAutoPlay;

    // Reset full 2–3s timer after every manual swipe/click or automatic step for exact bar sync
    useEffect(() => {
      if (!shouldAutoAdvance) return;
      const timer = window.setTimeout(() => {
        setActiveStep((s) => s + 1);
      }, autoIntervalMs);
      return () => window.clearTimeout(timer);
    }, [shouldAutoAdvance, activeStep, autoIntervalMs]);

    if (total === 0) return null;

    const compact = isMobileFrame || stageWidth < 560;
    const isLandscapeFrame = signature.frame === 'filmstrip-35mm';
    const cardW = compact
      ? Math.min(226, Math.max(182, Math.round(stageWidth * 0.56)))
      : isLandscapeFrame
        ? Math.min(340, Math.round(stageWidth * 0.42))
        : Math.min(288, Math.round(stageWidth * 0.36));
    const cardH = isLandscapeFrame
      ? Math.round(cardW * 0.78)
      : Math.round(cardW * 1.38);
    const stageH = cardH + (compact ? 42 : 58);

    // 7 visible 3D cards on desktop (-3..+3 like the reference photo), 5 on mobile (-2..+2)
    const wingCount = total === 1 ? 0 : compact ? 2 : 3;
    const virtualSlots: number[] = [];
    for (let d = -wingCount; d <= wingCount; d += 1) {
      virtualSlots.push(activeStep + d);
    }

    const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      pointerStartRef.current = { x: e.clientX, y: e.clientY };
      didSwipeRef.current = false;
    };

    const handleStagePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
      const start = pointerStartRef.current;
      pointerStartRef.current = null;
      if (!start || total <= 1) return;
      const dx = e.clientX - start.x;
      const dy = e.clientY - start.y;
      if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.2) {
        didSwipeRef.current = true;
        if (dx < 0) {
          handleNext();
        } else {
          handlePrev();
        }
      }
    };

    const glideTransition = {
      duration: 0.62,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
    };

    return (
      <div className="mx-auto mt-6 w-full max-w-5xl select-none">
        {/* Full-Width 3D Perspective Stage (overflow-hidden prevents horizontal scrollbar!) */}
        <div
          ref={stageRef}
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={() => {
            pointerStartRef.current = null;
          }}
          style={{
            height: `${stageH}px`,
            perspective: '1350px',
            touchAction: 'pan-y',
          }}
          className="relative -mx-2 flex items-center justify-center overflow-hidden sm:mx-0"
        >
          {/* Subtle Ambient Spotlight Behind Active Center Photo */}
          <div
            aria-hidden="true"
            style={{
              background:
                'radial-gradient(ellipse at center, rgba(226,194,117,0.2) 0%, transparent 68%)',
            }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[82%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
          />

          {/* Continuous 3D Spatial Ring of Cards (Keyed by monotonic virtual slot for 120fps glide!) */}
          <div
            style={{ transformStyle: 'preserve-3d' }}
            className="relative flex h-full w-full items-center justify-center"
          >
            <AnimatePresence initial={false}>
              {virtualSlots.map((virtualSlot) => {
                const offset = virtualSlot - activeStep;
                const photoIdx = ((virtualSlot % total) + total) % total;
                const photoUrl = gallery[photoIdx];
                const focal = focalPoints?.[photoUrl] || { x: 50, y: 50 };
                const isCenter = offset === 0;
                const pose = computeCard3DPose(signature.stageMode, offset, cardW, compact);
                const exitPose = computeCard3DPose(
                  signature.stageMode,
                  offset < 0 ? -(wingCount + 1) : wingCount + 1,
                  cardW,
                  compact
                );
                const styling = getCardFrameStyling(signature.frame, tokens, isCenter);

                return (
                  <motion.div
                    key={virtualSlot}
                    initial={{
                      x: exitPose.x,
                      y: exitPose.y,
                      scale: exitPose.scale,
                      rotateY: exitPose.rotateY,
                      rotateX: exitPose.rotateX,
                      rotateZ: exitPose.rotateZ,
                      opacity: 0,
                    }}
                    animate={{
                      x: pose.x,
                      y: pose.y,
                      scale: pose.scale,
                      rotateY: pose.rotateY,
                      rotateX: pose.rotateX,
                      rotateZ: pose.rotateZ,
                      opacity: pose.opacity,
                    }}
                    exit={{
                      x: exitPose.x,
                      y: exitPose.y,
                      scale: exitPose.scale,
                      rotateY: exitPose.rotateY,
                      opacity: 0,
                    }}
                    transition={{
                      x: glideTransition,
                      y: glideTransition,
                      scale: glideTransition,
                      rotateY: glideTransition,
                      rotateX: glideTransition,
                      rotateZ: glideTransition,
                      opacity: { duration: 0.45, ease: 'easeOut' },
                    }}
                    style={{
                      width: `${cardW}px`,
                      height: `${cardH}px`,
                      zIndex: pose.zIndex,
                      boxShadow: styling.shadowStyle,
                      backfaceVisibility: 'hidden',
                      WebkitBackfaceVisibility: 'hidden',
                    }}
                    data-image-asset={`gallery:${photoIdx}`}
                    onClick={(e) => {
                      if (didSwipeRef.current) {
                        didSwipeRef.current = false;
                        return;
                      }
                      if (isCenter) {
                        if (isPreview) e.stopPropagation();
                        onSelectPhoto(photoIdx);
                      } else {
                        e.stopPropagation();
                        setActiveStep(virtualSlot);
                      }
                    }}
                    className={`absolute cursor-pointer overflow-hidden ${styling.shellClass}`}
                  >
                    {/* Inner Photo Surface */}
                    <div
                      className={`relative h-full w-full overflow-hidden bg-black/10 ${styling.innerClass}`}
                    >
                      <img
                        src={photoUrl}
                        data-image-asset={`gallery:${photoIdx}`}
                        alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${photoIdx + 1}`}
                        draggable={false}
                        loading="eager"
                        decoding="async"
                        style={{
                          objectPosition: `${focal.x}% ${focal.y}%`,
                        }}
                        className={`h-full w-full select-none object-cover transition-transform duration-700 ease-out ${
                          isCenter ? 'scale-[1.03]' : 'scale-100'
                        }`}
                      />

                      {/* GPU-Composited Depth Dimming Veil on Flanking Side Wings */}
                      {pose.dimOpacity > 0 && (
                        <div
                          aria-hidden="true"
                          style={{ opacity: pose.dimOpacity }}
                          className="pointer-events-none absolute inset-0 bg-black transition-opacity duration-500"
                        />
                      )}

                      {/* Active Center Controls & Live Golden Progress Rail */}
                      {isCenter && (
                        <>
                          {/* Top Segmented Story Bars for story-bars indicator */}
                          {signature.indicator === 'story-bars' && total > 1 && (
                            <div className="pointer-events-none absolute inset-x-2.5 top-2 z-20 flex gap-1">
                              {gallery.map((_, idx) => (
                                <span
                                  key={idx}
                                  className="relative h-[3px] flex-1 overflow-hidden rounded-full bg-white/30"
                                >
                                  {idx < safeIndex && <span className="absolute inset-0 bg-white/90" />}
                                  {idx === safeIndex && (
                                    <motion.span
                                      key={`sb-${activeStep}-${shouldAutoAdvance}`}
                                      initial={{ scaleX: shouldAutoAdvance ? 0 : 1 }}
                                      animate={{ scaleX: 1 }}
                                      transition={{
                                        duration: shouldAutoAdvance ? autoIntervalMs / 1000 : 0.2,
                                        ease: 'linear',
                                      }}
                                      style={{ transformOrigin: 'left center' }}
                                      className="absolute inset-0 bg-gradient-to-r from-[#FFF1C2] to-[#E2C275]"
                                    />
                                  )}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Top Floating Counter + Play/Pause + Zoom/Change Photo */}
                          <div
                            className={`pointer-events-none absolute inset-x-2.5 z-20 flex items-center justify-between gap-1.5 ${
                              signature.indicator === 'story-bars' ? 'top-4.5' : 'top-2.5'
                            }`}
                          >
                            <span className="rounded-full bg-black/48 px-2 py-0.5 font-mono text-[9.5px] font-bold tracking-widest text-white backdrop-blur-md">
                              {String(photoIdx + 1).padStart(2, '0')}/{String(total).padStart(2, '0')}
                            </span>

                            <div className="pointer-events-auto flex items-center gap-1">
                              {total > 1 && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setIsPlaying((p) => !p);
                                  }}
                                  aria-label={isPlaying ? 'Tạm dừng tự lướt ảnh' : 'Tiếp tục tự lướt ảnh'}
                                  className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75 active:scale-90"
                                >
                                  {isPlaying ? (
                                    <Pause className="h-2.5 w-2.5" />
                                  ) : (
                                    <Play className="ml-0.5 h-2.5 w-2.5 fill-current" />
                                  )}
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onSelectPhoto(photoIdx);
                                }}
                                aria-label={isPreview ? 'Đổi ảnh này' : 'Phóng to ảnh'}
                                className="flex h-6 cursor-pointer items-center gap-1 rounded-full bg-black/50 px-2 text-[9.5px] font-semibold text-white backdrop-blur-md transition hover:bg-black/75 active:scale-95"
                              >
                                {isPreview ? (
                                  <>
                                    <Camera className="h-2.5 w-2.5 text-[#F5DFA9]" />
                                    <span className="text-[#F5DFA9]">Đổi ảnh</span>
                                  </>
                                ) : (
                                  <Expand className="h-2.5 w-2.5" />
                                )}
                              </button>
                            </div>
                          </div>

                          {/* Thin Auto-Play Progress Line at Bottom of Active Card */}
                          {shouldAutoAdvance && signature.indicator !== 'story-bars' && (
                            <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/20">
                              <motion.div
                                key={`prog-${activeStep}`}
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: 1 }}
                                transition={{
                                  duration: autoIntervalMs / 1000,
                                  ease: 'linear',
                                }}
                                style={{ transformOrigin: 'left center' }}
                                className="h-full w-full bg-gradient-to-r from-[#E2C275] via-[#FFF1C2] to-[#C5A059]"
                              />
                            </div>
                          )}
                        </>
                      )}
                    </div>

                    {/* Polaroid / Newspaper / Filmstrip Subtle Bottom Label on Center Card */}
                    {signature.frame === 'polaroid-handwritten' && (
                      <div className="pointer-events-none absolute inset-x-2.5 bottom-1.5 flex items-center justify-between font-serif text-[10px] italic text-[#5C5349]">
                        <span className="truncate">{signature.captionLabel}</span>
                        <span>#{String(photoIdx + 1).padStart(2, '0')}</span>
                      </div>
                    )}
                    {signature.frame === 'newspaper-broadsheet' && (
                      <div className="pointer-events-none absolute inset-x-2.5 bottom-1 flex items-center justify-between font-mono text-[8.5px] font-bold uppercase tracking-wider text-[#161513]">
                        <span className="truncate">{signature.captionLabel}</span>
                        <span>FIG.{photoIdx + 1}</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>

          {/* Crisp Floating Left / Right Translucent Round Arrows (Just like the reference!) */}
          {total > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handlePrev();
                }}
                aria-label="Ảnh trước"
                className="absolute left-2 top-1/2 z-[80] flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-white/25 text-white shadow-lg backdrop-blur-md transition hover:scale-110 hover:bg-white/40 active:scale-95 sm:left-4 sm:h-10 sm:w-10"
              >
                <ChevronLeft className="h-5 w-5 drop-shadow" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  handleNext();
                }}
                aria-label="Ảnh tiếp theo"
                className="absolute right-2 top-1/2 z-[80] flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-white/25 text-white shadow-lg backdrop-blur-md transition hover:scale-110 hover:bg-white/40 active:scale-95 sm:right-4 sm:h-10 sm:w-10"
              >
                <ChevronRight className="h-5 w-5 drop-shadow" />
              </button>
            </>
          )}
        </div>

        {/* Theme-Matched Bottom Progress Indicators & Poetic Caption */}
        {total > 1 && (
          <div className="mt-2 flex flex-col items-center gap-2">
            {signature.indicator === 'numbered-chips' ? (
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {gallery.map((_, idx) => {
                  const isActive = idx === safeIndex;
                  return (
                    <button
                      key={idx}
                      type="button"
                      data-image-asset={`gallery:${idx}`}
                      onClick={() => jumpToIndex(idx)}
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
                      onClick={() => jumpToIndex(idx)}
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
              <div className="flex w-full max-w-[230px] items-center gap-3">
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
                      onClick={() => jumpToIndex(idx)}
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

            <p className={`text-center text-[11px] font-medium ${tokens.mutedColor}`}>
              {isPreview
                ? `Chạm ảnh giữa để đổi ảnh #${safeIndex + 1} • Chạm ảnh hai bên hoặc vuốt để chuyển`
                : `${signature.captionLabel} • Chạm ảnh hai bên hoặc vuốt để xem`}
            </p>
          </div>
        )}
      </div>
    );
  }
);
