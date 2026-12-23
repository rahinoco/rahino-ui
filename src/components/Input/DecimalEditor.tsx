import { forwardRef, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { displayDigits, type DateTimeNumerals } from '../../utils/dateTime';
import { normalizeDecimal } from './Numerals';
import { NativeInput, type InputProps } from './NativeInput';

type Edit = { value: string; start: number; end: number };
type Props = InputProps & { mode: 'digits' | 'decimal'; system: DateTimeNumerals };

export const DecimalEditor = forwardRef<HTMLInputElement, Props>(function DecimalEditor({
  mode, system, name, value, defaultValue, onValueChange, onChange, onCompositionStart, onCompositionEnd,
  onKeyDown, onBeforeInput, ...props
}, ref) {
  const field = useRef<HTMLInputElement>(null);
  useImperativeHandle(ref, () => field.current!, []);
  const initial = normalizeDecimal(String(defaultValue ?? ''));
  const [internal, setInternal] = useState(initial);
  const [composition, setComposition] = useState<string>();
  const composing = useRef(false);
  const ascii = value === undefined ? internal : normalizeDecimal(String(value));
  const shown = system === 'latn' ? ascii : displayDigits(ascii).replace('.', '٫').replace('-', '−');
  const pending = useRef<Edit | null>(null);
  const history = useRef<{ past: Edit[]; future: Edit[] }>({ past: [], future: [] });
  const previousValue = useRef(ascii);
  const before = useRef<Edit | null>(null);
  const snapshot = (node: HTMLInputElement): Edit => ({
    value: ascii, start: node.selectionStart ?? 0, end: node.selectionEnd ?? 0,
  });

  useLayoutEffect(() => {
    const form = field.current?.form;
    if (!form) return;
    const reset = (event: Event) => queueMicrotask(() => {
      if (event.defaultPrevented || !field.current) return;
      history.current = { past: [], future: [] };
      setComposition(undefined);
      composing.current = false;
      before.current = pending.current = null;
      if (value === undefined) setInternal(initial);
    });
    form.addEventListener('reset', reset);
    return () => form.removeEventListener('reset', reset);
  }, [initial, props.form, value === undefined]);

  // Every substitution is one UTF-16 code unit. Restore the range after React writes the localized value.
  useLayoutEffect(() => {
    const node = field.current;
    const edit = pending.current;
    if (ascii !== previousValue.current && edit?.value !== ascii) {
      // A replacement from the form owner must not undo back into an unrelated record.
      history.current = { past: [], future: [] };
      before.current = null;
    }
    previousValue.current = ascii;
    if (edit && node && node === document.activeElement && edit.value === ascii) {
      node.setSelectionRange(edit.start, edit.end);
    }
    pending.current = null;
  });

  function apply(edit: Edit) {
    pending.current = edit;
    if (value === undefined) setInternal(edit.value);
    onValueChange?.(edit.value);
  }

  function accept(node: HTMLInputElement) {
    const next = normalizeDecimal(node.value);
    const previous = before.current;
    before.current = null;
    if (!(mode === 'digits' ? /^\d*$/ : /^[+-]?\d*(?:\.\d*)?$/).test(next) || next === ascii) {
      if (previous) queueMicrotask(() => {
        if (document.activeElement === node && node.value === shown) node.setSelectionRange(previous.start, previous.end);
      });
      return;
    }
    const edit = snapshot(node);
    const cursor = Math.max(0, edit.start - next.length + ascii.length);
    const { past } = history.current;
    past.push(previous ?? { value: ascii, start: cursor, end: cursor });
    if (past.length > 100) past.shift();
    history.current.future = [];
    apply({ ...edit, value: next });
  }

  return <>
    <NativeInput {...props} ref={field} dir={props.dir ?? 'ltr'} value={composition ?? shown}
      textScript={system === 'latn' ? 'latin' : 'fa'} inputMode={props.inputMode ?? (mode === 'decimal' ? 'decimal' : 'numeric')}
      onBeforeInput={event => {
        if (!composing.current) before.current = snapshot(event.currentTarget);
        onBeforeInput?.(event);
      }}
      onCompositionStart={event => {
        composing.current = true;
        before.current = snapshot(event.currentTarget);
        onCompositionStart?.(event);
      }}
      onCompositionEnd={event => {
        composing.current = false;
        setComposition(undefined);
        accept(event.currentTarget);
        onCompositionEnd?.(event);
      }}
      onChange={event => {
        onChange?.(event);
        if (composing.current) setComposition(event.currentTarget.value);
        else accept(event.currentTarget);
      }}
      onKeyDown={event => {
        onKeyDown?.(event);
        if (event.defaultPrevented || composing.current || props.readOnly || !(event.ctrlKey || event.metaKey)) return;
        const key = event.key.toLowerCase();
        if (key !== 'z' && key !== 'y') return;
        const redo = key === 'y' || event.shiftKey;
        const { past, future } = history.current;
        const edit = (redo ? future : past).pop();
        event.preventDefault();
        if (!edit) return;
        (redo ? past : future).push(snapshot(event.currentTarget));
        apply(edit);
      }} />
    {name && <input type="hidden" name={name} form={props.form} disabled={props.disabled} value={ascii} />}
  </>;
});
