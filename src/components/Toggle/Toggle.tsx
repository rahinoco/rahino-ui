import { clsx } from 'clsx';
import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { useButtonPressFeedback, usePressed } from '../Button/buttonShared';

export type ToggleSize = 'sm' | 'md' | 'lg' | 'xl';
export type ToggleVariant = 'neutral' | 'brand';

type ToggleLabel =
  | { label: NonNullable<ReactNode>; 'aria-label'?: string; 'aria-labelledby'?: string }
  | { label?: never; 'aria-label': string; 'aria-labelledby'?: string }
  | { label?: never; 'aria-label'?: string; 'aria-labelledby': string };

export type ToggleProps = Omit<ComponentPropsWithoutRef<'button'>,
  'children' | 'type' | 'role' | 'value' | 'aria-checked' | 'aria-pressed' | 'aria-readonly' |
  'aria-disabled' | 'aria-label' | 'aria-labelledby'> & ToggleLabel & {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  description?: ReactNode;
  size?: ToggleSize;
  variant?: ToggleVariant;
  readOnly?: boolean;
};

/** An on/off control for a setting that takes effect immediately. */
export function Toggle({
  checked, defaultChecked, onCheckedChange, label, description,
  size = 'md', variant = 'neutral', disabled, readOnly, className,
  'aria-label': ariaLabel, 'aria-labelledby': labelledBy, 'aria-describedby': describedBy,
  onClick, ...buttonProps
}: ToggleProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const [isChecked, setChecked] = usePressed(checked, defaultChecked, onCheckedChange);
  const blocked = Boolean(disabled || readOnly);
  const pressFeedback = useButtonPressFeedback(blocked, buttonProps);

  return (
    <button
      {...buttonProps}
      {...pressFeedback}
      type="button"
      role="switch"
      disabled={disabled}
      aria-checked={isChecked}
      aria-readonly={readOnly || undefined}
      aria-label={ariaLabel}
      aria-labelledby={labelledBy ?? (!ariaLabel && label != null ? labelId : undefined)}
      aria-describedby={clsx(describedBy, description != null && descriptionId) || undefined}
      className={clsx('rds-toggle', className)}
      data-size={size}
      data-variant={variant}
      data-standalone={label == null && description == null ? '' : undefined}
      data-has-description={description != null ? '' : undefined}
      onClick={event => {
        if (blocked) return;
        onClick?.(event);
        if (!event.defaultPrevented) setChecked(!isChecked);
      }}
    >
      <span className="rds-toggle__track-slot" aria-hidden="true">
        <span className="rds-toggle__track" />
      </span>
      {(label != null || description != null) && (
        <span className="rds-toggle__copy">
          {label != null && <span id={labelId}>{label}</span>}
          {description != null && (
            <span className="rds-toggle__description rds-type-body-sm" id={descriptionId}>{description}</span>
          )}
        </span>
      )}
    </button>
  );
}
