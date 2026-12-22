import { X } from 'lucide-react';
import { useLayoutEffect, useRef, type ReactElement } from 'react';

import Button from '../Button';
import IconButton from '../IconButton';
import { ProgressState, type ProgressStateStatus } from '../ProgressState';
import { Tooltip } from '../Tooltip';

export type ToastVariant = 'neutral' | 'informative' | 'positive' | 'negative';
export type ToastCountdownTone = 'red' | 'green' | 'blue' | 'amber' | 'plum';

export interface ToastProps {
  message: string;
  description?: string;
  variant?: ToastVariant;
  open?: boolean;
  durationMs?: number;
  countdownTone?: ToastCountdownTone;
  action?:
    | { icon: ReactElement; label: string; onPress: () => void }
    | { href: string; label: string };
  onDismiss: () => void;
  dismissLabel?: string;
}

const statuses = {
  neutral: null,
  informative: 'info',
  positive: 'success',
  negative: 'error',
} satisfies Record<ToastVariant, ProgressStateStatus | null>;

const countdownTones = {
  neutral: 'plum',
  informative: 'blue',
  positive: 'green',
  negative: 'red',
} satisfies Record<ToastVariant, ToastCountdownTone>;

export function Toast(props: ToastProps) {
  return <ToastBody {...props} />;
}

/** Shared by the standalone toast and the viewport's measured layers. */
export function ToastBody({
  message,
  description,
  variant = 'neutral',
  open = true,
  durationMs = 5000,
  countdownTone = countdownTones[variant],
  action,
  onDismiss,
  dismissLabel = 'بستن اعلان',
  paused,
  onMeasure,
}: ToastProps & { paused?: boolean; onMeasure?: (height: number) => void }) {
  const status = statuses[variant];
  const linkAction = action && 'href' in action ? action : undefined;
  const timed = Number.isFinite(durationMs) && durationMs > 0;
  const toastRef = useRef<HTMLDivElement>(null);
  const countdownRef = useRef<HTMLSpanElement>(null);
  const dismissRef = useRef(onDismiss);
  const animationRef = useRef<Animation | null>(null);
  const inViewport = paused !== undefined;

  useLayoutEffect(() => {
    dismissRef.current = onDismiss;
  }, [onDismiss]);

  useLayoutEffect(() => {
    const toast = toastRef.current;
    if (!toast || !onMeasure) return;

    onMeasure(parseFloat(getComputedStyle(toast).blockSize));
    const observer = new ResizeObserver(([entry]) => onMeasure(entry.borderBoxSize[0].blockSize));
    observer.observe(toast, { box: 'border-box' });
    return () => observer.disconnect();
  }, [onMeasure]);

  useLayoutEffect(() => {
    const toast = toastRef.current;
    const countdown = countdownRef.current;
    if (!toast || !countdown || !open) return;

    // The animation is also the dismissal clock, including when its layer is hidden.
    const animation = countdown.animate(
      [{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }],
      { duration: durationMs, fill: 'both' },
    );
    animationRef.current = animation;
    animation.onfinish = () => dismissRef.current();

    function syncPlayback(event?: MouseEvent | FocusEvent) {
      if (!toast || animation.playState === 'finished') return;

      const nextFocus = event?.relatedTarget;
      const focused = event?.type === 'focusout'
        ? nextFocus instanceof Node && toast.contains(nextFocus)
        : event?.type === 'focusin' || toast.matches(':focus-within');
      const hovered = event?.type === 'mouseenter'
        || (event?.type !== 'mouseleave' && toast.matches(':hover'));

      if (focused || hovered) {
        animation.pause();
      } else if (animation.playState === 'paused') {
        animation.play();
      }
    }

    const interactionEvents = ['mouseenter', 'mouseleave', 'focusin', 'focusout'] as const;
    if (!inViewport) {
      syncPlayback();
      for (const event of interactionEvents) toast.addEventListener(event, syncPlayback);
    }
    return () => {
      animationRef.current = null;
      animation.onfinish = null;
      animation.cancel();
      for (const event of interactionEvents) toast.removeEventListener(event, syncPlayback);
    };
  }, [open, durationMs, message, variant, inViewport]);

  useLayoutEffect(() => {
    const animation = animationRef.current;
    if (!inViewport || !animation || animation.playState === 'finished') return;
    if (paused) animation.pause();
    else if (animation.playState === 'paused') animation.play();
  }, [paused, inViewport, open, durationMs, message, variant]);

  return (
    <div
      ref={toastRef}
      className="rds-toast"
      data-variant={variant}
      data-open={open}
      data-align-title={Boolean(description || linkAction) || undefined}
      inert={!open}
    >
      {timed && (
        <span className="rds-toast__countdown" aria-hidden="true">
          <span ref={countdownRef} className="rds-toast__countdown-fill" data-tone={countdownTone} />
        </span>
      )}
      <div className="rds-toast__content">
        {status && <ProgressState status={status} variant="fill" />}
        <div className="rds-toast__message" role={variant === 'negative' ? 'alert' : 'status'}>
          <span>{message}</span>
          {description && <span className="rds-toast__description">{description}</span>}
        </div>
        {linkAction && (
          <Button className="rds-toast__link" appearance="ghost" size="sm" href={linkAction.href}>
            <span className="rds-toast__link-label">{linkAction.label}</span>
          </Button>
        )}
      </div>
      <div className="rds-toast__controls">
        {action && !('href' in action) && (
          <Tooltip content={action.label}>
            <IconButton appearance="ghost" size="sm" aria-label={action.label} onClick={action.onPress}>
              {action.icon}
            </IconButton>
          </Tooltip>
        )}
        <IconButton className="rds-toast__dismiss" appearance="ghost" size="sm" aria-label={dismissLabel} onClick={onDismiss}>
          <X />
        </IconButton>
      </div>
    </div>
  );
}
