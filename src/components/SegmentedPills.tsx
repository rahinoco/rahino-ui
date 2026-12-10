import type { ElementType } from 'react';

import { SegmentedControl } from './SegmentedControl';

export interface PillOption {
  value: string;
  label: string;
  icon?: ElementType;
}

export interface SegmentedPillsProps {
  label?: string;
  options: PillOption[];
  value: string;
  onChange: (value: string) => void;
  /** @deprecated Segmented controls use the shared brand selection treatment. */
  accent?: 'primary' | 'error' | 'success';
  className?: string;
}

export function SegmentedPills({
  label,
  options,
  value,
  onChange,
  className,
}: SegmentedPillsProps) {
  return (
    <SegmentedControl label={label} aria-label={label ? undefined : 'گزینه‌ها'} options={options} value={value}
      onChange={onChange} tone="brand" className={className} fullWidth />
  );
}
