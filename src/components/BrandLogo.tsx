import React from 'react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#C5A059]/60 bg-[#FAF8F5] shadow-sm transition-transform duration-300 group-hover:scale-105">
        <span className="font-serif text-sm font-semibold tracking-wider text-[#C5A059]">
          2T
        </span>
        <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-[#FAF8F5] bg-[#8B1E24]" />
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-serif text-lg font-semibold tracking-tight text-[#1F1F1F]">
            Thiệp 2T
          </span>
          <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-[#6B645C]">
            Thiệp Cưới Điện Tử
          </span>
        </div>
      )}
    </Link>
  );
};
