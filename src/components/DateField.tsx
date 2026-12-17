import { useId, useLayoutEffect, useRef, useState } from 'react';
import { CalendarDays } from 'lucide-react';
import { Calendar, type CalendarSystem } from './Calendar';
import IconButton from './IconButton';
import { floatingViewport, observeFloatingPosition } from './floatingPopover';
import { SegmentField, useSegmentDraft, type SegmentedFieldProps, type SegmentDraft, type SegmentSpec } from './SegmentField';
import { dateFromParts, dateParts, dateWithin, daysInMonth } from '../utils/dateTime';

export type DateFieldFormat = 'YYYY/MM/DD' | 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD' | 'DD.MM.YYYY';
export interface DateFieldProps extends SegmentedFieldProps {
  value?: Date | null;
  defaultValue?: Date | null;
  onChange?: (value: Date | null) => void;
  calendar?: CalendarSystem;
  format?: DateFieldFormat;
  minDate?: Date;
  maxDate?: Date;
}

export function DateField({ value, defaultValue, onChange, calendar = 'jalali', format = 'YYYY/MM/DD', minDate, maxDate, onValidationChange, ...props }: DateFieldProps) {
  const serialize = (date: Date | null): SegmentDraft => {
    if (!date || !Number.isFinite(date.getTime())) return {};
    const p = dateParts(date, calendar);
    return { year: String(p.year).padStart(4, '0'), month: String(p.month).padStart(2, '0'), day: String(p.day).padStart(2, '0') };
  };
  const [draft, setDraft, commit] = useSegmentDraft(value, defaultValue, serialize, calendar);
  const fa = props.numerals !== 'latn';
  const definitions: Record<string, SegmentSpec> = {
    YYYY: { key: 'year', label: fa ? 'سال' : 'Year', digits: 4, min: 1, max: 9999 },
    MM: { key: 'month', label: fa ? 'ماه' : 'Month', digits: 2, min: 1, max: 12 },
    DD: { key: 'day', label: fa ? 'روز' : 'Day', digits: 2, min: 1, max: daysInMonth(Number(draft.year), Number(draft.month), calendar) || 31 },
  };
  const specs = format.split(/[/.-]/).map(token => definitions[token]);
  const parse = (d: SegmentDraft) => d.year?.length === 4 && d.month?.length === 2 && d.day?.length === 2 ? dateFromParts({ year: Number(d.year), month: Number(d.month), day: Number(d.day) }, calendar) : null;
  const empty = (d: SegmentDraft) => !d.year && !d.month && !d.day;
  const parsed = parse(draft);
  const selected = parsed && dateWithin(parsed, minDate, maxDate) ? parsed : undefined;
  const valid = empty(draft) ? !props.required : Boolean(selected);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const popupId = useId();
  const [opened, setOpened] = useState(false);
  const [month, setMonth] = useState<Date>();
  const focusGrid = useRef(false);
  const blocked = props.disabled || props.readOnly;
  const expanded = opened && !blocked;
  const title = fa ? 'انتخاب تاریخ' : 'Choose date';

  function focusDay() {
    panel.current?.querySelector<HTMLElement>('button[data-day][tabindex="0"], button[data-day]:not(:disabled)[data-selected-single="true"]')
      ?.focus({ preventScroll: true });
    if (!panel.current?.contains(document.activeElement)) {
      panel.current?.querySelector<HTMLElement>('button[data-day]:not(:disabled)')?.focus({ preventScroll: true });
    }
  }
  function open(keyboard: boolean) {
    if (blocked) return;
    if (expanded) {
      if (keyboard) focusDay();
      return;
    }
    const initial = selected ?? new Date();
    setMonth(dateWithin(initial, minDate, maxDate) ? initial : minDate && !dateWithin(initial, minDate) ? minDate : maxDate);
    focusGrid.current = keyboard;
    setOpened(true);
  }
  function close() {
    setOpened(false);
    trigger.current?.focus({ preventScroll: true });
  }
  useLayoutEffect(() => {
    if (blocked) setOpened(false);
    const popup = panel.current;
    const anchor = trigger.current?.closest<HTMLElement>('.rds-date-field');
    if (!expanded || !popup || !anchor) return;
    popup.showPopover();
    const position = () => {
      const field = anchor.getBoundingClientRect();
      const gap = parseFloat(getComputedStyle(popup).getPropertyValue('--rds-space-100')) || 0;
      const bounds = floatingViewport(gap);
      const below = bounds.bottom - field.bottom - gap;
      const above = field.top - bounds.top - gap;
      const up = below < popup.scrollHeight && above > below;
      popup.style.maxWidth = `${bounds.right - bounds.left}px`;
      popup.style.maxHeight = `${Math.max(0, up ? above : below)}px`;
      const left = anchor.parentElement?.matches(':dir(rtl)') ? field.right - popup.offsetWidth : field.left;
      popup.style.left = `${Math.max(bounds.left, Math.min(left, bounds.right - popup.offsetWidth))}px`;
      popup.style.top = `${up ? field.top - gap - popup.offsetHeight : field.bottom + gap}px`;
    };
    const stop = observeFloatingPosition(anchor, popup, position);
    const outside = (event: Event) => {
      if (event.target instanceof Node && !anchor.contains(event.target)) setOpened(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      event.stopPropagation();
      if (popup.contains(document.activeElement)) close();
      else setOpened(false);
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    document.addEventListener('keydown', escape, true);
    if (focusGrid.current) focusDay();
    return () => {
      stop();
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
      document.removeEventListener('keydown', escape, true);
      if (popup.matches(':popover-open')) popup.hidePopover();
    };
  }, [expanded, blocked]);

  function change(next: SegmentDraft) {
    setDraft(next);
    const date = parse(next);
    if (empty(next)) { commit(null); onChange?.(null); }
    else if (date && dateWithin(date, minDate, maxDate)) {
      if (expanded) setMonth(date);
      commit(date);
      onChange?.(date);
    }
  }
  const content = <>
    <span className="rds-input__end">
      <IconButton ref={trigger} appearance="ghost" size={props.controlSize} disabled={blocked}
        aria-label={title} aria-haspopup="dialog" aria-expanded={expanded} aria-controls={expanded ? popupId : undefined}
        onClick={event => expanded ? close() : open(event.detail === 0)}>
        <CalendarDays aria-hidden="true" />
      </IconButton>
    </span>
    {expanded && <div ref={panel} id={popupId} popover="manual" role="dialog" aria-label={title}
      className="rds-date-field__popup rds-scroll" dir={calendar === 'jalali' ? 'rtl' : 'ltr'}>
      <Calendar mode="single" required calendar={calendar} numerals={props.numerals} month={month}
        onMonthChange={setMonth} selected={selected} startMonth={minDate} endMonth={maxDate}
        disabled={day => !dateWithin(day, minDate, maxDate)}
        onSelect={day => { change(serialize(day)); close(); }} />
    </div>}
  </>;
  return <SegmentField {...props} picker={{ open, content }} onValidationChange={onValidationChange}
    specs={specs} separator={format.match(/[/.-]/)![0]} draft={draft} onDraft={change}
    validationError={!valid ? (fa ? 'تاریخ کامل و معتبر در بازه مجاز وارد کنید.' : 'Enter a complete, valid date within the allowed range.') : undefined} />;
}

