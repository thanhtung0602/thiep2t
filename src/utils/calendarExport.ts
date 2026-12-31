import { extractYmdHmFromIso } from './weddingDateSync';

export interface CalendarExportPayload {
  title: string;
  targetIsoDate: string;
  eventTime?: string;
  venueName?: string;
  address?: string;
  description?: string;
  durationMinutes?: number;
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatUtcStamp(date: Date): string {
  return (
    `${date.getUTCFullYear()}` +
    `${pad2(date.getUTCMonth() + 1)}` +
    `${pad2(date.getUTCDate())}T` +
    `${pad2(date.getUTCHours())}` +
    `${pad2(date.getUTCMinutes())}` +
    `${pad2(date.getUTCSeconds())}Z`
  );
}

function escapeIcsText(raw: string): string {
  return raw
    .replace(/\\/g, '\\\\')
    .replace(/\r?\n/g, '\\n')
    .replace(/,/g, '\\,')
    .replace(/;/g, '\\;');
}

export function resolveEventDateRange(payload: CalendarExportPayload): {
  start: Date;
  end: Date;
} {
  // Always anchor to Vietnam timezone (+07:00) so guests opening the card abroad get the exact local wedding hour
  const extracted = extractYmdHmFromIso(payload.targetIsoDate, '2027-06-15', '11:00');
  let hm = extracted.hm;

  // Override hour/minute if a specific event time (e.g. "09:00", "17:30", "18h00", "7:00 PM") is provided
  if (payload.eventTime) {
    const match = payload.eventTime.match(/(\d{1,2})\s*[:hH]\s*(\d{2})?(?:\s*(AM|PM))?/i);
    if (match) {
      let hour = Number(match[1]);
      const meridiem = (match[3] || '').toUpperCase();
      if (meridiem === 'PM' && hour < 12) hour += 12;
      if (meridiem === 'AM' && hour === 12) hour = 0;
      hour = Math.min(23, Math.max(0, hour));
      const minute = Math.min(59, Math.max(0, Number(match[2] || 0)));
      hm = `${pad2(hour)}:${pad2(minute)}`;
    }
  }

  const parsed = new Date(`${extracted.ymd}T${hm}:00+07:00`);
  const base = Number.isNaN(parsed.getTime())
    ? new Date('2027-06-15T11:00:00+07:00')
    : parsed;

  const durationMs = (payload.durationMinutes || 150) * 60 * 1000;
  return {
    start: base,
    end: new Date(base.getTime() + durationMs),
  };
}

export function buildGoogleCalendarUrl(payload: CalendarExportPayload): string {
  const { start, end } = resolveEventDateRange(payload);
  const location = [payload.venueName, payload.address].filter(Boolean).join(', ');
  const details =
    payload.description ||
    `Trân trọng kính mời Quý khách tới chung vui trong ngày trọng đại! Địa điểm: ${location}`;

  return (
    `https://calendar.google.com/calendar/render?action=TEMPLATE` +
    `&text=${encodeURIComponent(payload.title)}` +
    `&dates=${formatUtcStamp(start)}/${formatUtcStamp(end)}` +
    `&location=${encodeURIComponent(location)}` +
    `&details=${encodeURIComponent(details)}`
  );
}

/**
 * Generates an RFC 5545 compliant .ics file (Apple Calendar / iPhone / Android / Outlook)
 * with a 1-hour reminder alarm and triggers a clean download.
 */
export function downloadIcsFile(payload: CalendarExportPayload, filenameSlug = 'su-kien-cuoi'): void {
  const { start, end } = resolveEventDateRange(payload);
  const nowStamp = formatUtcStamp(new Date());
  const location = [payload.venueName, payload.address].filter(Boolean).join(', ');
  const description =
    payload.description ||
    `Trân trọng kính mời Quý khách tới chung vui! Địa điểm: ${location}`;
  const safeUidSlug = (filenameSlug || 'su-kien-cuoi')
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase() || 'su-kien-cuoi';
  const uid = `${safeUidSlug}-${start.getTime()}@thiep2t.id.vn`;

  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Thiep 2T//Wedding Invitation//VI',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:${uid}`,
    `DTSTAMP:${nowStamp}`,
    `DTSTART:${formatUtcStamp(start)}`,
    `DTEND:${formatUtcStamp(end)}`,
    `SUMMARY:${escapeIcsText(payload.title)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    'BEGIN:VALARM',
    'TRIGGER:-PT60M',
    'ACTION:DISPLAY',
    `DESCRIPTION:Nhắc lịch: ${escapeIcsText(payload.title)}`,
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const icsContent = lines.join('\r\n');
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const url = URL.createObjectURL(blob);

  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenameSlug.replace(/[^a-z0-9-_]/gi, '-').toLowerCase()}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  window.setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 4000);
}
