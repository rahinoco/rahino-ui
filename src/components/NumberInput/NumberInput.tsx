import { Minus, Plus } from 'lucide-react';
import { forwardRef, useImperativeHandle, useRef } from 'react';
import IconButton from '../IconButton';
import Input, { type InputProps } from '../Input';

export type NumberInputProps = Omit<InputProps,
  'type' | 'value' | 'defaultValue' | 'pattern' | 'minLength' | 'maxLength' | 'size' |
  'icon' | 'iconPosition' | 'iconAction' | 'endAdornment'> & {
  value?: number | string;
  defaultValue?: number | string;
  fieldWidth?: 'narrow' | 'standard' | 'fill';
  decrementLabel?: string;
  incrementLabel?: string;
};

const NumberInput = forwardRef<HTMLInputElement, NumberInputProps>(function NumberInput(
  { fieldWidth = 'narrow', decrementLabel = 'کاهش مقدار', incrementLabel = 'افزایش مقدار',
    step, disabled, readOnly, dir, lang = 'en', controlSize = 'md', ...props }, ref,
) {
  const inputRef = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => inputRef.current!, []);
  const stepsDisabled = disabled || readOnly || (typeof step === 'string' && step.toLowerCase() === 'any');
  const stepButtonSize = controlSize === 'sm' ? 'sm' : 'md';

  function changeByStep(direction: 'up' | 'down') {
    const input = inputRef.current;
    if (!input || stepsDisabled) return;
    const previousValue = input.value;
    if (direction === 'up') input.stepUp();
    else input.stepDown();
    if (input.value !== previousValue) input.dispatchEvent(new Event('input', { bubbles: true }));
  }

  return (
    <div className="rds-number-input" dir={dir} data-rds-field-width={fieldWidth}>
      <Input {...props} ref={inputRef} type="number" dir="ltr" lang={lang} step={step} disabled={disabled} readOnly={readOnly}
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
