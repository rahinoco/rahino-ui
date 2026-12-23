/**
 * Textarea — Category-aligned multiline control (matches Input tokens).
 */

import { useNumerals } from '../Input/Numerals';
import type { DateTimeNumerals } from '../../utils/dateTime';
import { clsx } from 'clsx';
import { forwardRef, type ReactNode, type TextareaHTMLAttributes, useId } from 'react';
import { twMerge } from 'tailwind-merge';

import { InputFrame, inputDescription } from '../Input/InputFrame';
import { hasInputText } from '../Input/InputText';

export interface TextareaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'id'> {
  numerals?: DateTimeNumerals;
  label?: ReactNode;
  error?: ReactNode;
  className?: string;
  textareaClassName?: string;
  required?: boolean;
  dense?: boolean;
  id?: string;
}

const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      error,
      className,
      textareaClassName, numerals,
      required,
      dense = false,
      rows = 4,
      id: idProp,
      ...props
    },
    ref
  ) => {
    const system = useNumerals(numerals);
    const autoId = useId();
    const id = idProp || autoId;

    const invalid = hasInputText(error) || props['aria-invalid'] === true || props['aria-invalid'] === 'true';
    return (
      <InputFrame id={id} label={label} error={error} required={required} dense={dense}
        disabled={props.disabled} readOnly={props.readOnly} invalid={invalid} className={className}>
        <textarea
          {...props}
          id={id}
          ref={ref}
          data-numerals={system} rows={rows}
          required={required}
          className={twMerge(clsx('rds-input__control resize-none rds-scroll rds-scroll-sm', textareaClassName))}
          aria-invalid={invalid || props['aria-invalid']}
          aria-describedby={inputDescription(id, undefined, error, props['aria-describedby'])}
        />
      </InputFrame>
    );
  }
);

Textarea.displayName = 'Textarea';
export default Textarea;
