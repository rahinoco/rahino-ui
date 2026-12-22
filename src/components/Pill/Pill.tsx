import { useState, type ComponentPropsWithRef, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';
import { guardActivation, useButtonPressFeedback, usePressed } from '../Button/buttonShared';

interface PillIconProps {
  icon?: LucideIcon;
  iconPosition?: 'start' | 'end';
  iconVisibility?: 'always' | 'selected';
}

export type PillSize = 'sm' | 'md';

export interface PillProps extends PillIconProps, Omit<ComponentPropsWithRef<'button'>,
  'aria-pressed' | 'children' | 'defaultValue' | 'role' | 'type'> {
  children: string;
  size?: PillSize;
  selected?: boolean;
  defaultSelected?: boolean;
  onSelectedChange?: (selected: boolean) => void;
}

export function Pill({
  children, icon: Icon, iconPosition = 'start', iconVisibility = 'always', size = 'md',
  selected, defaultSelected, onSelectedChange, className, disabled, onClick, ref, ...props
}: PillProps) {
  const [isSelected, setSelected] = usePressed(selected, defaultSelected, onSelectedChange);
  const blocked = Boolean(disabled) || props['aria-disabled'] === true || props['aria-disabled'] === 'true';
  const pressFeedback = useButtonPressFeedback<HTMLButtonElement>(blocked, props);
  const icon = Icon && (iconVisibility === 'always' || isSelected)
    ? <Icon className="rds-pill__icon" aria-hidden="true" focusable="false" />
    : null;

  return (
    <button
      {...props}
      {...pressFeedback}
      type="button"
      ref={ref && (node => {
        if (typeof ref === 'function') {
          const cleanup = ref(node);
          if (cleanup) return () => { cleanup(); };
        } else {
          ref.current = node;
        }
      })}
      className={className ? `rds-pill ${className}` : 'rds-pill'}
      data-size={size}
      disabled={disabled}
      aria-pressed={isSelected}
      onClick={event => guardActivation(event, blocked, event => {
        onClick?.(event);
        if (!event.defaultPrevented) setSelected(!isSelected);
      })}
    >
      <span className="rds-pill__face">
        {iconPosition === 'start' && icon}
        <span className="rds-pill__label">{children}</span>
        {iconPosition === 'end' && icon}
      </span>
    </button>
  );
}

/** A selected label with a separate action, so clicking the label does not toggle it. */
export function PillLabel({ children, action, labelProps, className, size = 'sm' }: {
  children: string;
  action?: ReactNode;
  labelProps?: Omit<ComponentPropsWithoutRef<'span'>, 'children' | 'className'>;
  className?: string;
  size?: PillSize;
}) {
  return <div className={className ? `rds-pill rds-pill--label ${className}` : 'rds-pill rds-pill--label'}
    data-size={size} data-selected data-has-action={Boolean(action) || undefined}>
    <div className="rds-pill__face">
      <span {...labelProps} className="rds-pill__label">{children}</span>
      {action}
    </div>
  </div>;
}

export interface PillGroupOption extends PillIconProps {
  value: string;
  label: string;
  disabled?: boolean;
}

type GroupAttributes = Pick<ComponentPropsWithoutRef<'div'>,
  'id' | 'className' | 'dir' | 'lang' | 'aria-describedby'>;
type GroupLabel = { label: string; 'aria-label'?: never } | { label?: never; 'aria-label': string };
type GroupSelection =
  | {
    selectionMode?: 'single';
    value?: string | null;
    defaultValue?: string | null;
    onChange?: (value: string | null) => void;
  }
  | {
    selectionMode: 'multiple';
    value?: readonly string[];
    defaultValue?: readonly string[];
    onChange?: (value: readonly string[]) => void;
  };

export type PillGroupProps = GroupAttributes & GroupLabel & GroupSelection & {
  options: readonly PillGroupOption[];
  size?: PillSize;
  disabled?: boolean;
};

export function PillGroup({ options, size, disabled, label, ...props }: PillGroupProps) {
  const [internalSingle, setInternalSingle] = useState(() =>
    props.selectionMode === 'multiple' ? null : props.defaultValue ?? null);
  const [internalMultiple, setInternalMultiple] = useState<readonly string[]>(() =>
    props.selectionMode === 'multiple' ? props.defaultValue ?? [] : []);
  const { id, className, dir, lang, 'aria-describedby': describedBy } = props;

  function isSelected(value: string) {
    if (props.selectionMode === 'multiple') return (props.value ?? internalMultiple).includes(value);
    return (props.value === undefined ? internalSingle : props.value) === value;
  }

  function change(value: string, selected: boolean) {
    if (props.selectionMode === 'multiple') {
      const current = props.value ?? internalMultiple;
      const next = selected ? [...current, value] : current.filter(item => item !== value);
      if (props.value === undefined) setInternalMultiple(next);
      props.onChange?.(next);
    } else {
      const next = selected ? value : null;
      if (props.value === undefined) setInternalSingle(next);
      props.onChange?.(next);
    }
  }

  return (
    <div
      id={id}
      className={className ? `rds-pill-group ${className}` : 'rds-pill-group'}
      dir={dir}
      lang={lang}
      role="group"
      aria-label={label ?? props['aria-label']}
      aria-describedby={describedBy}
      aria-disabled={disabled || undefined}
    >
      {label && <span className="rds-pill-group__label">{label}</span>}
      <div className="rds-pill-group__options">
        {options.map(({ value, label: optionLabel, disabled: optionDisabled, ...iconProps }) => (
          <Pill
            key={value}
            {...iconProps}
            size={size}
            disabled={disabled || optionDisabled}
            selected={isSelected(value)}
            onSelectedChange={selected => change(value, selected)}
          >
            {optionLabel}
          </Pill>
        ))}
      </div>
    </div>
  );
}
