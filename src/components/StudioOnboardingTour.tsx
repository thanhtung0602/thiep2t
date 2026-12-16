import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';

export type StudioTourSectionId =
  | 'diy'
  | 'theme'
  | 'couple'
  | 'schedule'
  | 'media'
  | 'vietqr'
  | 'guests'
  | 'vip';

type PopoverSide = 'left' | 'right' | 'top' | 'bottom' | 'center';

interface SpotlightStep {
  id: string;
  title: string;
  descriptionDesktop: string;
  descriptionMobile?: string;
  selectorDesktop: string;
  selectorMobile: string;
  preferredSideDesktop: Exclude<PopoverSide, 'center'>;
  preferredSideMobile: Exclude<PopoverSide, 'center'>;
  padding?: number;
  radius?: number;
  clampMobileTopSlice?: boolean;
}

const SPOTLIGHT_TOUR_STEPS: SpotlightStep[] = [
  {
    id: 'welcome-edit',
    title: 'Chào mừng! Hãy bắt đầu chỉnh sửa',
    descriptionDesktop:
      'Nhấn vào bất kỳ mục nào ở cột bên trái để đổi mẫu thiệp, nhập tên Cô dâu – Chú rể, ngày cưới, bản đồ và nhạc nền. Mọi thay đổi được lưu tự động!',
    descriptionMobile:
      'Chạm nút “Nội dung” để mở bảng đổi mẫu thiệp, nhập tên Cô dâu – Chú rể, ngày cưới, bản đồ, album ảnh và nhạc nền. Mọi thay đổi được lưu tự động!',
    selectorDesktop: '[data-tour="editor-sidebar"]',
    selectorMobile: '[data-tour="mobile-content-btn"]',
    preferredSideDesktop: 'right',
    preferredSideMobile: 'top',
    padding: 6,
    radius: 14,
  },
  {
    id: 'direct-canvas',
    title: 'Chạm trực tiếp lên thiệp để sửa',
    descriptionDesktop:
      'Bấm vào bất kỳ dòng chữ, ngày trên lịch hoặc hình ảnh nào ngay trên thiệp xem trước để sửa nội dung, đổi font, đổi màu hay thay ảnh từ máy.',
    descriptionMobile:
      'Chạm vào bất kỳ dòng chữ, ngày trên lịch hay ảnh nào ngay trên thiệp để sửa chữ, đổi font màu hoặc thay ảnh mới trực tiếp.',
    selectorDesktop: '[data-tour="desktop-preview-frame"]',
    selectorMobile: '[data-tour="mobile-preview-stage"]',
    preferredSideDesktop: 'left',
    preferredSideMobile: 'bottom',
    padding: 8,
    radius: 18,
    clampMobileTopSlice: true,
  },
  {
    id: 'drag-and-add',
    title: 'Kéo thả & thêm chữ, sticker tự do',
    descriptionDesktop:
      'Bật chế độ Kéo thả để di chuyển vị trí chữ, thêm câu chữ hoặc sticker trang trí. Luôn có nút Hoàn tác nếu bạn muốn quay lại bước trước.',
    descriptionMobile:
      'Dùng thanh công cụ bên dưới để thêm câu chữ, icon/sticker hoặc bật chế độ Kéo thả di chuyển tự do từng chi tiết trên thiệp.',
    selectorDesktop: '[data-tour="drag-toolbar"]',
    selectorMobile: '[data-tour="mobile-bottom-dock"]',
    preferredSideDesktop: 'bottom',
    preferredSideMobile: 'top',
    padding: 6,
    radius: 16,
  },
  {
    id: 'envelope-preview',
    title: 'Xem thử hiệu ứng mở phong bì 3D',
    descriptionDesktop:
      'Bấm vào đây để xem trước hiệu ứng mở phong bì 3D và nhạc nền y hệt trải nghiệm thực tế lúc khách mời mở link thiệp.',
    selectorDesktop: '[data-tour="envelope-preview-btn"]',
    selectorMobile: '[data-tour="envelope-preview-btn"]',
    preferredSideDesktop: 'bottom',
    preferredSideMobile: 'bottom',
    padding: 6,
    radius: 999,
  },
  {
    id: 'publish-share',
    title: 'Xuất bản & gửi thiệp cho khách mời',
    descriptionDesktop:
      'Sau khi ưng ý, nhấn “Xuất bản” để nhận đường link thiep2t.id.vn đẹp, tải ảnh mã QR và tạo link thiệp ghi tên riêng từng khách!',
    selectorDesktop: '[data-tour="publish-btn"]',
    selectorMobile: '[data-tour="publish-btn"]',
    preferredSideDesktop: 'bottom',
    preferredSideMobile: 'bottom',
    padding: 6,
    radius: 999,
  },
];

export const STUDIO_TOUR_STORAGE_KEY = 'thiep2t_studio_tour_seen_v2';

interface SpotlightRect {
  left: number;
  top: number;
  width: number;
  height: number;
  radius: number;
}

interface PopoverPlacement {
  left: number;
  top: number;
  side: PopoverSide;
  arrowOffset: number;
}

interface StudioOnboardingTourProps {
  isOpen: boolean;
  onClose: (dontShowAgain: boolean) => void;
  onJumpToSection?: (sectionId: StudioTourSectionId) => void;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function computePopoverPlacement(
  spot: SpotlightRect | null,
  preferred: Exclude<PopoverSide, 'center'>,
  popW: number,
  popH: number,
  vw: number,
  vh: number
): PopoverPlacement {
  const margin = 12;
  const gap = 16;

  if (!spot) {
    return {
      left: Math.round((vw - popW) / 2),
      top: Math.round((vh - popH) / 2),
      side: 'center',
      arrowOffset: 0,
    };
  }

  const spaceRight = vw - (spot.left + spot.width) - margin;
  const spaceLeft = spot.left - margin;
  const spaceBottom = vh - (spot.top + spot.height) - margin;
  const spaceTop = spot.top - margin;

  const fits: Record<Exclude<PopoverSide, 'center'>, boolean> = {
    right: spaceRight >= popW + gap,
    left: spaceLeft >= popW + gap,
    bottom: spaceBottom >= popH + gap,
    top: spaceTop >= popH + gap,
  };

  const fallbackOrder: Record<
    Exclude<PopoverSide, 'center'>,
    Array<Exclude<PopoverSide, 'center'>>
  > = {
    right: ['right', 'left', 'bottom', 'top'],
    left: ['left', 'right', 'bottom', 'top'],
    bottom: ['bottom', 'top', 'left', 'right'],
    top: ['top', 'bottom', 'left', 'right'],
  };

  let side: PopoverSide =
    fallbackOrder[preferred].find((candidate) => fits[candidate]) || preferred;

  if (!fits[side as Exclude<PopoverSide, 'center'>]) {
    const ranked: Array<{ s: Exclude<PopoverSide, 'center'>; space: number }> = [
      { s: 'bottom', space: spaceBottom },
      { s: 'top', space: spaceTop },
      { s: 'right', space: spaceRight },
      { s: 'left', space: spaceLeft },
    ];
    ranked.sort((a, b) => b.space - a.space);
    side = ranked[0].space >= 120 ? ranked[0].s : 'center';
  }

  const targetCenterX = spot.left + spot.width / 2;
  const targetCenterY = spot.top + Math.min(spot.height * 0.28, 180);

  if (side === 'right') {
    const left = clamp(spot.left + spot.width + gap, margin, vw - popW - margin);
    const top = clamp(targetCenterY - popH / 2, margin + 52, vh - popH - margin);
    const arrowOffset = clamp(targetCenterY - top, 24, popH - 24);
    return { left, top, side, arrowOffset };
  }

  if (side === 'left') {
    const left = clamp(spot.left - popW - gap, margin, vw - popW - margin);
    const top = clamp(targetCenterY - popH / 2, margin + 52, vh - popH - margin);
    const arrowOffset = clamp(targetCenterY - top, 24, popH - 24);
    return { left, top, side, arrowOffset };
  }

  if (side === 'bottom') {
    const left = clamp(targetCenterX - popW / 2, margin, vw - popW - margin);
    const top = clamp(spot.top + spot.height + gap, margin, vh - popH - margin);
    const arrowOffset = clamp(targetCenterX - left, 24, popW - 24);
    return { left, top, side, arrowOffset };
  }

  if (side === 'top') {
    const left = clamp(targetCenterX - popW / 2, margin, vw - popW - margin);
    const top = clamp(spot.top - popH - gap, margin, vh - popH - margin);
    const arrowOffset = clamp(targetCenterX - left, 24, popW - 24);
    return { left, top, side, arrowOffset };
  }

  return {
    left: Math.round((vw - popW) / 2),
    top: Math.round((vh - popH) / 2),
    side: 'center',
    arrowOffset: 0,
  };
}

export const StudioOnboardingTour: React.FC<StudioOnboardingTourProps> = ({
  isOpen,
  onClose,
}) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [spotlight, setSpotlight] = useState<SpotlightRect | null>(null);
  const [viewport, setViewport] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  }));
  const [popoverSize, setPopoverSize] = useState({ w: 332, h: 176 });
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const isDesktop = viewport.w >= 1024;
  const step = SPOTLIGHT_TOUR_STEPS[stepIndex] || SPOTLIGHT_TOUR_STEPS[0];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === SPOTLIGHT_TOUR_STEPS.length - 1;

  useEffect(() => {
    if (isOpen) {
      setStepIndex(0);
    }
  }, [isOpen]);

  const measureTarget = useCallback(() => {
    if (!isOpen || typeof window === 'undefined') return;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    setViewport((prev) => (prev.w === vw && prev.h === vh ? prev : { w: vw, h: vh }));

    const desktopNow = vw >= 1024;
    const selector = desktopNow ? step.selectorDesktop : step.selectorMobile;
    const el = document.querySelector(selector) as HTMLElement | null;

    if (!el) {
      setSpotlight(null);
      return;
    }

    const rect = el.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      setSpotlight(null);
      return;
    }

    const pad = step.padding ?? 8;
    let left = Math.max(4, rect.left - pad);
    let top = Math.max(4, rect.top - pad);
    let right = Math.min(vw - 4, rect.right + pad);
    let bottom = Math.min(vh - 4, rect.bottom + pad);

    // On mobile full-screen card step, highlight the upper half of the card so the popover sits cleanly below it
    if (!desktopNow && step.clampMobileTopSlice) {
      const maxSliceHeight = Math.min(Math.round(vh * 0.42), 310);
      if (bottom - top > maxSliceHeight) {
        bottom = top + maxSliceHeight;
      }
      left = Math.max(8, left + 4);
      right = Math.min(vw - 8, right - 4);
    }

    const width = Math.max(24, right - left);
    const height = Math.max(24, bottom - top);
    const radius = Math.min(step.radius ?? 14, Math.floor(Math.min(width, height) / 2));

    setSpotlight({ left, top, width, height, radius });
  }, [isOpen, step]);

  useLayoutEffect(() => {
    if (!isOpen) return;
    measureTarget();
    const rafId = window.requestAnimationFrame(measureTarget);
    const timerId = window.setTimeout(measureTarget, 140);

    const handleSync = () => measureTarget();
    window.addEventListener('resize', handleSync);
    window.addEventListener('scroll', handleSync, true);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(timerId);
      window.removeEventListener('resize', handleSync);
      window.removeEventListener('scroll', handleSync, true);
    };
  }, [isOpen, stepIndex, measureTarget]);

  useLayoutEffect(() => {
    if (!isOpen || !popoverRef.current) return;
    const rect = popoverRef.current.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      setPopoverSize((prev) =>
        Math.abs(prev.w - rect.width) > 2 || Math.abs(prev.h - rect.height) > 2
          ? { w: Math.round(rect.width), h: Math.round(rect.height) }
          : prev
      );
    }
  }, [isOpen, stepIndex, viewport.w]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose(true);
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        e.preventDefault();
        if (isLast) {
          onClose(true);
        } else {
          setStepIndex((i) => Math.min(SPOTLIGHT_TOUR_STEPS.length - 1, i + 1));
        }
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setStepIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isLast, onClose]);

  const effectivePopWidth = Math.min(340, viewport.w - 24);
  const preferredSide = isDesktop ? step.preferredSideDesktop : step.preferredSideMobile;
  const placement = computePopoverPlacement(
    spotlight,
    preferredSide,
    effectivePopWidth,
    popoverSize.h,
    viewport.w,
    viewport.h
  );

  const description =
    !isDesktop && step.descriptionMobile ? step.descriptionMobile : step.descriptionDesktop;

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[110]"
          role="dialog"
          aria-modal="true"
          aria-label="Hướng dẫn chỉnh sửa thiệp"
        >
          {/* Click-outside Backdrop with Crisp SVG Spotlight Cutout */}
          <div
            onClick={() => onClose(true)}
            className="fixed inset-0 cursor-pointer"
          >
            <svg
              className="h-full w-full"
              width={viewport.w}
              height={viewport.h}
              aria-hidden="true"
            >
              <defs>
                <mask id="studio-tour-spotlight-mask">
                  <rect width="100%" height="100%" fill="white" />
                  {spotlight && (
                    <rect
                      x={spotlight.left}
                      y={spotlight.top}
                      width={spotlight.width}
                      height={spotlight.height}
                      rx={spotlight.radius}
                      ry={spotlight.radius}
                      fill="black"
                      style={{
                        transition: 'all 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
                      }}
                    />
                  )}
                </mask>
              </defs>
              <rect
                width="100%"
                height="100%"
                fill="rgba(16, 14, 12, 0.62)"
                mask="url(#studio-tour-spotlight-mask)"
              />
            </svg>
          </div>

          {/* Subtle Glowing Spotlight Ring around Highlighted UI Element */}
          {spotlight && (
            <div
              aria-hidden="true"
              style={{
                left: spotlight.left,
                top: spotlight.top,
                width: spotlight.width,
                height: spotlight.height,
                borderRadius: spotlight.radius,
                transition: 'all 0.28s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              className="pointer-events-none fixed z-[111] ring-2 ring-white/90 shadow-[0_0_0_5px_rgba(225,29,72,0.18)]"
            />
          )}

          {/* Compact Floating Popover Card with Directional Arrow */}
          <motion.div
            ref={popoverRef}
            key={step.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{
              opacity: 1,
              scale: 1,
              left: placement.left,
              top: placement.top,
            }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{ width: effectivePopWidth }}
            className="fixed z-[112] rounded-2xl border border-[#ECE4DA] bg-white p-5 text-left shadow-[0_22px_55px_rgba(0,0,0,0.3)]"
          >
            {/* Directional Arrow pointing directly at the spotlighted target */}
            {placement.side === 'right' && (
              <span
                aria-hidden="true"
                style={{ top: placement.arrowOffset - 7 }}
                className="pointer-events-none absolute -left-[7px] h-3.5 w-3.5 rotate-45 border-b border-l border-[#ECE4DA] bg-white"
              />
            )}
            {placement.side === 'left' && (
              <span
                aria-hidden="true"
                style={{ top: placement.arrowOffset - 7 }}
                className="pointer-events-none absolute -right-[7px] h-3.5 w-3.5 rotate-45 border-r border-t border-[#ECE4DA] bg-white"
              />
            )}
            {placement.side === 'bottom' && (
              <span
                aria-hidden="true"
                style={{ left: placement.arrowOffset - 7 }}
                className="pointer-events-none absolute -top-[7px] h-3.5 w-3.5 rotate-45 border-l border-t border-[#ECE4DA] bg-white"
              />
            )}
            {placement.side === 'top' && (
              <span
                aria-hidden="true"
                style={{ left: placement.arrowOffset - 7 }}
                className="pointer-events-none absolute -bottom-[7px] h-3.5 w-3.5 rotate-45 border-b border-r border-[#ECE4DA] bg-white"
              />
            )}

            {/* Header: Crisp Bold Title + Close Icon */}
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[15px] font-bold leading-snug text-[#1F1F1F]">
                {step.title}
              </h3>
              <button
                type="button"
                onClick={() => onClose(true)}
                aria-label="Đóng hướng dẫn"
                className="-mr-1 -mt-1 flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#9CA3AF] transition hover:bg-[#F5F2EE] hover:text-[#1F1F1F]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Concise, Easy-to-Understand Description */}
            <p className="mt-2 text-[13px] leading-[1.55] text-[#5C5349]">
              {description}
            </p>

            {/* Footer: Step Counter + Back / Next Buttons */}
            <div className="mt-5 flex items-center justify-between gap-3">
              <span className="text-xs font-medium tabular-nums text-[#8B8178]">
                {stepIndex + 1} / {SPOTLIGHT_TOUR_STEPS.length}
              </span>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={isFirst}
                  onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                  className={`rounded-lg border border-[#E5DDD3] bg-white px-3.5 py-1.5 text-xs font-semibold transition ${
                    isFirst
                      ? 'cursor-not-allowed text-[#B5ACA3] opacity-65'
                      : 'cursor-pointer text-[#3A342E] hover:border-[#C5A059] hover:bg-[#FAF7F2]'
                  }`}
                >
                  Quay lại
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (isLast) {
                      onClose(true);
                    } else {
                      setStepIndex((i) => Math.min(SPOTLIGHT_TOUR_STEPS.length - 1, i + 1));
                    }
                  }}
                  className="cursor-pointer rounded-lg bg-[#E11D48] px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#BE123C] active:scale-[0.98]"
                >
                  {isLast ? 'Bắt đầu ngay' : 'Tiếp theo'}
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
