import { normalizeDecimal } from '../Input/Numerals';
import { Minus, Plus } from 'lucide-react';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import IconButton from '../IconButton';
import Input, { type InputProps } from '../Input';

type SharedProps = Omit<InputProps,
  'numericMode' | 'onValueChange' | 'type' | 'value' | 'defaultValue' | 'pattern' | 'minLength' | 'maxLength' | 'size' |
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

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { fieldWidth = 'narrow', decrementLabel = 'کاهش مقدار', incrementLabel = 'افزایش مقدار',
    exact, name, value, onValueChange, onStep, step, disabled, readOnly, dir, lang, controlSize = 'md', ...props }, ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);
  const stepsDisabled = disabled || readOnly || (!exact && typeof step === 'string' && step.toLowerCase() === 'any');
  const stepButtonSize = controlSize === 'sm' ? 'sm' : 'md';

  function changeByStep(direction: 'up' | 'down') {
    const input = inputRef.current;
    if (!input || stepsDisabled) return;
    if (exact) {
      onStep(direction, normalizeDecimal(value));
      return;
    }
    const previousValue = input.value;
    if (direction === 'up') input.stepUp();
    else input.stepDown();
    if (input.value !== previousValue) input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  return (
    <div className="rds-number-input" dir={dir} data-rds-field-width={fieldWidth}>
      <Input {...props} name={name} ref={inputRef} type={exact ? 'text' : 'number'}
        numericMode={exact ? 'decimal' : undefined} onValueChange={onValueChange}
        value={value} dir="ltr" lang={lang ?? (exact ? undefined : 'en')} step={step} disabled={disabled} readOnly={readOnly}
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
