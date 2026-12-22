import type { CalendarSystem } from './Calendar.types';

const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;

const dtfCache = new Map<string, Intl.DateTimeFormat>();
export function getDateTimeFormat(locale: string, options: Intl.DateTimeFormatOptions): Intl.DateTimeFormat {
  const key = `${locale}|${options.timeZone ?? ''}|${options.weekday ?? ''}|${options.year ?? ''}|${options.month ?? ''}|${options.day ?? ''}|${options.hour ?? ''}|${options.hourCycle ?? ''}`;
  let dtf = dtfCache.get(key);
  if (!dtf) {
    dtf = new Intl.DateTimeFormat(locale, options);
    dtfCache.set(key, dtf);
  }
  return dtf;
}

/** Display locale for screen-reader labels (Persian month names and numerals in the active calendar). */
function displayLocale(calendar: CalendarSystem): string {
  return calendar === 'jalali' ? 'fa-IR-u-ca-persian' : 'fa-IR-u-ca-gregory';
}

/** Visible caption locale: Persian for Jalali, Latin/English for Gregorian. */
export function visibleLocale(calendar: CalendarSystem): string {
  return calendar === 'jalali' ? 'fa-IR-u-ca-persian' : 'en-US-u-ca-gregory';
}

export function safeDate(date: Date): Date {
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

/** Numeric year/month/day in the selected calendar system (and optional IANA timezone). */
export function calendarParts(date: Date, calendar: CalendarSystem, timeZone?: string) {
  const parts = getDateTimeFormat(
    calendar === 'jalali' ? 'en-u-ca-persian' : 'en-u-ca-gregory',
    {
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      ...(timeZone ? { timeZone } : {}),
    },
  ).formatToParts(safeDate(date));

  const valueOf = (type: Intl.DateTimeFormatPartTypes) =>
    Number(parts.find((part) => part.type === type)?.value);

  return {
    year: valueOf('year'),
    month: valueOf('month'),
    day: valueOf('day'),
  };
}

/** Full spoken date label for screen readers in the active calendar system. */
export function fullDayLabel(date: Date, calendar: CalendarSystem, timeZone?: string): string {
  return getDateTimeFormat(displayLocale(calendar), {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    ...(timeZone ? { timeZone } : {}),
  }).format(safeDate(date));
}

function centerAtNoon(date: Date, timeZone?: string): Date {
  const base = safeDate(date);
  if (!timeZone) {
    return new Date(base.getFullYear(), base.getMonth(), base.getDate(), 12);
  }
  const hourStr = getDateTimeFormat('en-US', {
    hour: 'numeric',
    hourCycle: 'h23',
    timeZone,
  }).format(base);
  const hour = Number(hourStr);
  if (Number.isNaN(hour)) return base;
  return new Date(base.getTime() + (12 - hour) * HOUR_MS);
}

/**
 * Resolves the first day of `(year, month)` in the selected calendar system as a JS `Date`.
 * Anchors at noon so DST / historical midnight offset transitions do not shift the day.
 */
export function startOfCalendarMonth(
  year: number,
  month: number,
  calendar: CalendarSystem,
  from: Date,
  timeZone?: string,
): Date {
  const target = year * 12 + (month - 1);
  let date = centerAtNoon(from, timeZone);

  for (let step = 0; step < 120; step++) {
    const parts = calendarParts(date, calendar, timeZone);
    const current = parts.year * 12 + (parts.month - 1);

    if (current === target) {
      const first = new Date(date.getTime() - (parts.day - 1) * DAY_MS);
      return centerAtNoon(first, timeZone);
    }

    const distance = target - current;
    date = new Date(
      date.getTime() +
        Math.sign(distance) * Math.min(Math.abs(distance) * 28, 3_650) * DAY_MS,
    );
  }

  return date;
}
