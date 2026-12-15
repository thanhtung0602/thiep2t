import React, { useEffect, useRef, useState } from 'react';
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
} from 'lucide-react';
import { BlockTransform, CardSectionKey } from '../types/wedding';

export const BLOCK_REORDER_MIME = 'application/x-cuoionline-block';

export interface InteractiveBlockControls {
  enabled: boolean;
  canLongPressActivate?: boolean;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string | null) => void;
  onLongPressActivate?: (blockId: 'hero' | CardSectionKey) => void;
  onUpdateTransform: (blockId: 'hero' | CardSectionKey, next: BlockTransform) => void;
  onResetTransform: (blockId: 'hero' | CardSectionKey) => void;
  onReorderSection?: (sourceKey: CardSectionKey, targetKey: CardSectionKey) => void;
  onMoveSectionStep?: (sectionKey: CardSectionKey, delta: -1 | 1) => void;
}

interface InteractiveSectionBlockProps {
  blockId: 'hero' | CardSectionKey;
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

const LONG_PRESS_RING_DELAY_MS = 200;
const LONG_PRESS_ACTIVATE_MS = 1000;
const MOVE_CANCEL_THRESHOLD_PX = 12;

export const InteractiveSectionBlock: React.FC<InteractiveSectionBlockProps> = ({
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
  const [holdIndicator, setHoldIndicator] = useState<{ x: number; y: number } | null>(null);

  const ringTimerRef = useRef<number | null>(null);
  const activateTimerRef = useRef<number | null>(null);
  const cleanupWatchRef = useRef<(() => void) | null>(null);

  const clearHoldTimers = () => {
    if (ringTimerRef.current !== null) {
      window.clearTimeout(ringTimerRef.current);
      ringTimerRef.current = null;
    }
    if (activateTimerRef.current !== null) {
      window.clearTimeout(activateTimerRef.current);
      activateTimerRef.current = null;
    }
    if (cleanupWatchRef.current) {
      cleanupWatchRef.current();
      cleanupWatchRef.current = null;
    }
    setHoldIndicator(null);
  };

  useEffect(() => {
    return () => {
      clearHoldTimers();
    };
  }, []);

  const scale = transform?.scale ?? 1;
  const offsetX = transform?.offsetX ?? 0;
  const offsetY = transform?.offsetY ?? 0;
  const hasCustomTransform = scale !== 1 || offsetX !== 0 || offsetY !== 0;

  const transformStyle: React.CSSProperties | undefined = hasCustomTransform
    ? {
        transform: `translate(${offsetX}px, ${offsetY}px) scale(${scale})`,
        transformOrigin: 'top center',
      }
    : undefined;

  const startActiveDrag = (startX: number, startY: number) => {
    if (!controls) return;
    const baseOffsetX = offsetX;
    const baseOffsetY = offsetY;
    setIsDraggingBlock(true);

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const handleMove = (mv: PointerEvent) => {
      controls.onUpdateTransform(blockId, {
        scale,
        offsetX: clampOffset(baseOffsetX + (mv.clientX - startX)),
        offsetY: clampOffset(baseOffsetY + (mv.clientY - startY)),
      });
    };

    const handleEnd = () => {
      setIsDraggingBlock(false);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  // Long-press 1s anywhere on the block (even when edit mode is OFF!) -> auto-activates drag-and-drop mode
  const handleSurfacePointerDown = (e: React.PointerEvent) => {
    if (!controls) return;
    if (!controls.enabled && !controls.canLongPressActivate) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    // Don't hijack typing inside inputs/textareas/selects, canvas stickers, or Studio text slots
    const targetEl = e.target as HTMLElement | null;
    if (
      targetEl &&
      targetEl.closest(
        'input, textarea, select, [data-canvas-element="true"], [data-block-control="true"], [data-editable-slot], [data-studio-overlay="true"]'
      )
    ) {
      return;
    }

    clearHoldTimers();

    const startX = e.clientX;
    const startY = e.clientY;
    let currentX = startX;
    let currentY = startY;
    let activated = false;

    const handleWatchMove = (mv: PointerEvent) => {
      currentX = mv.clientX;
      currentY = mv.clientY;
      if (
        !activated &&
        Math.hypot(mv.clientX - startX, mv.clientY - startY) > MOVE_CANCEL_THRESHOLD_PX
      ) {
        clearHoldTimers();
      }
    };

    const handleWatchEnd = () => {
      if (!activated) {
        clearHoldTimers();
      }
    };

    window.addEventListener('pointermove', handleWatchMove);
    window.addEventListener('pointerup', handleWatchEnd);
    window.addEventListener('pointercancel', handleWatchEnd);

    cleanupWatchRef.current = () => {
      window.removeEventListener('pointermove', handleWatchMove);
      window.removeEventListener('pointerup', handleWatchEnd);
      window.removeEventListener('pointercancel', handleWatchEnd);
    };

    ringTimerRef.current = window.setTimeout(() => {
      setHoldIndicator({ x: currentX, y: currentY });
    }, LONG_PRESS_RING_DELAY_MS);

    activateTimerRef.current = window.setTimeout(() => {
      activated = true;
      clearHoldTimers();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        try {
          navigator.vibrate(35);
        } catch {
          // Ignore unsupported vibration
        }
      }
      if (controls.onLongPressActivate) {
        controls.onLongPressActivate(blockId);
      } else {
        controls.onSelectBlock(blockId);
      }
      startActiveDrag(currentX, currentY);
    }, LONG_PRESS_ACTIVATE_MS);
  };

  const holdRingOverlay = holdIndicator ? (
    <div
      style={{ left: holdIndicator.x, top: holdIndicator.y }}
      className="pointer-events-none fixed z-[90] -translate-x-1/2 -translate-y-1/2"
    >
      <div className="relative flex flex-col items-center">
        <svg className="h-14 w-14 -rotate-90 drop-shadow-lg" viewBox="0 0 48 48">
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="rgba(20,20,20,0.68)"
            stroke="rgba(255,255,255,0.25)"
            strokeWidth="3.5"
          />
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="none"
            stroke="#E8CFA0"
            strokeWidth="3.5"
            strokeLinecap="round"
            className="animate-long-press-ring"
          />
        </svg>
        <span className="mt-1 whitespace-nowrap rounded-full bg-[#1F1F1F]/90 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5DFA9] shadow">
          Giữ 1s bật kéo thả...
        </span>
      </div>
    </div>
  ) : null;

  // When edit mode is OFF, still allow 1s long-press in Studio preview to auto-activate!
  if (!controls?.enabled) {
    return (
      <div
        data-card-section={blockId}
        onPointerDown={controls?.canLongPressActivate ? handleSurfacePointerDown : undefined}
        onContextMenu={(e) => {
          if (holdIndicator) e.preventDefault();
        }}
        style={transformStyle}
        className="relative transition-transform duration-150"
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
    startActiveDrag(e.clientX, e.clientY);
  };

  const handleResizePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    controls.onSelectBlock(blockId);
    const startX = e.clientX;
    const startY = e.clientY;
    const baseScale = scale;

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const handleMove = (mv: PointerEvent) => {
      const delta = (mv.clientX - startX + (mv.clientY - startY)) / 200;
      controls.onUpdateTransform(blockId, {
        scale: clampScale(baseScale + delta),
        offsetX,
        offsetY,
      });
    };

    const handleEnd = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleEnd);
      window.removeEventListener('pointercancel', handleEnd);
      window.removeEventListener('touchmove', preventTouchScroll);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleEnd);
    window.addEventListener('pointercancel', handleEnd);
    window.addEventListener('touchmove', preventTouchScroll, { passive: false });
  };

  const handleReorderDragStart = (e: React.DragEvent) => {
    if (!allowReorder || blockId === 'hero') return;
    e.dataTransfer.setData(BLOCK_REORDER_MIME, blockId);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleReorderDragOver = (e: React.DragEvent) => {
    if (!allowReorder || blockId === 'hero') return;
    if (e.dataTransfer.types.includes(BLOCK_REORDER_MIME)) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      if (!dragOverReorder) setDragOverReorder(true);
    }
  };

  const handleReorderDrop = (e: React.DragEvent) => {
    if (!allowReorder || blockId === 'hero') return;
    setDragOverReorder(false);
    const sourceKey = e.dataTransfer.getData(BLOCK_REORDER_MIME) as CardSectionKey;
    if (!sourceKey || sourceKey === blockId) return;
    e.preventDefault();
    controls.onReorderSection?.(sourceKey, blockId as CardSectionKey);
  };

  const canMoveUp =
    allowReorder && blockId !== 'hero' && typeof sectionIndex === 'number' && sectionIndex > 0;
  const canMoveDown =
    allowReorder &&
    blockId !== 'hero' &&
    typeof sectionIndex === 'number' &&
    typeof sectionCount === 'number' &&
    sectionIndex < sectionCount - 1;

  return (
    <div
      data-card-section={blockId}
      onPointerDown={handleSurfacePointerDown}
      onClick={(e) => {
        const targetEl = e.target as HTMLElement | null;
        if (
          targetEl?.closest(
            '[data-editable-slot], [data-canvas-element="true"], [data-studio-overlay="true"], [data-studio-chrome="true"], [data-studio-auto-id]'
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
        touchAction: isDraggingBlock ? 'none' : 'pan-y',
      }}
      className={`group/block relative transition-shadow ${
        isSelected
          ? 'z-30 ring-2 ring-[#C5A059] ring-offset-2'
          : 'hover:ring-1 hover:ring-dashed hover:ring-[#C5A059]/60'
      } ${isDraggingBlock ? 'select-none shadow-2xl ring-[#C5A059]' : ''} ${
        dragOverReorder ? 'ring-4 ring-emerald-500/80 bg-emerald-50/15' : ''
      }`}
    >
      {holdRingOverlay}

      {/* Floating Top Bar — Always accessible when selected (mobile-friendly touch targets) */}
      <div
        data-block-control="true"
        className={`absolute left-2 right-2 top-2 z-40 flex flex-wrap items-center gap-1 rounded-2xl bg-[#1F1F1F]/94 px-2 py-1.5 text-[10px] font-semibold text-white shadow-xl backdrop-blur transition sm:right-auto sm:rounded-full sm:py-1 ${
          isSelected ? 'opacity-100' : 'opacity-85 sm:opacity-0 sm:group-hover/block:opacity-100'
        }`}
      >
        {allowReorder && blockId !== 'hero' ? (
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
          style={{ touchAction: 'none' }}
          className="inline-flex h-7 cursor-grab items-center gap-1 rounded-full bg-[#C5A059] px-2.5 text-[10px] font-bold text-[#141414] shadow-sm hover:brightness-105 active:cursor-grabbing sm:h-6 sm:px-2"
        >
          <Move className="h-3 w-3" />
          <span>Kéo</span>
        </button>

        {allowReorder && blockId !== 'hero' && controls.onMoveSectionStep && (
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

      {/* Bottom-Right Corner Resize Handle (Thumb-friendly on mobile) */}
      {isSelected && (
        <button
          type="button"
          data-block-control="true"
          onPointerDown={handleResizePointerDown}
          onClick={(e) => e.stopPropagation()}
          style={{ touchAction: 'none' }}
          title="Kéo góc để phóng to / thu nhỏ ô này"
          className="absolute bottom-2 right-2 z-40 flex h-9 w-9 cursor-nwse-resize items-center justify-center rounded-full border-2 border-white bg-[#C5A059] text-white shadow-xl sm:h-7 sm:w-7"
        >
          <Maximize2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" />
        </button>
      )}
    </div>
  );
};
