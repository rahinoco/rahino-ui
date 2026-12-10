import { useId } from 'react';

import FormField from './FormField';
import { Radio } from './Radio';
import { SegmentedControl } from './SegmentedControl';

export interface RadioOption {
  value: string;
  label: string;
}

export interface RadioGroupProps {
  options?: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  label?: string;
  required?: boolean;
  error?: string;
  className?: string;
  name?: string;
}

export default function RadioGroup({ options = [], value, onChange, label, required, error, className, name }: RadioGroupProps) {
  const groupName = useId();
  return (
    <FormField label={label} required={required} error={error} className={className}>
      <div role="radiogroup" aria-label={label} aria-description={error} aria-invalid={Boolean(error) || undefined}
        aria-required={required} className="grid gap-[var(--rds-space-75)]">
        {options.map(option => (
          <Radio key={option.value} name={name ?? groupName} value={option.value} label={option.label}
            checked={value === option.value} required={required} onChange={() => onChange?.(option.value)} />
        ))}
      </div>
    </FormField>
  );
}

export interface RadioPillsProps {
  options: RadioOption[];
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
}

export function RadioPills({ options, value, onChange, className }: RadioPillsProps) {
  return <SegmentedControl aria-label="گزینه‌ها" options={options} value={value} onChange={onChange} className={className} fullWidth />;
}
