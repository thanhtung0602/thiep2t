import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Crown,
  Eye,
  ExternalLink,
  Heart,
  Images,
  LayoutGrid,
  MailOpen,
  Sparkles,
  Wand2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { FULL_TEMPLATE_CATALOG } from '../data/templateCatalog';
import { TemplateItem } from '../types/wedding';
import {
  getLuxuryTemplateMeta,
  LuxuryCategoryId,
  matchesLuxuryCategory,
  readFavoriteTemplateIds,
  writeFavoriteTemplateIds,
} from '../utils/luxuryGalleryMeta';
import { resolveTemplateEnvelopeSignature } from '../utils/templateEnvelopeSignatures';
import {
  GALLERY_STYLE_OPTIONS,
  resolveTemplateGallerySignature,
} from '../utils/templateGallerySignatures';
import { ENVELOPE_3D_STYLE_OPTIONS } from './Envelope3DStage';
import {
  LuxuryQuickPreviewModal,
  resolveBespokeFeatureLabels,
} from './LuxuryQuickPreviewModal';
import { LuxuryWeddingShowroom } from './LuxuryWeddingShowroom';
import { TemplateCoverPreview } from './TemplateCoverPreview';

interface Atelier3DEditorialGalleryProps {
  onUseTemplate: (template: TemplateItem) => void;
  onPrefetchStudio?: () => void;
}

const ATELIER_CURATED_TABS: { id: LuxuryCategoryId; label: string }[] = [
  { id: 'all', label: 'Tất cả' },
  { id: 'traditional', label: 'Truyền thống' },
  { id: 'modern', label: 'Hiện đại' },
  { id: 'luxury', label: 'Luxury' },
  { id: 'floral', label: 'Hoa lá' },
  { id: 'vip', label: 'Thiệp VIP' },
  { id: 'free', label: 'Thiệp Free' },
];

const EDITORIAL_SERIF = {
  fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
} as const;

function optimizePreloadUrl(url: string): string {
  if (!url || !url.includes('images.unsplash.com')) return url;
  return url.replace(/([?&])w=\d+/g, '$1w=480').replace(/([?&])q=\d+/g, '$1q=72');
}

function wrapIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  return ((index % total) + total) % total;
}

type ViewportTier = 'mobile' | 'tablet' | 'desktop';

function getViewportTier(): ViewportTier {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 768) return 'mobile';
  if (window.innerWidth < 1180) return 'tablet';
  return 'desktop';
}

export const Atelier3DEditorialGallery: React.FC<Atelier3DEditorialGalleryProps> = ({
  onUseTemplate,
  onPrefetchStudio,
}) => {
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridAnchorRef = useRef<HTMLDivElement | null>(null);

  const [viewMode, setViewMode] = useState<'atelier-3d' | 'all-grid'>('atelier-3d');
  const [curatedCategory, setCuratedCategory] = useState<LuxuryCategoryId>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [viewportTier, setViewportTier] = useState<ViewportTier>(getViewportTier);
  const [previewTemplate, setPreviewTemplate] = useState<TemplateItem | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readFavoriteTemplateIds());
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Pointer drag / touch swipe state
  const dragStartXRef = useRef<number | null>(null);
  const dragDeltaXRef = useRef(0);
  const didDragRef = useRef(false);
  const [liveDragOffset, setLiveDragOffset] = useState(0);
  const prevOffsetsRef = useRef<Map<string, number>>(new Map());

  // Track responsive breakpoint cleanly for adaptive 3D stage density
  useEffect(() => {
    const onResize = () => {
      const next = getViewportTier();
      setViewportTier((prev) => (prev === next ? prev : next));
    };
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const curatedTemplates = useMemo(
    () => FULL_TEMPLATE_CATALOG.filter((tpl) => matchesLuxuryCategory(tpl, curatedCategory)),
    [curatedCategory]
  );

  // Reset to first slide cleanly when curated category switches
  useEffect(() => {
    setActiveIndex(0);
  }, [curatedCategory]);

  const total = curatedTemplates.length;
  const safeActiveIndex = wrapIndex(activeIndex, total);
  const activeTemplate = curatedTemplates[safeActiveIndex] || FULL_TEMPLATE_CATALOG[0];
  const activeMeta = getLuxuryTemplateMeta(activeTemplate);

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2400);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleToggleFavorite = useCallback(
    (tpl: TemplateItem) => {
      setFavoriteIds((prev) => {
        const exists = prev.includes(tpl.id);
        const next = exists ? prev.filter((id) => id !== tpl.id) : [...prev, tpl.id];
        writeFavoriteTemplateIds(next);
        showToast(exists ? `Đã bỏ yêu thích "${tpl.name}"` : `Đã lưu "${tpl.name}" vào yêu thích`);
        return next;
      });
    },
    [showToast]
  );

  const goStep = useCallback(
    (delta: number) => {
      if (total <= 1) return;
      setActiveIndex((prev) => wrapIndex(prev + delta, total));
    },
    [total]
  );

  const handlePrev = useCallback(() => goStep(-1), [goStep]);
  const handleNext = useCallback(() => goStep(1), [goStep]);

  // Preload adjacent thumbnails (-2, -1, +1, +2) without fetching all 68 images
  const preloadedUrlsRef = useRef<Set<string>>(new Set());
  useEffect(() => {
    if (viewMode !== 'atelier-3d' || total === 0) return;
    const offsets = viewportTier === 'desktop' ? [-2, -1, 1, 2] : [-1, 1];
    offsets.forEach((offset) => {
      const tpl = curatedTemplates[wrapIndex(safeActiveIndex + offset, total)];
      if (!tpl?.previewImage) return;
      const url = optimizePreloadUrl(tpl.previewImage);
      if (preloadedUrlsRef.current.has(url)) return;
      preloadedUrlsRef.current.add(url);
      const img = new Image();
      img.decoding = 'async';
      img.src = url;
    });
  }, [viewMode, safeActiveIndex, total, curatedTemplates, viewportTier]);

  // Keyboard ArrowLeft / ArrowRight navigation when gallery is in view
  useEffect(() => {
    if (viewMode !== 'atelier-3d' || previewTemplate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const rect = sectionRef.current?.getBoundingClientRect();
      if (!rect) return;
      const isInViewport = rect.bottom > 120 && rect.top < window.innerHeight - 120;
      if (!isInViewport) return;

      e.preventDefault();
      if (e.key === 'ArrowLeft') handlePrev();
      if (e.key === 'ArrowRight') handleNext();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [viewMode, previewTemplate, handlePrev, handleNext]);

  // Pointer drag (mouse) & swipe (touch) handlers
  const handleStagePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Ignore drags starting on interactive buttons
    if ((e.target as HTMLElement).closest('button, a')) return;
    dragStartXRef.current = e.clientX;
    dragDeltaXRef.current = 0;
    didDragRef.current = false;
  };

  const handleStagePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartXRef.current === null) return;
    const dx = e.clientX - dragStartXRef.current;
    dragDeltaXRef.current = dx;
    if (Math.abs(dx) > 8) {
      didDragRef.current = true;
      // Subtle damped rubber-band drag feedback
      setLiveDragOffset(Math.max(-72, Math.min(72, dx * 0.35)));
    }
  };

  const finalizeStageDrag = () => {
    if (dragStartXRef.current === null) return;
    const dx = dragDeltaXRef.current;
    dragStartXRef.current = null;
    dragDeltaXRef.current = 0;
    setLiveDragOffset(0);

    if (Math.abs(dx) >= 42) {
      if (dx < 0) handleNext();
      else handlePrev();
    }
    window.setTimeout(() => {
      didDragRef.current = false;
    }, 60);
  };

  // Visible spatial slots: keep all templates mounted when total <= 8 so clicking left/right
  // NEVER unmounts/remounts DOM nodes or re-decodes images (eliminates frame stutter!).
  const visibleSlots = useMemo(() => {
    if (total === 0) return [];
    const maxVisibleOffset =
      viewportTier === 'desktop' ? (total >= 5 ? 2 : total >= 3 ? 1 : 0) : total >= 3 ? 1 : 0;

    const getCircularOffset = (idx: number): number => {
      if (total === 2) {
        return idx === safeActiveIndex ? 0 : 1;
      }
      let diff = idx - safeActiveIndex;
      if (diff > total / 2) diff -= total;
      if (diff < -total / 2) diff += total;
      return diff;
    };

    if (total <= 20) {
      return curatedTemplates.map((template, idx) => {
        const offset = getCircularOffset(idx);
        const hiddenBack = Math.abs(offset) > maxVisibleOffset;
        return {
          offset,
          idx,
          template,
          hiddenBack,
        };
      });
    }

    const offsets: number[] = [];
    for (let o = -maxVisibleOffset; o <= maxVisibleOffset; o += 1) {
      offsets.push(o);
    }
    return offsets.map((offset) => {
      const idx = wrapIndex(safeActiveIndex + offset, total);
      return {
        offset,
        idx,
        template: curatedTemplates[idx],
        hiddenBack: false,
      };
    });
  }, [viewportTier, total, safeActiveIndex, curatedTemplates]);

  // Remember each card's previous offset after render so wrap-around cards never fly across the stage
  useEffect(() => {
    const nextMap = new Map<string, number>();
    visibleSlots.forEach((s) => nextMap.set(s.template.id, s.offset));
    prevOffsetsRef.current = nextMap;
  }, [visibleSlots]);

  // Compute bespoke stepped Atelier 3D plane coordinates per slot (pure 2D/GPU transforms — 0 blur jitter)
  const getSlotTransform = (offset: number, hiddenBack = false) => {
    if (hiddenBack) {
      const side = offset >= 0 ? 1 : -1;
      return {
        x: side * (viewportTier === 'mobile' ? 175 : 320),
        y: 34,
        scale: 0.56,
        rotateY: 0,
        opacity: 0,
        zIndex: 1,
      };
    }

    const abs = Math.abs(offset);
    const dragShift = liveDragOffset * (offset === 0 ? 1 : 0.65);

    if (viewportTier === 'mobile') {
      if (offset === 0) {
        return {
          x: dragShift,
          y: 0,
          scale: 1,
          rotateY: 0,
          opacity: 1,
          zIndex: 30,
        };
      }
      return {
        x: offset * 142 + dragShift,
        y: 8,
        scale: 0.82,
        rotateY: 0,
        opacity: 0.54,
        zIndex: 18,
      };
    }

    if (viewportTier === 'tablet') {
      if (offset === 0) {
        return {
          x: dragShift,
          y: -6,
          scale: 1,
          rotateY: 0,
          opacity: 1,
          zIndex: 30,
        };
      }
      return {
        x: offset * 185 + dragShift,
        y: 12,
        scale: 0.8,
        rotateY: prefersReduced ? 0 : -offset * 9,
        opacity: 0.72,
        zIndex: 20,
      };
    }

    // Desktop: Architectural Stepped Atelier Exhibition Planes
    if (offset === 0) {
      return {
        x: dragShift,
        y: -8,
        scale: 1,
        rotateY: 0,
        opacity: 1,
        zIndex: 30,
      };
    }
    if (abs === 1) {
      return {
        x: offset * 204 + dragShift,
        y: 12,
        scale: 0.81,
        rotateY: prefersReduced ? 0 : -offset * 10,
        opacity: 0.78,
        zIndex: 20,
      };
    }
    // Far exhibition plane (±2)
    return {
      x: offset * 168 + dragShift,
      y: 26,
      scale: 0.66,
      rotateY: prefersReduced ? 0 : -offset * 8,
      opacity: 0.4,
      zIndex: 10,
    };
  };

  // Resolved real signatures for the active invitation's information plinth
  const envelopeSig = resolveTemplateEnvelopeSignature(activeTemplate.coverLayout);
  const rawEnvelopeLabel =
    ENVELOPE_3D_STYLE_OPTIONS.find((opt) => opt.id === envelopeSig?.architecture)?.label ||
    'Phong bì 3D tương tác';
  const gallerySig = resolveTemplateGallerySignature(activeTemplate.coverLayout);
  const rawGalleryLabel =
    GALLERY_STYLE_OPTIONS.find((opt) => opt.id === gallerySig?.stageMode)?.label ||
    'Album ảnh 3D chuyển mượt';
  const { envelopeLabel, galleryLabel } = resolveBespokeFeatureLabels(
    activeTemplate.coverLayout,
    rawEnvelopeLabel,
    rawGalleryLabel
  );

  const handleOpenAllTemplates = () => {
    setViewMode('all-grid');
    window.setTimeout(() => {
      gridAnchorRef.current?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 60);
  };

  const handleBackToAtelier = () => {
    setFavoriteIds(readFavoriteTemplateIds());
    setViewMode('atelier-3d');
    window.setTimeout(() => {
      sectionRef.current?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    }, 60);
  };

  // Compact windowed indicator dots around current position (max 7 dots)
  const indicatorIndices = useMemo(() => {
    if (total <= 7) return Array.from({ length: total }, (_, i) => i);
    const windowIndices: number[] = [];
    for (let d = -3; d <= 3; d += 1) {
      windowIndices.push(wrapIndex(safeActiveIndex + d, total));
    }
    return windowIndices;
  }, [total, safeActiveIndex]);

  const progressPercent = total > 1 ? ((safeActiveIndex + 1) / total) * 100 : 100;
  const previewMeta = previewTemplate ? getLuxuryTemplateMeta(previewTemplate) : null;

  return (
    <div id="mau-thiep" className="relative z-10 bg-transparent">
      {viewMode === 'atelier-3d' ? (
        <section
          ref={sectionRef}
          aria-label="Triển lãm 3D mẫu thiệp cưới Thiệp 2T"
          className="relative overflow-hidden border-t border-white/45 bg-transparent py-14 sm:py-20 lg:py-24"
        >
          {/* Subtle Warm Atelier Spotlight Glow (Lets transparent blurred venue backdrop shine through) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[520px] bg-[radial-gradient(ellipse_at_50%_18%,rgba(255,255,255,0.42)_0%,transparent_72%)]"
          />

          <div className="relative z-10 mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
            {/* TOP ATELIER HEADER + MODE SWITCHER */}
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: prefersReduced ? 0 : 0.65, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col items-center justify-between gap-5 lg:flex-row lg:items-end"
            >
              <div className="text-center lg:text-left">
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-[#8D7650]">
                  THE WEDDING ATELIER · 3D EDITORIAL GALLERY
                </p>
                <h2
                  style={EDITORIAL_SERIF}
                  className="mt-2 text-3xl font-semibold tracking-tight text-[#493C30] sm:text-4xl lg:text-[2.85rem]"
                >
                  Triển Lãm {FULL_TEMPLATE_CATALOG.length} Mẫu Thiệp Độc Bản
                </h2>
              </div>

              {/* Curated Quick Filter Strip + Mode Toggle */}
              <div className="flex flex-col items-center gap-3 sm:flex-row lg:items-center">
                <div className="no-scrollbar flex max-w-[calc(100vw-2rem)] items-center gap-1 overflow-x-auto rounded-full border border-white/75 bg-white/60 p-1 shadow-2xs backdrop-blur-md">
                  {ATELIER_CURATED_TABS.filter(
                    (tab) =>
                      tab.id === 'all' ||
                      FULL_TEMPLATE_CATALOG.some((tpl) => matchesLuxuryCategory(tpl, tab.id))
                  ).map((tab) => {
                    const isActive = curatedCategory === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setCuratedCategory(tab.id)}
                        className={`relative shrink-0 cursor-pointer whitespace-nowrap rounded-full px-3 py-1.5 text-[11.5px] font-semibold transition-colors ${
                          isActive ? 'text-[#FFFFFF]' : 'text-[#8D7650] hover:text-[#493C30]'
                        }`}
                      >
                        {isActive && (
                          <motion.span
                            layoutId="atelierCuratedPill"
                            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                            className="absolute inset-0 rounded-full bg-[#493C30]"
                          />
                        )}
                        <span className="relative z-10">{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  onClick={handleOpenAllTemplates}
                  className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full border border-[#C6A35B]/70 bg-white/72 px-4 py-2 text-xs font-semibold text-[#493C30] shadow-2xs backdrop-blur-md transition hover:border-[#C6A35B] hover:bg-white"
                >
                  <LayoutGrid className="h-3.5 w-3.5 text-[#C6A35B]" />
                  <span>Lưới {FULL_TEMPLATE_CATALOG.length} mẫu</span>
                </button>
              </div>
            </motion.div>

            {/* MAIN ATELIER GRID: 3D STAGE (8 COLS) + INDEPENDENT INFO PANEL (4 COLS) */}
            <div className="mt-8 grid grid-cols-1 items-start gap-8 lg:mt-12 lg:grid-cols-12 lg:gap-10">
              {/* LEFT / MAIN: ORIGINAL 3D EDITORIAL EXHIBITION STAGE */}
              <div className="relative lg:col-span-8">
                <div
                  onPointerDown={handleStagePointerDown}
                  onPointerMove={handleStagePointerMove}
                  onPointerUp={finalizeStageDrag}
                  onPointerCancel={finalizeStageDrag}
                  onPointerLeave={finalizeStageDrag}
                  style={{ perspective: viewportTier === 'mobile' ? undefined : '1400px' }}
                  className="relative mx-auto flex h-[430px] w-full select-none touch-pan-y items-center justify-center overflow-hidden rounded-[28px] border border-white/75 shadow-[0_28px_70px_-34px_rgba(73,60,48,0.22)] sm:h-[490px] lg:h-[545px]"
                >
                  {/* Isolated static frosted backdrop layer — GPU caches blur ONCE, zero re-blur during card animation */}
                  <div
                    aria-hidden="true"
                    style={{ transform: 'translateZ(0)', contain: 'strict' }}
                    className="pointer-events-none absolute inset-0 z-0 bg-white/46 backdrop-blur-md"
                  />
                  {/* Architectural Gallery Hairline Frame & Floor Pedestal Glow */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 z-0 rounded-[20px] border border-[#C6A35B]/20"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute bottom-6 left-1/2 z-0 h-10 w-[260px] -translate-x-1/2 rounded-full bg-[#493C30]/12 blur-2xl sm:w-[340px]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-10 bottom-10 z-0 hidden h-px bg-gradient-to-r from-transparent via-[#C6A35B]/35 to-transparent sm:block"
                  />

                  {/* Subtle Top Exhibition Coordinate Tag */}
                  <div className="pointer-events-none absolute left-5 top-4 z-40 hidden items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.22em] text-[#8D7650] sm:flex">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C6A35B]" />
                    <span>STATIONERY EXHIBITION</span>
                  </div>
                  <div className="pointer-events-none absolute right-5 top-4 z-40 hidden font-mono text-[11px] font-semibold tracking-wider text-[#8D7650] sm:block">
                    {String(safeActiveIndex + 1).padStart(2, '0')} /{' '}
                    {String(total).padStart(2, '0')}
                  </div>

                  {/* PERSISTENT GPU-SMOOTH 3D EXHIBITION CARDS (ZERO UNMOUNT/REMOUNT JITTER) */}
                  <div className="relative z-10 flex h-full w-full items-center justify-center">
                    {visibleSlots.map(({ offset, idx, template, hiddenBack }) => {
                      const isCenter = offset === 0 && !hiddenBack;
                      const slotMeta = getLuxuryTemplateMeta(template);
                      const pos = getSlotTransform(offset, hiddenBack);
                      const prevOffset = prevOffsetsRef.current.get(template.id);
                      const isWrapTeleport =
                        prevOffset !== undefined && Math.abs(offset - prevOffset) >= 3;

                      return (
                        <motion.div
                          key={template.id}
                          initial={false}
                          animate={{
                            x: pos.x,
                            y: pos.y,
                            scale: pos.scale,
                            rotateY: pos.rotateY,
                            opacity: pos.opacity,
                          }}
                          transition={
                            prefersReduced || isWrapTeleport
                              ? { duration: 0.01 }
                              : liveDragOffset !== 0
                                ? { duration: 0.06, ease: 'linear' }
                                : {
                                    duration: 0.5,
                                    ease: [0.22, 1, 0.36, 1],
                                  }
                          }
                          style={{
                            zIndex: pos.zIndex,
                            backfaceVisibility: 'hidden',
                            WebkitBackfaceVisibility: 'hidden',
                            pointerEvents: hiddenBack ? 'none' : 'auto',
                            willChange: 'transform, opacity',
                          }}
                          onClick={() => {
                            if (didDragRef.current || hiddenBack) return;
                            if (isCenter) {
                              setPreviewTemplate(template);
                            } else {
                              setActiveIndex(idx);
                            }
                          }}
                          onMouseEnter={isCenter ? onPrefetchStudio : undefined}
                          role="button"
                          tabIndex={isCenter ? 0 : -1}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' || e.key === ' ') {
                              e.preventDefault();
                              if (isCenter) setPreviewTemplate(template);
                              else setActiveIndex(idx);
                            }
                          }}
                          aria-label={
                            isCenter
                              ? `Xem chi tiết mẫu đang chọn: ${template.name}`
                              : `Chuyển sang mẫu ${template.name}`
                          }
                          className={`absolute w-[205px] cursor-pointer sm:w-[238px] lg:w-[258px] ${
                            isCenter ? 'cursor-zoom-in' : 'cursor-pointer'
                          }`}
                        >
                          <div
                            className={`relative overflow-hidden rounded-[18px] bg-[#FFFFFF] p-2 ${
                              isCenter
                                ? 'border border-[#C6A35B]/80 shadow-[0_26px_54px_-20px_rgba(73,60,48,0.34)]'
                                : 'border border-[#EDE5D8] shadow-[0_16px_34px_-22px_rgba(73,60,48,0.2)] hover:border-[#C6A35B]/60'
                            }`}
                          >
                            <div className="relative overflow-hidden rounded-[12px] bg-[#F7F4ED]">
                              <TemplateCoverPreview template={template} hideBadge />

                              {/* Subtle Click Cue on Side Cards */}
                              {!isCenter && viewportTier !== 'mobile' && (
                                <div className="pointer-events-none absolute inset-0 bg-[#F7F4ED]/12 transition-opacity duration-300 hover:opacity-0" />
                              )}
                            </div>

                            {/* Minimalist Exhibition Plate under Artwork (Tier pill placed cleanly here so artwork text is 100% clear) */}
                            <div className="flex items-center justify-between gap-2 px-1 pb-0.5 pt-2">
                              <span className="truncate font-serif text-[12px] font-semibold text-[#493C30]">
                                {template.name}
                              </span>
                              <div className="flex shrink-0 items-center gap-1">
                                {isCenter && (
                                  <span
                                    className={`rounded-full px-1.5 py-0.5 text-[8.5px] font-bold uppercase tracking-wider ${
                                      template.isVip
                                        ? 'bg-[#C6A35B] text-white'
                                        : 'border border-[#DFC79A] bg-[#F7F4ED] text-[#493C30]'
                                    }`}
                                  >
                                    {template.isVip ? 'VIP' : 'FREE'}
                                  </span>
                                )}
                                <span className="font-mono text-[9.5px] text-[#8D7650]">
                                  {slotMeta.code}
                                </span>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* LARGE TACTILE PREVIOUS & NEXT NAVIGATION BUTTONS */}
                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={handlePrev}
                    aria-label="Mẫu thiệp trước"
                    className="absolute left-3 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#EDE5D8] bg-[#FFFFFF]/95 text-[#493C30] shadow-[0_10px_24px_-8px_rgba(73,60,48,0.22)] transition hover:border-[#C6A35B] hover:text-[#8D7650] sm:left-4 sm:h-12 sm:w-12"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </motion.button>

                  <motion.button
                    type="button"
                    whileTap={{ scale: 0.92 }}
                    onPointerDown={(e) => e.stopPropagation()}
                    onClick={handleNext}
                    aria-label="Mẫu thiệp tiếp theo"
                    className="absolute right-3 top-1/2 z-40 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#EDE5D8] bg-[#FFFFFF]/95 text-[#493C30] shadow-[0_10px_24px_-8px_rgba(73,60,48,0.22)] transition hover:border-[#C6A35B] hover:text-[#8D7650] sm:right-4 sm:h-12 sm:w-12"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </motion.button>
                </div>

                {/* STAGE POSITION INDICATOR & SWIPE / KEYBOARD GUIDE */}
                <div className="mt-4 flex flex-col items-center justify-between gap-3 sm:flex-row">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs font-semibold text-[#493C30]">
                      {String(safeActiveIndex + 1).padStart(2, '0')}
                      <span className="mx-1 text-[#C6A35B]">/</span>
                      <span className="text-[#8D7650]">{String(total).padStart(2, '0')}</span>
                    </span>

                    {/* Progress Hairline Track */}
                    <div className="h-[2px] w-24 overflow-hidden rounded-full bg-[#EDE5D8] sm:w-32">
                      <motion.div
                        className="h-full bg-[#C6A35B]"
                        animate={{ width: `${progressPercent}%` }}
                        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                      />
                    </div>

                    {/* Interactive Windowed Dot Indicators */}
                    <div className="flex items-center gap-1.5" role="tablist" aria-label="Vị trí mẫu thiệp">
                      {indicatorIndices.map((idx) => {
                        const isActiveDot = idx === safeActiveIndex;
                        return (
                          <button
                            key={idx}
                            type="button"
                            role="tab"
                            aria-selected={isActiveDot}
                            aria-label={`Chọn mẫu thứ ${idx + 1}`}
                            onClick={() => setActiveIndex(idx)}
                            className={`h-2 cursor-pointer rounded-full transition-all duration-300 ${
                              isActiveDot
                                ? 'w-6 bg-[#C6A35B]'
                                : 'w-2 bg-[#D8CDBB] hover:bg-[#8D7650]'
                            }`}
                          />
                        );
                      })}
                    </div>
                  </div>

                  <p className="text-[11px] font-medium text-[#8D7650]">
                    {viewportTier === 'mobile'
                      ? 'Vuốt trái / phải hoặc chạm thiệp kế bên để đổi mẫu'
                      : 'Kéo thả, bấm thiệp kế bên hoặc dùng phím ← → để khám phá'}
                  </p>
                </div>
              </div>

              {/* RIGHT / BELOW: INDEPENDENT EDITORIAL INFORMATION PANEL (FIXED MIN-HEIGHT — ZERO VERTICAL JUMP!) */}
              <div className="lg:col-span-4">
                <div className="flex flex-col justify-between rounded-[24px] border border-white/75 bg-white/72 p-6 shadow-[0_20px_50px_-28px_rgba(73,60,48,0.18)] backdrop-blur-md sm:p-7 lg:min-h-[545px]">
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeTemplate.id}
                      initial={prefersReduced ? { opacity: 1 } : { opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.18, ease: 'easeOut' }}
                      className="flex flex-1 flex-col justify-between"
                    >
                      {/* Code, Style & VIP/FREE Tier */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="rounded-full border border-[#EDE5D8] bg-[#F7F4ED] px-2.5 py-0.5 font-mono text-[10.5px] font-bold tracking-wider text-[#8D7650]">
                            {activeMeta.code}
                          </span>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8D7650]">
                            {activeMeta.displayCategory}
                          </span>
                        </div>

                        {activeTemplate.isVip ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#C6A35B] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                            <Crown className="h-2.5 w-2.5" />
                            <span>VIP</span>
                          </span>
                        ) : (
                          <span className="rounded-full border border-[#DFC79A] bg-[#F7F4ED] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#493C30]">
                            MIỄN PHÍ
                          </span>
                        )}
                      </div>

                      {/* Real Template Title */}
                      <h3
                        style={EDITORIAL_SERIF}
                        className="mt-4 text-3xl font-semibold leading-tight text-[#493C30] sm:text-[2.1rem]"
                      >
                        {activeTemplate.name}
                      </h3>

                      <div className="my-4 h-px w-16 bg-gradient-to-r from-[#C6A35B] to-transparent" />

                      {/* Real Short Description */}
                      <p className="line-clamp-4 text-sm leading-relaxed text-[#6B5B4A]">
                        {activeTemplate.subtitle}
                      </p>

                      {/* Real Interactive Specifications */}
                      <div className="mt-4 space-y-2 rounded-2xl border border-[#EDE5D8] bg-[#F7F4ED]/75 p-3.5">
                        <div className="flex items-start gap-2.5 text-xs text-[#493C30]">
                          <MailOpen className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A35B]" />
                          <div>
                            <p className="font-semibold">Hiệu ứng mở thiệp</p>
                            <p className="text-[11.5px] text-[#8D7650]">{envelopeLabel}</p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2.5 text-xs text-[#493C30]">
                          <Images className="mt-0.5 h-4 w-4 shrink-0 text-[#C6A35B]" />
                          <div>
                            <p className="font-semibold">Album ảnh 3D</p>
                            <p className="text-[11.5px] text-[#8D7650]">{galleryLabel}</p>
                          </div>
                        </div>
                      </div>

                      {/* Real Style Tags */}
                      {activeTemplate.tags.length > 0 && (
                        <div className="mt-3.5 flex flex-wrap gap-1.5">
                          {activeTemplate.tags.slice(0, 4).map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full border border-[#EDE5D8] bg-[#F7F4ED] px-2.5 py-1 text-[10.5px] font-medium text-[#6B5B4A]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Editorial Action Buttons */}
                      <div className="mt-5 space-y-2.5 border-t border-[#EDE5D8] pt-4">
                        <div className="flex items-center gap-2">
                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.97 }}
                            onClick={() => onUseTemplate(activeTemplate)}
                            onMouseEnter={onPrefetchStudio}
                            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#493C30] px-5 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#FFFFFF] shadow-[0_12px_28px_-12px_rgba(73,60,48,0.48)] transition hover:bg-[#3A2F25]"
                          >
                            <Wand2 className="h-4 w-4 text-[#C6A35B]" />
                            <span>Sử dụng mẫu</span>
                          </motion.button>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.86 }}
                            onClick={() => handleToggleFavorite(activeTemplate)}
                            aria-label={
                              favoriteSet.has(activeTemplate.id)
                                ? 'Bỏ yêu thích mẫu này'
                                : 'Lưu vào yêu thích'
                            }
                            title={
                              favoriteSet.has(activeTemplate.id)
                                ? 'Bỏ khỏi mục yêu thích'
                                : 'Lưu vào yêu thích'
                            }
                            className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full border transition ${
                              favoriteSet.has(activeTemplate.id)
                                ? 'border-rose-200 bg-rose-50 text-rose-500'
                                : 'border-[#EDE5D8] bg-[#F7F4ED] text-[#8D7650] hover:border-[#C6A35B] hover:text-rose-500'
                            }`}
                          >
                            <Heart
                              className={`h-4 w-4 ${
                                favoriteSet.has(activeTemplate.id) ? 'fill-rose-500' : ''
                              }`}
                            />
                          </motion.button>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <Link
                            to={`/cuoi/${activeTemplate.slug}?mau=1`}
                            className="inline-flex items-center justify-center gap-1.5 rounded-full border border-[#C6A35B] bg-[#FAF6ED] px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#493C30] transition hover:bg-[#493C30] hover:text-[#FFFFFF]"
                          >
                            <Eye className="h-3.5 w-3.5 shrink-0 text-[#C6A35B]" />
                            <span>Xem thiệp</span>
                            <ExternalLink className="h-3 w-3 shrink-0 opacity-70" />
                          </Link>

                          <motion.button
                            type="button"
                            whileTap={{ scale: 0.98 }}
                            onClick={() => setPreviewTemplate(activeTemplate)}
                            className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#EDE5D8] bg-[#FFFFFF] px-3.5 py-2.5 text-xs font-semibold uppercase tracking-[0.1em] text-[#493C30] transition hover:border-[#C6A35B] hover:bg-[#F7F4ED]"
                          >
                            <Sparkles className="h-3.5 w-3.5 shrink-0 text-[#C6A35B]" />
                            <span>Chi tiết</span>
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </div>

            {/* PROMINENT ALL-TEMPLATES SWITCH BUTTON (SECTION 9) */}
            <div className="mt-12 flex flex-col items-center justify-center text-center">
              <div className="mb-5 h-px w-24 bg-gradient-to-r from-transparent via-[#C6A35B]/60 to-transparent" />
              <motion.button
                type="button"
                whileHover={prefersReduced ? undefined : { y: -2 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleOpenAllTemplates}
                className="group inline-flex cursor-pointer items-center gap-2.5 rounded-full border border-[#C6A35B] bg-[#FFFFFF] px-8 py-3.5 text-xs font-semibold uppercase tracking-[0.18em] text-[#493C30] shadow-[0_14px_32px_-16px_rgba(73,60,48,0.22)] transition hover:bg-[#493C30] hover:text-[#FFFFFF] sm:text-[13px]"
              >
                <LayoutGrid className="h-4 w-4 text-[#C6A35B] transition-colors group-hover:text-[#DFC285]" />
                <span>XEM TẤT CẢ MẪU THIỆP ({FULL_TEMPLATE_CATALOG.length})</span>
                <ArrowRight className="h-4 w-4 text-[#C6A35B] transition-transform duration-300 group-hover:translate-x-1" />
              </motion.button>
              <p className="mt-2.5 text-xs text-[#8D7650]">
                Mở chế độ lưới đầy đủ với tìm kiếm, bộ lọc nâng cao theo màu sắc, bố cục &amp; gói sử dụng
              </p>
            </div>
          </div>

          {/* QUICK PREVIEW MODAL */}
          <LuxuryQuickPreviewModal
            template={previewTemplate}
            meta={previewMeta}
            isFavorite={previewTemplate ? favoriteSet.has(previewTemplate.id) : false}
            onClose={() => setPreviewTemplate(null)}
            onToggleFavorite={handleToggleFavorite}
            onUseTemplate={onUseTemplate}
          />

          {/* CHAMPAGNE TOAST */}
          <AnimatePresence>
            {toastMessage && (
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 12, scale: 0.96 }}
                transition={{ duration: 0.24 }}
                role="status"
                aria-live="polite"
                className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-full border border-[#C6A35B]/70 bg-[#493C30] px-5 py-2.5 text-xs font-semibold text-[#F7F4ED] shadow-[0_14px_36px_rgba(36,27,22,0.34)]"
              >
                <span className="inline-flex items-center gap-2">
                  <Sparkles className="h-3.5 w-3.5 text-[#C6A35B]" />
                  <span>{toastMessage}</span>
                </span>
              </motion.div>
            )}
          </AnimatePresence>
        </section>
      ) : (
        /* ALL TEMPLATES GRID GALLERY MODE (FULL SEARCH, FILTERS, SORTING, FAVORITES & PAGINATION) */
        <div ref={gridAnchorRef} className="relative bg-transparent">
          {/* Compact Top Return Banner back to 3D Atelier */}
          <div className="border-t border-white/55 bg-white/42 py-3 backdrop-blur-lg">
            <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
              <div className="flex items-center gap-2 text-xs font-medium text-[#493C30]">
                <LayoutGrid className="h-4 w-4 text-[#C6A35B]" />
                <span>
                  Đang xem chế độ <strong>Tất cả {FULL_TEMPLATE_CATALOG.length} mẫu thiệp</strong>
                </span>
              </div>
              <button
                type="button"
                onClick={handleBackToAtelier}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#C6A35B]/75 bg-[#FFFFFF] px-4 py-1.5 text-xs font-semibold text-[#493C30] shadow-2xs transition hover:border-[#C6A35B] hover:bg-[#493C30] hover:text-[#FFFFFF]"
              >
                <ArrowLeft className="h-3.5 w-3.5 text-[#C6A35B]" />
                <span>Quay lại Triển lãm 3D</span>
              </button>
            </div>
          </div>

          <LuxuryWeddingShowroom
            sectionId="all-templates-grid"
            onUseTemplate={onUseTemplate}
            onPrefetchStudio={onPrefetchStudio}
          />
        </div>
      )}
    </div>
  );
};
