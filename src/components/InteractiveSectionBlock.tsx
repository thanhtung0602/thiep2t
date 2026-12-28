import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Check,
  GripVertical,
  Maximize2,
  Minus,
  Move,
  Plus,
  RotateCcw,
} from "lucide-react";
import { BlockTransform, CardSectionKey } from "../types/wedding";
import { HoldPoint, startLongPressWatch } from "../utils/longPressDrag";
import { LongPressRingOverlay } from "./LongPressRingOverlay";

export const BLOCK_REORDER_MIME = "application/x-cuoionline-block";

export interface InteractiveBlockControls {
  enabled: boolean;
  canLongPressActivate?: boolean;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string | null) => void;
  onLongPressActivate?: (blockId: "hero" | CardSectionKey) => void;
  onUpdateTransform: (
    blockId: "hero" | CardSectionKey,
    next: BlockTransform,
  ) => void;
  onResetTransform: (blockId: "hero" | CardSectionKey) => void;
  onReorderSection?: (
    sourceKey: CardSectionKey,
    targetKey: CardSectionKey,
  ) => void;
  onMoveSectionStep?: (sectionKey: CardSectionKey, delta: -1 | 1) => void;
}

interface InteractiveSectionBlockProps {
  blockId: "hero" | CardSectionKey;
  label: string;
  transform?: BlockTransform;
  controls?: InteractiveBlockControls;
  allowReorder?: boolean;
  sectionIndex?: number;
  sectionCount?: number;
  children: React.ReactNode;
}

function clampScale(val: number): number {
  return Math.max(0.65, Math.min(1.35, Math.round(val * 100) / 100));
}

function clampOffset(val: number): number {
  return Math.max(-140, Math.min(140, Math.round(val)));
}

function getPreviewZoomScale(el: HTMLElement | null): number {
  const rootCard = el?.closest('[data-studio-card-root="true"]') as HTMLElement | null;
  if (rootCard && rootCard.offsetWidth > 0) {
    const ratio = rootCard.getBoundingClientRect().width / rootCard.offsetWidth;
    if (ratio > 0.1) return ratio;
  }
  return 1;
}

export const InteractiveSectionBlock: React.FC<
  InteractiveSectionBlockProps
> = ({
  blockId,
  label,
  transform,
  controls,
  allowReorder = false,
  sectionIndex,
  sectionCount,
  children,
}) => {
  const [dragOverReorder, setDragOverReorder] = useState(false);
  const [isDraggingBlock, setIsDraggingBlock] = useState(false);
  const [holdIndicator, setHoldIndicator] = useState<HoldPoint | null>(null);

  const cancelHoldRef = useRef<(() => void) | null>(null);
  const activeInteractionCleanupRef = useRef<(() => void) | null>(null);

  const clearHoldTimers = () => {
    if (cancelHoldRef.current) {
      cancelHoldRef.current();
      cancelHoldRef.current = null;
    }
    setHoldIndicator(null);
  };

  const clearActiveInteraction = () => {
    if (activeInteractionCleanupRef.current) {
      activeInteractionCleanupRef.current();
      activeInteractionCleanupRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      clearHoldTimers();
      clearActiveInteraction();
    };
  }, []);

  // Tự động hủy mọi thao tác kéo/phóng to nếu người dùng tắt chế độ chỉnh sửa
  useEffect(() => {
    if (!controls?.enabled) {
      clearActiveInteraction();
    }
  }, [controls?.enabled]);

  const scale = transform?.scale ?? 1;
  const offsetX = transform?.offsetX ?? 0;
  const offsetY = transform?.offsetY ?? 0;
  const hasCustomTransform = scale !== 1 || offsetX !== 0 || offsetY !== 0;

  const transformStyle: React.CSSProperties | undefined = hasCustomTransform
    ? {
        transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
        transformOrigin: "top center",
      }
    : undefined;

  const startActiveDrag = (
    startX: number,
    startY: number,
    captureTarget?: HTMLElement | null,
    pointerId?: number,
  ) => {
    if (!controls) return;
    clearActiveInteraction();

    const baseOffsetX = offsetX;
    const baseOffsetY = offsetY;
    const zoomScale = getPreviewZoomScale(captureTarget || null);
    setIsDraggingBlock(true);

    if (captureTarget && pointerId !== undefined) {
      try {
        captureTarget.setPointerCapture(pointerId);
      } catch {
        // Ignore capture errors
      }
    }

    const handleMove = (mv: PointerEvent) => {
      controls.onUpdateTransform(blockId, {
        scale,
        offsetX: clampOffset(baseOffsetX + (mv.clientX - startX) / zoomScale),
        offsetY: clampOffset(baseOffsetY + (mv.clientY - startY) / zoomScale),
      });
    };

    const cleanup = () => {
      setIsDraggingBlock(false);
      if (captureTarget && pointerId !== undefined) {
        try {
          if (captureTarget.hasPointerCapture(pointerId)) {
            captureTarget.releasePointerCapture(pointerId);
          }
        } catch {
          // Ignore release errors
        }
      }
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      window.removeEventListener("blur", cleanup);
      if (activeInteractionCleanupRef.current === cleanup) {
        activeInteractionCleanupRef.current = null;
      }
    };

    activeInteractionCleanupRef.current = cleanup;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
    window.addEventListener("blur", cleanup);
  };

  // Long-press 1s anywhere on the block (even when edit mode is OFF) -> auto-activates drag-and-drop mode
  const handleSurfacePointerDown = (e: React.PointerEvent) => {
    if (!controls) return;
    if (!controls.enabled && !controls.canLongPressActivate) return;
    if (e.button !== 0 && e.pointerType === "mouse") return;

    const targetEl = e.target as HTMLElement | null;
    if (
      targetEl &&
      targetEl.closest(
        'input, textarea, select, [data-canvas-element="true"], [data-block-control="true"], [data-editable-slot], [data-studio-overlay="true"]',
      )
    ) {
      return;
    }

    clearHoldTimers();

    if (controls.enabled) {
      return;
    }

    cancelHoldRef.current = startLongPressWatch({
      startX: e.clientX,
      startY: e.clientY,
      onShowRing: (pos) => setHoldIndicator(pos),
      onClearRing: () => setHoldIndicator(null),
      onActivate: () => {
        if (controls.onLongPressActivate) {
          controls.onLongPressActivate(blockId);
        } else {
          controls.onSelectBlock(blockId);
        }
      },
    });
  };

  const holdRingOverlay = (
    <LongPressRingOverlay
      position={holdIndicator}
      label="Giữ để chọn khối..."
    />
  );

  if (!controls?.enabled) {
    return (
      <div
        data-card-section={blockId}
        onPointerDown={
          controls?.canLongPressActivate ? handleSurfacePointerDown : undefined
        }
        onContextMenu={(e) => {
          if (holdIndicator) e.preventDefault();
        }}
        style={transformStyle}
        className="cv-section relative"
      >
        {holdRingOverlay}
        {children}
      </div>
    );
  }

  const isSelected = controls.selectedBlockId === blockId;

  const handleMovePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    controls.onSelectBlock(blockId);
    startActiveDrag(
      e.clientX,
      e.clientY,
      e.currentTarget as HTMLElement,
      e.pointerId,
    );
  };

  const handleResizePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    clearActiveInteraction();
    controls.onSelectBlock(blockId);

    const captureTarget = e.currentTarget as HTMLElement;
    const pointerId = e.pointerId;
    try {
      captureTarget.setPointerCapture(pointerId);
    } catch {
      // Ignore capture errors
    }

    const startX = e.clientX;
    const startY = e.clientY;
    const baseScale = scale;
    const zoomScale = getPreviewZoomScale(captureTarget);

    const handleMove = (mv: PointerEvent) => {
      const delta = ((mv.clientX - startX) + (mv.clientY - startY)) / (200 * zoomScale);
      controls.onUpdateTransform(blockId, {
        scale: clampScale(baseScale + delta),
        offsetX,
        offsetY,
      });
    };

    const cleanup = () => {
      try {
        if (captureTarget.hasPointerCapture(pointerId)) {
          captureTarget.releasePointerCapture(pointerId);
        }
      } catch {
        // Ignore release errors
      }
      window.removeEventListener("pointermove", handleMove);
      window.removeEventListener("pointerup", cleanup);
      window.removeEventListener("pointercancel", cleanup);
      window.removeEventListener("blur", cleanup);
      if (activeInteractionCleanupRef.current === cleanup) {
        activeInteractionCleanupRef.current = null;
      }
    };

    activeInteractionCleanupRef.current = cleanup;
    window.addEventListener("pointermove", handleMove);
    window.addEventListener("pointerup", cleanup);
    window.addEventListener("pointercancel", cleanup);
    window.addEventListener("blur", cleanup);
  };

  const handleReorderDragStart = (e: React.DragEvent) => {
    if (!allowReorder || blockId === "hero") return;
    e.dataTransfer.setData(BLOCK_REORDER_MIME, blockId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleReorderDragOver = (e: React.DragEvent) => {
    if (!allowReorder || blockId === "hero") return;
    if (e.dataTransfer.types.includes(BLOCK_REORDER_MIME)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      if (!dragOverReorder) setDragOverReorder(true);
    }
  };

  const handleReorderDrop = (e: React.DragEvent) => {
    if (!allowReorder || blockId === "hero") return;
    setDragOverReorder(false);
    const sourceKey = e.dataTransfer.getData(
      BLOCK_REORDER_MIME,
    ) as CardSectionKey;
    if (!sourceKey || sourceKey === blockId) return;
    e.preventDefault();
    controls.onReorderSection?.(sourceKey, blockId as CardSectionKey);
  };

  const canMoveUp =
    allowReorder &&
    blockId !== "hero" &&
    typeof sectionIndex === "number" &&
    sectionIndex > 0;
  const canMoveDown =
    allowReorder &&
    blockId !== "hero" &&
    typeof sectionIndex === "number" &&
    typeof sectionCount === "number" &&
    sectionIndex < sectionCount - 1;

  return (
    <div
      data-card-section={blockId}
      onPointerDown={handleSurfacePointerDown}
      onClick={(e) => {
        const targetEl = e.target as HTMLElement | null;
        if (
          targetEl?.closest(
            '[data-editable-slot], [data-canvas-element="true"], [data-studio-overlay="true"], [data-studio-chrome="true"], [data-studio-auto-id], [data-image-asset]',
          )
        ) {
          return;
        }
        e.stopPropagation();
        controls.onSelectBlock(blockId);
      }}
      onContextMenu={(e) => {
        if (isDraggingBlock || holdIndicator) e.preventDefault();
      }}
      onDragOver={handleReorderDragOver}
      onDragLeave={() => setDragOverReorder(false)}
      onDrop={handleReorderDrop}
      style={{
        ...transformStyle,
        touchAction: "pan-y", // Luôn ưu tiên cuộn dọc trên thân khối, chỉ khóa cuộn ở nút Kéo & Phóng to
        contain: "style",
      }}
      className={`group/block relative ${
        isSelected
          ? "z-30 ring-2 ring-[#C5A059] ring-offset-2"
          : "lg:hover:ring-1 lg:hover:ring-dashed lg:hover:ring-[#C5A059]/60"
      } ${isDraggingBlock ? "select-none shadow-2xl ring-[#C5A059]" : ""} ${
        dragOverReorder ? "ring-4 ring-emerald-500/80 bg-emerald-50/15" : ""
      }`}
    >
      {holdRingOverlay}

      {/* Floating Top Bar */}
      <div
        data-block-control="true"
        className={`absolute left-2 right-2 top-2 z-40 flex-wrap items-center gap-1 rounded-2xl bg-[#1F1F1F]/96 px-2 py-1.5 text-[10px] font-semibold text-white shadow-xl sm:right-auto sm:rounded-full sm:py-1 ${
          isSelected
            ? "flex pointer-events-auto opacity-100"
            : "hidden lg:flex lg:pointer-events-none lg:opacity-0 lg:group-hover/block:pointer-events-auto lg:group-hover/block:opacity-100"
        }`}
      >
        {allowReorder && blockId !== "hero" ? (
          <span
            draggable
            onDragStart={handleReorderDragStart}
            onClick={(e) => e.stopPropagation()}
            title="Kéo thả để đổi thứ tự khối với khối khác"
            className="inline-flex cursor-grab items-center gap-0.5 rounded-full bg-white/10 px-2 py-1 text-[#E8CFA0] active:cursor-grabbing sm:py-0.5"
          >
            <GripVertical className="h-3 w-3 shrink-0" />
            <span className="max-w-[115px] truncate">{label}</span>
          </span>
        ) : (
          <span className="px-1.5 text-[#E8CFA0]">{label}</span>
        )}

        <button
          type="button"
          onPointerDown={handleMovePointerDown}
          onClick={(e) => e.stopPropagation()}
          title="Giữ và kéo để dịch chuyển vị trí ô"
          style={{ touchAction: "none" }}
          className="inline-flex h-7 cursor-grab items-center gap-1 rounded-full bg-[#C5A059] px-2.5 text-[10px] font-bold text-[#141414] shadow-sm hover:brightness-105 active:cursor-grabbing sm:h-6 sm:px-2"
        >
          <Move className="h-3 w-3" />
          <span>Kéo</span>
        </button>

        {allowReorder && blockId !== "hero" && controls.onMoveSectionStep && (
          <div className="flex items-center gap-0.5">
            <button
              type="button"
              disabled={!canMoveUp}
              onClick={(e) => {
                e.stopPropagation();
                controls.onMoveSectionStep?.(blockId as CardSectionKey, -1);
              }}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30 disabled:opacity-35 sm:h-6 sm:w-6"
              title="Đưa khối lên trên"
            >
              <ArrowUp className="h-3 w-3" />
            </button>
            <button
              type="button"
              disabled={!canMoveDown}
              onClick={(e) => {
                e.stopPropagation();
                controls.onMoveSectionStep?.(blockId as CardSectionKey, 1);
              }}
              className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30 disabled:opacity-35 sm:h-6 sm:w-6"
              title="Đưa khối xuống dưới"
            >
              <ArrowDown className="h-3 w-3" />
            </button>
          </div>
        )}

        <div className="flex items-center gap-0.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              controls.onUpdateTransform(blockId, {
                scale: clampScale(scale - 0.05),
                offsetX,
                offsetY,
              });
            }}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30 sm:h-5 sm:w-5"
            title="Thu nhỏ ô"
          >
            <Minus className="h-3 w-3" />
          </button>
          <span className="min-w-[34px] text-center tabular-nums text-[10px] text-[#E8CFA0]">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              controls.onUpdateTransform(blockId, {
                scale: clampScale(scale + 0.05),
                offsetX,
                offsetY,
              });
            }}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30 sm:h-5 sm:w-5"
            title="Phóng to ô"
          >
            <Plus className="h-3 w-3" />
          </button>
        </div>

        {hasCustomTransform && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              controls.onResetTransform(blockId);
            }}
            className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full bg-rose-500/90 text-white hover:bg-rose-500 sm:h-5 sm:w-5"
            title="Đặt lại kích thước & vị trí ô"
          >
            <RotateCcw className="h-3 w-3" />
          </button>
        )}

        {isSelected && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              controls.onSelectBlock(null);
            }}
            className="ml-auto inline-flex h-7 cursor-pointer items-center gap-0.5 rounded-full bg-emerald-500/90 px-2 text-[10px] font-bold text-white hover:bg-emerald-500 sm:h-5"
            title="Hoàn tất chỉnh khối này"
          >
            <Check className="h-3 w-3" />
            <span>Xong</span>
          </button>
        )}
      </div>

      {children}

      {/* Bottom-Right Corner Resize Handle */}
      {isSelected && (
        <button
          type="button"
          data-block-control="true"
          onPointerDown={handleResizePointerDown}
          onClick={(e) => e.stopPropagation()}
          style={{ touchAction: "none" }}
          title="Kéo góc để phóng to / thu nhỏ ô này"
          className="absolute bottom-2 right-2 z-40 flex h-9 w-9 cursor-nwse-resize items-center justify-center rounded-full border-2 border-white bg-[#C5A059] text-white shadow-xl sm:h-7 sm:w-7"
        >
          <Maximize2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
        </button>
      )}
    </div>
  );
};
