import React, { useState } from 'react';
import { GripVertical, Maximize2, Minus, Move, Plus, RotateCcw } from 'lucide-react';
import { BlockTransform, CardSectionKey } from '../types/wedding';

export const BLOCK_REORDER_MIME = 'application/x-cuoionline-block';

export interface InteractiveBlockControls {
  enabled: boolean;
  selectedBlockId: string | null;
  onSelectBlock: (blockId: string | null) => void;
  onUpdateTransform: (blockId: 'hero' | CardSectionKey, next: BlockTransform) => void;
  onResetTransform: (blockId: 'hero' | CardSectionKey) => void;
  onReorderSection?: (sourceKey: CardSectionKey, targetKey: CardSectionKey) => void;
}

interface InteractiveSectionBlockProps {
  blockId: 'hero' | CardSectionKey;
  label: string;
  transform?: BlockTransform;
  controls?: InteractiveBlockControls;
  allowReorder?: boolean;
  children: React.ReactNode;
}

function clampScale(val: number): number {
  return Math.max(0.65, Math.min(1.35, Math.round(val * 100) / 100));
}

function clampOffset(val: number): number {
  return Math.max(-140, Math.min(140, Math.round(val)));
}

export const InteractiveSectionBlock: React.FC<InteractiveSectionBlockProps> = ({
  blockId,
  label,
  transform,
  controls,
  allowReorder = false,
  children,
}) => {
  const [dragOverReorder, setDragOverReorder] = useState(false);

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

  if (!controls?.enabled) {
    return (
      <div style={transformStyle} className="relative transition-transform duration-150">
        {children}
      </div>
    );
  }

  const isSelected = controls.selectedBlockId === blockId;

  const handleMovePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    controls.onSelectBlock(blockId);
    const startX = e.clientX;
    const startY = e.clientY;
    const baseOffsetX = offsetX;
    const baseOffsetY = offsetY;

    const handleMove = (mv: PointerEvent) => {
      controls.onUpdateTransform(blockId, {
        scale,
        offsetX: clampOffset(baseOffsetX + (mv.clientX - startX)),
        offsetY: clampOffset(baseOffsetY + (mv.clientY - startY)),
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
  };

  const handleResizePointerDown = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    controls.onSelectBlock(blockId);
    const startX = e.clientX;
    const startY = e.clientY;
    const baseScale = scale;

    const handleMove = (mv: PointerEvent) => {
      const delta = (mv.clientX - startX + (mv.clientY - startY)) / 220;
      controls.onUpdateTransform(blockId, {
        scale: clampScale(baseScale + delta),
        offsetX,
        offsetY,
      });
    };

    const handleUp = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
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

  return (
    <div
      onClick={(e) => {
        e.stopPropagation();
        controls.onSelectBlock(blockId);
      }}
      onDragOver={handleReorderDragOver}
      onDragLeave={() => setDragOverReorder(false)}
      onDrop={handleReorderDrop}
      style={transformStyle}
      className={`group/block relative transition-shadow ${
        isSelected
          ? 'z-30 ring-2 ring-[#C5A059] ring-offset-2'
          : 'hover:ring-1 hover:ring-dashed hover:ring-[#C5A059]/80'
      } ${dragOverReorder ? 'ring-4 ring-emerald-500/80 bg-emerald-50/15' : ''}`}
    >
      {/* Floating Top Bar for Selected / Hovered Block */}
      <div
        className={`absolute left-2 top-2 z-40 flex flex-wrap items-center gap-1 rounded-full bg-[#1F1F1F]/92 px-2 py-1 text-[10px] font-semibold text-white shadow-lg backdrop-blur transition ${
          isSelected ? 'opacity-100' : 'opacity-0 group-hover/block:opacity-100'
        }`}
      >
        {allowReorder && blockId !== 'hero' && (
          <span
            draggable
            onDragStart={handleReorderDragStart}
            onClick={(e) => e.stopPropagation()}
            title="Kéo thả để đổi thứ tự khối với khối khác"
            className="inline-flex cursor-grab items-center gap-0.5 rounded-full bg-white/10 px-1.5 py-0.5 text-[#E8CFA0] active:cursor-grabbing"
          >
            <GripVertical className="h-3 w-3" />
            <span>{label}</span>
          </span>
        )}
        {(!allowReorder || blockId === 'hero') && (
          <span className="px-1 text-[#E8CFA0]">{label}</span>
        )}

        <button
          type="button"
          onPointerDown={handleMovePointerDown}
          onClick={(e) => e.stopPropagation()}
          title="Giữ và kéo để dịch chuyển vị trí ô"
          style={{ touchAction: 'none' }}
          className="inline-flex cursor-grab items-center gap-0.5 rounded-full bg-white/15 px-1.5 py-0.5 hover:bg-white/25 active:cursor-grabbing"
        >
          <Move className="h-2.5 w-2.5" />
          <span className="hidden sm:inline">Kéo</span>
        </button>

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
          className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30"
          title="Thu nhỏ ô"
        >
          <Minus className="h-2.5 w-2.5" />
        </button>
        <span className="min-w-[30px] text-center tabular-nums text-[9px] text-[#E8CFA0]">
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
          className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/30"
          title="Phóng to ô"
        >
          <Plus className="h-2.5 w-2.5" />
        </button>

        {hasCustomTransform && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              controls.onResetTransform(blockId);
            }}
            className="flex h-4 w-4 cursor-pointer items-center justify-center rounded-full bg-rose-500/80 text-white hover:bg-rose-500"
            title="Đặt lại kích thước & vị trí ô"
          >
            <RotateCcw className="h-2.5 w-2.5" />
          </button>
        )}
      </div>

      {children}

      {/* Bottom-Right Corner Resize Handle */}
      {isSelected && (
        <button
          type="button"
          onPointerDown={handleResizePointerDown}
          onClick={(e) => e.stopPropagation()}
          style={{ touchAction: 'none' }}
          title="Kéo góc để phóng to / thu nhỏ ô này"
          className="absolute bottom-2 right-2 z-40 flex h-6 w-6 cursor-nwse-resize items-center justify-center rounded-full border-2 border-white bg-[#C5A059] text-white shadow-lg"
        >
          <Maximize2 className="h-3 w-3" />
        </button>
      )}
    </div>
  );
};
