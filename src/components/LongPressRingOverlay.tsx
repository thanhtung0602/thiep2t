import React from 'react';
import { createPortal } from 'react-dom';
import { HoldPoint } from '../utils/longPressDrag';

interface LongPressRingOverlayProps {
  position: HoldPoint | null;
  label?: string;
}

export const LongPressRingOverlay: React.FC<LongPressRingOverlayProps> = ({
  position,
  label = 'Giữ để kéo...',
}) => {
  if (!position || typeof document === 'undefined') return null;

  return createPortal(
    <div
      data-studio-chrome="true"
      style={{ left: position.x, top: position.y }}
      className="pointer-events-none fixed z-[120] -translate-x-1/2 -translate-y-1/2"
    >
      <div className="relative flex flex-col items-center">
        <svg className="h-14 w-14 -rotate-90 drop-shadow-lg" viewBox="0 0 48 48">
          <circle
            cx="24"
            cy="24"
            r="20"
            fill="rgba(20,20,20,0.72)"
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
        <span className="mt-1 whitespace-nowrap rounded-full bg-[#1F1F1F]/95 px-2.5 py-0.5 text-[10px] font-semibold text-[#F5DFA9] shadow-lg">
          {label}
        </span>
      </div>
    </div>,
    document.body
  );
};
