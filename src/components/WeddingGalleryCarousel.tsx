import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import {
  GalleryPhotoShapeOption,
  GalleryStyleOption,
  GalleryTransitionOption,
  TemplateCoverLayout,
} from '../types/wedding';
import {
  getCreativePhotoShapeSurface,
  getCreativePhotoTransitionMotion,
} from '../utils/galleryCreativeEngine';
import {
  Gallery3DStageMode,
  resolveTemplateGallerySignature,
} from '../utils/templateGallerySignatures';
import { ThemeVisualTokens } from './ThemeTokens';

interface WeddingGalleryCarouselProps {
  gallery: string[];
  focalPoints?: Record<string, { x: number; y: number }>;
  coverLayout?: TemplateCoverLayout;
  galleryStyleOverride?: GalleryStyleOption;
  galleryPhotoShapeOverride?: GalleryPhotoShapeOption;
  galleryTransitionOverride?: GalleryTransitionOption;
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
 * across 16 distinct spatial album architectures (8 classic + 8 creative new modes).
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
    if (mode === 'tinder-toss-stack' && offset < 0) {
      return {
        x: -cardW * (compact ? 1.35 : 1.65),
        y: -48,
        scale: 0.78,
        rotateY: 22,
        rotateX: 0,
        rotateZ: -26,
        opacity: 0,
        zIndex: 70,
        dimOpacity: 0.1,
      };
    }
    return {
      x: sign * cardW * (compact ? 1.45 : 2.15),
      y: mode === 'vertical-cascade-3d' || mode === 'diamond-carousel-3d' ? sign * 58 : 10,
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
      const xSteps = compact ? [0, cardW * 0.56, cardW * 0.96] : [0, cardW * 0.68, cardW * 1.18, cardW * 1.56];
      const rotY = [0, -34, -46, -54];
      const scales = [1, 0.88, 0.76, 0.64];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.65),
        y: abs * 3,
        scale: scales[abs] ?? 0.58,
        rotateY: sign * (rotY[abs] ?? -54),
        rotateX: 0,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.95 : abs === 2 ? 0.74 : 0.45,
        zIndex,
        dimOpacity: abs * 0.09,
      };
    }

    // 9. HANGING GARLAND WIRE — Romantic photos clipped along a glowing fairy-light catenary cord
    case 'hanging-garland-wire': {
      const xSteps = compact ? [0, cardW * 0.68, cardW * 1.24] : [0, cardW * 0.82, cardW * 1.52, cardW * 2.12];
      // Catenary sag: center dips slightly lowest, flanking cards follow the gently rising string
      const yCurve = [20, 10, -4, -18];
      const tiltZ = [0, -7, -12, -16];
      const scales = [0.96, 0.84, 0.72, 0.58];
      return {
        x: sign * (xSteps[abs] ?? cardW * 2.2),
        y: yCurve[abs] ?? -18,
        scale: scales[abs] ?? 0.54,
        rotateY: -sign * abs * 8,
        rotateX: 0,
        rotateZ: sign * (tiltZ[abs] ?? -16),
        opacity: abs === 0 ? 1 : abs === 1 ? 0.92 : abs === 2 ? 0.74 : 0.42,
        zIndex,
        dimOpacity: abs * 0.11,
      };
    }

    // 10. VINYL RECORD SLEEVE — Active cover shifts slightly left so a spinning LP vinyl disc peeks out right
    case 'vinyl-record-sleeve': {
      const centerShift = compact ? -22 : -36;
      const xSteps = compact
        ? [centerShift, cardW * 0.62, cardW * 1.08]
        : [centerShift, cardW * 0.82, cardW * 1.38, cardW * 1.84];
      const scales = [0.96, 0.8, 0.66, 0.52];
      return {
        x: offset === 0 ? centerShift : sign * (xSteps[abs] ?? cardW * 1.9) + (offset > 0 ? 18 : -10),
        y: abs * 8,
        scale: scales[abs] ?? 0.5,
        rotateY: -sign * abs * 28,
        rotateX: 0,
        rotateZ: sign * abs * 3,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.82 : abs === 2 ? 0.56 : 0.3,
        zIndex,
        dimOpacity: abs * 0.18,
      };
    }

    // 11. TINDER TOSS STACK — Hand-dealt deck where swiping flings the top photo out in a crisp arc
    case 'tinder-toss-stack': {
      if (offset < 0) {
        return {
          x: -cardW * (compact ? 1.08 : 1.32) - (abs - 1) * 32,
          y: -28 - (abs - 1) * 14,
          scale: 0.82,
          rotateY: 16,
          rotateX: 0,
          rotateZ: -18 - (abs - 1) * 6,
          opacity: 0,
          zIndex: 72 - abs,
          dimOpacity: 0.08,
        };
      }
      const xStack = [0, compact ? 14 : 20, compact ? 26 : 38, compact ? 36 : 54];
      const yStack = [0, 7, 14, 21];
      const rotZStack = [0, 4.5, -4, 7];
      const scales = [1, 0.93, 0.86, 0.79];
      return {
        x: xStack[abs] ?? 54,
        y: yStack[abs] ?? 24,
        scale: scales[abs] ?? 0.72,
        rotateY: 0,
        rotateX: 0,
        rotateZ: rotZStack[abs] ?? 7,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.95 : abs === 2 ? 0.82 : 0.55,
        zIndex: 60 - abs * 10,
        dimOpacity: abs * 0.1,
      };
    }

    // 12. PRISM CUBE FLIP — 3D isometric crystal cube facet rotation (kept readable & clear!)
    case 'prism-cube-flip': {
      const xSteps = compact ? [0, cardW * 0.64, cardW * 1.06] : [0, cardW * 0.76, cardW * 1.24, cardW * 1.62];
      const rotY = [0, -40, -54, -62];
      const scales = [1, 0.86, 0.72, 0.58];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.65),
        y: 0,
        scale: scales[abs] ?? 0.52,
        rotateY: sign * (rotY[abs] ?? -62),
        rotateX: 0,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.92 : abs === 2 ? 0.62 : 0.3,
        zIndex,
        dimOpacity: abs === 0 ? 0 : abs === 1 ? 0.11 : 0.2,
      };
    }

    // 13. FERRIS WHEEL ARC — Circular sky-wheel orbit with upright hanging gondolas
    case 'ferris-wheel-arc': {
      const angleDeg = offset * (compact ? 29 : 24);
      const rad = (angleDeg * Math.PI) / 180;
      const radius = cardW * (compact ? 1.18 : 1.62);
      const cos = Math.cos(rad);
      return {
        x: Math.sin(rad) * radius,
        y: (1 - cos) * (compact ? 82 : 108) - 8,
        scale: 0.62 + 0.38 * Math.max(0, cos),
        rotateY: -sign * abs * 10,
        rotateX: 0,
        rotateZ: sign * abs * 4,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.92 : abs === 2 ? 0.7 : 0.38,
        zIndex,
        dimOpacity: abs * 0.13,
      };
    }

    // 14. MAGAZINE FLIP BOOK — Luxury editorial 2-page wedding magazine spread with spine hinge
    case 'magazine-flip-book': {
      const xSteps = compact ? [0, cardW * 0.6, cardW * 1.02] : [0, cardW * 0.74, cardW * 1.28, cardW * 1.68];
      const rotY = [0, -30, -46, -56];
      const scales = [1, 0.9, 0.78, 0.64];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.75),
        y: abs === 1 ? 2 : abs * 5,
        scale: scales[abs] ?? 0.56,
        rotateY: sign * (rotY[abs] ?? -56),
        rotateX: 0,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.96 : abs === 2 ? 0.74 : 0.42,
        zIndex,
        dimOpacity: abs === 0 ? 0 : abs === 1 ? 0.08 : 0.18,
      };
    }

    // 15. DIAMOND CAROUSEL 3D — Ascending diagonal diamond staircase runway
    case 'diamond-carousel-3d': {
      const xSteps = compact ? [0, cardW * 0.5, cardW * 0.92] : [0, cardW * 0.64, cardW * 1.18, cardW * 1.64];
      const ySteps = [0, 20, 38, 52];
      const scales = [1, 0.85, 0.71, 0.57];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.75),
        y: -sign * (ySteps[abs] ?? 54),
        scale: scales[abs] ?? 0.52,
        rotateY: -sign * abs * 22,
        rotateX: -sign * abs * 5,
        rotateZ: -sign * abs * 4,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.92 : abs === 2 ? 0.72 : 0.42,
        zIndex,
        dimOpacity: abs * 0.13,
      };
    }

    // 16. ACCORDION Z-FOLD WALL — Museum zig-zag standing exhibition screen
    case 'accordion-zfold-wall': {
      const xSteps = compact ? [0, cardW * 0.64, cardW * 1.18] : [0, cardW * 0.74, cardW * 1.38, cardW * 1.92];
      const scales = [0.98, 0.88, 0.78, 0.66];
      const zigZagY = offset === 0 ? 0 : abs % 2 === 1 ? -sign * 36 : sign * 32;
      return {
        x: sign * (xSteps[abs] ?? cardW * 2.05),
        y: abs % 2 === 1 ? -4 : 4,
        scale: scales[abs] ?? 0.6,
        rotateY: zigZagY,
        rotateX: 0,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.94 : abs === 2 ? 0.76 : 0.44,
        zIndex,
        dimOpacity: abs * 0.12,
      };
    }

    // 17. GLASS GALLERY FLOATING — Apple/Cartier minimalist floating glass pedestals (ultra-clear!)
    case 'glass-gallery-floating': {
      const xSteps = compact ? [0, cardW * 0.76, cardW * 1.38] : [0, cardW * 0.92, cardW * 1.66, cardW * 2.24];
      const scales = [1, 0.88, 0.76, 0.64];
      return {
        x: sign * (xSteps[abs] ?? cardW * 2.3),
        y: abs === 0 ? -4 : abs * 10,
        scale: scales[abs] ?? 0.6,
        rotateY: -sign * abs * 8,
        rotateX: 0,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.94 : abs === 2 ? 0.68 : 0.34,
        zIndex,
        dimOpacity: abs * 0.06,
      };
    }

    // 18. POLAROID ATELIER TABLE — Fine-art prints arranged on a Parisian marble gallery table
    case 'polaroid-atelier-table': {
      const xSteps = compact ? [0, cardW * 0.38, cardW * 0.7] : [0, cardW * 0.52, cardW * 0.96, cardW * 1.32];
      const ySteps = [0, 12, 22, 32];
      const rotZ = [0, 8, -11, 14];
      const scales = [1, 0.9, 0.8, 0.68];
      return {
        x: sign * (xSteps[abs] ?? cardW * 1.4),
        y: offset === 0 ? 0 : offset < 0 ? -(ySteps[abs] ?? 18) * 0.6 : ySteps[abs] ?? 24,
        scale: scales[abs] ?? 0.62,
        rotateY: -sign * abs * 6,
        rotateX: 0,
        rotateZ: sign * (rotZ[abs] ?? 14),
        opacity: abs === 0 ? 1 : abs === 1 ? 0.94 : abs === 2 ? 0.72 : 0.38,
        zIndex,
        dimOpacity: abs * 0.08,
      };
    }

    // 19. MIRROR REFLECTION RUNWAY — High-fashion runway glide with luminous mirror floor below
    case 'mirror-reflection-runway': {
      const xSteps = compact ? [0, cardW * 0.72, cardW * 1.28] : [0, cardW * 0.86, cardW * 1.54, cardW * 2.08];
      const scales = [1, 0.86, 0.74, 0.62];
      return {
        x: sign * (xSteps[abs] ?? cardW * 2.15),
        y: abs === 0 ? -10 : abs * 4,
        scale: scales[abs] ?? 0.56,
        rotateY: -sign * abs * 16,
        rotateX: 0,
        rotateZ: 0,
        opacity: abs === 0 ? 1 : abs === 1 ? 0.92 : abs === 2 ? 0.68 : 0.36,
        zIndex,
        dimOpacity: abs * 0.09,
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

export const WeddingGalleryCarousel: React.FC<WeddingGalleryCarouselProps> = React.memo(
  ({
    gallery,
    focalPoints,
    coverLayout,
    galleryStyleOverride,
    galleryPhotoShapeOverride,
    galleryTransitionOverride,
    tokens,
    isPreview = false,
    isMobileFrame = false,
    isBirthday = false,
    pauseAutoPlay = false,
    onSelectPhoto,
  }) => {
    const signature = resolveTemplateGallerySignature(
      coverLayout,
      galleryStyleOverride,
      galleryPhotoShapeOverride,
      galleryTransitionOverride
    );
    const total = gallery.length;
    const stageRef = useRef<HTMLDivElement | null>(null);
    const ribbonRef = useRef<HTMLDivElement | null>(null);
    const pointerStartRef = useRef<{ x: number; y: number } | null>(null);
    const didSwipeRef = useRef(false);

    // Monotonic step counter guarantees continuous 120fps 3D physics with ZERO wrap-around jumps!
    const [activeStep, setActiveStep] = useState(0);
    const [stageWidth, setStageWidth] = useState(isMobileFrame ? 360 : 760);

    // When user switches Transition mode in Studio, step once automatically so they immediately see the new animation!
    const prevTransitionRef = useRef(signature.activeTransition);
    useEffect(() => {
      if (prevTransitionRef.current !== signature.activeTransition) {
        prevTransitionRef.current = signature.activeTransition;
        if (total > 1) {
          setActiveStep((s) => s + 1);
        }
      }
    }, [signature.activeTransition, total]);

    const creativeShapeCenter = getCreativePhotoShapeSurface(signature.photoShape, true);
    const creativeTransition = getCreativePhotoTransitionMotion(signature.activeTransition);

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
    const shouldAutoAdvance = total > 1 && !pauseAutoPlay;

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
    const isLandscapeFrame =
      signature.frame === 'filmstrip-35mm' || signature.frame === 'film-projector-frame';
    const cardW = compact
      ? Math.min(258, Math.max(168, Math.min(stageWidth - 16, Math.round(stageWidth * 0.72))))
      : isLandscapeFrame
        ? Math.min(360, Math.round(stageWidth * 0.44))
        : Math.min(316, Math.round(stageWidth * 0.39));
    const cardH = isLandscapeFrame
      ? Math.round(cardW * 0.76)
      : Math.round(cardW * 1.34);
    const stageH =
      cardH +
      (signature.stageMode === 'hanging-garland-wire' ||
      signature.stageMode === 'ferris-wheel-arc' ||
      signature.stageMode === 'mirror-reflection-runway'
        ? compact
          ? 76
          : 96
        : compact
          ? 52
          : 66);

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

    // Shared mathematical zero-orphan grid helper: guarantees balanced rows for ANY photo count
    // on both 2-column mobile (`grid-cols-2`) and 6-column desktop (`sm:grid-cols-6`)!
    const getBalancedTileClasses = (
      idx: number,
      count: number,
      opts?: { portraitAspect?: string; wideAspect?: string; desktopTwoColAspect?: string }
    ): { spanClass: string; aspectClass: string } => {
      const portraitAspect = opts?.portraitAspect || 'aspect-[3/4]';
      const wideAspect = opts?.wideAspect || 'aspect-[16/10]';
      const desktopTwoColAspect = opts?.desktopTwoColAspect || 'sm:aspect-[4/3.8]';

      const isMobileOrphan = count === 1 || (count % 2 === 1 && idx === count - 1);
      const mobileSpan = isMobileOrphan ? 'col-span-2' : 'col-span-1';
      const mobileAspect = isMobileOrphan ? wideAspect : portraitAspect;

      if (isMobileFrame) {
        return { spanClass: mobileSpan, aspectClass: mobileAspect };
      }

      if (count === 1) {
        return { spanClass: 'col-span-2 sm:col-span-6', aspectClass: wideAspect };
      }
      if (count === 2 || count === 4) {
        return {
          spanClass: `${mobileSpan} sm:col-span-3`,
          aspectClass: `${mobileAspect} ${desktopTwoColAspect}`,
        };
      }
      if (count % 3 === 0) {
        return {
          spanClass: `${mobileSpan} sm:col-span-2`,
          aspectClass: `${mobileAspect} sm:${portraitAspect}`,
        };
      }
      if (count % 3 === 2) {
        const inBottomPair = idx >= count - 2;
        return {
          spanClass: `${mobileSpan} ${inBottomPair ? 'sm:col-span-3' : 'sm:col-span-2'}`,
          aspectClass: `${mobileAspect} ${inBottomPair ? desktopTwoColAspect : `sm:${portraitAspect}`}`,
        };
      }
      // count % 3 === 1 (e.g. 7, 10): top rows 3-wide, bottom 2 rows 2x2 balanced
      const inBottomFour = idx >= count - 4;
      return {
        spanClass: `${mobileSpan} ${inBottomFour ? 'sm:col-span-3' : 'sm:col-span-2'}`,
        aspectClass: `${mobileAspect} ${inBottomFour ? desktopTwoColAspect : `sm:${portraitAspect}`}`,
      };
    };

    // === NEW MODERN LAYOUT 1: EDITORIAL MASONRY GRID (Lưới Nghệ Thuật Cân Đối) ===
    if (signature.stageMode === 'editorial-masonry-grid') {
      return (
        <div className="mx-auto mt-6 w-full max-w-4xl select-none">
          <div
            className={`grid gap-2.5 sm:gap-3.5 ${
              isMobileFrame ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-6'
            }`}
          >
            {gallery.map((url, idx) => {
              const focal = focalPoints?.[url] || { x: 50, y: 50 };
              const { spanClass, aspectClass } = getBalancedTileClasses(idx, total, {
                portraitAspect: 'aspect-[3/4]',
                wideAspect: 'aspect-[16/10]',
                desktopTwoColAspect: 'sm:aspect-[4/4.2]',
              });
              return (
                <div
                  key={`masonry-${idx}-${url.slice(0, 24)}`}
                  data-image-asset={`gallery:${idx}`}
                  onClick={(e) => {
                    if (isPreview) e.stopPropagation();
                    onSelectPhoto(idx);
                  }}
                  style={creativeShapeCenter.shellStyle}
                  className={`group relative cursor-pointer overflow-hidden transition duration-300 hover:-translate-y-1 ${spanClass} ${creativeShapeCenter.shellClass}`}
                >
                  <div
                    style={creativeShapeCenter.innerStyle}
                    className={`relative w-full overflow-hidden bg-black/5 ${aspectClass} ${creativeShapeCenter.innerClass}`}
                  >
                    <img
                      src={url}
                      data-image-asset={`gallery:${idx}`}
                      alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${idx + 1}`}
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: `${focal.x}% ${focal.y}%` }}
                      className="h-full w-full select-none object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <p className={`mt-3.5 text-center text-[11px] font-medium ${tokens.mutedColor}`}>
            {isPreview
              ? 'Chạm trực tiếp vào bất kỳ khung ảnh nào để thay ảnh hoặc căn lại góc'
              : `${signature.captionLabel} • Chạm vào từng bức ảnh để xem kích thước đầy đủ`}
          </p>
        </div>
      );
    }

    // === NEW MODERN LAYOUT 2: BENTO COLLAGE LUXURY (Bento Collage Tạp Chí) ===
    if (signature.stageMode === 'bento-collage-luxury') {
      const renderBentoTile = (url: string, idx: number, extraClass: string) => {
        const focal = focalPoints?.[url] || { x: 50, y: 50 };
        return (
          <div
            key={`bento-${idx}-${url.slice(0, 24)}`}
            data-image-asset={`gallery:${idx}`}
            onClick={(e) => {
              if (isPreview) e.stopPropagation();
              onSelectPhoto(idx);
            }}
            style={creativeShapeCenter.shellStyle}
            className={`group relative cursor-pointer overflow-hidden transition duration-300 hover:-translate-y-0.5 ${creativeShapeCenter.shellClass} ${extraClass}`}
          >
            <div
              style={creativeShapeCenter.innerStyle}
              className={`relative h-full w-full overflow-hidden bg-black/5 ${creativeShapeCenter.innerClass}`}
            >
              <img
                src={url}
                data-image-asset={`gallery:${idx}`}
                alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${idx + 1}`}
                draggable={false}
                loading="lazy"
                decoding="async"
                style={{ objectPosition: `${focal.x}% ${focal.y}%` }}
                className="h-full w-full select-none object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
            </div>
          </div>
        );
      };

      const topHero = gallery.slice(0, 3);
      const restPhotos = gallery.slice(3);

      return (
        <div className="mx-auto mt-6 w-full max-w-4xl select-none space-y-2.5 sm:space-y-3.5">
          {/* Primary Asymmetric Bento Mosaic */}
          {isMobileFrame ? (
            <div className="grid grid-cols-2 gap-2.5">
              {topHero.length === 2 ? (
                <>
                  {topHero[0] && renderBentoTile(topHero[0], 0, 'aspect-[3/4]')}
                  {topHero[1] && renderBentoTile(topHero[1], 1, 'aspect-[3/4]')}
                </>
              ) : (
                <>
                  {topHero[0] && renderBentoTile(topHero[0], 0, 'col-span-2 aspect-[16/11]')}
                  {topHero[1] && renderBentoTile(topHero[1], 1, 'aspect-[3/3.7]')}
                  {topHero[2] && renderBentoTile(topHero[2], 2, 'aspect-[3/3.7]')}
                </>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              {topHero[0] &&
                renderBentoTile(
                  topHero[0],
                  0,
                  topHero.length === 1
                    ? 'sm:col-span-12 aspect-[16/10]'
                    : 'sm:col-span-7 sm:row-span-2 aspect-[4/4.3] sm:aspect-auto sm:min-h-[380px]'
                )}
              {topHero[1] &&
                renderBentoTile(
                  topHero[1],
                  1,
                  topHero.length === 2
                    ? 'sm:col-span-5 sm:row-span-2 aspect-[4/4.3] sm:aspect-auto sm:min-h-[380px]'
                    : 'sm:col-span-5 aspect-[4/3.1]'
                )}
              {topHero[2] && renderBentoTile(topHero[2], 2, 'sm:col-span-5 aspect-[4/3.1]')}
            </div>
          )}

          {/* Secondary Clean Bento Row (Balanced for ANY count on mobile & desktop) */}
          {restPhotos.length > 0 && (
            <div
              className={`grid gap-2.5 sm:gap-3 ${
                isMobileFrame ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-6'
              }`}
            >
              {restPhotos.map((url, offset) => {
                const idx = offset + 3;
                const { spanClass, aspectClass } = getBalancedTileClasses(
                  offset,
                  restPhotos.length,
                  {
                    portraitAspect: 'aspect-[4/4.6]',
                    wideAspect: 'aspect-[16/10]',
                    desktopTwoColAspect: 'sm:aspect-[4/3.8]',
                  }
                );
                return renderBentoTile(url, idx, `${spanClass} ${aspectClass}`);
              })}
            </div>
          )}

          <p className={`pt-1 text-center text-[11px] font-medium ${tokens.mutedColor}`}>
            {isPreview
              ? 'Bố cục Bento Tạp chí • Chạm ảnh bất kỳ để thay đổi hoặc căn khung'
              : `${signature.captionLabel} • Chạm vào từng ảnh để phóng to sắc nét`}
          </p>
        </div>
      );
    }

    // === NEW MODERN LAYOUT 3: ARCH GALLERY COLONADE (Hành Lang Vòm Kiến Trúc) ===
    if (signature.stageMode === 'arch-gallery-colonade') {
      return (
        <div className="mx-auto mt-6 w-full max-w-4xl select-none">
          <div
            className={`grid gap-3 sm:gap-5 ${
              isMobileFrame ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-6'
            }`}
          >
            {gallery.map((url, idx) => {
              const focal = focalPoints?.[url] || { x: 50, y: 50 };
              const { spanClass, aspectClass } = getBalancedTileClasses(idx, total, {
                portraitAspect: 'aspect-[3/4.35]',
                wideAspect: 'aspect-[16/10]',
                desktopTwoColAspect: 'sm:aspect-[4/4.5]',
              });
              const centerElevate =
                !isMobileFrame && total % 3 === 0 && idx % 3 === 1 ? 'sm:-translate-y-2' : '';
              return (
                <div
                  key={`arch-col-${idx}-${url.slice(0, 24)}`}
                  data-image-asset={`gallery:${idx}`}
                  onClick={(e) => {
                    if (isPreview) e.stopPropagation();
                    onSelectPhoto(idx);
                  }}
                  className={`group flex cursor-pointer flex-col items-center transition duration-300 hover:-translate-y-1.5 ${spanClass} ${centerElevate}`}
                >
                  <div
                    style={creativeShapeCenter.shellStyle}
                    className={`w-full overflow-hidden ${creativeShapeCenter.shellClass}`}
                  >
                    <div
                      style={creativeShapeCenter.innerStyle}
                      className={`relative w-full overflow-hidden bg-black/5 ${aspectClass} ${creativeShapeCenter.innerClass}`}
                    >
                      <img
                        src={url}
                        data-image-asset={`gallery:${idx}`}
                        alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${idx + 1}`}
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: `${focal.x}% ${focal.y}%` }}
                        className="h-full w-full select-none object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                      />
                    </div>
                  </div>
                  <span
                    className={`mt-2 font-serif text-[10.5px] tracking-[0.22em] opacity-75 ${tokens.headingColor}`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>
              );
            })}
          </div>
          <p className={`mt-3 text-center text-[11px] font-medium ${tokens.mutedColor}`}>
            {isPreview
              ? 'Hành lang khung vòm châu Âu • Chạm trực tiếp từng khung vòm để đổi ảnh'
              : `${signature.captionLabel} • Chạm vào khung vòm để xem ảnh lớn`}
          </p>
        </div>
      );
    }

    // === NEW MODERN LAYOUT 4: POLAROID SCRAPBOOK WALL (Tường Ảnh Kỷ Niệm Polaroid) ===
    if (signature.stageMode === 'polaroid-scrapbook-wall') {
      const tilts = ['-rotate-[2.2deg]', 'rotate-[1.9deg]', '-rotate-[1.4deg]', 'rotate-[2.3deg]', '-rotate-[1.8deg]', 'rotate-[1.5deg]'];
      return (
        <div className="mx-auto mt-6 w-full max-w-4xl select-none px-1">
          <div
            className={`grid gap-4 sm:gap-6 ${
              isMobileFrame ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-6'
            }`}
          >
            {gallery.map((url, idx) => {
              const focal = focalPoints?.[url] || { x: 50, y: 50 };
              const tiltClass = tilts[idx % tilts.length];
              const { spanClass, aspectClass } = getBalancedTileClasses(idx, total, {
                portraitAspect: 'aspect-[4/4.7]',
                wideAspect: 'aspect-[16/10]',
                desktopTwoColAspect: 'sm:aspect-[4/4.3]',
              });
              return (
                <div
                  key={`pol-wall-${idx}-${url.slice(0, 24)}`}
                  data-image-asset={`gallery:${idx}`}
                  onClick={(e) => {
                    if (isPreview) e.stopPropagation();
                    onSelectPhoto(idx);
                  }}
                  className={`group relative cursor-pointer ${spanClass} ${tiltClass} rounded-[6px] border border-[#E7DEC9] bg-[#FFFDF9] p-2 pb-7 shadow-[0_14px_30px_-10px_rgba(38,28,18,0.28)] transition duration-300 hover:z-20 hover:rotate-0 hover:-translate-y-1 sm:p-2.5 sm:pb-8`}
                >
                  {/* Translucent Champagne Gold Washi Tape Pin */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2.5 left-1/2 z-10 h-4 w-12 -translate-x-1/2 -rotate-2 rounded-[2px] border border-[#D4B475]/45 bg-[#F2DFB4]/75 shadow-2xs"
                  />
                  <div className={`relative w-full overflow-hidden rounded-[2px] bg-[#F3EFE8] ${aspectClass}`}>
                    <img
                      src={url}
                      data-image-asset={`gallery:${idx}`}
                      alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${idx + 1}`}
                      draggable={false}
                      loading="lazy"
                      decoding="async"
                      style={{ objectPosition: `${focal.x}% ${focal.y}%` }}
                      className="h-full w-full select-none object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                    />
                  </div>
                  <div className="pointer-events-none absolute inset-x-2.5 bottom-1.5 flex items-center justify-between font-serif text-[10px] italic text-[#6B5D4D]">
                    <span className="truncate">{isBirthday ? 'Kỷ niệm đẹp' : 'Love Story'}</span>
                    <span className="shrink-0 font-semibold text-[#9A7A43]">
                      #{String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
          <p className={`mt-4 text-center text-[11px] font-medium ${tokens.mutedColor}`}>
            {isPreview
              ? 'Tường ảnh Polaroid dán băng keo vàng • Chạm từng tấm để đổi ảnh'
              : `${signature.captionLabel} • Chạm vào từng tấm Polaroid để phóng to`}
          </p>
        </div>
      );
    }

    // === NEW MODERN LAYOUT 5: SPLIT SHOWCASE HERO + CLICKABLE GRID (Ảnh Chủ Đạo & Lưới Phụ) ===
    if (signature.stageMode === 'split-showcase-grid') {
      const currentUrl = gallery[safeIndex];
      const currentFocal = focalPoints?.[currentUrl] || { x: 50, y: 50 };
      return (
        <div className="mx-auto mt-6 w-full max-w-4xl select-none">
          <div
            className={`grid items-stretch gap-3 sm:gap-4 ${
              isMobileFrame ? 'grid-cols-1' : 'grid-cols-1 md:grid-cols-12'
            }`}
          >
            {/* Large Crisp Featured Photo */}
            <div
              onPointerDown={handleStagePointerDown}
              onPointerUp={handleStagePointerUp}
              onPointerCancel={() => {
                pointerStartRef.current = null;
              }}
              style={{ touchAction: 'pan-y' }}
              className={`relative ${isMobileFrame ? '' : 'md:col-span-7'}`}
            >
              <div
                data-image-asset={`gallery:${safeIndex}`}
                onClick={(e) => {
                  if (didSwipeRef.current) {
                    didSwipeRef.current = false;
                    return;
                  }
                  if (isPreview) e.stopPropagation();
                  onSelectPhoto(safeIndex);
                }}
                style={creativeShapeCenter.shellStyle}
                className={`relative aspect-[4/4.6] w-full cursor-pointer overflow-hidden md:h-full md:aspect-[4/4.5] ${creativeShapeCenter.shellClass}`}
              >
                <div
                  style={{ ...creativeShapeCenter.innerStyle, perspective: '1100px' }}
                  className={`relative h-full w-full overflow-hidden bg-black/10 ${creativeShapeCenter.innerClass}`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={`split-hero-${safeIndex}-${currentUrl}-${signature.activeTransition}`}
                      src={currentUrl}
                      data-image-asset={`gallery:${safeIndex}`}
                      alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${safeIndex + 1}`}
                      draggable={false}
                      loading="eager"
                      decoding="async"
                      initial={creativeTransition.initial}
                      animate={creativeTransition.animate}
                      exit={creativeTransition.exit}
                      transition={creativeTransition.transition}
                      style={{
                        objectPosition: `${currentFocal.x}% ${currentFocal.y}%`,
                        transformOrigin: creativeTransition.transformOrigin,
                      }}
                      className="h-full w-full select-none object-cover"
                    />
                  </AnimatePresence>

                  {shouldAutoAdvance && (
                    <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/25">
                      <motion.div
                        key={`split-prog-${activeStep}`}
                        initial={{ scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: autoIntervalMs / 1000, ease: 'linear' }}
                        style={{ transformOrigin: 'left center' }}
                        className="h-full w-full bg-gradient-to-r from-[#E2C275] via-[#FFF1C2] to-[#C5A059]"
                      />
                    </div>
                  )}
                </div>
              </div>

              {total > 1 && (
                <>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrev();
                    }}
                    aria-label="Ảnh trước"
                    className="absolute left-3.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-black/42 text-white shadow-md backdrop-blur-md transition hover:scale-105 hover:bg-black/65"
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
                    className="absolute right-3.5 top-1/2 z-20 flex h-8 w-8 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-black/42 text-white shadow-md backdrop-blur-md transition hover:scale-105 hover:bg-black/65"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {/* Companion Interactive Mini-Grid (Zero-orphan balanced rows) */}
            {total > 1 && (
              <div
                className={`grid content-start gap-2 sm:gap-2.5 ${
                  isMobileFrame
                    ? total === 2 || total === 4
                      ? 'grid-cols-2'
                      : 'grid-cols-6'
                    : 'grid-cols-6 md:col-span-5 md:grid-cols-2'
                }`}
              >
                {gallery.map((thumbUrl, idx) => {
                  const active = idx === safeIndex;
                  const f = focalPoints?.[thumbUrl] || { x: 50, y: 50 };
                  const isMdOrphan = !isMobileFrame && total % 2 === 1 && idx === total - 1;
                  const mobileColsClass =
                    isMobileFrame && (total === 2 || total === 4)
                      ? 'col-span-1 aspect-[4/4.2]'
                      : total === 2 || total === 4
                        ? 'col-span-3 aspect-[4/4.2]'
                        : total % 3 === 0
                          ? 'col-span-2 aspect-[4/4.2]'
                          : total % 3 === 2 && idx >= total - 2
                            ? 'col-span-3 aspect-[16/11]'
                            : total % 3 === 1 && idx >= total - 4
                              ? 'col-span-3 aspect-[16/11]'
                              : 'col-span-2 aspect-[4/4.2]';
                  return (
                    <button
                      key={`split-thumb-${idx}-${thumbUrl.slice(0, 20)}`}
                      type="button"
                      data-image-asset={`gallery:${idx}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        jumpToIndex(idx);
                      }}
                      aria-label={`Chọn ảnh ${idx + 1}`}
                      className={`group relative w-full cursor-pointer overflow-hidden rounded-[14px] border p-1 transition-all duration-300 ${mobileColsClass} ${
                        isMdOrphan
                          ? 'md:col-span-2 md:aspect-[16/8.2]'
                          : 'md:col-span-1 md:aspect-[4/4.2]'
                      } ${
                        active
                          ? 'border-[#C5A059] bg-white shadow-md ring-2 ring-[#C5A059]/45'
                          : 'border-white/70 bg-white/45 opacity-80 hover:border-[#C5A059]/70 hover:opacity-100'
                      }`}
                    >
                      <div className="h-full w-full overflow-hidden rounded-[10px]">
                        <img
                          src={thumbUrl}
                          alt=""
                          draggable={false}
                          loading="lazy"
                          decoding="async"
                          style={{ objectPosition: `${f.x}% ${f.y}%` }}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.06]"
                        />
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          <p className={`mt-3 text-center text-[11px] font-medium ${tokens.mutedColor}`}>
            {isPreview
              ? `Chạm ảnh lớn để đổi ảnh #${safeIndex + 1} • Chạm lưới ảnh phụ để chuyển nhanh`
              : `${signature.captionLabel} • Chạm ô ảnh bất kỳ để xem cận cảnh`}
          </p>
        </div>
      );
    }

    // === NEW MODERN LAYOUT 6: PANORAMIC RIBBON SCROLL (Dải Triển Lãm Vuốt Ngang) ===
    if (signature.stageMode === 'panoramic-ribbon-scroll') {
      const scrollRibbon = (dir: -1 | 1) => {
        const el = ribbonRef.current;
        if (!el) return;
        el.scrollBy({ left: dir * (isMobileFrame ? 240 : 320), behavior: 'smooth' });
      };
      return (
        <div className="relative mx-auto mt-6 w-full max-w-4xl select-none">
          <div
            ref={ribbonRef}
            className="no-scrollbar flex snap-x snap-mandatory items-end gap-3 overflow-x-auto px-2 pb-3 pt-1 sm:gap-4 sm:px-3"
          >
            {gallery.map((url, idx) => {
              const focal = focalPoints?.[url] || { x: 50, y: 50 };
              const isSquare = idx % 2 === 1;
              return (
                <div
                  key={`ribbon-${idx}-${url.slice(0, 24)}`}
                  data-image-asset={`gallery:${idx}`}
                  onClick={(e) => {
                    if (isPreview) e.stopPropagation();
                    onSelectPhoto(idx);
                  }}
                  className={`group shrink-0 snap-center cursor-pointer transition duration-300 hover:-translate-y-1 ${
                    isSquare
                      ? 'w-[210px] sm:w-[255px]'
                      : 'w-[195px] sm:w-[240px]'
                  }`}
                >
                  <div
                    style={creativeShapeCenter.shellStyle}
                    className={`overflow-hidden ${creativeShapeCenter.shellClass}`}
                  >
                    <div
                      style={creativeShapeCenter.innerStyle}
                      className={`relative w-full overflow-hidden bg-black/5 ${
                        isSquare ? 'aspect-[1/1.08]' : 'aspect-[3/4.2]'
                      } ${creativeShapeCenter.innerClass}`}
                    >
                      <img
                        src={url}
                        data-image-asset={`gallery:${idx}`}
                        alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${idx + 1}`}
                        draggable={false}
                        loading="lazy"
                        decoding="async"
                        style={{ objectPosition: `${focal.x}% ${focal.y}%` }}
                        className="h-full w-full select-none object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                      />
                    </div>
                  </div>
                  <div className="mt-2 flex items-center justify-between px-1.5">
                    <span className={`font-serif text-[10.5px] font-semibold tracking-[0.2em] ${tokens.headingColor}`}>
                      {String(idx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
                    </span>
                    <span className={`h-px w-8 opacity-40 ${tokens.accentBg}`} />
                  </div>
                </div>
              );
            })}
          </div>

          {!isMobileFrame && total > 2 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollRibbon(-1);
                }}
                aria-label="Cuộn trái"
                className="absolute left-1 top-[44%] z-20 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-black/45 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-black/68 sm:flex"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  scrollRibbon(1);
                }}
                aria-label="Cuộn phải"
                className="absolute right-1 top-[44%] z-20 hidden h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-black/45 text-white shadow-lg backdrop-blur-md transition hover:scale-105 hover:bg-black/68 sm:flex"
              >
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            </>
          )}

          <p className={`mt-1 text-center text-[11px] font-medium ${tokens.mutedColor}`}>
            {isPreview
              ? 'Dải triển lãm vuốt ngang • Kéo sang ngang hoặc chạm từng ảnh để thay đổi'
              : `${signature.captionLabel} • Vuốt ngang để dạo quanh bộ ảnh cưới`}
          </p>
        </div>
      );
    }

    // === NEW MODERN LAYOUT 7: VERTICAL STORY REEL (Thước Phim Story Toàn Khung) ===
    if (signature.stageMode === 'vertical-story-reel') {
      const currentUrl = gallery[safeIndex];
      const currentFocal = focalPoints?.[currentUrl] || { x: 50, y: 50 };
      return (
        <div className="mx-auto mt-6 w-full max-w-[360px] select-none sm:max-w-[400px]">
          {/* Segmented Story Progress Bars Cleanly Above Frame */}
          {total > 1 && (
            <div className="mb-2.5 flex gap-1.5 px-1">
              {gallery.map((_, idx) => (
                <button
                  key={`story-bar-${idx}`}
                  type="button"
                  onClick={() => jumpToIndex(idx)}
                  aria-label={`Xem story ${idx + 1}`}
                  className="relative h-1 flex-1 cursor-pointer overflow-hidden rounded-full bg-current/15"
                >
                  {idx < safeIndex && <span className={`absolute inset-0 ${tokens.accentBg}`} />}
                  {idx === safeIndex && (
                    <motion.span
                      key={`vstory-${activeStep}-${shouldAutoAdvance}`}
                      initial={{ scaleX: shouldAutoAdvance ? 0 : 1 }}
                      animate={{ scaleX: 1 }}
                      transition={{
                        duration: shouldAutoAdvance ? autoIntervalMs / 1000 : 0.25,
                        ease: 'linear',
                      }}
                      style={{ transformOrigin: 'left center' }}
                      className={`absolute inset-0 ${tokens.accentBg}`}
                    />
                  )}
                </button>
              ))}
            </div>
          )}

          <div
            onPointerDown={handleStagePointerDown}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={() => {
              pointerStartRef.current = null;
            }}
            style={{ touchAction: 'pan-y', ...creativeShapeCenter.shellStyle }}
            className={`relative overflow-hidden ${creativeShapeCenter.shellClass}`}
          >
            <div
              data-image-asset={`gallery:${safeIndex}`}
              onClick={(e) => {
                if (didSwipeRef.current) {
                  didSwipeRef.current = false;
                  return;
                }
                if (isPreview) e.stopPropagation();
                onSelectPhoto(safeIndex);
              }}
              style={{ ...creativeShapeCenter.innerStyle, perspective: '1100px' }}
              className={`relative aspect-[9/13.2] w-full cursor-pointer overflow-hidden bg-black ${creativeShapeCenter.innerClass}`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={`story-img-${safeIndex}-${currentUrl}-${signature.activeTransition}`}
                  src={currentUrl}
                  data-image-asset={`gallery:${safeIndex}`}
                  alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${safeIndex + 1}`}
                  draggable={false}
                  loading="eager"
                  decoding="async"
                  initial={creativeTransition.initial}
                  animate={creativeTransition.animate}
                  exit={creativeTransition.exit}
                  transition={creativeTransition.transition}
                  style={{
                    objectPosition: `${currentFocal.x}% ${currentFocal.y}%`,
                    transformOrigin: creativeTransition.transformOrigin,
                  }}
                  className="h-full w-full select-none object-cover"
                />
              </AnimatePresence>
            </div>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  aria-label="Story trước"
                  className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/55 bg-black/42 text-white shadow-md backdrop-blur-md transition hover:scale-105 hover:bg-black/68"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  aria-label="Story tiếp theo"
                  className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/55 bg-black/42 text-white shadow-md backdrop-blur-md transition hover:scale-105 hover:bg-black/68"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </>
            )}
          </div>

          {/* Compact Story Mini Dots / Thumbnails */}
          {total > 1 && (
            <div className="mt-3 flex flex-col items-center gap-1.5">
              <div className="no-scrollbar flex max-w-full items-center gap-1.5 overflow-x-auto px-1 py-0.5">
                {gallery.map((thumbUrl, idx) => {
                  const active = idx === safeIndex;
                  const f = focalPoints?.[thumbUrl] || { x: 50, y: 50 };
                  return (
                    <button
                      key={`story-dot-${idx}`}
                      type="button"
                      data-image-asset={`gallery:${idx}`}
                      onClick={() => jumpToIndex(idx)}
                      aria-label={`Chọn khung ${idx + 1}`}
                      className={`h-10 w-8 shrink-0 cursor-pointer overflow-hidden rounded-lg border transition-all ${
                        active
                          ? 'scale-105 border-[#C5A059] opacity-100 ring-2 ring-[#C5A059]/40'
                          : 'border-white/50 opacity-50 hover:opacity-95'
                      }`}
                    >
                      <img
                        src={thumbUrl}
                        alt=""
                        draggable={false}
                        style={{ objectPosition: `${f.x}% ${f.y}%` }}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
              <p className={`text-center text-[11px] font-medium ${tokens.mutedColor}`}>
                {isPreview
                  ? `Thước phim Story #${safeIndex + 1}/${total} • Chạm ảnh để thay ảnh`
                  : `${signature.captionLabel} • Vuốt ngang hoặc chạm mũi tên để lật Story`}
              </p>
            </div>
          )}
        </div>
      );
    }

    // === NEW MODERN LAYOUT 8: FILM REEL MARQUEE (Cuộn Phim 35mm Trôi Mượt) ===
    if (signature.stageMode === 'film-reel-marquee') {
      const doubled = total === 1 ? [{ url: gallery[0], idx: 0 }] : [
        ...gallery.map((url, idx) => ({ url, idx })),
        ...gallery.map((url, idx) => ({ url, idx })),
      ];
      const sprocketCount = 24;
      return (
        <div className="mx-auto mt-6 w-full max-w-5xl select-none">
          <div className="relative overflow-hidden rounded-[22px] border border-[#D8BC83]/70 bg-[#171310] py-3.5 shadow-[0_24px_56px_-16px_rgba(16,10,6,0.52)]">
            {/* Top Cinema Sprocket Rail */}
            <div aria-hidden="true" className="mb-2.5 flex justify-between gap-2 px-3 opacity-75">
              {Array.from({ length: sprocketCount }).map((_, idx) => (
                <span key={`sp-top-${idx}`} className="h-2 w-3 shrink-0 rounded-[2px] bg-[#FAF2E3]/80" />
              ))}
            </div>

            {/* Soft Edge Vignette Masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8 bg-gradient-to-r from-[#171310] to-transparent sm:w-14"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8 bg-gradient-to-l from-[#171310] to-transparent sm:w-14"
            />

            {/* Continuous GPU-Composited Marquee Track */}
            <div className="overflow-hidden">
              <div
                style={{
                  animationDuration: `${Math.max(18, total * 5.5)}s`,
                }}
                className={`thiep-album-marquee-track gap-3 px-2 sm:gap-4 ${
                  pauseAutoPlay || total <= 1 ? 'is-paused' : ''
                }`}
              >
                {doubled.map(({ url, idx }, loopIdx) => {
                  const focal = focalPoints?.[url] || { x: 50, y: 50 };
                  return (
                    <div
                      key={`reel-${loopIdx}-${idx}`}
                      data-image-asset={`gallery:${idx}`}
                      onClick={(e) => {
                        if (isPreview) e.stopPropagation();
                        onSelectPhoto(idx);
                      }}
                      className="group relative w-[168px] shrink-0 cursor-pointer overflow-hidden rounded-[10px] border border-[#E5C88C]/35 bg-[#231D18] p-1 transition duration-300 hover:scale-[1.03] hover:border-[#E5C88C] sm:w-[215px]"
                    >
                      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-[7px] bg-black">
                        <img
                          src={url}
                          data-image-asset={`gallery:${idx}`}
                          alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${idx + 1}`}
                          draggable={false}
                          loading="eager"
                          decoding="async"
                          style={{ objectPosition: `${focal.x}% ${focal.y}%` }}
                          className="h-full w-full select-none object-cover transition-transform duration-700 group-hover:scale-[1.05]"
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bottom Cinema Sprocket Rail */}
            <div aria-hidden="true" className="mt-2.5 flex justify-between gap-2 px-3 opacity-75">
              {Array.from({ length: sprocketCount }).map((_, idx) => (
                <span key={`sp-bot-${idx}`} className="h-2 w-3 shrink-0 rounded-[2px] bg-[#FAF2E3]/80" />
              ))}
            </div>
          </div>

          <p className={`mt-3 text-center text-[11px] font-medium ${tokens.mutedColor}`}>
            {isPreview
              ? 'Cuộn phim 35mm trôi mượt • Di chuột để dừng, chạm khung ảnh bất kỳ để đổi ảnh'
              : `${signature.captionLabel} • Chạm vào khung phim bất kỳ để xem ảnh lớn`}
          </p>
        </div>
      );
    }

    // === DEDICATED LUXURY MODERN EDITORIAL LAYOUT 1: SPOTLIGHT HERO + FLOATING THUMBNAIL DOCK ===
    if (signature.stageMode === 'luxury-spotlight-stage') {
      const currentUrl = gallery[safeIndex];
      const currentFocal = focalPoints?.[currentUrl] || { x: 50, y: 50 };
      return (
        <div className="mx-auto mt-6 w-full max-w-xl select-none">
          <div
            onPointerDown={handleStagePointerDown}
            onPointerUp={handleStagePointerUp}
            onPointerCancel={() => {
              pointerStartRef.current = null;
            }}
            style={{ touchAction: 'pan-y' }}
            className="relative mx-auto max-w-[390px] sm:max-w-[430px]"
          >
            {/* Soft Champagne Spotlight Glow */}
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(226,194,117,0.32) 0%, transparent 70%)',
              }}
              className="pointer-events-none absolute -inset-4 rounded-full blur-2xl"
            />

            <div
              style={creativeShapeCenter.shellStyle}
              data-image-asset={`gallery:${safeIndex}`}
              onClick={(e) => {
                if (didSwipeRef.current) {
                  didSwipeRef.current = false;
                  return;
                }
                if (isPreview) e.stopPropagation();
                onSelectPhoto(safeIndex);
              }}
              className={`relative aspect-[3/3.85] w-full cursor-pointer overflow-hidden ${creativeShapeCenter.shellClass}`}
            >
              <div
                style={{ ...creativeShapeCenter.innerStyle, perspective: '1100px' }}
                className={`relative h-full w-full overflow-hidden bg-black/10 ${creativeShapeCenter.innerClass}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={`spot-${safeIndex}-${currentUrl}-${signature.activeTransition}`}
                    src={currentUrl}
                    data-image-asset={`gallery:${safeIndex}`}
                    alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${safeIndex + 1}`}
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    initial={creativeTransition.initial}
                    animate={creativeTransition.animate}
                    exit={creativeTransition.exit}
                    transition={creativeTransition.transition}
                    style={{
                      objectPosition: `${currentFocal.x}% ${currentFocal.y}%`,
                      transformOrigin: creativeTransition.transformOrigin,
                    }}
                    className="h-full w-full select-none object-cover"
                  />
                </AnimatePresence>

                <span
                  aria-hidden="true"
                  className="thiep-glass-sheen pointer-events-none absolute inset-y-0 left-0 z-10 w-1/3 bg-gradient-to-r from-transparent via-white/22 to-transparent"
                />

                {/* Bottom Golden Progress Rail */}
                {shouldAutoAdvance && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/25">
                    <motion.div
                      key={`spot-prog-${activeStep}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: autoIntervalMs / 1000, ease: 'linear' }}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full bg-gradient-to-r from-[#E2C275] via-[#FFF1C2] to-[#C5A059]"
                    />
                  </div>
                )}
              </div>
            </div>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-2.5 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-black/48 text-white shadow-lg transition hover:scale-110 hover:bg-black/68 active:scale-95 sm:-left-5"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-2.5 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-black/48 text-white shadow-lg transition hover:scale-110 hover:bg-black/68 active:scale-95 sm:-right-5"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </>
            )}
          </div>

          {/* Sleek Floating Thumbnail Film Dock */}
          {total > 1 && (
            <div className="mt-3.5 flex flex-col items-center gap-2">
              <div className="no-scrollbar flex max-w-full items-center gap-2 overflow-x-auto rounded-2xl border border-white/55 bg-white/30 px-2.5 py-2 shadow-sm backdrop-blur-md">
                {gallery.map((thumbUrl, idx) => {
                  const active = idx === safeIndex;
                  const f = focalPoints?.[thumbUrl] || { x: 50, y: 50 };
                  return (
                    <button
                      key={`${thumbUrl}-${idx}`}
                      type="button"
                      data-image-asset={`gallery:${idx}`}
                      onClick={() => jumpToIndex(idx)}
                      aria-label={`Xem ảnh ${idx + 1}`}
                      className={`relative h-12 w-12 shrink-0 cursor-pointer overflow-hidden rounded-xl transition-all duration-300 sm:h-14 sm:w-14 ${
                        active
                          ? 'scale-105 ring-2 ring-[#C5A059] ring-offset-1 ring-offset-white/60 opacity-100 shadow-md'
                          : 'opacity-55 hover:opacity-95'
                      }`}
                    >
                      <img
                        src={thumbUrl}
                        alt=""
                        draggable={false}
                        style={{ objectPosition: `${f.x}% ${f.y}%` }}
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
              <p className={`text-center text-[11px] font-medium ${tokens.mutedColor}`}>
                {isPreview
                  ? `Chạm ảnh lớn để đổi ảnh #${safeIndex + 1} • Chạm ảnh nhỏ bên dưới để chuyển`
                  : `${signature.captionLabel} • Chạm ảnh nhỏ bên dưới để xem từng khoảnh khắc`}
              </p>
            </div>
          )}
        </div>
      );
    }

    // === DEDICATED LUXURY MODERN EDITORIAL LAYOUT 2: VOGUE SPLIT DUO DIPTYCH ===
    if (signature.stageMode === 'editorial-split-duo' && total > 1) {
      const leadUrl = gallery[safeIndex];
      const leadFocal = focalPoints?.[leadUrl] || { x: 50, y: 50 };
      const companionIdx = total > 1 ? (safeIndex + 1) % total : safeIndex;
      const companionUrl = gallery[companionIdx];
      const companionFocal = focalPoints?.[companionUrl] || { x: 50, y: 50 };
      return (
        <div
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={() => {
            pointerStartRef.current = null;
          }}
          style={{ touchAction: 'pan-y' }}
          className="mx-auto mt-6 w-full max-w-2xl select-none"
        >
          <div className="relative grid grid-cols-12 items-start gap-2.5 sm:gap-4">
            {/* Lead Feature Editorial Photo (7 cols) */}
            <div
              data-image-asset={`gallery:${safeIndex}`}
              onClick={(e) => {
                if (didSwipeRef.current) {
                  didSwipeRef.current = false;
                  return;
                }
                if (isPreview) e.stopPropagation();
                onSelectPhoto(safeIndex);
              }}
              style={creativeShapeCenter.shellStyle}
              className={`relative col-span-7 cursor-pointer overflow-hidden ${creativeShapeCenter.shellClass}`}
            >
              <div
                style={{ ...creativeShapeCenter.innerStyle, perspective: '1100px' }}
                className={`relative aspect-[3/4] w-full overflow-hidden bg-black/10 ${creativeShapeCenter.innerClass}`}
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.img
                    key={`duo-lead-${safeIndex}-${leadUrl}-${signature.activeTransition}`}
                    src={leadUrl}
                    data-image-asset={`gallery:${safeIndex}`}
                    alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${safeIndex + 1}`}
                    draggable={false}
                    loading="eager"
                    decoding="async"
                    initial={creativeTransition.initial}
                    animate={creativeTransition.animate}
                    exit={creativeTransition.exit}
                    transition={creativeTransition.transition}
                    style={{
                      objectPosition: `${leadFocal.x}% ${leadFocal.y}%`,
                      transformOrigin: creativeTransition.transformOrigin,
                    }}
                    className="h-full w-full select-none object-cover"
                  />
                </AnimatePresence>

                <span
                  aria-hidden="true"
                  className="thiep-glass-sheen pointer-events-none absolute inset-y-0 left-0 z-10 w-1/3 bg-gradient-to-r from-transparent via-white/22 to-transparent"
                />

                {shouldAutoAdvance && (
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/25">
                    <motion.div
                      key={`duo-prog-${activeStep}`}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: autoIntervalMs / 1000, ease: 'linear' }}
                      style={{ transformOrigin: 'left center' }}
                      className="h-full w-full bg-gradient-to-r from-[#E2C275] via-[#FFF1C2] to-[#C5A059]"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Companion Offset Editorial Portrait (5 cols) */}
            <div className="col-span-5 flex flex-col justify-between pt-4 sm:pt-7">
              <div className="mb-2 flex items-center justify-between px-1">
                <span className={`font-mono text-[9px] font-bold uppercase tracking-[0.22em] opacity-75 ${tokens.headingColor}`}>
                  LOOKBOOK
                </span>
                <span className={`font-serif text-[11px] italic opacity-75 ${tokens.headingColor}`}>
                  #{String(companionIdx + 1).padStart(2, '0')}
                </span>
              </div>

              <div
                data-image-asset={`gallery:${companionIdx}`}
                onClick={(e) => {
                  e.stopPropagation();
                  if (total > 1) {
                    handleNext();
                  } else {
                    onSelectPhoto(companionIdx);
                  }
                }}
                style={creativeShapeCenter.shellStyle}
                className={`relative cursor-pointer overflow-hidden transition hover:-translate-y-0.5 ${creativeShapeCenter.shellClass}`}
              >
                <div
                  style={creativeShapeCenter.innerStyle}
                  className={`relative aspect-[3/4.1] w-full overflow-hidden bg-black/10 ${creativeShapeCenter.innerClass}`}
                >
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.img
                      key={`duo-side-${companionIdx}-${companionUrl}-${signature.activeTransition}`}
                      src={companionUrl}
                      data-image-asset={`gallery:${companionIdx}`}
                      alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${companionIdx + 1}`}
                      draggable={false}
                      loading="eager"
                      decoding="async"
                      initial={creativeTransition.initial}
                      animate={creativeTransition.animate}
                      exit={creativeTransition.exit}
                      transition={creativeTransition.transition}
                      style={{
                        objectPosition: `${companionFocal.x}% ${companionFocal.y}%`,
                        transformOrigin: creativeTransition.transformOrigin,
                      }}
                      className="h-full w-full select-none object-cover"
                    />
                  </AnimatePresence>
                </div>
              </div>

              {total > 1 && (
                <div className="mt-3 flex items-center justify-end gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handlePrev();
                    }}
                    aria-label="Ảnh trước"
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-black/38 text-white shadow-sm backdrop-blur-md transition hover:bg-black/60 active:scale-95"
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
                    className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-white/65 bg-black/38 text-white shadow-sm backdrop-blur-md transition hover:bg-black/60 active:scale-95"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {total > 1 && (
            <div className="mt-3 flex flex-col items-center gap-1.5">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {gallery.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToIndex(idx)}
                    aria-label={`Xem ảnh ${idx + 1}`}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                      idx === safeIndex ? `w-7 ${tokens.accentBg}` : 'w-1.5 bg-current opacity-25 hover:opacity-60'
                    }`}
                  />
                ))}
              </div>
              <p className={`text-center text-[11px] font-medium ${tokens.mutedColor}`}>
                {isPreview
                  ? `Chạm ảnh chính để đổi ảnh #${safeIndex + 1} • Chạm ảnh bên phải hoặc vuốt để lật`
                  : `${signature.captionLabel} • Vuốt hoặc chạm ảnh phải để xem tiếp`}
              </p>
            </div>
          )}
        </div>
      );
    }

    // === DEDICATED LUXURY MODERN EDITORIAL LAYOUT 3: WIDESCREEN CINEMA KEN BURNS ===
    if (signature.stageMode === 'cinema-widescreen-kenburns') {
      const currentUrl = gallery[safeIndex];
      const currentFocal = focalPoints?.[currentUrl] || { x: 50, y: 50 };
      return (
        <div
          onPointerDown={handleStagePointerDown}
          onPointerUp={handleStagePointerUp}
          onPointerCancel={() => {
            pointerStartRef.current = null;
          }}
          style={{ touchAction: 'pan-y' }}
          className="mx-auto mt-6 w-full max-w-2xl select-none"
        >
          <div
            style={creativeShapeCenter.shellStyle}
            className={`relative overflow-hidden ${creativeShapeCenter.shellClass}`}
          >
            <div
              data-image-asset={`gallery:${safeIndex}`}
              onClick={(e) => {
                if (didSwipeRef.current) {
                  didSwipeRef.current = false;
                  return;
                }
                if (isPreview) e.stopPropagation();
                onSelectPhoto(safeIndex);
              }}
              style={{ ...creativeShapeCenter.innerStyle, perspective: '1100px' }}
              className={`relative aspect-[4/3] w-full cursor-pointer overflow-hidden bg-black sm:aspect-[16/10] ${creativeShapeCenter.innerClass}`}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.img
                  key={`cine-${safeIndex}-${currentUrl}-${signature.activeTransition}`}
                  src={currentUrl}
                  data-image-asset={`gallery:${safeIndex}`}
                  alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${safeIndex + 1}`}
                  draggable={false}
                  loading="eager"
                  decoding="async"
                  initial={creativeTransition.initial}
                  animate={creativeTransition.animate}
                  exit={creativeTransition.exit}
                  transition={creativeTransition.transition}
                  style={{
                    objectPosition: `${currentFocal.x}% ${currentFocal.y}%`,
                    transformOrigin: creativeTransition.transformOrigin,
                  }}
                  className="h-full w-full select-none object-cover"
                />
              </AnimatePresence>

              {/* Soft Cinema Vignette for Crisp Gold Captions */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/68 via-black/20 to-transparent"
              />

              {/* Bottom Poetic Subtitle & Progress Bar */}
              <div className="pointer-events-none absolute inset-x-3.5 bottom-3 z-20 flex items-end justify-between gap-2">
                <p className="font-serif text-xs italic tracking-wide text-white/95 sm:text-sm">
                  {signature.captionLabel}
                </p>
                <span className="font-mono text-[9px] tracking-[0.2em] text-[#F5DFA9]/90">
                  HD CINEMA
                </span>
              </div>

              {shouldAutoAdvance && (
                <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-[3px] bg-white/20">
                  <motion.div
                    key={`cine-prog-${activeStep}`}
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: 1 }}
                    transition={{ duration: autoIntervalMs / 1000, ease: 'linear' }}
                    style={{ transformOrigin: 'left center' }}
                    className="h-full w-full bg-gradient-to-r from-[#E2C275] via-[#FFF1C2] to-[#C5A059]"
                  />
                </div>
              )}
            </div>

            {total > 1 && (
              <>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  aria-label="Ảnh trước"
                  className="absolute left-3.5 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-black/48 text-white shadow-lg backdrop-blur-md transition hover:scale-110 hover:bg-black/70 active:scale-95"
                >
                  <ChevronLeft className="h-4.5 w-4.5" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  aria-label="Ảnh tiếp theo"
                  className="absolute right-3.5 top-1/2 z-30 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/45 bg-black/48 text-white shadow-lg backdrop-blur-md transition hover:scale-110 hover:bg-black/70 active:scale-95"
                >
                  <ChevronRight className="h-4.5 w-4.5" />
                </button>
              </>
            )}
          </div>

          {total > 1 && (
            <div className="mt-3 flex flex-col items-center gap-1.5">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {gallery.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => jumpToIndex(idx)}
                    aria-label={`Xem cảnh ${idx + 1}`}
                    className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                      idx === safeIndex ? `w-7 ${tokens.accentBg}` : 'w-1.5 bg-current opacity-25 hover:opacity-60'
                    }`}
                  />
                ))}
              </div>
              <p className={`text-center text-[11px] font-medium ${tokens.mutedColor}`}>
                {isPreview
                  ? `Chạm khung ảnh để đổi ảnh #${safeIndex + 1} • Vuốt ngang để chuyển cảnh`
                  : `${signature.captionLabel} • Vuốt ngang hoặc chạm mũi tên để xem tiếp`}
              </p>
            </div>
          )}
        </div>
      );
    }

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
            touchAction: 'pan-y',
          }}
          className="relative -mx-2 flex items-center justify-center overflow-hidden sm:mx-0"
        >
          {/* Subtle Ambient Spotlight Behind Active Center Photo */}
          <div
            aria-hidden="true"
            style={{
              background:
                signature.stageMode === 'prism-cube-flip'
                  ? 'radial-gradient(ellipse at center, rgba(165,225,255,0.28) 0%, rgba(226,194,117,0.16) 45%, transparent 72%)'
                  : 'radial-gradient(ellipse at center, rgba(226,194,117,0.22) 0%, transparent 68%)',
            }}
            className="pointer-events-none absolute left-1/2 top-1/2 h-[82%] w-[62%] -translate-x-1/2 -translate-y-1/2 rounded-full blur-2xl"
          />

          {/* BESPOKE STAGE BACKDROPS FOR THE 8 NEW CREATIVE ALBUM MODES */}
          {signature.stageMode === 'hanging-garland-wire' && (
            <svg
              aria-hidden="true"
              viewBox="0 0 800 110"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 top-0 z-[5] h-24 w-full"
            >
              <path
                d="M -10 14 Q 400 76 810 14"
                fill="none"
                stroke="#C5A059"
                strokeWidth="2"
                strokeOpacity="0.72"
              />
              {[60, 150, 240, 330, 400, 470, 560, 650, 740].map((cx, i) => {
                const t = (cx + 10) / 820;
                const cy = (1 - t) * (1 - t) * 14 + 2 * (1 - t) * t * 76 + t * t * 14;
                return (
                  <g key={i}>
                    <circle cx={cx} cy={cy + 6} r="10" fill="#FFE6A3" opacity="0.28" />
                    <circle cx={cx} cy={cy + 6} r="4.2" fill="#FFF7D6" stroke="#D4AF37" strokeWidth="1" />
                  </g>
                );
              })}
            </svg>
          )}

          {signature.stageMode === 'ferris-wheel-arc' && (
            <svg
              aria-hidden="true"
              viewBox="0 0 360 360"
              className="thiep-orb-spin pointer-events-none absolute left-1/2 top-[58%] z-[3] h-[340px] w-[340px] -translate-x-1/2 -translate-y-1/2 opacity-25 sm:h-[430px] sm:w-[430px]"
            >
              <circle cx="180" cy="180" r="158" fill="none" stroke="#C5A059" strokeWidth="1.5" strokeDasharray="6 6" />
              <circle cx="180" cy="180" r="118" fill="none" stroke="#C5A059" strokeWidth="1" />
              <circle cx="180" cy="180" r="18" fill="none" stroke="#C5A059" strokeWidth="1.8" />
              {Array.from({ length: 12 }).map((_, i) => {
                const rad = (i * 30 * Math.PI) / 180;
                return (
                  <line
                    key={i}
                    x1="180"
                    y1="180"
                    x2={180 + Math.cos(rad) * 158}
                    y2={180 + Math.sin(rad) * 158}
                    stroke="#C5A059"
                    strokeWidth="0.9"
                  />
                );
              })}
            </svg>
          )}

          {signature.stageMode === 'diamond-carousel-3d' && (
            <div
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(156deg, transparent 36%, rgba(212,175,55,0.18) 50%, transparent 64%)',
              }}
              className="pointer-events-none absolute inset-0 z-[3]"
            />
          )}

          {signature.stageMode === 'magazine-flip-book' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-3 left-1/2 z-[4] h-2 w-[78%] -translate-x-1/2 rounded-full bg-gradient-to-r from-transparent via-black/25 to-transparent blur-[3px]"
            />
          )}

          {signature.stageMode === 'glass-gallery-floating' && (
            <div
              aria-hidden="true"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(255,255,255,0.45) 0%, rgba(226,194,117,0.18) 45%, transparent 72%)',
              }}
              className="pointer-events-none absolute bottom-2 left-1/2 z-[4] h-7 w-[72%] -translate-x-1/2 rounded-full blur-md"
            />
          )}

          {signature.stageMode === 'mirror-reflection-runway' && (
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] flex flex-col items-center"
            >
              <div className="h-px w-[82%] bg-gradient-to-r from-transparent via-[#E2C275]/70 to-transparent" />
              <div className="h-8 w-[64%] overflow-hidden opacity-25 blur-[2px]">
                <img
                  src={gallery[safeIndex]}
                  alt=""
                  className="h-full w-full -scale-y-100 object-cover object-bottom"
                />
              </div>
            </div>
          )}

          {signature.stageMode === 'vinyl-record-sleeve' && (
            <motion.div
              key={`vinyl-${safeIndex}`}
              aria-hidden="true"
              initial={{ x: compact ? 12 : 24, opacity: 0.72, scale: 0.94 }}
              animate={{ x: compact ? cardW * 0.24 : cardW * 0.38, opacity: 1, scale: 1 }}
              transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
              style={{
                width: `${Math.round(cardW * 0.84)}px`,
                height: `${Math.round(cardW * 0.84)}px`,
                background:
                  'repeating-radial-gradient(circle at center, #121214 0px, #121214 3px, #26252B 4px, #121214 5.5px)',
                boxShadow: '0 18px 40px rgba(0,0,0,0.45)',
              }}
              className={`pointer-events-none absolute z-[54] flex items-center justify-center rounded-full border border-white/15 ${
                !pauseAutoPlay ? 'animate-spin-slow' : ''
              }`}
            >
              {/* Glossy vinyl light reflection */}
              <div
                style={{
                  background:
                    'conic-gradient(from 35deg, transparent 0deg, rgba(255,255,255,0.16) 28deg, transparent 58deg, transparent 180deg, rgba(255,255,255,0.12) 210deg, transparent 245deg)',
                }}
                className="absolute inset-0 rounded-full"
              />
              {/* Golden Center LP Label */}
              <div className="relative flex h-[34%] w-[34%] items-center justify-center rounded-full border-2 border-[#F5DFA9]/75 bg-gradient-to-br from-[#C5A059] via-[#9E7835] to-[#6E4D1B] shadow-inner">
                <div className="h-2.5 w-2.5 rounded-full border border-[#F5DFA9]/80 bg-[#1A1714]" />
              </div>
            </motion.div>
          )}

          {/* Continuous 3D Spatial Ring of Cards (Flat stacking context + per-card transformPerspective = ZERO 3D z-slicing!) */}
          <div className="relative flex h-full w-full items-center justify-center">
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
                const shapeCard = getCreativePhotoShapeSurface(signature.photoShape, isCenter);

                return (
                  <motion.div
                    key={virtualSlot}
                    initial={{
                      transformPerspective: 1200,
                      x: exitPose.x,
                      y: exitPose.y,
                      scale: exitPose.scale,
                      rotateY: exitPose.rotateY,
                      rotateX: exitPose.rotateX,
                      rotateZ: exitPose.rotateZ,
                      opacity: 0,
                    }}
                    animate={{
                      transformPerspective: 1200,
                      x: pose.x,
                      y: pose.y,
                      scale: pose.scale,
                      rotateY: pose.rotateY,
                      rotateX: pose.rotateX,
                      rotateZ: pose.rotateZ,
                      opacity: pose.opacity,
                    }}
                    exit={{
                      transformPerspective: 1200,
                      x: exitPose.x,
                      y: exitPose.y,
                      scale: exitPose.scale,
                      rotateY: exitPose.rotateY,
                      rotateX: exitPose.rotateX,
                      rotateZ: exitPose.rotateZ,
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
                      boxShadow: shapeCard.shellStyle?.boxShadow,
                      clipPath: shapeCard.shellStyle?.clipPath,
                      borderRadius: shapeCard.shellStyle?.borderRadius,
                      filter: shapeCard.shellStyle?.filter,
                      backgroundImage: shapeCard.shellStyle?.backgroundImage,
                      backgroundSize: shapeCard.shellStyle?.backgroundSize,
                      backgroundColor: shapeCard.shellStyle?.backgroundColor,
                      border: shapeCard.shellStyle?.border,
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
                    className={`absolute cursor-pointer overflow-hidden ${shapeCard.shellClass}`}
                  >
                    {/* Wooden/Gold Clothespin Clip for Hanging Garland Mode */}
                    {signature.stageMode === 'hanging-garland-wire' && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute left-1/2 top-0 z-30 flex -translate-x-1/2 flex-col items-center"
                      >
                        <span className="h-3.5 w-3 rounded-b-[3px] border border-[#8E622B] bg-gradient-to-b from-[#E8C98F] via-[#C89B56] to-[#9D6E32] shadow-sm" />
                        <span className="h-0.5 w-3 bg-[#6F4B1E]/80" />
                      </div>
                    )}

                    {/* Cinema Sprocket Perforations for Film Cinema Shape */}
                    {(shapeCard.showFilmSprockets || signature.frame === 'film-projector-frame') && (
                      <>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-3 top-1.5 z-20 flex justify-between"
                        >
                          {Array.from({ length: 7 }).map((_, idx) => (
                            <span key={idx} className="h-1.5 w-2.5 rounded-[1.5px] bg-[#FAF4E8]/80" />
                          ))}
                        </div>
                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-x-3 bottom-1.5 z-20 flex justify-between"
                        >
                          {Array.from({ length: 7 }).map((_, idx) => (
                            <span key={idx} className="h-1.5 w-2.5 rounded-[1.5px] bg-[#FAF4E8]/80" />
                          ))}
                        </div>
                      </>
                    )}

                    {/* Inner Photo Surface with Real Creative Transition Reveal on Center Photo */}
                    <div
                      style={{ ...shapeCard.innerStyle, perspective: '1100px' }}
                      className={`relative h-full w-full overflow-hidden bg-black/10 ${shapeCard.innerClass}`}
                    >
                      {isCenter ? (
                        <motion.img
                          key={`stage-center-${activeStep}-${signature.activeTransition}`}
                          src={photoUrl}
                          data-image-asset={`gallery:${photoIdx}`}
                          alt={`${isBirthday ? 'Ảnh kỷ niệm' : 'Ảnh cưới'} ${photoIdx + 1}`}
                          draggable={false}
                          loading="eager"
                          decoding="async"
                          initial={creativeTransition.initial}
                          animate={creativeTransition.animate}
                          transition={creativeTransition.transition}
                          style={{
                            objectPosition: `${focal.x}% ${focal.y}%`,
                            transformOrigin: creativeTransition.transformOrigin,
                          }}
                          className="h-full w-full select-none object-cover"
                        />
                      ) : (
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
                          className="h-full w-full select-none object-cover transition-transform duration-700 ease-out"
                        />
                      )}

                      {/* Subtle Glass Sheen Sweep Inside Center Photo Only (Never Hides Card!) */}
                      {isCenter && (
                        <span
                          aria-hidden="true"
                          className="thiep-glass-sheen pointer-events-none absolute inset-y-0 left-0 z-10 w-1/3 bg-gradient-to-r from-transparent via-white/22 to-transparent"
                        />
                      )}

                      {/* Light GPU-Composited Depth Veil on Flanking Side Wings (Always Clear & Vibrant) */}
                      {pose.dimOpacity > 0 && (
                        <div
                          aria-hidden="true"
                          style={{ opacity: Math.min(0.22, pose.dimOpacity * 0.65) }}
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

                    {/* Polaroid / Newspaper / Heart / Botanical Subtle Accent on Card */}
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
                    {signature.frame === 'heart-locket-frame' && isCenter && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-1.5 left-1/2 z-20 -translate-x-1/2 rounded-full bg-[#FFF5F7]/90 px-2 py-0.5 text-[10px] text-[#C85A77] shadow-xs"
                      >
                        ♥
                      </div>
                    )}
                    {signature.frame === 'botanical-wreath-frame' && isCenter && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute bottom-1.5 right-2.5 z-20 text-[11px] text-[#5B8A66] opacity-90"
                      >
                        🌿
                      </div>
                    )}
                    {signature.stageMode === 'magazine-flip-book' && isCenter && (
                      <div
                        aria-hidden="true"
                        style={{
                          background:
                            'linear-gradient(to right, rgba(0,0,0,0.18), transparent 14%, transparent 86%, rgba(0,0,0,0.16))',
                        }}
                        className="pointer-events-none absolute inset-0 z-10"
                      />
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
                className="absolute left-2 top-1/2 z-[80] flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-black/38 text-white shadow-lg backdrop-blur-md transition hover:scale-110 hover:bg-black/58 active:scale-95 sm:left-4 sm:h-10 sm:w-10"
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
                className="absolute right-2 top-1/2 z-[80] flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/60 bg-black/38 text-white shadow-lg backdrop-blur-md transition hover:scale-110 hover:bg-black/58 active:scale-95 sm:right-4 sm:h-10 sm:w-10"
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
