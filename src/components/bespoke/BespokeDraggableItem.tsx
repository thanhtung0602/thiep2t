import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowDownToLine,
  ArrowUpToLine,
  EyeOff,
  Maximize2,
  Minimize2,
  Minus,
  Move,
  Plus,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { SubElementOverride } from '../../types/wedding';

export interface BespokeLayerControls {
  enabled: boolean;
  selectedSlotId: string | null;
  overrides: Record<string, SubElementOverride>;
  onSelect: (slotId: string | null) => void;
  onUpdate: (slotId: string, patch: Partial<SubElementOverride>) => void;
  onReset: (slotId: string) => void;
}

interface BespokeDraggableItemProps {
  slotId: string;
  label: string;
  baseZIndex?: number;
  baseRotateDeg?: number;
  baseFlipX?: boolean;
  isPhoto?: boolean;
  controls?: BespokeLayerControls;
  className?: string;
  style?: React.CSSProperties;
  children: React.ReactNode;
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Interactive layer wrapper for Bespoke Retail Wedding Templates (T2T-019 & T2T-020).
 * Allows users in Studio to freely drag any photo, flower bouquet, polaroid, oval tag,
 * vinyl disc, or card in X/Y, scale, rotate, adjust photo fit, AND layer above/below
 * ("Nổi lên" / "Chìm xuống") any sibling element via real z-index control.
 */
export const BespokeDraggableItem: React.FC<BespokeDraggableItemProps> = ({
  slotId,
  label,
  baseZIndex = 20,
  baseRotateDeg = 0,
  baseFlipX = false,
  isPhoto = false,
  controls,
  className = '',
  style,
  children,
}) => {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const activeDragCleanupRef = useRef<(() => void) | null>(null);
  const [dragging, setDragging] = useState(false);
  const [liveOffset, setLiveOffset] = useState<{ x: number; y: number } | null>(null);

  const override = controls?.overrides?.[slotId];
  const isInteractive = Boolean(controls?.enabled);
  const isSelected = isInteractive && controls?.selectedSlotId === slotId;

  useEffect(() => {
    if (!isInteractive) {
      activeDragCleanupRef.current?.();
      setDragging(false);
      setLiveOffset(null);
    }
  }, [isInteractive]);

  useEffect(() => {
    return () => {
      activeDragCleanupRef.current?.();
    };
  }, []);

  if (override?.hidden) {
    return null;
  }

  const offsetX = liveOffset ? liveOffset.x : override?.offsetX || 0;
  const offsetY = liveOffset ? liveOffset.y : override?.offsetY || 0;
  const scale = typeof override?.scale === 'number' ? clamp(override.scale, 0.45, 2.2) : 1;
  const deltaRot = typeof override?.rotation === 'number' ? override.rotation : 0;
  const totalRot = baseRotateDeg + deltaRot;
  const resolvedZ =
    typeof override?.zIndex === 'number' ? clamp(override.zIndex, -10, 90) : baseZIndex;

  const hasCustomTransform =
    offsetX !== 0 || offsetY !== 0 || scale !== 1 || totalRot !== 0 || baseFlipX;

  const transformParts: string[] = [];
  if (offsetX !== 0 || offsetY !== 0) {
    transformParts.push(`translate3d(${offsetX}px, ${offsetY}px, 0)`);
  }
  if (totalRot !== 0) {
    transformParts.push(`rotate(${totalRot}deg)`);
  }
  if (scale !== 1 || baseFlipX) {
    transformParts.push(`scale(${baseFlipX ? -scale : scale}, ${scale})`);
  }

  const startDrag = (e: React.PointerEvent) => {
    if (!isInteractive || !controls) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    e.stopPropagation();
    e.preventDefault();

    controls.onSelect(slotId);
    const startX = e.clientX;
    const startY = e.clientY;
    const initX = override?.offsetX || 0;
    const initY = override?.offsetY || 0;

    setDragging(true);
    let curX = initX;
    let curY = initY;

    const handleMove = (mv: PointerEvent) => {
      curX = Math.round(clamp(initX + (mv.clientX - startX), -220, 220));
      curY = Math.round(clamp(initY + (mv.clientY - startY), -320, 320));
      setLiveOffset({ x: curX, y: curY });
    };

    const cleanup = () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleUp);
      window.removeEventListener('blur', handleUp);
      activeDragCleanupRef.current = null;
    };

    const handleUp = () => {
      cleanup();
      setDragging(false);
      setLiveOffset(null);
      if (curX !== initX || curY !== initY) {
        controls.onUpdate(slotId, { offsetX: curX, offsetY: curY });
      }
    };

    activeDragCleanupRef.current = cleanup;
    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    window.addEventListener('pointercancel', handleUp);
    window.addEventListener('blur', handleUp);
  };

  const handleSelectClick = (e: React.MouseEvent) => {
    if (!isInteractive || !controls) return;
    e.stopPropagation();
    controls.onSelect(slotId);
  };

  const bumpLayer = (delta: number) => {
    if (!controls) return;
    const nextZ = clamp(resolvedZ + delta, -5, 85);
    controls.onUpdate(slotId, { zIndex: nextZ });
  };

  const bumpScale = (delta: number) => {
    if (!controls) return;
    const nextScale = Math.round(clamp(scale + delta, 0.5, 2.0) * 100) / 100;
    controls.onUpdate(slotId, { scale: nextScale });
  };

  const bumpRotation = (delta: number) => {
    if (!controls) return;
    controls.onUpdate(slotId, { rotation: Math.round(clamp(deltaRot + delta, -180, 180)) });
  };

  const togglePhotoFit = () => {
    if (!controls) return;
    const nextFit = override?.imageFit === 'contain' ? 'cover' : 'contain';
    controls.onUpdate(slotId, { imageFit: nextFit });
  };

  const hasAnyOverride = Boolean(
    override &&
      (override.offsetX ||
        override.offsetY ||
        (override.scale !== undefined && override.scale !== 1) ||
        override.rotation ||
        override.zIndex !== undefined ||
        override.imageFit ||
        override.imageZoom)
  );

  // Counter-rotate & un-flip the floating chrome toolbar so buttons always stay upright and readable!
  const counterChromeTransform = [
    baseFlipX ? 'scaleX(-1)' : '',
    totalRot !== 0 ? `rotate(${-totalRot}deg)` : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={boxRef}
      data-bespoke-layer={slotId}
      onClick={isInteractive ? handleSelectClick : undefined}
      onPointerDown={isInteractive && isSelected ? startDrag : undefined}
      style={{
        ...style,
        zIndex: dragging ? 88 : resolvedZ,
        transform: hasCustomTransform ? transformParts.join(' ') : style?.transform,
        willChange: dragging ? 'transform' : undefined,
      }}
      className={`${className} ${
        isInteractive
          ? `pointer-events-auto ${
              dragging
                ? 'cursor-grabbing select-none outline-2 outline-solid outline-[#C5A059]'
                : isSelected
                  ? 'cursor-grab select-none outline-2 outline-solid outline-[#C5A059] outline-offset-2'
                  : 'cursor-pointer hover:outline-1 hover:outline-dashed hover:outline-[#C5A059]/85'
            }`
          : ''
      }`}
    >
      {children}

      {/* Floating Compact Layer & Position Control Bar when Selected in Studio */}
      {isSelected && (
        <div
          data-studio-chrome="true"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => e.stopPropagation()}
          style={{
            transform: counterChromeTransform || undefined,
          }}
          className="pointer-events-auto absolute -top-11 left-1/2 z-[95] flex -translate-x-1/2 flex-wrap items-center justify-center gap-1 whitespace-nowrap rounded-full border border-[#E6D5B8]/60 bg-[#1B1917]/95 px-2 py-1 text-[10px] font-semibold text-white shadow-[0_12px_28px_rgba(0,0,0,0.4)] backdrop-blur-md"
        >
          <span className="hidden max-w-[82px] truncate pl-1 pr-0.5 text-[9.5px] font-bold text-[#F3D792] sm:inline">
            {label}
          </span>

          {/* Dedicated Drag Handle */}
          <button
            type="button"
            onPointerDown={startDrag}
            style={{ touchAction: 'none' }}
            title="Giữ và kéo để di chuyển vị trí"
            className="inline-flex h-6 cursor-grab items-center gap-1 rounded-full bg-[#C5A059] px-2 text-[10px] font-bold text-[#141414] active:cursor-grabbing"
          >
            <Move className="h-3 w-3" />
            <span>Kéo</span>
          </button>

          {/* Bring Forward / Nổi lên */}
          <button
            type="button"
            onClick={() => bumpLayer(6)}
            title={`Nổi lên trên các phần tử khác (Lớp hiện tại: ${resolvedZ})`}
            className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-full bg-emerald-500/25 px-2 text-[10px] font-semibold text-emerald-200 hover:bg-emerald-500/45"
          >
            <ArrowUpToLine className="h-3 w-3" />
            <span>Nổi</span>
          </button>

          {/* Send Backward / Chìm xuống */}
          <button
            type="button"
            onClick={() => bumpLayer(-6)}
            title={`Chìm xuống dưới các phần tử khác (Lớp hiện tại: ${resolvedZ})`}
            className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-full bg-sky-500/25 px-2 text-[10px] font-semibold text-sky-200 hover:bg-sky-500/45"
          >
            <ArrowDownToLine className="h-3 w-3" />
            <span>Chìm</span>
          </button>

          {/* Scale - / + */}
          <button
            type="button"
            onClick={() => bumpScale(-0.08)}
            title="Thu nhỏ"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/28"
          >
            <Minus className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={() => bumpScale(0.08)}
            title="Phóng to"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/28"
          >
            <Plus className="h-3 w-3" />
          </button>

          {/* Rotate */}
          <button
            type="button"
            onClick={() => bumpRotation(8)}
            title="Xoay nhẹ +8°"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 hover:bg-white/28"
          >
            <RotateCw className="h-3 w-3" />
          </button>

          {/* Photo Auto-Fit Toggle (Cover vs Contain) */}
          {isPhoto && (
            <button
              type="button"
              onClick={togglePhotoFit}
              title={
                override?.imageFit === 'contain'
                  ? 'Đang hiện đủ ảnh — bấm để lắp đầy khung'
                  : 'Đang lắp đầy khung — bấm để hiện đủ toàn bộ ảnh không cắt'
              }
              className="inline-flex h-6 cursor-pointer items-center gap-0.5 rounded-full bg-amber-500/25 px-2 text-[9.5px] font-semibold text-amber-200 hover:bg-amber-500/45"
            >
              {override?.imageFit === 'contain' ? (
                <>
                  <Maximize2 className="h-2.5 w-2.5" />
                  <span>Đầy khung</span>
                </>
              ) : (
                <>
                  <Minimize2 className="h-2.5 w-2.5" />
                  <span>Đủ ảnh</span>
                </>
              )}
            </button>
          )}

          {/* Reset */}
          {hasAnyOverride && (
            <button
              type="button"
              onClick={() => controls?.onReset(slotId)}
              title="Đưa về vị trí & kích thước mặc định"
              className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-white/15 text-amber-200 hover:bg-white/30"
            >
              <RotateCcw className="h-3 w-3" />
            </button>
          )}

          {/* Hide */}
          <button
            type="button"
            onClick={() => {
              controls?.onUpdate(slotId, { hidden: true });
              controls?.onSelect(null);
            }}
            title="Ẩn phần tử này"
            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full bg-rose-500/30 text-rose-200 hover:bg-rose-500 hover:text-white"
          >
            <EyeOff className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
};
