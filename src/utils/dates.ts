/**
 * Date helpers for the school calendar. All calendar dates are plain
 * 'YYYY-MM-DD' strings (no time zone), treated as days in Al Khobar.
 */
import type { CalendarEvent } from '@/data/calendar';

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** Parse 'YYYY-MM-DD' into a UTC date so arithmetic never shifts with the server time zone. */
export function parseDay(day: string): Date {
  const [y, m, d] = day.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function formatDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDays(day: string, n: number): string {
  const date = parseDay(day);
  date.setUTCDate(date.getUTCDate() + n);
  return formatDay(date);
}

/** Today's date in Saudi Arabia, as 'YYYY-MM-DD'. */
export function todayInRiyadh(now = new Date()): string {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Riyadh', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

export const monthName = (monthIndex: number) => MONTHS[monthIndex];
export const monthShort = (monthIndex: number) => MONTHS[monthIndex].slice(0, 3);
export const weekdayName = (day: string) => WEEKDAYS[parseDay(day).getUTCDay()];
export const weekdayShort = (day: string) => weekdayName(day).slice(0, 3);
export const dayOfMonth = (day: string) => parseDay(day).getUTCDate();
export const monthKey = (day: string) => day.slice(0, 7); // 'YYYY-MM'

export function monthLabel(key: string): string {
  const [y, m] = key.split('-').map(Number);
  return `${MONTHS[m - 1]} ${y}`;
}

/** Every 'YYYY-MM' from the month of `from` to the month of `to`, inclusive. */
export function monthsBetween(from: string, to: string): string[] {
  const out: string[] = [];
  let [y, m] = from.split('-').map(Number);
  const [ty, tm] = to.split('-').map(Number);
  while (y < ty || (y === ty && m <= tm)) {
    out.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return out;
}

/** Weeks of a month for a Sunday-first grid. Days outside the month are null. */
export function monthGrid(key: string): (string | null)[][] {
  const [y, m] = key.split('-').map(Number);
  const first = new Date(Date.UTC(y, m - 1, 1));
  const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const cells: (string | null)[] = Array(first.getUTCDay()).fill(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(`${key}-${String(d).padStart(2, '0')}`);
  while (cells.length % 7) cells.push(null);
  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

export const eventEnd = (e: CalendarEvent) => e.end ?? e.start;

/** Does the event cover this day? */
export const coversDay = (e: CalendarEvent, day: string) => e.start <= day && eventEnd(e) >= day;

/** '23 Sep' or '23 – 26 Sep' or '26 Feb – 13 Mar'. */
export function rangeLabel(e: CalendarEvent): string {
  const s = parseDay(e.start);
  const end = eventEnd(e);
  if (end === e.start) return `${s.getUTCDate()} ${monthShort(s.getUTCMonth())}`;
  const t = parseDay(end);
  if (s.getUTCMonth() === t.getUTCMonth() && s.getUTCFullYear() === t.getUTCFullYear()) {
    return `${s.getUTCDate()}–${t.getUTCDate()} ${monthShort(s.getUTCMonth())}`;
  }
  return `${s.getUTCDate()} ${monthShort(s.getUTCMonth())} – ${t.getUTCDate()} ${monthShort(t.getUTCMonth())}`;
}

/** 'Wednesday 23 September 2026' or 'Wednesday 23 – Saturday 26 September 2026'. */
export function longRangeLabel(e: CalendarEvent): string {
  const fmt = (day: string, withMonth = true, withYear = true) => {
    const d = parseDay(day);
    return [weekdayName(day), d.getUTCDate(), withMonth ? monthName(d.getUTCMonth()) : '', withYear ? d.getUTCFullYear() : '']
      .filter((x) => x !== '')
      .join(' ');
  };
  const end = eventEnd(e);
  if (end === e.start) return fmt(e.start);
  const sameMonth = e.start.slice(0, 7) === end.slice(0, 7);
  const sameYear = e.start.slice(0, 4) === end.slice(0, 4);
  return `${fmt(e.start, !sameMonth, !sameYear)} – ${fmt(end)}`;
}

/** Number of calendar days an event covers, inclusive. */
export function durationDays(e: CalendarEvent): number {
  return Math.round((parseDay(eventEnd(e)).getTime() - parseDay(e.start).getTime()) / 86_400_000) + 1;
}

/* ---------- Add-to-calendar helpers ---------- */

const compact = (day: string) => day.replaceAll('-', '');

export function googleCalendarUrl(e: CalendarEvent, details: string): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `${e.title} (NWIS)`,
    dates: `${compact(e.start)}/${compact(addDays(eventEnd(e), 1))}`,
    details,
    location: 'New World International School, Al Khobar',
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

function escapeIcs(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;');
}

/** Fold lines at 75 octets as RFC 5545 requires. */
function foldIcs(line: string): string {
  const bytes = new TextEncoder().encode(line);
  if (bytes.length <= 75) return line;
  const parts: string[] = [];
  let current = '';
  let size = 0;
  for (const ch of line) {
    const len = new TextEncoder().encode(ch).length;
    if (size + len > (parts.length ? 74 : 75)) {
      parts.push(current);
      current = '';
      size = 0;
    }
    current += ch;
    size += len;
  }
  parts.push(current);
  return parts.join('\r\n ');
}

export function buildIcs(events: CalendarEvent[], opts: { name: string; url: string; stamp?: Date }): string {
  const stamp = (opts.stamp ?? new Date()).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
  const lines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//New World International School//School Calendar//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    `X-WR-CALNAME:${escapeIcs(opts.name)}`,
    'X-WR-TIMEZONE:Asia/Riyadh',
  ];
  for (const e of events) {
    lines.push(
      'BEGIN:VEVENT',
      `UID:${e.id}-${e.start}@newworldschool.com.sa`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${compact(e.start)}`,
      `DTEND;VALUE=DATE:${compact(addDays(eventEnd(e), 1))}`,
      `SUMMARY:${escapeIcs(e.title)}`,
      ...(e.note ? [`DESCRIPTION:${escapeIcs(e.note)}`] : []),
      `URL:${opts.url}#${e.id}`,
      'TRANSP:TRANSPARENT',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return lines.map(foldIcs).join('\r\n') + '\r\n';
}
