import React, { useState } from 'react';
import { SubElementOverride } from '../types/wedding';

export interface SelectedSubElementMeta {
  slotId: string;
  label: string;
  defaultText?: string;
  editableText?: boolean;
}

export interface SubElementControls {
  enabled: boolean;
  selectedSlotId: string | null;
  overrides: Record<string, SubElementOverride>;
  onSelect: (meta: SelectedSubElementMeta | null) => void;
  onUpdate: (slotId: string, patch: Partial<SubElementOverride>) => void;
  onReset: (slotId: string) => void;
}

interface EditableSlotProps {
  slotId: string;
  label: string;
  defaultText?: string;
  editableText?: boolean;
  controls?: SubElementControls;
  className?: string;
  inline?: boolean;
  children:
    | React.ReactNode
    | ((resolved: {
        text: string;
        color?: string;
        bgColor?: string;
      }) => React.ReactNode);
}

export const EditableSlot: React.FC<EditableSlotProps> = ({
  slotId,
  label,
  defaultText = '',
  editableText = false,
  controls,
  className = '',
  inline = true,
  children,
}) => {
  const [dragging, setDragging] = useState(false);

  const override = controls?.overrides?.[slotId];
  const isHidden = Boolean(override?.hidden);
  const isEnabled = Boolean(controls?.enabled);
  const isSelected = isEnabled && controls?.selectedSlotId === slotId;

  if (isHidden) {
    return null;
  }

  const offsetX = override?.offsetX || 0;
  const offsetY = override?.offsetY || 0;
  const scale = override?.scale ?? 1;
  const rotation = override?.rotation || 0;
  const resolvedText =
    override?.text !== undefined && override.text !== '' ? override.text : defaultText;
  const hasTransform = offsetX !== 0 || offsetY !== 0 || scale !== 1 || rotation !== 0;

  const renderedChildren =
    typeof children === 'function'
      ? children({
          text: resolvedText,
          color: override?.color,
          bgColor: override?.bgColor,
        })
      : children;

  const handlePointerDown = (e: React.PointerEvent) => {
    if (!isEnabled || !controls) return;
    e.stopPropagation();

    controls.onSelect({ slotId, label, defaultText, editableText });

    const startX = e.clientX;
    const startY = e.clientY;
    const baseOffsetX = offsetX;
    const baseOffsetY = offsetY;
    let moved = false;

    const preventTouchScroll = (te: TouchEvent) => {
      if (te.cancelable) te.preventDefault();
    };

    const handleMove = (mv: PointerEvent) => {
      const dx = mv.clientX - startX;
      const dy = mv.clientY - startY;
      if (!moved && Math.hypot(dx, dy) < 3) return;
      if (!moved) {
        moved = true;
        setDragging(true);
      }
      const nextX = Math.max(-180, Math.min(180, Math.round(baseOffsetX + dx)));
      const nextY = Math.max(-180, Math.min(180, Math.round(baseOffsetY + dy)));
      controls.onUpdate(slotId, { offsetX: nextX, offsetY: nextY });
    };

    const handleEnd = () => {
      setDragging(false);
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

  const transformStyle: React.CSSProperties = {
    ...(hasTransform
      ? {
          transform: `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale}) rotate(${rotation}deg)`,
        }
      : {}),
    ...(isEnabled ? { touchAction: 'none' } : {}),
  };

  return (
    <div
      data-editable-slot={slotId}
      onPointerDown={isEnabled ? handlePointerDown : undefined}
      onClick={isEnabled ? (e) => e.stopPropagation() : undefined}
      style={transformStyle}
      className={`${inline ? 'inline-block' : 'block'} relative ${
        isEnabled
          ? `pointer-events-auto cursor-grab select-none active:cursor-grabbing ${
              isSelected
                ? 'z-40 rounded-xl ring-2 ring-[#C5A059] ring-offset-2 ring-offset-transparent'
                : 'rounded-xl hover:ring-1 hover:ring-dashed hover:ring-[#E8CFA0]'
            }`
          : ''
      } ${dragging ? 'z-50' : ''} ${className}`}
    >
      {renderedChildren}
    </div>
  );
};
