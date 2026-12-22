import * as React from 'react';
import Select from '../Select';
import { cn } from '../../lib/cn';
import { getDefaultClassNames, useDayPicker, type DayButton, type DropdownProps } from './engine';

export function CalendarDropdown({
  'aria-label': label,
  className,
  disabled,
  options,
  value,
  onChange,
}: DropdownProps) {
  const { dayPickerProps } = useDayPicker();
  return (
    <Select
      aria-label={label}
      className={className}
      controlSize="sm"
      dir={dayPickerProps.dir === 'rtl' ? 'rtl' : 'ltr'}
      textScript={dayPickerProps.locale?.code?.startsWith('fa') ? 'fa' : 'latin'}
      width="fit"
      searchable={false}
      disabled={disabled}
      options={options?.map((option) => ({ ...option, value: String(option.value) }))}
      value={value == null ? null : String(value)}
      onChange={(next) => {
        // DayPicker reads target.value to apply its calendar-aware month or year change.
        onChange?.({ target: { value: next } } as React.ChangeEvent<HTMLSelectElement>);
      }}
    />
  );
}

export function CalendarDayButton({
  className,
  day,
  modifiers,
  color: _color,
  ...props
}: React.ComponentProps<typeof DayButton>) {
  const defaultClassNames = getDefaultClassNames();

  const ref = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (modifiers.focused) ref.current?.focus();
  }, [modifiers.focused]);

  return (
    <button
      ref={ref}
      type="button"
      aria-current={modifiers.today ? 'date' : undefined}
      data-day={day.date.toLocaleDateString()}
      data-selected-single={
        modifiers.selected &&
        !modifiers.range_start &&
        !modifiers.range_end &&
        !modifiers.range_middle
      }
      data-range-start={modifiers.range_start}
      data-range-end={modifiers.range_end}
      data-range-middle={modifiers.range_middle}
      className={cn('rds-calendar__day-button', defaultClassNames.day_button, className)}
      {...props}
    />
  );
}
