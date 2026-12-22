import { clsx } from 'clsx';
import { Check, Clock, createLucideIcon, X, type LucideIcon } from 'lucide-react';
import { useId, type ComponentPropsWithoutRef, type CSSProperties } from 'react';
import { ProgressState, type ProgressStateVariant } from '../ProgressState';

export type ProgressSize = 'sm' | 'md' | 'lg';
export type ProgressStatus = 'neutral' | 'success' | 'error' | 'warning' | 'info';

interface ProgressProps {
  /** Accessible name for the task or measurement. */
  label: string;
  size?: ProgressSize;
  status?: ProgressStatus;
  locale?: string;
  dir?: 'rtl' | 'ltr';
  className?: string;
  'aria-describedby'?: string;
}

export interface LinearProgressProps extends ProgressProps {
  /** Percentage from 0 to 100. */
  value: number;
  showPercentage?: boolean;
  showStatusIcon?: boolean;
  /** Appearance of the optional status icon. Defaults to stroke. */
  statusIconVariant?: ProgressStateVariant;
  supportingText?: string;
}

export type CircularProgressProps = ProgressProps & {
  showLabel?: boolean;
} & (
  | { centerLabel?: string; centerIcon?: never; centerDate?: never; showStatusIcon?: never }
  | { centerIcon: LucideIcon; centerLabel?: never; centerDate?: never; showStatusIcon?: never }
  /** A localized day followed by the month, such as ۸ اسفند. Use the large ring. */
  | { centerDate: string; size: 'lg'; centerLabel?: never; centerIcon?: never; showStatusIcon?: never }
  /** Show the status glyph in the ring. In neutral, fall back to showLabel. */
  | { showStatusIcon: boolean; centerLabel?: never; centerIcon?: never; centerDate?: never }
) & (
  | { value: number; step?: never; totalSteps?: never }
  | { value?: never; step: number; totalSteps: number }
);

export interface CircularProgressStatusProps extends Pick<ProgressProps, 'label' | 'size' | 'dir' | 'className' | 'aria-describedby'> {
  status: 'warning' | 'error' | 'success';
}

const ExclamationMark = createLucideIcon('ExclamationMark', [
  ['line', { x1: '12', x2: '12', y1: '5', y2: '12', key: 'stem' }],
  ['line', { x1: '12', x2: '12', y1: '19', y2: '19', key: 'dot' }],
]);

const outcomeIcons = { warning: ExclamationMark, error: X, success: Check };
const statusIcons = { ...outcomeIcons, info: Clock };

function clampValue(value: number, max: number) {
  return Number.isFinite(value) ? Math.min(max, Math.max(0, value)) : 0;
}

function formatPercentage(value: number, locale: string) {
  return new Intl.NumberFormat(locale, { style: 'percent', maximumFractionDigits: 1 }).format(value / 100);
}

function LinearProgressTrack({ className, ...props }: ComponentPropsWithoutRef<'div'>) {
  return <div {...props} className={clsx('rds-linear-track__rail', 'rds-progress__track', className)} />;
}

export function LinearStepProgress({ state }: { state: 'completed' | 'active' | 'upcoming' }) {
  return <LinearProgressTrack className="rds-linear-track rds-progress rds-progress--linear" data-step-state={state} aria-hidden="true" />;
}

export function LinearProgress({
  label, value, size = 'md', status = 'neutral', locale = 'fa-IR', dir, className,
  showPercentage = false, showStatusIcon = false, statusIconVariant, supportingText, 'aria-describedby': describedBy,
}: LinearProgressProps) {
  const descriptionId = useId();
  const description = [describedBy, supportingText && descriptionId].filter(Boolean).join(' ') || undefined;
  const percentage = clampValue(value, 100);

  return (
    <div className={clsx('rds-linear-track', 'rds-progress', 'rds-progress--linear', className)} data-size={size} data-status={status} dir={dir}>
      {showStatusIcon && <ProgressState status={status === 'neutral' ? 'unidentified' : status} size={size} variant={statusIconVariant} />}
      <div className="rds-progress__body">
        {showPercentage && <bdi className="rds-progress__label" aria-hidden="true">{formatPercentage(percentage, locale)}</bdi>}
        <LinearProgressTrack role="progressbar" aria-label={label} aria-describedby={description}
          aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}>
          <div className="rds-linear-track__fill rds-progress__fill" style={{ inlineSize: `${percentage}%` }} />
        </LinearProgressTrack>
        {supportingText && <span className="rds-progress__description" id={descriptionId}>{supportingText}</span>}
      </div>
    </div>
  );
}

export function CircularProgress({
  label, value, step, totalSteps, size = 'md', status = 'neutral', locale = 'fa-IR', dir, className,
  showLabel = false, showStatusIcon, centerLabel, centerIcon, centerDate, 'aria-describedby': describedBy,
}: CircularProgressProps) {
  const dateId = useId();
  const [day, ...month] = centerDate?.trim().split(/\s+/) ?? [];
  const description = day ? [describedBy, dateId].filter(Boolean).join(' ') : describedBy;
  const isStep = step !== undefined;
  const max = isStep ? Math.max(1, Math.trunc(clampValue(totalSteps, Number.MAX_SAFE_INTEGER))) : 100;
  const current = isStep ? Math.trunc(clampValue(step, max)) : clampValue(value, max);
  const percentage = current / max * 100;
  const stepText = isStep ? `${current.toLocaleString(locale)} ${locale.startsWith('fa') ? 'از' : 'of'} ${max.toLocaleString(locale)}` : undefined;
  const displayLabel = centerLabel ?? (showLabel ? stepText ?? formatPercentage(percentage, locale) : undefined);
  const StatusIcon = showStatusIcon && status !== 'neutral' ? statusIcons[status] : undefined;
  const Icon = StatusIcon || centerIcon;

  return (
    <div className={clsx('rds-progress', 'rds-progress--circular', className)} data-size={size} data-status={status}
      data-center={day ? 'date' : StatusIcon ? 'status' : undefined} dir={dir} role="progressbar" aria-label={label}
      aria-describedby={description} aria-valuemin={0}
      aria-valuemax={max} aria-valuenow={current} aria-valuetext={stepText}>
      <svg className="rds-progress__ring" aria-hidden="true" focusable="false">
        <circle className="rds-progress__ring-track" cx="50%" cy="50%" />
        <circle className="rds-progress__arc" cx="50%" cy="50%" pathLength={100}
          data-empty={current === 0 || undefined} style={{ '--rds-progress-offset': 100 - percentage } as CSSProperties} />
      </svg>
      {Icon && <Icon className="rds-progress__icon" aria-hidden="true" focusable="false" />}
      {day && (
        <bdi id={dateId} className="rds-progress__label rds-progress__date" aria-hidden="true">
          <span className="rds-progress__date-day">{day}</span>{' '}
          <span className="rds-progress__date-month">{month.join(' ')}</span>
        </bdi>
      )}
      {!Icon && !day && displayLabel && <bdi className="rds-progress__label" aria-hidden="true">{displayLabel}</bdi>}
    </div>
  );
}

export function CircularProgressStatus({
  label, status, size = 'md', dir, className, 'aria-describedby': describedBy,
}: CircularProgressStatusProps) {
  const Icon = outcomeIcons[status];

  return (
    <div className={clsx('rds-progress', 'rds-progress--circular', 'rds-progress--outcome', className)}
      data-size={size} data-status={status} dir={dir} role="img" aria-label={label} aria-describedby={describedBy}>
      <svg className="rds-progress__ring" aria-hidden="true" focusable="false">
        <circle className="rds-progress__outcome-outline" cx="50%" cy="50%" />
      </svg>
      <Icon className="rds-progress__icon" aria-hidden="true" focusable="false" />
    </div>
  );
}
