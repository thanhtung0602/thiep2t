import { WeddingEvent } from '../types/wedding';
import { formatLunarFromYmd } from './vietnameseLunar';

export const VI_WEEKDAYS_TITLE = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
] as const;

export const VI_WEEKDAYS_UPPER = [
  'CHỦ NHẬT',
  'THỨ HAI',
  'THỨ BA',
  'THỨ TƯ',
  'THỨ NĂM',
  'THỨ SÁU',
  'THỨ BẢY',
] as const;

export interface ParsedWeddingDateTime {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
  hour: number; // 0..23
  minute: number; // 0..59
  ymd: string; // YYYY-MM-DD
  hm: string; // HH:mm
  weekdayIndex: number; // 0=Sun..6=Sat
  weekdayTitle: string; // "Thứ Bảy"
  weekdayUpper: string; // "THỨ BẢY"
}

function extractPartsInVietnamTz(date: Date): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
} | null {
  if (Number.isNaN(date.getTime())) return null;
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: 'Asia/Ho_Chi_Minh',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    }).formatToParts(date);
    const getNum = (type: Intl.DateTimeFormatPartTypes) =>
      Number(parts.find((p) => p.type === type)?.value);
    const year = getNum('year');
    const month = getNum('month');
    const day = getNum('day');
    const hour = getNum('hour');
    const minute = getNum('minute');
    if (
      Number.isFinite(year) &&
      Number.isFinite(month) &&
      Number.isFinite(day) &&
      Number.isFinite(hour) &&
      Number.isFinite(minute)
    ) {
      return { year, month, day, hour: hour === 24 ? 0 : hour, minute };
    }
  } catch {
    // Fallback to UTC+7 offset arithmetic if Intl timeZone is unavailable
    const vnDate = new Date(date.getTime() + 7 * 60 * 60 * 1000);
    return {
      year: vnDate.getUTCFullYear(),
      month: vnDate.getUTCMonth() + 1,
      day: vnDate.getUTCDate(),
      hour: vnDate.getUTCHours(),
      minute: vnDate.getUTCMinutes(),
    };
  }
  return null;
}

/**
 * Timezone-safe extractor for YYYY-MM-DD and HH:mm from ISO strings like
 * "2026-10-24T16:30:00+07:00" or UTC "2026-10-24T18:00:00.000Z" (converted to Asia/Ho_Chi_Minh).
 */
export function extractYmdHmFromIso(
  iso?: string | null,
  fallbackYmd = '2026-10-24',
  fallbackHm = '16:30'
): ParsedWeddingDateTime {
  const raw = (iso || '').trim();
  const tzMatch = raw.match(/(Z|[+-]\d{2}:?\d{2})$/i);
  const tzToken = tzMatch ? tzMatch[1].toUpperCase() : '';
  const hasNonVnOffset = Boolean(tzToken && tzToken !== '+07:00' && tzToken !== '+0700');
  const m = raw.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);

  let year: number;
  let month: number;
  let day: number;
  let hour: number;
  let minute: number;

  if (hasNonVnOffset) {
    const parsed = new Date(raw);
    const vnParts = extractPartsInVietnamTz(parsed);
    if (vnParts) {
      year = vnParts.year;
      month = vnParts.month;
      day = vnParts.day;
      hour = vnParts.hour;
      minute = vnParts.minute;
    } else {
      const [fy, fm, fd] = fallbackYmd.split('-').map(Number);
      const [fh, fmin] = fallbackHm.split(':').map(Number);
      year = fy || 2026;
      month = fm || 10;
      day = fd || 24;
      hour = Number.isFinite(fh) ? fh : 16;
      minute = Number.isFinite(fmin) ? fmin : 30;
    }
  } else if (m) {
    year = Number(m[1]);
    month = Number(m[2]);
    day = Number(m[3]);
    hour = m[4] !== undefined ? Number(m[4]) : Number(fallbackHm.slice(0, 2)) || 16;
    minute = m[5] !== undefined ? Number(m[5]) : Number(fallbackHm.slice(3, 5)) || 30;
  } else {
    const parsed = raw ? new Date(raw) : null;
    const vnParts = parsed ? extractPartsInVietnamTz(parsed) : null;
    if (vnParts) {
      year = vnParts.year;
      month = vnParts.month;
      day = vnParts.day;
      hour = vnParts.hour;
      minute = vnParts.minute;
    } else {
      const [fy, fm, fd] = fallbackYmd.split('-').map(Number);
      const [fh, fmin] = fallbackHm.split(':').map(Number);
      year = fy || 2026;
      month = fm || 10;
      day = fd || 24;
      hour = Number.isFinite(fh) ? fh : 16;
      minute = Number.isFinite(fmin) ? fmin : 30;
    }
  }

  if (!Number.isFinite(year) || year < 1900 || year > 2199) {
    year = Number(fallbackYmd.slice(0, 4)) || 2026;
  }
  month = Math.max(1, Math.min(12, month || 1));
  const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  day = Math.max(1, Math.min(maxDay, day || 1));
  hour = Math.max(0, Math.min(23, Number.isFinite(hour) ? hour : 0));
  minute = Math.max(0, Math.min(59, Number.isFinite(minute) ? minute : 0));

  const weekdayIndex = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  const ymd = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const hm = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;

  return {
    year,
    month,
    day,
    hour,
    minute,
    ymd,
    hm,
    weekdayIndex,
    weekdayTitle: VI_WEEKDAYS_TITLE[weekdayIndex] || 'Chủ Nhật',
    weekdayUpper: VI_WEEKDAYS_UPPER[weekdayIndex] || 'CHỦ NHẬT',
  };
}

/**
 * Parses Vietnamese date text in flexible formats:
 * - "Thứ Bảy, 24 Tháng 10, 2026"
 * - "24 THÁNG 10, 2026"
 * - "24/10/2026", "24.10.2026", "24-10-2026"
 * - "2026-10-24"
 */
export function parseVietnameseDateToYmd(text?: string | null): string | null {
  const raw = (text || '').trim();
  if (!raw) return null;

  const isoMatch = raw.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]);
    const day = Number(isoMatch[3]);
    if (year >= 2000 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    }
  }

  const m1 = raw.match(/(\d{1,2})\s*tháng\s*(\d{1,2})[,\s/.-]+(\d{4})/i);
  const m2 = m1 ? null : raw.match(/(\d{1,2})\s*[/.-]\s*(\d{1,2})\s*[/.-]\s*(\d{4})/);
  const m = m1 || m2;
  if (!m) return null;

  const day = Number(m[1]);
  const month = Number(m[2]);
  const year = Number(m[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31 || year < 2000 || year > 2100) {
    return null;
  }
  const maxDay = new Date(year, month, 0).getDate();
  const safeDay = Math.min(day, maxDay);
  return `${year}-${String(month).padStart(2, '0')}-${String(safeDay).padStart(2, '0')}`;
}

/**
 * Parses Vietnamese time text in flexible formats:
 * - "16:30", "16h30", "16H30", "16 giờ 30", "16 giờ 30 phút"
 * - "18h", "18H", "18 giờ", "VÀO LÚC 15:30"
 */
export function parseVietnameseTimeToHm(text?: string | null): string | null {
  const raw = (text || '').trim();
  if (!raw) return null;

  const withMinutes = raw.match(/(\d{1,2})\s*(?::|h|giờ)\s*(\d{2})/i);
  if (withMinutes) {
    const hh = Number(withMinutes[1]);
    const mm = Number(withMinutes[2]);
    if (hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59) {
      return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}`;
    }
  }

  const hourOnly = raw.match(/(\d{1,2})\s*(?:h|giờ)\b/i);
  if (hourOnly) {
    const hh = Number(hourOnly[1]);
    if (hh >= 0 && hh <= 23) {
      return `${String(hh).padStart(2, '0')}:00`;
    }
  }

  return null;
}

/**
 * Formats "YYYY-MM-DD" into standard Vietnamese wedding display:
 * e.g. "Thứ Bảy, 24 Tháng 10, 2026"
 */
export function formatYmdToViDateDisplay(ymd: string): string | null {
  const m = ymd.trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const parsed = extractYmdHmFromIso(`${m[1]}-${m[2]}-${m[3]}T12:00:00+07:00`);
  const dd = String(parsed.day).padStart(2, '0');
  const mm = String(parsed.month).padStart(2, '0');
  return `${parsed.weekdayTitle}, ${dd} Tháng ${mm}, ${parsed.year}`;
}

/**
 * Formats a time string cleanly for poster/hero badges without duplicated prefixes.
 */
export function formatViTimeLabel(
  rawTime?: string | null,
  style: 'colon' | 'h-upper' | 'vn-words' = 'colon'
): string {
  const hm = parseVietnameseTimeToHm(rawTime);
  if (!hm) {
    const cleaned = (rawTime || '16:30')
      .replace(/^(vào\s+)?lúc\s+/i, '')
      .trim();
    return cleaned || '16:30';
  }
  const [hh, mm] = hm.split(':');
  if (style === 'h-upper') return `${hh}H${mm}`;
  if (style === 'vn-words') return `${hh} giờ ${mm}`;
  return `${hh}:${mm}`;
}

/**
 * Safely computes lunar date display string without double-prefixing "Tức Tức ...".
 */
export function computeCleanLunarDisplay(ymdOrIso: string): string | null {
  const lunar = formatLunarFromYmd(ymdOrIso);
  if (!lunar) return null;
  return lunar.replace(/^(tức\s+)+/i, 'Tức ').trim();
}

/**
 * Resolves the featured / main ceremony banquet event for hero poster summaries.
 * When a card has both "Tư Gia Hai Họ" (morning) and a main banquet venue (e.g. Villa / Ballroom),
 * prefers the main banquet venue so the poster never shows "Tư Gia Hai Họ" by mistake.
 */
export function resolveFeaturedWeddingEvent(events?: WeddingEvent[] | null): WeddingEvent | undefined {
  if (!Array.isArray(events) || events.length === 0) return undefined;
  if (events.length === 1) return events[0];

  const nonHomeEvent = events.find(
    (ev) => ev.venueName.trim() && !/tư gia/i.test(ev.venueName.trim())
  );
  return nonHomeEvent || events[events.length - 1] || events[0];
}

/**
 * Synchronizes event date / time / lunarDate fields cleanly whenever the user edits
 * the card's primary schedule in any Studio editor.
 */
export function syncEventsWithSchedule(
  events: WeddingEvent[],
  params: {
    prevDate?: string;
    prevTime?: string;
    prevLunar?: string;
    nextDate?: string;
    nextTime?: string;
    nextLunar?: string;
    forceUpdateMainEventTime?: boolean;
  }
): WeddingEvent[] {
  if (!Array.isArray(events) || events.length === 0) return events;

  const {
    prevDate = '',
    prevTime = '',
    prevLunar = '',
    nextDate,
    nextTime,
    nextLunar,
    forceUpdateMainEventTime = false,
  } = params;

  const prevHm = parseVietnameseTimeToHm(prevTime);
  const featured = resolveFeaturedWeddingEvent(events);

  return events.map((ev, idx) => {
    const isSingle = events.length === 1;
    const isFeatured = featured ? ev.id === featured.id : idx === events.length - 1;
    const evHm = parseVietnameseTimeToHm(ev.time);

    const shouldSyncDate =
      Boolean(nextDate) &&
      (isSingle || !ev.date.trim() || ev.date.trim() === prevDate.trim());

    const shouldSyncLunar =
      Boolean(nextLunar) &&
      (isSingle || !ev.lunarDate.trim() || ev.lunarDate.trim() === prevLunar.trim());

    const shouldSyncTime =
      Boolean(nextTime) &&
      (isSingle ||
        !ev.time.trim() ||
        ev.time.trim() === prevTime.trim() ||
        Boolean(prevHm && evHm && prevHm === evHm) ||
        (forceUpdateMainEventTime && isFeatured));

    return {
      ...ev,
      date: shouldSyncDate && nextDate ? nextDate : ev.date,
      lunarDate: shouldSyncLunar && nextLunar ? nextLunar : ev.lunarDate,
      time: shouldSyncTime && nextTime ? nextTime : ev.time,
    };
  });
}
