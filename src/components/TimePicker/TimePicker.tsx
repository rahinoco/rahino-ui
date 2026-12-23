import { displayDigits, normalizeDigits, type DateTimeNumerals } from '../../utils/dateTime';
import { useNumerals } from '../Input/Numerals';
import { Clock } from 'lucide-react';
import Button from '../Button';
import { PickerField } from '../DateField/PickerField';

const HOURS = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
const MINUTES = ['00', '15', '30', '45'];

export interface TimePickerProps {
  numerals?: DateTimeNumerals;
  textScript?: 'fa' | 'latin';
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function TimeOptions({ value, onChange, close, numerals }: {
  numerals: DateTimeNumerals;
  value: string;
  onChange: (value: string) => void;
  close: () => void;
}) {
  const [h, m] = normalizeDigits(value).split(':');
  const hour = HOURS.includes(h) ? h : '09';
  const minute = /^[0-5]\d$/.test(m) ? m : '00';
  return <div className="rds-time-options" dir="ltr">
    <bdi dir="ltr">{displayDigits(hour + ':' + minute, numerals)}</bdi>
    {[HOURS, MINUTES].map((items, index) => {
      const title = index === 0 ? 'ساعت' : 'دقیقه';
      return <div key={title} role="group" aria-label={title}>
        <span>{title}</span>
        <div className="rds-scroll" data-scroll-size="sm" data-scroll-axis="y">
          {items.map(item => {
            const selected = item === (index === 0 ? hour : minute);
            return <Button key={item} size="sm" fullWidth appearance={selected ? 'soft' : 'ghost'}
              intent={selected ? 'brand' : 'neutral'} aria-pressed={selected}
              onClick={() => {
                onChange(index === 0 ? item + ':' + minute : hour + ':' + item);
                if (index === 1) close();
              }}>{displayDigits(item, numerals)}</Button>;
          })}
        </div>
      </div>;
    })}
  </div>;
}

export default function TimePicker({ numerals: preference, textScript, value = '', onChange, placeholder = 'انتخاب ساعت', ...props }: TimePickerProps) {
  const numerals = useNumerals(preference, textScript);
  return <PickerField {...props} value={displayDigits(normalizeDigits(value), numerals)} placeholder={placeholder} icon={<Clock aria-hidden="true" />}>
    {close => <TimeOptions numerals={numerals} value={value} onChange={next => onChange?.(next)} close={close} />}
  </PickerField>;
}
