import React from 'react';
import { Heart } from 'lucide-react';
import { Link } from 'react-router-dom';

interface BrandLogoProps {
  compact?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({ compact = false }) => {
  return (
    <Link to="/" className="group inline-flex items-center gap-2.5">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-full border border-[#D8BE84] bg-white shadow-[0_4px_14px_rgba(197,160,89,0.2)] ring-2 ring-[#FBF6EC] transition-transform duration-300 group-hover:scale-105">
        <span className="font-serif text-sm font-semibold tracking-wider text-[#B68D40]">
          2T
        </span>
        <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border border-white bg-[#F4D5DC] text-[#B84A62]">
          <Heart className="h-2 w-2 fill-current" />
        </span>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="font-serif text-lg font-semibold tracking-tight text-[#2C2420]">
            Thiệp 2T
          </span>
          <span className="mt-0.5 text-[9.5px] font-semibold uppercase tracking-[0.22em] text-[#B08D4B]">
            Bridal Wedding Atelier
          </span>
        </div>
      )}
    </Link>
  );
};
