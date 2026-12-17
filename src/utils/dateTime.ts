import { fromJalaliParts, getJalaliMonthLength, toJalaliParts } from 'persian-date-kit';
import { toPersianDigits } from './persianDigits';
import type { CalendarSystem } from '../components/Calendar';

export type DateParts = { year: number; month: number; day: number };
export type TimeValue = { hour: number; minute: number; second: number };
export type DateTimeNumerals = 'latn' | 'arabext';

export function normalizeDigits(value: string) {
  return value.replace(/[\u06f0-\u06f9\u0660-\u0669]/g, digit => String(digit.charCodeAt(0) & 15));
}
export function displayDigits(value: string | number, numerals: DateTimeNumerals = 'arabext') {
  return numerals === 'arabext' ? toPersianDigits(value) : String(value);
}
export function dateParts(date: Date, calendar: CalendarSystem): DateParts {
  if (calendar === 'jalali') {
    const { jy, jm, jd } = toJalaliParts(date);
    return { year: jy, month: jm, day: jd };
  }
  return { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() };
}
export function daysInMonth(year: number, month: number, calendar: CalendarSystem): number {
  if (!Number.isInteger(year) || year < 1 || year > 9999 || month < 1 || month > 12) return 0;
  if (calendar === 'jalali') {
    try { return getJalaliMonthLength(year, month); } catch { return 0; }
  }
  const date = new Date(0);
  date.setFullYear(year, month, 0);
  return date.getDate();
}
/** Local calendar date anchored at noon, same convention as Calendar. */
export function dateFromParts(parts: DateParts, calendar: CalendarSystem): Date | null {
  const { year, month, day } = parts;
  if (![year, month, day].every(Number.isInteger) || day < 1 || day > daysInMonth(year, month, calendar)) return null;
  try {
    const date = calendar === 'jalali' ? fromJalaliParts({ jy: year, jm: month, jd: day }) : new Date(0);
    if (calendar === 'gregorian') date.setFullYear(year, month - 1, day);
    date.setHours(12, 0, 0, 0);
    if (!Number.isFinite(date.getTime())) return null;
    const roundtrip = dateParts(date, calendar);
    return roundtrip.year === year && roundtrip.month === month && roundtrip.day === day ? date : null;
  } catch { return null; }
}
export function dayKey(date: Date) {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}
export function dateWithin(date: Date, min?: Date, max?: Date) {
  return (!min || dayKey(date) >= dayKey(min)) && (!max || dayKey(date) <= dayKey(max));
}
export function granularity(step: number | undefined) {
  return Number.isInteger(step) && step! >= 1 && step! <= 60 ? step! : 1;
}
export function validTime(value: TimeValue, minuteStep = 1, secondStep = 1) {
  return [value.hour, value.minute, value.second].every(Number.isInteger)
    && value.hour >= 0 && value.hour < 24 && value.minute >= 0 && value.minute < 60
    && value.second >= 0 && value.second < 60
    && value.minute % granularity(minuteStep) === 0 && value.second % granularity(secondStep) === 0;
}
