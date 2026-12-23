import { useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { InputFrame, inputDescription } from '../Input/InputFrame';
import { usePickerPosition } from './usePickerPosition';

interface PickerFieldProps {
  label?: string;
  error?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
  placeholder: string;
  value: string;
  icon: ReactNode;
  children: (close: () => void) => ReactNode;
}

export function PickerField({ value, placeholder, icon, children, ...props }: PickerFieldProps) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const expanded = open && !props.disabled;
  const title = props.label || placeholder;
  function close() {
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }
  usePickerPosition(expanded, trigger, panel);
  useLayoutEffect(() => {
    if (!expanded) { setOpen(false); return; }
    const popup = panel.current!;
    const outside = (event: Event) => {
      if (event.target instanceof Node && !popup.contains(event.target) && !trigger.current?.contains(event.target)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      event.preventDefault();
      event.stopPropagation();
      close();
    };
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    document.addEventListener('keydown', escape);
    const first = popup.querySelector<HTMLElement>('button[data-day][tabindex="0"]:enabled')
      ?? popup.querySelector<HTMLElement>('[aria-pressed="true"]:enabled, button[data-day]:enabled')
      ?? popup.querySelector<HTMLElement>('button:enabled');
    first?.focus({ preventScroll: true });
    first?.scrollIntoView({ block: 'nearest' });
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
      document.removeEventListener('keydown', escape);
    };
  }, [expanded]);

  return <InputFrame {...props} id={id}>
    <button ref={trigger} id={id} type="button" className="rds-input__control rds-picker-trigger"
      aria-label={value ? [title, value].join('، ') : title} aria-describedby={inputDescription(id, undefined, props.error)}
      aria-invalid={Boolean(props.error) || undefined} aria-haspopup="dialog" aria-expanded={expanded}
      aria-controls={expanded ? id + '-popup' : undefined} disabled={props.disabled}
      onClick={() => setOpen(!expanded)}>
      <bdi dir={value ? "ltr" : "auto"} data-empty={!value || undefined}>{value || placeholder}</bdi>{icon}
    </button>
    {expanded && <div ref={panel} id={id + '-popup'} role="dialog" aria-label={title} popover="manual"
      data-phase="open" className="rds-date-field__popup rds-scroll" data-scroll-size="sm">
      {children(close)}
    </div>}
  </InputFrame>;
}
