import React from 'react';
import { ChevronsDown, Pause } from 'lucide-react';

export type AutoScrollButtonVariant =
  | 'dark-gold'
  | 'velvet-gold'
  | 'ivory-gold'
  | 'olive'
  | 'delft-blue'
  | 'blush-terracotta';

interface CompactAutoScrollButtonProps {
  isAutoScrolling: boolean;
  onToggle: () => void;
  variant?: AutoScrollButtonVariant;
  className?: string;
}

const VARIANT_CLASSES: Record<
  AutoScrollButtonVariant,
  { active: string; idle: string; dot: string }
> = {
  'dark-gold': {
    active:
      'border-[#E2C275]/80 bg-[#141414]/90 text-[#F5DFA9] shadow-[0_6px_18px_rgba(0,0,0,0.34)]',
    idle:
      'border-white/25 bg-[#141414]/70 text-white/75 shadow-[0_4px_14px_rgba(0,0,0,0.24)] hover:border-[#E2C275]/60 hover:text-[#F5DFA9]',
    dot: 'bg-[#E2C275]',
  },
  'velvet-gold': {
    active:
      'border-[#D4AF6A] bg-[#2D0A14]/92 text-[#F3D89A] shadow-[0_8px_20px_rgba(0,0,0,0.45)]',
    idle:
      'border-[#D4AF6A]/45 bg-[#20060D]/76 text-[#E9D19E]/80 shadow-[0_4px_14px_rgba(0,0,0,0.34)] hover:border-[#D4AF6A] hover:text-[#F3D89A]',
    dot: 'bg-[#F1D69C]',
  },
  'ivory-gold': {
    active:
      'border-[#C5A059] bg-[#24211E]/92 text-[#F5DFA9] shadow-[0_6px_18px_rgba(36,30,24,0.24)]',
    idle:
      'border-[#DFD5C5] bg-white/90 text-[#6B5B45] shadow-[0_4px_14px_rgba(36,30,24,0.12)] hover:border-[#C5A059] hover:text-[#24211E]',
    dot: 'bg-[#E2C275]',
  },
  olive: {
    active:
      'border-[#3E5030] bg-[#3E5030]/94 text-[#FAF6EE] shadow-[0_6px_18px_rgba(46,56,38,0.28)]',
    idle:
      'border-[#D6CCB8] bg-white/90 text-[#3E5030] shadow-[0_4px_14px_rgba(46,56,38,0.14)] hover:border-[#3E5030]',
    dot: 'bg-[#A6C48A]',
  },
  'delft-blue': {
    active:
      'border-[#9EC2E2] bg-[#163344]/94 text-white shadow-[0_6px_18px_rgba(22,51,68,0.3)]',
    idle:
      'border-[#C4D6E6] bg-white/90 text-[#163344] shadow-[0_4px_14px_rgba(22,51,68,0.14)] hover:border-[#4E7BA7]',
    dot: 'bg-[#9EC2E2]',
  },
  'blush-terracotta': {
    active:
      'border-[#B85D43] bg-[#B85D43]/94 text-[#FFFDFB] shadow-[0_6px_18px_rgba(184,93,67,0.3)]',
    idle:
      'border-[#E2CFD5] bg-white/90 text-[#6F4C43] shadow-[0_4px_14px_rgba(42,36,33,0.12)] hover:border-[#B85D43] hover:text-[#B85D43]',
    dot: 'bg-[#FCE3DA]',
  },
};

/**
 * Ultra-compact 36x36 floating circular auto-scroll button shared across all templates.
 * Zero wide text pills blocking wedding photography; clear live pulse dot when active.
 */
export const CompactAutoScrollButton: React.FC<CompactAutoScrollButtonProps> = ({
  isAutoScrolling,
  onToggle,
  variant = 'ivory-gold',
  className = '',
}) => {
  const styles = VARIANT_CLASSES[variant];
  return (
    <button
      type="button"
      data-autoscroll-control="true"
      onClick={onToggle}
      aria-label={isAutoScrolling ? 'Tạm dừng tự động cuộn' : 'Bật tự động cuộn xuống'}
      title={
        isAutoScrolling
          ? 'Đang tự động cuộn — chạm để tạm dừng'
          : 'Bật tự động cuộn xuống'
      }
      className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border backdrop-blur-md transition duration-200 hover:scale-105 active:scale-92 ${
        isAutoScrolling ? styles.active : styles.idle
      } ${className}`}
    >
      {isAutoScrolling ? (
        <Pause className="h-3.5 w-3.5" />
      ) : (
        <ChevronsDown className="h-3.5 w-3.5" />
      )}
      {isAutoScrolling && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -right-0.5 -top-0.5 flex h-2 w-2"
        >
          <span
            className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 ${styles.dot}`}
          />
          <span className={`relative inline-flex h-2 w-2 rounded-full ${styles.dot}`} />
        </span>
      )}
    </button>
  );
};
