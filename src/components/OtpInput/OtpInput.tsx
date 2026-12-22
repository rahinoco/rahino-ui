import { clsx } from 'clsx';
import { forwardRef, useId, useState, type InputHTMLAttributes, type ReactNode } from 'react';
import { toPersianDigits } from '../../utils/persianDigits';
import { hasInputText, InputLabel, InputSupportingText } from '../Input/InputText';

export interface OtpInputProps extends Pick<InputHTMLAttributes<HTMLInputElement>,
  'id' | 'name' | 'form' | 'disabled' | 'required' | 'aria-describedby' | 'aria-invalid'> {
  label: ReactNode;
  helperText?: ReactNode;
  error?: ReactNode;
  /** Accessible confirmation after the caller verifies the current code. */
  success?: ReactNode;
  /** Positive integer. Defaults to 6. */
  length?: number;
  value: string;
  onChange: (value: string) => void;
  /** Runs after onChange when a user edit produces a different full code. */
  onComplete?: (value: string) => void;
  className?: string;
}

function codeDigits(text: string) {
  return text
    .replace(/[\u0660-\u0669]/g, digit => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[\u06f0-\u06f9]/g, digit => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/[^0-9]/g, '');
}

/** One native input with decorative slots for the code. */
const OtpInput = forwardRef<HTMLInputElement, OtpInputProps>(function OtpInput({
  id: idProp, label, helperText, error, success, length = 6, value, onChange, onComplete, className,
  disabled, required, 'aria-describedby': describedBy, 'aria-invalid': ariaInvalid, ...props
}, ref) {
  const autoId = useId();
  const id = idProp ?? autoId;
  const size = Number.isSafeInteger(length) && length > 0 ? length : 6;
  const code = codeDigits(value).slice(0, size);
  const persianCode = toPersianDigits(code);
  const [selection, setSelection] = useState({ start: 0, end: 0 });
  const hasError = hasInputText(error);
  const invalid = hasError || ariaInvalid === true || ariaInvalid === 'true';
  const verified = !invalid && code.length === size && hasInputText(success);
  const successId = `${id}-success`;
  const supportId = hasError ? `${id}-error` : verified ? successId : hasInputText(helperText) ? `${id}-hint` : undefined;
  const description = [describedBy, supportId].filter(Boolean).join(' ') || undefined;
  const activeSlot = Math.min(selection.start, code.length, size - 1);

  function syncSelection(input: HTMLInputElement) {
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? start;
    setSelection(previous => previous.start === start && previous.end === end ? previous : { start, end });
  }

  function updateCode(next: string) {
    if (next === code) return;
    onChange(next);
    if (next.length === size) onComplete?.(next);
  }

  return <div className={clsx('rds-input', 'rds-otp-input', className)}>
    <InputLabel id={id} label={label} required={required} />
    <div className="rds-otp-input__field" dir="ltr" data-invalid={invalid || undefined}
      data-verified={verified || undefined} data-disabled={disabled || undefined}>
      <div className="rds-otp-input__slots" aria-hidden="true">
        {Array.from({ length: size }, (_, index) => <span className="rds-otp-input__slot" key={index}
          data-active={index === activeSlot || undefined}
          data-selected={(selection.end - selection.start > 1 && index < code.length && index >= selection.start && index < selection.end) || undefined}>
          <span className="rds-otp-input__digit--latin">{code[index]}</span>
          <span className="rds-otp-input__digit--persian">{persianCode[index]}</span>
        </span>)}
      </div>
      <input {...props} className="rds-otp-input__control" id={id} ref={ref} type="text" value={code}
        inputMode="numeric" autoComplete="one-time-code" spellCheck={false} autoCapitalize="none"
        pattern={`[0-9]{${size}}`} disabled={disabled} required={required}
        aria-describedby={description} aria-invalid={hasError ? true : ariaInvalid}
        onFocus={event => syncSelection(event.currentTarget)}
        onSelect={event => syncSelection(event.currentTarget)}
        onKeyDown={event => {
          if (event.key !== 'Backspace' || event.altKey || event.ctrlKey || event.metaKey || event.nativeEvent.isComposing) return;
          const input = event.currentTarget;
          const start = input.selectionStart ?? code.length;
          // The ring marks the digit to edit. Let native Backspace remove that digit.
          if (start === input.selectionEnd && start < code.length) input.setSelectionRange(start, start + 1);
        }}
        onClick={event => {
          if (event.detail !== 1) return;
          const input = event.currentTarget;
          const slots = input.parentElement?.querySelectorAll('.rds-otp-input__slot') ?? [];
          const index = Array.from(slots).findIndex(slot => {
            const box = slot.getBoundingClientRect();
            return event.clientX >= box.left && event.clientX < box.right && event.clientY >= box.top && event.clientY < box.bottom;
          });
          if (index < 0) return;
          const start = Math.min(index, code.length);
          input.setSelectionRange(start, Math.min(start + 1, code.length));
          syncSelection(input);
        }}
        onChange={event => {
          const input = event.currentTarget;
          const edit = event.nativeEvent as InputEvent;
          const typedDigits = edit.inputType === 'insertText' && edit.data ? codeDigits(edit.data) : undefined;
          if (typedDigits === '') {
            input.value = code;
            input.setSelectionRange(selection.start, selection.end);
            return;
          }
          let next = codeDigits(input.value);
          let caret = codeDigits(input.value.slice(0, input.selectionStart ?? input.value.length)).length;
          if (typedDigits?.length === 1 && next.length === code.length + 1) {
            // A collapsed caret inserts a digit natively. Replace the digit marked by the ring.
            const index = Math.min(caret - 1, size - 1);
            if (index >= 0 && index < code.length) {
              next = code.slice(0, index) + typedDigits + code.slice(index + 1);
              caret = index + 1;
            }
          }
          next = next.slice(0, size);
          if (next !== input.value) {
            input.value = next;
            input.setSelectionRange(caret, caret);
          }
          syncSelection(input);
          updateCode(next);
        }}
        onPaste={event => {
          event.preventDefault();
          const pasted = codeDigits(event.clipboardData.getData('text'));
          if (!pasted) return;
          const input = event.currentTarget;
          const start = input.selectionStart ?? code.length;
          const end = input.selectionEnd ?? start;
          const full = pasted.length >= size;
          const inserted = pasted.slice(0, full ? size : size - code.length + end - start);
          if (!inserted) return;
          input.setRangeText(inserted, full ? 0 : start, full ? code.length : end, 'end');
          input.dispatchEvent(new Event('input', { bubbles: true }));
          syncSelection(input);
        }} />
    </div>
    <InputSupportingText id={id} helperText={verified ? undefined : helperText} error={error} />
    <div className="sr-only" role="status" id={successId}>{verified ? success : null}</div>
  </div>;
});

export default OtpInput;
