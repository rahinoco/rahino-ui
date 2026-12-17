import { type ReactNode, type HTMLAttributes } from 'react';
import { clsx } from 'clsx';
import { InputLabel, InputSupportingText, hasInputText } from './InputText';

export interface InputFrameProps {
  id: string;
  label?: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  required?: boolean;
  dense?: boolean;
  controlSize?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  readOnly?: boolean;
  invalid?: boolean;
  className?: string;
  fieldProps?: HTMLAttributes<HTMLDivElement>;
  groupLabel?: boolean;
  children: ReactNode;
}

export function inputDescription(id: string, helperText?: ReactNode, error?: ReactNode, describedBy?: string) {
  return [describedBy, hasInputText(error) ? `${id}-error` : hasInputText(helperText) ? `${id}-hint` : undefined].filter(Boolean).join(' ') || undefined;
}

/** Shared Input recipe shell, including its label, focus surface and supporting text. */
export function InputFrame({ id, label, helperText, error, required, dense, controlSize = 'md', disabled, readOnly, invalid, className, fieldProps, groupLabel, children }: InputFrameProps) {
  return <div className={clsx('rds-input', className)} data-control-size={controlSize}>
    <InputLabel id={id} label={label} required={required} hidden={dense} activateOnClick={false} group={groupLabel} />
    <div {...fieldProps} aria-labelledby={groupLabel && label != null ? `${id}-label` : fieldProps?.['aria-labelledby']} className={clsx('rds-input__field', fieldProps?.className)}
      data-invalid={invalid || hasInputText(error) || undefined} data-disabled={disabled || undefined} data-readonly={readOnly || undefined}>
      {children}
    </div>
    <InputSupportingText id={id} helperText={helperText} error={error} />
  </div>;
}

