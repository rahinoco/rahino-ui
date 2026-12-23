import { useNumerals } from '../Input/Numerals';
import { SegmentField, useSegmentDraft, type SegmentedFieldProps, type SegmentDraft, type SegmentSpec } from '../DateField/SegmentField';
import { granularity, validTime, type TimeValue } from '../../utils/dateTime';

export interface TimeFieldProps extends SegmentedFieldProps {
  value?: TimeValue | null;
  defaultValue?: TimeValue | null;
  onChange?: (value: TimeValue | null) => void;
  hourCycle?: 12 | 24;
  showSeconds?: boolean;
  minuteStep?: number;
  secondStep?: number;
}

export function TimeField({ value, defaultValue, onChange, hourCycle = 24, showSeconds = false, minuteStep = 1, secondStep = 1, onValidationChange, ...props }: TimeFieldProps) {
  const numerals = useNumerals(props.numerals);
  const twelve = hourCycle === 12;
  const fa = numerals !== 'latn';
  const serialize = (v: TimeValue | null): SegmentDraft => v ? {
    hour: String(twelve ? v.hour % 12 || 12 : v.hour).padStart(2, '0'),
    minute: String(v.minute).padStart(2, '0'),
    second: String(v.second).padStart(2, '0'),
    period: v.hour >= 12 ? '2' : '1',
  } : {};
  const [draft, setDraft, commit] = useSegmentDraft(value, defaultValue, serialize, String(hourCycle) + String(showSeconds));
  const specs: SegmentSpec[] = [
    { key: 'hour', label: fa ? 'ساعت' : 'Hour', digits: 2, min: twelve ? 1 : 0, max: twelve ? 12 : 23 },
    { key: 'minute', label: fa ? 'دقیقه' : 'Minute', digits: 2, min: 0, max: 59, step: granularity(minuteStep) },
  ];
  if (showSeconds) specs.push({ key: 'second', label: fa ? 'ثانیه' : 'Second', digits: 2, min: 0, max: 59, step: granularity(secondStep) });
  if (twelve) specs.push({ key: 'period', label: fa ? 'قبل یا بعد از ظهر' : 'AM or PM', digits: 2, min: 1, max: 2, choices: fa ? ['ق.ظ', 'ب.ظ'] : ['AM', 'PM'] });
  const parse = (d: SegmentDraft): TimeValue | null => {
    if (specs.some(s => (!d[s.key] || (!s.choices && d[s.key].length !== s.digits)) || Number(d[s.key]) < s.min || Number(d[s.key]) > s.max)) return null;
    const time = { hour: twelve ? Number(d.hour) % 12 + (d.period === '2' ? 12 : 0) : Number(d.hour), minute: Number(d.minute), second: showSeconds ? Number(d.second) : 0 };
    return validTime(time, minuteStep, showSeconds ? secondStep : 1) ? time : null;
  };
  const empty = (d: SegmentDraft) => specs.every(s => !d[s.key]);
  const valid = (d: SegmentDraft) => empty(d) ? !props.required : parse(d) !== null;
  return <SegmentField {...props} numerals={numerals} onValidationChange={onValidationChange} specs={specs} separator=":" draft={draft}
    validationError={!valid(draft) ? (fa ? 'زمان کامل و معتبر وارد کنید.' : 'Enter a complete, valid time.') : undefined}
    onDraft={next => {
      setDraft(next);
      if (empty(next)) { commit(null); onChange?.(null); }
      else { const time = parse(next); if (time) { commit(time); onChange?.(time); } }
    }} />;
}

