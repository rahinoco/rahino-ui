import { Check, CircleCheck, Trash2, X } from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';

import IconButton from '../IconButton';
import type { ButtonSize } from '../Button/buttonShared';

const labelsFa = {
  delete: 'حذف', confirm: 'تأیید حذف', cancel: 'انصراف',
  deleted: 'حذف شد', kept: 'حذف لغو شد', pending: 'در حال حذف', failed: 'حذف انجام نشد',
};

export interface SpecialDeleteButtonProps {
  /** Name the target when multiple delete controls share a view. */
  itemLabel?: string;
  labels?: Partial<typeof labelsFa>;
  size?: ButtonSize;
  /** Reserve space at inline-start (horizontal) or below (vertical) for the floating actions. */
  orientation?: 'horizontal' | 'vertical';
  disabled?: boolean;
  /** Reject on failure. The parent should display the actionable error. */
  onConfirm: () => void | Promise<void>;
  /** Remove the item from the view here, after the success indication. */
  onComplete?: () => void;
  onCancel?: () => void;
  onError?: (error: unknown) => void;
}

// Inline confirmation pattern adapted from https://farsifyui.ir/components/delete-button
// These are feedback reading times, independent of CSS transition durations.
const closeAfterConfirm = 150;
const feedbackHold = { deleted: 600, kept: 600, failed: 1400 };
type Phase = 'idle' | 'open' | 'pending' | keyof typeof feedbackHold;

export function SpecialDeleteButton({
  itemLabel, labels, size = 'lg', orientation = 'horizontal', disabled = false,
  onConfirm, onComplete, onCancel, onError,
}: SpecialDeleteButtonProps) {
  const copy = { ...labelsFa, ...labels };
  const name = (label: string) => itemLabel ? `${label} ${itemLabel}` : label;
  const [phase, setPhase] = useState<Phase>('idle');
  const [retracted, setRetracted] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const group = useRef<HTMLSpanElement>(null);
  const submitting = useRef(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const complete = useRef(onComplete);
  const panelId = useId();
  const open = phase === 'open' && !disabled;
  const pending = phase === 'pending';
  const success = phase === 'deleted';
  const submittingPhase = pending || success;
  const expanded = open || (submittingPhase && !retracted);

  useEffect(() => () => clearTimeout(closeTimer.current), []);

  useEffect(() => { complete.current = onComplete; }, [onComplete]);

  useEffect(() => {
    const root = group.current;
    if (!open || !root) return;
    function dismissOutside(event: PointerEvent) {
      if (submitting.current || event.composedPath().includes(root!)) return;
      setPhase('kept');
      onCancel?.();
    }
    root.ownerDocument.addEventListener('pointerdown', dismissOutside, true);
    return () => root.ownerDocument.removeEventListener('pointerdown', dismissOutside, true);
  }, [open, onCancel]);

  useEffect(() => {
    if (phase === 'open' && disabled) setPhase('idle');
  }, [phase, disabled]);

  useEffect(() => {
    if (phase === 'idle' || phase === 'open' || phase === 'pending') return;
    const timer = setTimeout(() => {
      submitting.current = false;
      setPhase('idle');
      if (phase === 'deleted') complete.current?.();
    }, feedbackHold[phase]);
    return () => clearTimeout(timer);
  }, [phase]);

  function cancel() {
    trigger.current?.focus();
    setPhase('kept');
    onCancel?.();
  }

  async function confirm() {
    if (!open || submitting.current) return;
    submitting.current = true;
    setRetracted(false);
    closeTimer.current = setTimeout(() => setRetracted(true), closeAfterConfirm);
    trigger.current?.focus();
    setPhase('pending');
    try {
      await onConfirm();
      setPhase('deleted');
    } catch (error) {
      clearTimeout(closeTimer.current);
      submitting.current = false;
      setPhase('failed');
      onError?.(error);
    }
  }

  const action = { size: 'sm', appearance: 'ghost' } as const;
  return (
    <span
      ref={group}
      className="rds-special-delete"
      data-state={phase}
      data-orientation={orientation}
      data-size={size}
      data-expanded={expanded}
      role="group"
      aria-label={name(copy.delete)}
      onKeyDown={(event) => {
        if (open && event.key === 'Escape') {
          event.preventDefault();
          event.stopPropagation();
          cancel();
        }
      }}
    >
      <IconButton
        size={size}
        radius="more"
        ref={trigger}
        intent={success ? 'neutral' : 'danger'}
        aria-label={success ? copy.deleted : open ? copy.cancel : name(copy.delete)}
        aria-expanded={expanded}
        aria-controls={panelId}
        disabled={disabled && !submittingPhase}
        loading={pending}
        loadingLabel={copy.pending}
        onClick={() => {
          if (submitting.current) return;
          if (open) cancel();
          else setPhase('open');
        }}
      >
        {success ? <CircleCheck className="rds-special-delete__success" /> : <Trash2 />}
      </IconButton>
      <span className="rds-special-delete__panel" id={panelId} inert={!open}>
        <span className="rds-special-delete__tray">
          <span className="rds-special-delete__actions">
            <IconButton {...action} intent="danger" disabled={pending}
              aria-label={name(copy.confirm)} title={copy.confirm} onClick={confirm}>
              <Check />
            </IconButton>
            <IconButton {...action} disabled={pending} aria-label={copy.cancel} title={copy.cancel} onClick={cancel}>
              <X />
            </IconButton>
          </span>
        </span>
      </span>
      <span role="status" className="rds-button__status">
        {phase === 'deleted' || phase === 'kept' || phase === 'failed' ? copy[phase] : ''}
      </span>
    </span>
  );
}
