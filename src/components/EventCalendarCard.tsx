import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import { Cake, CalendarPlus, ChevronLeft, ChevronRight, Download, Heart } from 'lucide-react';
import { CardVisualStyle } from '../utils/cardDesignSystem';
import { downloadIcsFile } from '../utils/calendarExport';
import { extractYmdHmFromIso } from '../utils/weddingDateSync';
import { BidirectionalRevealBox } from './CardMotionReveal';
import { ThemeVisualTokens } from './ThemeTokens';
import { getStyleSurfaceClass, StyleCardDecor } from './CardStyleOrnaments';

export interface CalendarDateSelection {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
}

interface EventCalendarCardProps {
  targetIsoDate: string;
  eventTitle: string;
  venueName: string;
  address: string;
  visualStyle: CardVisualStyle;
  tokens: ThemeVisualTokens;
  isBirthday?: boolean;
  isMobileFrame?: boolean;
  seamless?: boolean;
  onSelectDate?: (next: CalendarDateSelection) => void;
}

const WEEKDAYS_VI = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];

function formatGoogleCalendarDate(date: Date): string {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}Z$/, 'Z');
}

export const EventCalendarCard: React.FC<EventCalendarCardProps> = React.memo(({
  targetIsoDate,
  eventTitle,
  venueName,
  address,
  visualStyle,
  tokens,
  isBirthday = false,
  isMobileFrame = false,
  seamless = false,
  onSelectDate,
}) => {
  const isEditable = Boolean(onSelectDate);

  const calendarInfo = useMemo(() => {
    const extracted = extractYmdHmFromIso(targetIsoDate, '2027-02-14', '11:30');
    const year = extracted.year;
    const monthIndex = extracted.month - 1; // 0..11
    const dayOfMonth = extracted.day;
    const valid = new Date(`${extracted.ymd}T${extracted.hm}:00+07:00`);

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
      monthIndex,
      monthLabel: `Tháng ${String(monthIndex + 1).padStart(2, '0')} • ${year}`,
      dayOfMonth,
      cells,
      gcalUrl,
    };
  }, [targetIsoDate, eventTitle, venueName, address]);

  const commitDate = (nextYear: number, nextMonth1Based: number, preferredDay: number) => {
    if (!onSelectDate) return;
    const clampedYear = Math.max(2024, Math.min(2038, nextYear));
    const clampedMonth = Math.max(1, Math.min(12, nextMonth1Based));
    const maxDay = new Date(clampedYear, clampedMonth, 0).getDate();
    const clampedDay = Math.max(1, Math.min(maxDay, preferredDay));
    onSelectDate({ year: clampedYear, month: clampedMonth, day: clampedDay });
  };

  const shiftMonth = (delta: number) => {
    let nextMonth = calendarInfo.monthIndex + 1 + delta;
    let nextYear = calendarInfo.year;
    if (nextMonth < 1) {
      nextMonth = 12;
      nextYear -= 1;
    } else if (nextMonth > 12) {
      nextMonth = 1;
      nextYear += 1;
    }
    commitDate(nextYear, nextMonth, calendarInfo.dayOfMonth);
  };

  const yearOptions = useMemo(() => {
    const start = Math.min(2025, calendarInfo.year - 1);
    const end = Math.max(2035, calendarInfo.year + 4);
    return Array.from({ length: end - start + 1 }, (_, i) => start + i);
  }, [calendarInfo.year]);

  const surfaceClass = seamless
    ? 'border-0 bg-transparent shadow-none'
    : getStyleSurfaceClass(visualStyle, tokens, true);
  const isDarkSurface =
    visualStyle === 'genz-y2k' ||
    ((visualStyle === 'gala-cinema' || visualStyle === 'birthday-luxury') && tokens.isDark);

  return (
    <BidirectionalRevealBox
      yOffset={24}
      scaleFrom={0.97}
      duration={0.95}
      className="mx-auto mt-5 max-w-md"
    >
      <div
        className={`relative overflow-hidden ${surfaceClass} ${
          isMobileFrame ? 'p-3' : 'p-4 sm:p-5'
        } text-center`}
      >
      {!seamless && <StyleCardDecor visualStyle={visualStyle} variant="family" />}

      <div className="relative z-10">
        <p
          className={`text-[10px] font-bold uppercase tracking-[0.28em] ${
            visualStyle === 'genz-y2k' ? 'text-[#22D3EE]' : tokens.accentText
          }`}
        >
          {isBirthday ? 'Save The Birthday' : 'Save The Date'}
        </p>
        {isEditable ? (
          <div
            data-studio-ignore="true"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => e.stopPropagation()}
            className="mt-1.5 flex flex-col items-center gap-1"
          >
            <div className="flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                title="Tháng trước"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition ${
                  isDarkSurface
                    ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                    : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#4A443D] hover:border-[#C5A059] hover:text-[#1F1F1F]'
                }`}
              >
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>

              <div className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#C5A059]/70 px-2.5 py-0.5">
                <select
                  aria-label="Chọn tháng"
                  value={calendarInfo.monthIndex + 1}
                  onChange={(e) =>
                    commitDate(calendarInfo.year, Number(e.target.value), calendarInfo.dayOfMonth)
                  }
                  className={`cursor-pointer bg-transparent font-serif text-base font-semibold outline-none sm:text-lg ${
                    isDarkSurface ? 'text-white' : tokens.headingColor
                  }`}
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map((m) => (
                    <option key={m} value={m} className="bg-white text-[#1F1F1F]">
                      Tháng {String(m).padStart(2, '0')}
                    </option>
                  ))}
                </select>
                <span className={isDarkSurface ? 'text-white/60' : 'text-[#8A8075]'}>•</span>
                <select
                  aria-label="Chọn năm"
                  value={calendarInfo.year}
                  onChange={(e) =>
                    commitDate(Number(e.target.value), calendarInfo.monthIndex + 1, calendarInfo.dayOfMonth)
                  }
                  className={`cursor-pointer bg-transparent font-serif text-base font-semibold outline-none sm:text-lg ${
                    isDarkSurface ? 'text-white' : tokens.headingColor
                  }`}
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y} className="bg-white text-[#1F1F1F]">
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => shiftMonth(1)}
                title="Tháng sau"
                className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border transition ${
                  isDarkSurface
                    ? 'border-white/25 bg-white/10 text-white hover:bg-white/20'
                    : 'border-[#E6DDD3] bg-[#FAF8F5] text-[#4A443D] hover:border-[#C5A059] hover:text-[#1F1F1F]'
                }`}
              >
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
            <span
              className={`text-[10px] font-medium ${
                isDarkSurface ? 'text-cyan-200/80' : 'text-[#9A7432]'
              }`}
            >
              Chạm trực tiếp tháng/năm hoặc ngày bên dưới để đổi lịch
            </span>
          </div>
        ) : (
          <h3
            className={`mt-1 font-serif text-xl font-semibold ${
              isDarkSurface ? 'text-white' : tokens.headingColor
            }`}
          >
            {calendarInfo.monthLabel}
          </h3>
        )}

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
        <div
          data-studio-ignore={isEditable ? 'true' : undefined}
          onPointerDown={isEditable ? (e) => e.stopPropagation() : undefined}
          onClick={isEditable ? (e) => e.stopPropagation() : undefined}
          className="mt-2.5 grid grid-cols-7 gap-y-1.5 text-xs"
        >
          {calendarInfo.cells.map((day, idx) => {
            if (day === null) {
              return <span key={`blank-${idx}`} />;
            }
            const isBigDay = day === calendarInfo.dayOfMonth;
            if (isBigDay) {
              return (
                <div key={`day-${day}`} className="relative flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className={`thiep-aura-ring pointer-events-none absolute h-8 w-8 rounded-full border-2 ${
                      visualStyle === 'genz-y2k'
                        ? 'border-[#FF3D9A]'
                        : visualStyle === 'imperial-royal'
                          ? 'border-[#E2C275]'
                          : 'border-[#C5A059]'
                    }`}
                  />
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
            if (isEditable) {
              return (
                <button
                  key={`day-${day}`}
                  type="button"
                  onClick={() => commitDate(calendarInfo.year, calendarInfo.monthIndex + 1, day)}
                  title={`Chọn ngày ${day}/${calendarInfo.monthIndex + 1}/${calendarInfo.year}`}
                  className={`mx-auto flex h-8 w-8 cursor-pointer items-center justify-center rounded-full font-medium transition ${
                    isDarkSurface
                      ? 'text-white/85 hover:bg-white/20 hover:text-white'
                      : 'text-[#4A443D] hover:bg-[#C5A059]/20 hover:text-[#1F1F1F]'
                  }`}
                >
                  {day}
                </button>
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

        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          <a
            href={calendarInfo.gcalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
              visualStyle === 'genz-y2k'
                ? 'border-[#22D3EE]/60 bg-[#22D3EE]/15 text-[#22D3EE] hover:bg-[#22D3EE]/25'
                : isDarkSurface
                  ? 'border-[#E2C275]/60 bg-white/10 text-[#F5DFA9] hover:bg-white/20'
                  : 'border-[#C5A059]/60 bg-[#FAF8F5] text-[#8F6E2C] hover:bg-[#F3ECE7]'
            }`}
          >
            <CalendarPlus className="h-3.5 w-3.5" />
            <span>Google Calendar</span>
          </a>
          <button
            type="button"
            onClick={() =>
              downloadIcsFile(
                {
                  title: eventTitle,
                  targetIsoDate,
                  venueName,
                  address,
                },
                'ngay-trong-dai'
              )
            }
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold transition active:scale-95 ${
              visualStyle === 'genz-y2k'
                ? 'border-[#FF3D9A]/60 bg-[#FF3D9A]/15 text-[#FBCFE8] hover:bg-[#FF3D9A]/25'
                : isDarkSurface
                  ? 'border-[#E2C275]/60 bg-white/10 text-[#F5DFA9] hover:bg-white/20'
                  : 'border-[#C5A059]/60 bg-[#FAF8F5] text-[#8F6E2C] hover:bg-[#F3ECE7]'
            }`}
          >
            <Download className="h-3.5 w-3.5" />
            <span>Tải lịch (.ics)</span>
          </button>
        </div>
      </div>
      </div>
    </BidirectionalRevealBox>
  );
});
