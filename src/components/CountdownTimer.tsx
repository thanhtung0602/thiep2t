import React, { useEffect, useState } from 'react';
import { ThemeId } from '../types/wedding';
import { THEME_TOKENS } from './ThemeTokens';

interface CountdownTimerProps {
  targetIsoDate: string;
  themeId: ThemeId;
  compact?: boolean;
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

  return (
    <div className={`grid grid-cols-4 ${compact ? 'gap-2' : 'gap-3 sm:gap-4'} mx-auto max-w-md`}>
      {items.map((item) => (
        <div
          key={item.label}
          className={`flex flex-col items-center justify-center rounded-2xl border ${tokens.cardBorder} ${tokens.cardBg} ${
            compact ? 'px-2 py-2.5' : 'px-3 py-3.5 sm:py-4'
          } shadow-sm`}
        >
          <span
            className={`font-serif font-semibold tabular-nums ${tokens.headingColor} ${
              compact ? 'text-xl' : 'text-2xl sm:text-3xl'
            }`}
          >
            {String(item.value).padStart(2, '0')}
          </span>
          <span
            className={`mt-0.5 text-[10px] font-medium uppercase tracking-widest ${tokens.mutedColor}`}
          >
            {item.label}
          </span>
        </div>
      ))}
    </div>
  );
};
