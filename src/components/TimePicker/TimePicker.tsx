import { Clock } from 'lucide-react';
import Button from '../Button';
import { PickerField } from '../DateField/PickerField';

const HOURS = Array.from({ length: 24 }, (_, i) => i.toString().padStart(2, '0'));
const MINUTES = ['00', '15', '30', '45'];

export interface TimePickerProps {
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  error?: string;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export function TimeOptions({ value, onChange, close }: {
  value: string;
  onChange: (value: string) => void;
  close: () => void;
}) {
  const [h, m] = value.split(':');
  const hour = HOURS.includes(h) ? h : '09';
  const minute = /^[0-5]\d$/.test(m) ? m : '00';
  return <div className="rds-time-options" dir="ltr">
    <bdi>{hour}:{minute}</bdi>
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
              }}>{item}</Button>;
          })}
        </div>
      </div>;
    })}
  </div>;
}

export default function TimePicker({ value = '', onChange, placeholder = 'انتخاب ساعت', ...props }: TimePickerProps) {
  return <PickerField {...props} value={value} placeholder={placeholder} icon={<Clock aria-hidden="true" />}>
    {close => <TimeOptions value={value} onChange={next => onChange?.(next)} close={close} />}
  </PickerField>;
}
