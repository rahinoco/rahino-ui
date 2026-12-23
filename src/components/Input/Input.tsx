import { DecimalEditor } from './DecimalEditor';
import { useNumerals } from './Numerals';
import { forwardRef } from 'react';
import { NativeInput, type InputProps } from './NativeInput';

export { InputControl, type InputProps } from './NativeInput';

/** Filled text input. State approval is tracked separately from implementation. */
const Input = forwardRef<HTMLInputElement, InputProps>(function Input(props, ref) {
  const { numericMode, onValueChange, numerals, ...native } = props;
  const system = useNumerals(numerals, native.textScript);
  if (numericMode && (!native.type || ['text', 'tel', 'search'].includes(native.type))) {
    return <DecimalEditor {...native} mode={numericMode} onValueChange={onValueChange} system={system} ref={ref} />;
  }
  return <NativeInput {...native} ref={ref} />;
});

Input.displayName = 'Input';
export default Input;
