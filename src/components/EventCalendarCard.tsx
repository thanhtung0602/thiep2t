import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Cake, CalendarPlus, Heart } from 'lucide-react';
import { CardVisualStyle } from '../utils/cardDesignSystem';
import { useCardScrollRoot } from './CardMotionReveal';
import { ThemeVisualTokens } from './ThemeTokens';
import { getStyleSurfaceClass, StyleCardDecor } from './CardStyleOrnaments';

interface EventCalendarCardProps {
  targetIsoDate: string;
  eventTitle: string;
  venueName: string;
  address: string;
  visualStyle: CardVisualStyle;
  tokens: ThemeVisualTokens;
  isBirthday?: boolean;
  isMobileFrame?: boolean;
}

const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function formatGoogleCalendarDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export const EventCalendarCard: React.FC<EventCalendarCardProps> = ({
  targetIsoDate,
  eventTitle,
  venueName,
  address,
  visualStyle,
  tokens,
  isBirthday = false,
  isMobileFrame = false,
}) => {
  const calendarInfo = useMemo(() => {
    const parsed = new Date(targetIsoDate);
    const valid = !Number.isNaN(parsed.getTime()) ? parsed : new Date('2027-02-14T11:30:00+07:00');
    const year = valid.getFullYear();
    const monthIndex = valid.getMonth(); // 0..11
    const dayOfMonth = valid.getDate();

    const firstDayJs = new Date(year, monthIndex, 1).getDay(); // 0=Sun..6=Sat
    const leadingBlanks = firstDayJs === 0 ? 6 : firstDayJs - 1; // Monday-first calendar
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    const cells: (number | null)[] = [
      ...Array.from({ length: leadingBlanks }, () => null),
      ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
    ];

    const endDate = new Date(valid.getTime() + 3 * 60 * 60 * 1000);
    const gcalUrl =
      `https://calendar.google.com/calendar/render?action=TEMPLATE` +
      `&text=${encodeURIComponent(eventTitle)}` +
      `&dates=${formatGoogleCalendarDate(valid)}/${formatGoogleCalendarDate(endDate)}` +
      `&location=${encodeURIComponent(`${venueName}, ${address}`)}`;

    return {
      year,
      monthLabel: `Tháng ${String(monthIndex + 1).padStart(2, '0')} • ${year}`,
      dayOfMonth,
      cells,
      gcalUrl,
    };
  }, [targetIsoDate, eventTitle, venueName, address]);

  const surfaceClass = getStyleSurfaceClass(visualStyle, tokens);
  const isDarkSurface =
    visualStyle === 'genz-y2k' ||
    ((visualStyle === 'gala-cinema' || visualStyle === 'birthday-luxury') && tokens.isDark);

  const scrollRoot = useCardScrollRoot();

  return (
    <motion.div
      initial={{ opacity: 0, y: 24, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: false, root: scrollRoot, amount: 0.14 }}
      transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
      className={`relative mx-auto mt-5 max-w-md overflow-hidden ${surfaceClass} ${
        isMobileFrame ? 'p-4' : 'p-5 sm:p-6'
      } text-center`}
    >
      <StyleCardDecor visualStyle={visualStyle} variant="family" />

      <div className="relative z-10">
        <p
          className={`text-[10px] font-bold uppercase tracking-[0.28em] ${
            visualStyle === 'genz-y2k' ? 'text-[#22D3EE]' : tokens.accentText
          }`}
        >
          {isBirthday ? 'Save The Birthday' : 'Save The Date'}
        </p>
        <h3
          className={`mt-1 font-serif text-xl font-semibold ${
            isDarkSurface ? 'text-white' : tokens.headingColor
          }`}
        >
          {calendarInfo.monthLabel}
        </h3>

        {/* Weekday Headers */}
        <div
          className={`mt-4 grid grid-cols-7 gap-1 border-b pb-2 text-[10px] font-bold uppercase ${
            isDarkSurface
              ? 'border-white/15 text-white/60'
              : 'border-[#E6DDD3] text-[#8A8075]'
          }`}
        >
          {WEEKDAYS_VI.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        {/* Day Cells */}
        <div className="mt-2.5 grid grid-cols-7 gap-y-1.5 text-xs">
          {calendarInfo.cells.map((day, idx) => {
            if (day === null) {
              return <span key={`blank-${idx}`} />;
            }
            const isBigDay = day === calendarInfo.dayOfMonth;
            if (isBigDay) {
              return (
                <div key={`day-${day}`} className="relative flex items-center justify-center">
                  <motion.div
                    animate={{ scale: [1, 1.12, 1] }}
                    transition={{ duration: 1.9, repeat: Infinity, ease: 'easeInOut' }}
                    className={`relative flex h-8 w-8 items-center justify-center rounded-full font-bold text-white shadow-md ${
                      visualStyle === 'genz-y2k'
                        ? 'bg-gradient-to-tr from-[#FF3D9A] to-[#22D3EE]'
                        : visualStyle === 'imperial-royal'
                          ? 'bg-[#8B1E24] ring-2 ring-[#E2C275]'
                          : isBirthday
                            ? 'bg-gradient-to-tr from-[#EC4899] to-[#F59E0B]'
                            : 'bg-[#C5A059] ring-2 ring-[#E8CFA0]/60'
                    }`}
                  >
                    <span>{day}</span>
                    <span className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-white text-[#E11D48] shadow">
                      {isBirthday ? (
                        <Cake className="h-2.5 w-2.5" />
                      ) : (
                        <Heart className="h-2 w-2 fill-current" />
                      )}
                    </span>
                  </motion.div>
                </div>
              );
            }
            return (
              <span
                key={`day-${day}`}
                className={`flex h-8 items-center justify-center font-medium ${
                  isDarkSurface ? 'text-white/80' : 'text-[#4A443D]'
                }`}
              >
                {day}
              </span>
            );
          })}
        </div>

        <a
          href={calendarInfo.gcalUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`mt-5 inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[11px] font-semibold transition ${
            visualStyle === 'genz-y2k'
              ? 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE] hover:bg-[#22D3EE]/25'
              : isDarkSurface
                ? 'border-[#E2C275]/60 bg-white/10 text-[#F5DFA9] hover:bg-white/20'
                : 'border-[#C5A059]/60 bg-[#FAF8F5] text-[#8F6E2C] hover:bg-[#F3ECE7]'
          }`}
        >
          <CalendarPlus className="h-3.5 w-3.5" />
          <span>Lưu ngày vào Google Calendar</span>
        </a>
      </div>
    </motion.div>
  );
};
