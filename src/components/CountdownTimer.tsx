import React, { useEffect, useState } from 'react';
import { ThemeId } from '../types/wedding';
import { CountdownLayoutVariant } from '../utils/templateBodyBlueprints';
import { THEME_TOKENS } from './ThemeTokens';

interface CountdownTimerProps {
  targetIsoDate: string;
  themeId: ThemeId;
  compact?: boolean;
  variant?: CountdownLayoutVariant;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function calculateTimeLeft(targetIsoDate: string): TimeLeft {
  const target = new Date(targetIsoDate).getTime();
  const now = Date.now();

  if (Number.isNaN(target)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: false };
  }

  const diff = target - now;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return { days, hours, minutes, seconds, isPast: false };
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  targetIsoDate,
  themeId,
  compact = false,
  variant = 'luxury-boxes',
}) => {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>(() => calculateTimeLeft(targetIsoDate));
  const tokens = THEME_TOKENS[themeId];

  useEffect(() => {
    setTimeLeft(calculateTimeLeft(targetIsoDate));
    const timer = window.setInterval(() => {
      setTimeLeft(calculateTimeLeft(targetIsoDate));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [targetIsoDate]);

  if (timeLeft.isPast) {
    return (
      <div className="inline-flex items-center rounded-full border border-[#C5A059]/40 bg-[#C5A059]/10 px-5 py-2 text-sm font-medium text-[#8F6E2C]">
        Ngày Trọng Đại Đã Tới — Trân Trọng Chung Vui!
      </div>
    );
  }

  const items = [
    { label: 'Ngày', value: timeLeft.days },
    { label: 'Giờ', value: timeLeft.hours },
    { label: 'Phút', value: timeLeft.minutes },
    { label: 'Giây', value: timeLeft.seconds },
  ];

  // Variant 2: Circular Medallion Rings
  if (variant === 'circular-rings') {
    return (
      <div className={`mx-auto grid max-w-md grid-cols-4 ${compact ? 'gap-2' : 'gap-2.5 sm:gap-4'}`}>
        {items.map((item, idx) => (
          <div
            key={item.label}
            style={{ '--cd-delay': `${idx * 0.24}s` } as React.CSSProperties}
            className={`thiep-countdown-bob relative mx-auto flex aspect-square w-full max-w-[82px] flex-col items-center justify-center overflow-hidden rounded-full border-2 border-dashed ${tokens.cardBorder} ${tokens.cardBg} shadow-sm`}
          >
            <span
              key={idx === 3 ? item.value : undefined}
              className={`${idx === 3 ? 'thiep-tick-pop' : ''} font-serif font-bold tabular-nums leading-none ${tokens.headingColor} ${
                compact ? 'text-lg' : 'text-lg sm:text-2xl'
              }`}
            >
              {String(item.value).padStart(2, '0')}
            </span>
            <span className={`mt-1 text-[8.5px] font-semibold uppercase tracking-widest ${tokens.mutedColor}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  // Variant 3: Minimal Hairline Editorial Dividers
  if (variant === 'minimal-hairline') {
    return (
      <div className={`mx-auto grid max-w-md grid-cols-4 divide-x ${tokens.cardBorder} border-y py-3`}>
        {items.map((item, idx) => (
          <div
            key={item.label}
            style={{ '--cd-delay': `${idx * 0.22}s` } as React.CSSProperties}
            className="thiep-countdown-bob flex flex-col items-center justify-center px-1"
          >
            <span
              key={idx === 3 ? item.value : undefined}
              className={`${idx === 3 ? 'thiep-tick-pop' : ''} font-serif font-light tabular-nums leading-none ${tokens.headingColor} ${
                compact ? 'text-2xl' : 'text-2xl sm:text-4xl'
              }`}
            >
              {String(item.value).padStart(2, '0')}
            </span>
            <span className={`mt-1 text-[9px] font-medium uppercase tracking-[0.22em] ${tokens.mutedColor}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  // Variant 4: Pill Ribbon Capsules
  if (variant === 'pill-ribbon') {
    return (
      <div className={`thiep-countdown-bob relative mx-auto inline-flex flex-wrap items-center justify-center gap-2 overflow-hidden rounded-full border ${tokens.cardBorder} ${tokens.cardBg} px-4 py-2.5 shadow-sm sm:gap-3 sm:px-6`}>
        <span aria-hidden="true" className="thiep-glass-sheen pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/35 to-transparent" />
        {items.map((item, idx) => (
          <React.Fragment key={item.label}>
            <div className="relative z-10 flex items-baseline gap-1">
              <span
                key={idx === 3 ? item.value : undefined}
                className={`${idx === 3 ? 'thiep-tick-pop' : ''} font-serif font-bold tabular-nums ${tokens.headingColor} ${compact ? 'text-lg' : 'text-xl sm:text-2xl'}`}
              >
                {String(item.value).padStart(2, '0')}
              </span>
              <span className={`text-[9px] font-bold uppercase tracking-wider ${tokens.mutedColor}`}>
                {item.label}
              </span>
            </div>
            {idx < items.length - 1 && <span className={`thiep-emblem-pulse relative z-10 text-xs opacity-65 ${tokens.accentText}`}>•</span>}
          </React.Fragment>
        ))}
      </div>
    );
  }

  // Variant 1: Luxury Boxes (Default)
  return (
    <div className={`grid grid-cols-4 ${compact ? 'gap-1.5' : 'gap-2 sm:gap-4'} mx-auto max-w-md`}>
      {items.map((item, idx) => (
        <div
          key={item.label}
          style={{ '--cd-delay': `${idx * 0.24}s` } as React.CSSProperties}
          className={`thiep-countdown-bob relative flex min-w-0 flex-col items-center justify-center overflow-hidden rounded-2xl border ${tokens.cardBorder} ${tokens.cardBg} ${
            compact ? 'px-1.5 py-2.5' : 'px-1.5 py-2.5 sm:px-3 sm:py-4'
          } shadow-sm`}
        >
          <span aria-hidden="true" className="thiep-glass-sheen pointer-events-none absolute inset-y-0 left-0 w-1/2 bg-gradient-to-r from-transparent via-white/30 to-transparent" />
          <span
            key={idx === 3 ? item.value : undefined}
            className={`${idx === 3 ? 'thiep-tick-pop' : ''} relative z-10 font-serif font-semibold tabular-nums ${tokens.headingColor} ${
              compact ? 'text-xl' : 'text-xl sm:text-3xl'
            }`}
          >
            {String(item.value).padStart(2, '0')}
          </span>
          <span
            className={`relative z-10 mt-0.5 text-[9px] font-medium uppercase tracking-wider sm:text-[10px] sm:tracking-widest ${tokens.mutedColor}`}
          >
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
};
