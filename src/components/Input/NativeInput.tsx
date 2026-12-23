import type { DateTimeNumerals } from '../../utils/dateTime';
import { clsx } from 'clsx';
import { forwardRef, type InputHTMLAttributes, type MouseEventHandler, type ReactNode, useId } from 'react';
import { twMerge } from 'tailwind-merge';
import { credentialDirection } from '../../lib/credentialDirection';
import IconButton, { type IconButtonProps } from '../IconButton';
import { hasInputText } from './InputText';
import { InputFrame, inputDescription } from './InputFrame';

export interface InputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'dir'> {
  /** Opt into a string decimal or unsigned digit sequence. Other input types remain native. */
  numericMode?: 'decimal' | 'digits';
  numerals?: DateTimeNumerals;
  onValueChange?: (ascii: string) => void;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  /** Decorative by default; use iconAction for an interactive icon. */
  icon?: ReactNode;
  /** Logical edge: start is right in RTL and left in LTR. */
  iconPosition?: 'start' | 'end';
  /** Clickable icon with a 40px minimum target on touch devices. */
  iconAction?: { label: string; onClick: MouseEventHandler<HTMLButtonElement>; disabled?: boolean; size?: IconButtonProps['size'] };
  /** Content at the reading end, such as a unit or a labeled password visibility button. */
  endAdornment?: ReactNode;
  /** Sibling controls with their own layout and focus targets. */
  fieldEnd?: ReactNode;
  className?: string;
  inputClassName?: string;
  mono?: boolean;
  /** Visually hide the label; preserve its accessible name and supporting text. */
  dense?: boolean;
  controlSize?: 'sm' | 'md' | 'lg';
  /** Text script and direction are independent: Persian phone digits can still use dir="ltr". */
  textScript?: 'fa' | 'latin';
  id?: string;
  /** Credentials default to LTR in the input. An explicit direction overrides the default. */
  dir?: 'ltr' | 'rtl' | 'auto';
}

/** Native text control shared by single and segmented Input surfaces. */
export const InputControl = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  function InputControl({ className, ...props }, ref) {
    return <input {...props} ref={ref} className={twMerge(clsx('rds-input__control', className))} />;
  },
);

export const NativeInput = forwardRef<HTMLInputElement, InputProps>(function NativeInput(
  { label, helperText, error, icon, iconPosition = 'start', iconAction, endAdornment, className, inputClassName, required,
    mono, dense = false, controlSize = 'md', textScript, id: idProp, dir, fieldEnd,
    disabled, readOnly, 'aria-describedby': describedBy, 'aria-invalid': ariaInvalid, ...props }, ref
) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const hasError = hasInputText(error);
  const invalid = hasError || ariaInvalid === true || ariaInvalid === 'true';
  const description = inputDescription(id, helperText, error, describedBy);
  const iconSlot = icon ? iconAction ? <span className={`rds-input__${iconPosition}`}>
    <IconButton appearance="ghost" size={iconAction.size} aria-label={iconAction.label} onClick={iconAction.onClick}
      disabled={disabled || iconAction.disabled}>{icon}</IconButton>
  </span> : <span className="rds-input__icon" data-position={iconPosition} aria-hidden="true">{icon}</span> : null;

  return <InputFrame id={id} label={label} helperText={helperText} error={error} required={required}
    dense={dense} controlSize={controlSize} className={twMerge(clsx(className))} disabled={disabled}
    readOnly={readOnly} invalid={invalid} fieldProps={{
      dir: dir === 'auto' ? undefined : dir,
      onClick: event => {
        if (!(event.target instanceof Element) || event.target.closest('button, a, input, select, textarea, [role="button"]')) return;
        event.currentTarget.querySelector('input')?.focus();
      },
    }}>
      {iconPosition === 'start' ? iconSlot : null}
      <InputControl {...props} id={id} ref={ref} dir={dir ?? credentialDirection(props.type, props.autoComplete)} required={required} disabled={disabled} readOnly={readOnly}
        aria-describedby={description} aria-invalid={hasError ? true : ariaInvalid}
        data-text-script={textScript} data-mono={mono || undefined}
        className={inputClassName} />
      {iconPosition === 'end' ? iconSlot : null}
      {endAdornment ? <span className="rds-input__end">{endAdornment}</span> : null}
      {fieldEnd}
  </InputFrame>;
});
