/**
 * DateTimePicker — Date + Time side-by-side (never one ugly combined popup).
 */
import { formatJalali, toJalaliParts } from 'persian-date-kit';
import { dateFromParts, normalizeDigits } from '../utils/dateTime';
import { useState } from 'react';

import DatePicker from '@/components/DatePicker';
import { FormRow } from '@/components/FormField';
import TimePicker from '@/components/TimePicker';

type DateTimeMode = 'datetime' | 'date' | 'time';

// Accept the existing Jalali display payload as well as a local date or ISO timestamp.
function readValue(raw: string | null, mode: DateTimeMode) {
  const text = normalizeDigits(raw ?? '').trim();
  const [day, clock] = text.split('، ساعت ');
  const parts = /^(\d{4})([/\-])(\d{1,2})\2(\d{1,2})$/.exec(day);
  let date: Date | null = null;
  let time = mode === 'time' ? text : clock ?? '';
  if (mode !== 'time' && parts) {
    date = dateFromParts({ year: +parts[1], month: +parts[3], day: +parts[4] },
      parts[2] === '/' ? 'jalali' : 'gregorian');
  } else if (/^\d{4}-\d{2}-\d{2}T/.test(day)) {
    const instant = new Date(day);
    if (Number.isFinite(instant.getTime())) {
      date = instant;
      time = instant.toTimeString().slice(0, 5);
    }
  }
  return { date, time: /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time) ? time : '' };
}

export interface DateTimePickerProps {
  value?: string | null;
  onChange?: (value: string) => void;
  placeholder?: string;
  mode?: DateTimeMode;
  className?: string;
  label?: string;
  error?: string;
  required?: boolean;
}

export default function DateTimePicker({
  value,
  onChange,
  placeholder = 'انتخاب زمان',
  mode = 'datetime',
  className,
  label,
  error,
  required,
}: DateTimePickerProps) {
  const [draft, setDraft] = useState({ date: null as Date | null, time: '09:00' });
  const { date, time } = value === undefined ? draft : readValue(value, mode);

  function update(nextDate: Date | null, nextTime: string) {
    if (value === undefined) setDraft({ date: nextDate, time: nextTime });
    const display = nextDate ? formatJalali(toJalaliParts(nextDate)) : '';
    if (mode === 'time') return onChange?.(nextTime);
    if (mode === 'date') return onChange?.(display);
    onChange?.(display || nextTime ? [display || '—', nextTime || '—'].join('، ساعت ') : '');
  }

  if (mode === 'time') {
    return (
      <TimePicker
        label={label}
        error={error}
        required={required}
        placeholder={placeholder}
        value={time}
        className={className}
        onChange={t => update(date, t)}
      />
    );
  }

  if (mode === 'date') {
    return (
      <DatePicker
        label={label}
        error={error}
        required={required}
        placeholder={placeholder}
        value={date}
        className={className}
        onChange={next => update(next.date, time)}
      />
    );
  }

  return (
    <div className={className} style={{ width: '100%', minWidth: 0 }}>
      <FormRow cols={2} gap="gap-(--rds-space-200)">
        <DatePicker
          label={label || 'تاریخ'}
          required={required}
          error={error}
          value={date}
          onChange={next => update(next.date, time)}
        />
        <TimePicker
          label="ساعت"
          value={time}
          onChange={t => update(date, t)}
        />
      </FormRow>
    </div>
  );
}
