import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { InputFrame, inputDescription, type InputFrameProps } from '../Input/InputFrame';
import { InputControl } from '../Input/Input';
import { displayDigits, normalizeDigits, type DateTimeNumerals } from '../../utils/dateTime';

export type SegmentDraft = Record<string, string>;
export interface SegmentSpec {
  key: string;
  label: string;
  digits: number;
  min: number;
  max: number;
  step?: number;
  choices?: readonly string[];
}
export type SegmentedFieldProps = Omit<InputFrameProps, 'children' | 'id' | 'fieldProps' | 'invalid' | 'groupLabel'> & {
  id?: string;
  dir?: 'rtl' | 'ltr';
  numerals?: DateTimeNumerals;
  'aria-label'?: string;
  'aria-describedby'?: string;
  /** Fires for incomplete or invalid drafts as well as valid values. */
  onValidationChange?: (valid: boolean) => void;
};

export function useSegmentDraft<T>(value: T | null | undefined, defaultValue: T | null | undefined, serialize: (value: T | null) => SegmentDraft, formatKey: string) {
  const controlled = value !== undefined;
  const [committed, setCommitted] = useState<T | null>(defaultValue ?? null);
  const external = controlled ? value : committed;
  const serialized = serialize(external ?? null);
  const key = formatKey + (controlled ? JSON.stringify(serialized) : '');
  const [stored, setStored] = useState({ key, draft: serialized });
  if (stored.key !== key) {
    // When the format changes, convert the last committed uncontrolled value instead of reinterpreting digits.
    setStored({ key, draft: serialized });
  }
  return [stored.key === key ? stored.draft : serialized, (draft: SegmentDraft) => setStored({ key, draft }), (next: T | null) => { if (!controlled) setCommitted(next); }] as const;
}

export function SegmentField({ specs, draft, onDraft, separator, validationError, picker, ...props }: SegmentedFieldProps & {
  picker?: { content: ReactNode; open: (keyboard: boolean) => void };
  specs: SegmentSpec[];
  draft: SegmentDraft;
  onDraft: (draft: SegmentDraft) => void;
  separator: string;
  validationError?: ReactNode;
}) {
  const autoId = useId();
  const id = props.id ?? autoId;
  const refs = useRef<Array<HTMLInputElement | null>>([]);
  const [touched, setTouched] = useState(false);
  const error = props.error ?? (touched ? validationError : undefined);
  const valid = !validationError && !props.error;
  const notify = useRef(props.onValidationChange);
  notify.current = props.onValidationChange;
  useEffect(() => { notify.current?.(valid); }, [valid]);
  const numerals = props.numerals ?? 'arabext';
  const describedBy = inputDescription(id, props.helperText, error, props['aria-describedby']);
  const focus = (index: number) => refs.current[index]?.focus();
  function update(spec: SegmentSpec, text: string) {
    onDraft({ ...draft, [spec.key]: text });
  }
  return <InputFrame {...props} id={id} error={error} fieldProps={{
    className: picker ? 'rds-segment-field rds-date-field' : 'rds-segment-field',
    role: 'group',
    'aria-label': props['aria-label'] ?? (typeof props.label === 'string' ? props.label : undefined),
    'aria-labelledby': props.label != null ? `${id}-label` : undefined,
    'aria-describedby': describedBy,
    dir: props.dir ?? 'ltr',
    onClick: event => {
      if (!picker || props.disabled || props.readOnly || !(event.target instanceof Element)
        || event.target.closest('button, [popover]')) return;
      if (!(event.target instanceof HTMLInputElement)) focus(0);
      picker.open(false);
    },
    onBlur: event => { if (!event.currentTarget.contains(event.relatedTarget)) setTouched(true); },
  }}>
    {specs.map((spec, index) => {
      const raw = draft[spec.key] ?? '';
      const shown = spec.choices ? (raw ? spec.choices[Number(raw) - 1] ?? '' : '') : displayDigits(raw, numerals);
      return <span className="rds-segment-field__part" key={spec.key}>
        {index > 0 && <span className="rds-segment-field__separator" aria-hidden="true">{spec.choices ? ' ' : separator}</span>}
        <InputControl ref={node => { refs.current[index] = node; }} id={index === 0 ? id : `${id}-${spec.key}`}
          className="rds-segment-field__control" data-text-script={picker ? undefined : numerals === 'arabext' ? 'fa' : 'latin'}
          data-segment={spec.key} data-digits={spec.digits} data-choice={Boolean(spec.choices) || undefined}
          type="text" inputMode={spec.choices ? 'text' : 'numeric'} autoComplete="off" spellCheck={false}
          aria-label={spec.label} aria-describedby={describedBy} aria-invalid={Boolean(error) || undefined}
          aria-required={props.required || undefined} disabled={props.disabled} readOnly={props.readOnly}
          placeholder={spec.choices ? spec.choices[0] : numerals === 'arabext' ? spec.label : spec.key === 'year' ? 'YYYY' : spec.key === 'day' ? 'DD' : spec.key === 'hour' ? 'HH' : spec.key === 'second' ? 'ss' : spec.key === 'minute' ? 'mm' : 'MM'}
          value={shown} size={spec.digits}
          onFocus={event => event.currentTarget.select()}
          onChange={event => {
            if (props.readOnly) return;
            if (spec.choices) {
              const text = event.target.value.toLowerCase();
              const choice = spec.choices.findIndex(item => item.toLowerCase().startsWith(text));
              if (!text) update(spec, '');
              else if (choice >= 0) update(spec, String(choice + 1));
              return;
            }
            const text = normalizeDigits(event.target.value).replace(/[^0-9]/g, '').slice(0, spec.digits);
            update(spec, text);
            if (text.length === spec.digits && Number(text) >= spec.min && Number(text) <= spec.max) focus(index + 1);
          }}
          onKeyDown={event => {
            if (picker && !props.readOnly && event.altKey && event.key === 'ArrowDown') {
              event.preventDefault();
              picker.open(true);
              return;
            }
            const rtl = props.dir === 'rtl';
            if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
              event.preventDefault();
              focus(index + (event.key === 'ArrowRight' ? (rtl ? -1 : 1) : (rtl ? 1 : -1)));
              return;
            }
            if (props.readOnly) return;
            if (event.key === 'ArrowUp' || event.key === 'ArrowDown' || event.key === 'Home' || event.key === 'End') {
              event.preventDefault();
              const step = spec.step ?? 1;
              const last = spec.min + Math.floor((spec.max - spec.min) / step) * step;
              const current = raw ? Number(raw) : spec.min - step;
              const next = event.key === 'Home' ? spec.min : event.key === 'End' ? last :
                event.key === 'ArrowUp' ? (current >= last ? spec.min : Math.min(last, spec.min + (Math.floor((current - spec.min) / step) + 1) * step)) :
                  (current <= spec.min ? last : spec.min + (Math.ceil((current - spec.min) / step) - 1) * step);
              update(spec, String(next).padStart(spec.choices ? 1 : spec.digits, '0'));
            } else if (event.key === 'Delete') {
              event.preventDefault(); update(spec, '');
            } else if (spec.choices && ['a','p','A','P','ق','ب'].includes(event.key)) {
              event.preventDefault(); update(spec, ['a','A','ق'].includes(event.key) ? '1' : '2');
            } else if (event.key === 'Backspace' && !raw && index > 0) {
              event.preventDefault(); focus(index - 1);
            }
          }} />
      </span>;
    })}
    {picker?.content}
  </InputFrame>;
}




