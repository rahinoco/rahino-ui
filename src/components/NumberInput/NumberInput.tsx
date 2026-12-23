import { toPersianDigits } from '../../foundations/format';
import { Minus, Plus } from 'lucide-react';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import IconButton from '../IconButton';
import Input, { type InputProps } from '../Input';

type SharedProps = Omit<InputProps,
  'type' | 'value' | 'defaultValue' | 'pattern' | 'minLength' | 'maxLength' | 'size' |
  'icon' | 'iconPosition' | 'iconAction' | 'endAdornment'> & {
  fieldWidth?: 'narrow' | 'standard' | 'fill';
  decrementLabel?: string;
  incrementLabel?: string;
};

export type NumberInputProps = SharedProps & ({
  exact?: false;
  value?: number | string;
  defaultValue?: number | string;
  onValueChange?: never;
  onStep?: never;
} | {
  exact: true;
  value: string;
  defaultValue?: never;
  onValueChange: (decimal: string) => void;
  onStep: (direction: 'up' | 'down', decimal: string) => void;
});

function normalize(value: string) {
  return value.replace(/[۰-۹٠-٩]/g, digit => String(digit.charCodeAt(0) & 15)).replace(/٫/g, '.');
}

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { fieldWidth = 'narrow', decrementLabel = 'کاهش مقدار', incrementLabel = 'افزایش مقدار',
    exact, name, value, onValueChange, onStep, step, disabled, readOnly, dir, lang = 'en', controlSize = 'md', ...props }, ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);
  const stepsDisabled = disabled || readOnly || (!exact && typeof step === 'string' && step.toLowerCase() === 'any');
  const stepButtonSize = controlSize === 'sm' ? 'sm' : 'md';

  function changeByStep(direction: 'up' | 'down') {
    const input = inputRef.current;
    if (!input || stepsDisabled) return;
    if (exact) {
      onStep(direction, normalize(value));
      return;
    }
    const previousValue = input.value;
    if (direction === 'up') input.stepUp();
    else input.stepDown();
    if (input.value !== previousValue) input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  const decimal = exact ? normalize(value) : '';
  const persian = props.textScript ? props.textScript === 'fa' : lang.startsWith('fa');
  const display = persian ? toPersianDigits(decimal).replace('.', '٫') : decimal;
  return (
    <div className="rds-number-input" dir={dir} data-rds-field-width={fieldWidth}>
      {exact && name && <input type="hidden" name={name} form={props.form} disabled={disabled} value={decimal} />}
      <Input {...props} name={exact ? undefined : name} ref={inputRef} type={exact ? 'text' : 'number'}
        inputMode={exact ? 'decimal' : props.inputMode}
        value={exact ? display : value}
        onChange={exact ? event => {
          const field = event.currentTarget;
          const next = normalize(field.value);
          if (!/^-?\d*(?:\.\d*)?$/.test(next)) return;
          const cursor = field.selectionStart;
          props.onChange?.(event);
          onValueChange(next);
          if (cursor != null) queueMicrotask(() => {
            if (document.activeElement === field && normalize(field.value) === next) field.setSelectionRange(cursor, cursor);
          });
        } : props.onChange} dir="ltr" lang={lang} step={step} disabled={disabled} readOnly={readOnly}
        controlSize={controlSize} icon={<Minus />}
        iconAction={{ label: decrementLabel, onClick: () => changeByStep('down'), disabled: stepsDisabled, size: stepButtonSize }}
        endAdornment={(
          <IconButton appearance="ghost" size={stepButtonSize} aria-label={incrementLabel}
            disabled={stepsDisabled} onClick={() => changeByStep('up')}>
            <Plus />
          </IconButton>
        )} />
    </div>
  );
});

export default NumberInput;
