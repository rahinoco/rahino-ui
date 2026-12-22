import { clsx } from 'clsx';
import { useId, type ComponentPropsWithoutRef, type ReactNode } from 'react';

export type RadioVariant = 'simple' | 'item' | 'item-desc';

export interface RadioProps extends Omit<ComponentPropsWithoutRef<'input'>,
  'type' | 'name' | 'children' | 'role' | 'aria-checked' | 'aria-label' | 'aria-labelledby'> {
  name: string;
  label: ReactNode;
  variant?: RadioVariant;
  description?: ReactNode;
}

/** One option in a native, single-selection radio group. */
export function Radio({ label, variant = 'simple', description, className, 'aria-describedby': describedBy, ...inputProps }: RadioProps) {
  const id = useId();
  const labelId = `${id}-label`;
  const descriptionId = `${id}-description`;
  const showDescription = variant === 'item-desc' && Boolean(description);

  return (
    <label className={clsx('rds-radio', className)} data-variant={variant}>
      <input
        {...inputProps}
        type="radio"
        className="rds-radio__input"
        aria-labelledby={labelId}
        aria-describedby={clsx(describedBy, showDescription && descriptionId) || undefined}
      />
      <span className="rds-radio__indicator" aria-hidden="true" />
      <span className="rds-radio__label" id={labelId}>{label}</span>
      {showDescription && <span className="rds-radio__description" id={descriptionId}>{description}</span>}
    </label>
  );
}
