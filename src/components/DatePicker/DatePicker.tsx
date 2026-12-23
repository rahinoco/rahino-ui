import { useNumerals } from '../Input/Numerals';
import { displayDigits, type DateTimeNumerals } from '../../utils/dateTime';
import { formatJalali, toJalaliParts } from 'persian-date-kit';
import { CalendarDays } from 'lucide-react';
import { useState } from 'react';
import { Calendar } from '../Calendar';
import { PickerField } from '../DateField/PickerField';
import { TimeOptions } from '../TimePicker/TimePicker';
import { dateFromParts, dateWithin } from '../../utils/dateTime';

export interface DatePickerChangePayload {
  date: Date | null;
  iso: string | null;
  display: string;
}

export interface DatePickerProps {
  value?: Date | string | null;
  onChange?: (payload: DatePickerChangePayload) => void;
  label?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  minDate?: Date;
  maxDate?: Date;
  numerals?: DateTimeNumerals;
  textScript?: 'fa' | 'latin';
  withTime?: boolean;
}

function formatDisplay(date: Date | null | undefined, withTime: boolean): string {
  if (!date) return '';
  const base = formatJalali(toJalaliParts(date));
  if (!withTime) return base;
  const hh = String(date.getHours()).padStart(2, '0');
  const mm = String(date.getMinutes()).padStart(2, '0');
  return `${base} ${hh}:${mm}`;
}

function parseDate(value: DatePickerProps['value']) {
  if (!value) return null;
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    const [year, month, day] = value.split('-').map(Number);
    return dateFromParts({ year, month, day }, 'gregorian');
  }
  const date = typeof value === 'string' ? new Date(value) : value;
  return Number.isFinite(date.getTime()) ? date : null;
}

export default function DatePicker({
  value, onChange, placeholder = 'انتخاب تاریخ', minDate, maxDate, withTime = false, textScript, numerals: preference, ...props
}: DatePickerProps) {
  const numerals = useNumerals(preference, textScript);
  const [draft, setDraft] = useState<Date | null>(null);
  const current = value === undefined ? draft : parseDate(value);
  const initial = current ?? new Date();
  const month = dateWithin(initial, minDate, maxDate) ? initial
    : minDate && !dateWithin(initial, minDate) ? minDate : maxDate;
  function change(date: Date | null) {
    if (value === undefined) setDraft(date);
    onChange?.({ date, iso: date?.toISOString() ?? null, display: formatDisplay(date, withTime) });
  }
  const display = formatDisplay(current, withTime);
  return <PickerField {...props} value={displayDigits(display, numerals)} placeholder={placeholder}
    icon={<CalendarDays aria-hidden="true" />}>
    {close => <>
      <Calendar numerals={numerals} mode="single" calendar="jalali" selected={current ?? undefined}
        defaultMonth={month} startMonth={minDate} endMonth={maxDate}
        disabled={day => !dateWithin(day, minDate, maxDate)}
        onSelect={day => {
          const next = day ? new Date(day) : null;
          if (next && withTime) next.setHours(current?.getHours() ?? 0, current?.getMinutes() ?? 0, 0, 0);
          change(next);
          if (!withTime || !next) close();
        }} />
      {withTime && current && <TimeOptions numerals={numerals} value={current.toTimeString().slice(0, 5)} close={close}
        onChange={time => {
          const next = new Date(current);
          const [hour, minute] = time.split(':').map(Number);
          next.setHours(hour, minute, 0, 0);
          change(next);
        }} />}
    </>}
  </PickerField>;
}
