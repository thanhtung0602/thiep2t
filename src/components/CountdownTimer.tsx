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

  const editorialSerif = {
    fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
  } as const;

  // Variant 2: Delicate Editorial Rings (Modern Luxury, Zero Dashed Clutter)
  if (variant === 'circular-rings') {
    return (
      <div className={`mx-auto grid max-w-md grid-cols-4 ${compact ? 'gap-2' : 'gap-2.5 sm:gap-4'}`}>
        {items.map((item, idx) => (
          <div
            key={item.label}
            style={{ '--cd-delay': `${idx * 0.24}s` } as React.CSSProperties}
            className="thiep-countdown-bob relative mx-auto flex aspect-square w-full max-w-[80px] flex-col items-center justify-center rounded-full border border-current/20 bg-white/[0.06]"
          >
            <span
              key={idx === 3 ? item.value : undefined}
              style={editorialSerif}
              className={`${idx === 3 ? 'thiep-tick-pop' : ''} font-medium tabular-nums leading-none ${tokens.headingColor} ${
                compact ? 'text-xl' : 'text-xl sm:text-3xl'
              }`}
            >
              {String(item.value).padStart(2, '0')}
            </span>
            <span className={`mt-1 text-[8px] font-semibold uppercase tracking-[0.2em] ${tokens.mutedColor}`}>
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
      <div className="mx-auto grid max-w-md grid-cols-4 divide-x divide-current/15 py-2">
        {items.map((item, idx) => (
          <div
            key={item.label}
            style={{ '--cd-delay': `${idx * 0.22}s` } as React.CSSProperties}
            className="thiep-countdown-bob flex flex-col items-center justify-center px-1"
          >
            <span
              key={idx === 3 ? item.value : undefined}
              style={editorialSerif}
              className={`${idx === 3 ? 'thiep-tick-pop' : ''} font-light tabular-nums leading-none ${tokens.headingColor} ${
                compact ? 'text-2xl' : 'text-3xl sm:text-[2.6rem]'
              }`}
            >
              {String(item.value).padStart(2, '0')}
            </span>
            <span className={`mt-1.5 text-[8.5px] font-semibold uppercase tracking-[0.24em] ${tokens.mutedColor}`}>
              {item.label}
            </span>
          </div>
        ))}
      </div>
    );
  }

  // Variant 4: Refined Editorial Ribbon Strip
  if (variant === 'pill-ribbon') {
    return (
      <div className="thiep-countdown-bob relative mx-auto inline-flex flex-wrap items-center justify-center gap-3 rounded-full border border-current/18 px-5 py-2.5 sm:gap-4 sm:px-7">
        {items.map((item, idx) => (
          <React.Fragment key={item.label}>
            <div className="relative z-10 flex items-baseline gap-1.5">
              <span
                key={idx === 3 ? item.value : undefined}
                style={editorialSerif}
                className={`${idx === 3 ? 'thiep-tick-pop' : ''} font-medium tabular-nums ${tokens.headingColor} ${compact ? 'text-xl' : 'text-2xl sm:text-3xl'}`}
              >
                {String(item.value).padStart(2, '0')}
              </span>
              <span className={`text-[8.5px] font-semibold uppercase tracking-[0.18em] ${tokens.mutedColor}`}>
                {item.label}
              </span>
            </div>
            {idx < items.length - 1 && (
              <span className={`thiep-emblem-pulse relative z-10 h-1 w-1 rotate-45 bg-current opacity-40 ${tokens.accentText}`} />
            )}
          </React.Fragment>
        ))}
      </div>
    );
  }

  // Variant 1: Luxury Editorial Numerals (Default — Clean, Modern, Frameless Rhythm)
  return (
    <div className={`mx-auto grid max-w-md grid-cols-4 ${compact ? 'gap-2' : 'gap-3 sm:gap-5'}`}>
      {items.map((item, idx) => (
        <div
          key={item.label}
          style={{ '--cd-delay': `${idx * 0.24}s` } as React.CSSProperties}
          className="thiep-countdown-bob relative flex min-w-0 flex-col items-center justify-center border-b border-current/15 pb-2.5 pt-1"
        >
          <span
            key={idx === 3 ? item.value : undefined}
            style={editorialSerif}
            className={`${idx === 3 ? 'thiep-tick-pop' : ''} relative z-10 font-light tabular-nums leading-none ${tokens.headingColor} ${
              compact ? 'text-2xl' : 'text-3xl sm:text-[2.5rem]'
            }`}
          >
            {String(item.value).padStart(2, '0')}
          </span>
          <span
            className={`relative z-10 mt-1.5 text-[8.5px] font-semibold uppercase tracking-[0.22em] sm:text-[9.5px] ${tokens.mutedColor}`}
          >
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
};
