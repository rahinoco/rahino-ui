import { useNumerals } from '../Input/Numerals';
import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { InputFrame, inputDescription } from '../Input/InputFrame';
import type { SegmentedFieldProps } from '../DateField/SegmentField';
import type { CalendarSystem } from '../Calendar';
import { dateFromParts, dateParts, daysInMonth, dateWithin, dayKey, displayDigits, granularity, type TimeValue } from '../../utils/dateTime';

export interface WheelOption { value: string; label: string }
export interface WheelColumn { id: string; label: string; options: readonly WheelOption[]; loop?: boolean }
export interface WheelPickerProps extends SegmentedFieldProps {
  columns: readonly WheelColumn[];
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (value: string[]) => void;
  visibleItemCount?: number;
  loop?: boolean;
  showScrollbar?: boolean;
}

function WheelColumnControl({ column, value, onChange, count, loop, disabled, readOnly, showScrollbar, describedBy, invalid, required }: {
  column: WheelColumn; value: string; onChange: (value: string) => void; count: number; loop: boolean;
  disabled?: boolean; readOnly?: boolean; showScrollbar?: boolean; describedBy?: string; invalid?: boolean; required?: boolean;
}) {
  const id = useId();
  const scroll = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const length = column.options.length;
  const repeating = loop && length > 1;
  const options = repeating ? [...column.options, ...column.options, ...column.options] : column.options;
  const selected = Math.max(0, column.options.findIndex(item => item.value === value));
  const canonical = selected + (repeating ? length : 0);
  const [active, setActive] = useState(canonical);
  const activeRef = useRef(canonical);
  const syncRef = useRef(false);
  const latest = useRef({ onChange, value });
  latest.current = { onChange, value };
  const height = () => scroll.current?.querySelector<HTMLElement>('[role="option"]')?.offsetHeight || 1;
  const setPosition = (index: number, smooth = false) => {
    const node = scroll.current;
    if (!node) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches || node.closest('[data-reduce-motion="on"]');
    node.scrollTo({ top: index * height(), behavior: smooth && !reduce ? 'smooth' : 'instant' });
  };
  const setCurrent = (index: number) => { activeRef.current = index; setActive(index); };
  const optionsKey = JSON.stringify(column.options.map(option => option.value));
  useLayoutEffect(() => {
    syncRef.current = true;
    setCurrent(canonical);
    setPosition(canonical);
    const node = scroll.current;
    const observer = new ResizeObserver(() => setPosition(activeRef.current));
    if (node) observer.observe(node);
    const frame = requestAnimationFrame(() => { syncRef.current = false; });
    return () => { observer.disconnect(); cancelAnimationFrame(frame); if (timer.current) clearTimeout(timer.current); };
  }, [selected, optionsKey, repeating, count, disabled, readOnly]);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);
  const commit = (index: number) => {
    const option = options[index];
    if (!option || disabled || readOnly) return;
    if (option.value !== latest.current.value) latest.current.onChange(option.value);
    if (repeating && (index < length || index >= 2 * length)) {
      const middle = index % length + length;
      setCurrent(middle); setPosition(middle);
    } else setPosition(index);
  };
  function choose(index: number, immediate = false) {
    if (disabled || readOnly || !length) return;
    const target = Math.max(0, Math.min(options.length - 1, index));
    setCurrent(target);
    if (timer.current) clearTimeout(timer.current);
    if (immediate) { setPosition(target); commit(target); return; }
    setPosition(target, true);
    // Native scrolling settles before emitting, including momentum and scroll snapping.
    timer.current = setTimeout(() => commit(target), 180);
  }
  return <div className="rds-wheel__column">
    <span className="rds-input__label" id={`${id}-label`}>{column.label}</span>
    <div ref={scroll} role="listbox" aria-labelledby={`${id}-label`} aria-describedby={describedBy}
      aria-activedescendant={options.length ? `${id}-option-${active}` : undefined}
      aria-invalid={invalid || undefined} aria-required={required || undefined} aria-disabled={disabled || undefined} aria-readonly={readOnly || undefined}
      tabIndex={disabled ? -1 : 0} className={`rds-wheel__scroll${showScrollbar ? ' rds-scroll rds-scroll-sm' : ''}`}
      data-scroll-axis="y" data-scrollbar={showScrollbar || undefined} data-inactive={disabled || readOnly || undefined}
      style={{ '--rds-wheel-count': count } as CSSProperties}
      onScroll={() => {
        if (syncRef.current || disabled || readOnly || !scroll.current || !length) return;
        const index = Math.max(0, Math.min(options.length - 1, Math.round(scroll.current.scrollTop / height())));
        setCurrent(index);
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => commit(activeRef.current), 140);
      }}
      onKeyDown={event => {
        if (disabled || readOnly || !length) return;
        let target: number;
        switch (event.key) {
          case 'ArrowDown': target = activeRef.current + 1; break;
          case 'ArrowUp': target = activeRef.current - 1; break;
          case 'PageDown': target = activeRef.current + count; break;
          case 'PageUp': target = activeRef.current - count; break;
          case 'Home': target = repeating ? length : 0; break;
          case 'End': target = repeating ? 2 * length - 1 : length - 1; break;
          default: return;
        }
        event.preventDefault(); choose(target, true);
      }}>
      {options.map((option, index) => <div key={index} id={`${id}-option-${index}`} role="option"
        aria-selected={index === active} aria-posinset={index % length + 1} aria-setsize={length}
        aria-hidden={repeating && Math.floor(index / length) !== Math.floor(active / length) ? true : undefined}
        className="rds-wheel__option" data-distance={Math.min(2, Math.abs(index - active))}
        onClick={() => choose(index)}>{option.label}</div>)}
    </div>
  </div>;
}

/** Ordered column values are stable option identifiers, never display labels. */
export function WheelPicker({ columns, value, defaultValue, onChange, visibleItemCount = 5, loop = false, showScrollbar = false, ...props }: WheelPickerProps) {
  const autoId = useId();
  const id = props.id ?? autoId;
  const [internal, setInternal] = useState(defaultValue ?? []);
  const resolved = columns.map((col, i) => {
    const candidate = (value ?? internal)[i];
    return col.options.some(o => o.value === candidate) ? candidate : col.options[0]?.value ?? '';
  });
  const count = Math.max(3, Math.min(15, Math.floor(visibleItemCount) || 5)) | 1;
  return <InputFrame {...props} id={id} groupLabel fieldProps={{ className: 'rds-wheel', dir: props.dir, role: 'group', 'aria-label': props['aria-label'] ?? (typeof props.label === 'string' ? props.label : undefined) }}>
    {columns.map((column, i) => <WheelColumnControl key={column.id} column={column} value={resolved[i]} count={count}
      loop={column.loop ?? loop} disabled={props.disabled} readOnly={props.readOnly} showScrollbar={showScrollbar}
      invalid={Boolean(props.error)} required={props.required}
      describedBy={inputDescription(id, props.helperText, props.error, props['aria-describedby'])}
      onChange={next => {
        const updated = resolved.map((v, index) => index === i ? next : v);
        if (value === undefined) setInternal(updated);
        onChange?.(updated);
      }} />)}
    </InputFrame>;
}

type SpecializedWheelProps = Omit<WheelPickerProps, 'columns' | 'value' | 'defaultValue' | 'onChange'>;
export interface DateWheelPickerProps extends SpecializedWheelProps {
  calendar?: CalendarSystem;
  value?: Date;
  defaultValue?: Date;
  onChange?: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
}
function range(start: number, end: number, step = 1) {
  return Array.from({ length: Math.max(0, end - start + 1) }, (_, i) => start + i).filter(n => (n - start) % step === 0);
}
function options(numbers: number[], digits: number, numerals?: WheelPickerProps['numerals']) {
  return numbers.map(n => ({ value: String(n), label: displayDigits(String(n).padStart(digits, '0'), numerals) }));
}

export function DateWheelPicker({ calendar = 'jalali', value, defaultValue, onChange, minDate, maxDate, ...props }: DateWheelPickerProps) {
  const numerals = useNumerals(props.numerals);
  const [internal, setInternal] = useState(defaultValue ?? new Date());
  const anchor = useRef(value ?? defaultValue ?? new Date());
  let date = value ?? internal;
  if (minDate && dayKey(date) < dayKey(minDate)) date = minDate;
  if (maxDate && dayKey(date) > dayKey(maxDate)) date = maxDate;
  const p = dateParts(date, calendar);
  const min = minDate ? dateParts(minDate, calendar) : { year: Math.max(1, dateParts(anchor.current, calendar).year - 100), month: 1, day: 1 };
  const max = maxDate ? dateParts(maxDate, calendar) : { year: dateParts(anchor.current, calendar).year + 100, month: 12, day: 31 };
  const monthMin = (y: number) => y === min.year ? min.month : 1;
  const monthMax = (y: number) => y === max.year ? max.month : 12;
  const dayMin = (y: number, m: number) => y === min.year && m === min.month ? min.day : 1;
  const dayMax = (y: number, m: number) => Math.min(daysInMonth(y, m, calendar), y === max.year && m === max.month ? max.day : 31);
  const fa = numerals !== 'latn';
  const columns = [
    { id: 'year', label: fa ? 'سال' : 'Year', options: options(range(min.year, max.year), 4, numerals), loop: false },
    { id: 'month', label: fa ? 'ماه' : 'Month', options: options(range(monthMin(p.year), monthMax(p.year)), 2, numerals) },
    { id: 'day', label: fa ? 'روز' : 'Day', options: options(range(dayMin(p.year, p.month), dayMax(p.year, p.month)), 2, numerals) },
  ];
  return <WheelPicker {...props} columns={columns} value={[String(p.year), String(p.month), String(p.day)]}
    onChange={next => {
      const year = Number(next[0]);
      const month = Math.min(monthMax(year), Math.max(monthMin(year), Number(next[1])));
      const day = Math.min(dayMax(year, month), Math.max(dayMin(year, month), Number(next[2])));
      const result = dateFromParts({ year, month, day }, calendar);
      if (result && dateWithin(result, minDate, maxDate)) { if (!value) setInternal(result); onChange?.(result); }
    }} />;
}

export interface TimeWheelPickerProps extends SpecializedWheelProps {
  value?: TimeValue;
  defaultValue?: TimeValue;
  onChange?: (time: TimeValue) => void;
  hourCycle?: 12 | 24;
  showSeconds?: boolean;
  minuteStep?: number;
  secondStep?: number;
}
export function TimeWheelPicker({ value, defaultValue, onChange, hourCycle = 24, showSeconds = false, minuteStep = 1, secondStep = 1, ...props }: TimeWheelPickerProps) {
  const numerals = useNumerals(props.numerals);
  const [internal, setInternal] = useState(defaultValue ?? { hour: 0, minute: 0, second: 0 });
  const time = value ?? internal;
  const twelve = hourCycle === 12;
  const fa = numerals !== 'latn';
  const columns: WheelColumn[] = [
    { id: 'hour', label: fa ? 'ساعت' : 'Hour', options: options(range(twelve ? 1 : 0, twelve ? 12 : 23), 2, numerals) },
    { id: 'minute', label: fa ? 'دقیقه' : 'Minute', options: options(range(0, 59, granularity(minuteStep)), 2, numerals) },
  ];
  const values = [String(twelve ? time.hour % 12 || 12 : time.hour), String(Math.floor(time.minute / granularity(minuteStep)) * granularity(minuteStep))];
  if (showSeconds) { columns.push({ id: 'second', label: fa ? 'ثانیه' : 'Second', options: options(range(0, 59, granularity(secondStep)), 2, numerals) }); values.push(String(Math.floor(time.second / granularity(secondStep)) * granularity(secondStep))); }
  if (twelve) { columns.push({ id: 'period', label: fa ? 'نیم روز' : 'Period', options: [{ value: 'am', label: fa ? 'ق.ظ' : 'AM' }, { value: 'pm', label: fa ? 'ب.ظ' : 'PM' }] }); values.push(time.hour >= 12 ? 'pm' : 'am'); }
  return <WheelPicker {...props} columns={columns} value={values} onChange={next => {
    const result = { hour: twelve ? Number(next[0]) % 12 + (next.at(-1) === 'pm' ? 12 : 0) : Number(next[0]), minute: Number(next[1]), second: showSeconds ? Number(next[2]) : 0 };
    if (!value) setInternal(result); onChange?.(result);
  }} />;
}


