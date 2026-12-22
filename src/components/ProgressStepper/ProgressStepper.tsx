import { clsx } from 'clsx';
import type { ComponentPropsWithoutRef } from 'react';
import { LinearProgress, LinearStepProgress } from '../Progress/Progress';
import { ProgressState } from '../ProgressState';

export interface ProgressStepperStep {
  id: string;
  title: string;
}

export type ProgressStepperCurrentStatus = 'info' | 'warning' | 'error';
export type ProgressStepperStatusDisplay = 'icon' | 'icon-and-text' | 'text' | 'none';
export type ProgressStepperStatusPlacement = 'above' | 'below';
export type ProgressStepperVariant = 'progress' | 'solid';
type StepStatus = ProgressStepperCurrentStatus | 'success' | 'neutral';

export interface ProgressStepperProps extends Omit<ComponentPropsWithoutRef<'ol'>, 'children' | 'aria-label'> {
  label: string;
  steps: readonly ProgressStepperStep[];
  /** Zero-based index. Pass steps.length when the wizard is complete. */
  currentStep: number;
  /** Solid bars show the stage state. Progress bars can show a percentage. Defaults to progress. */
  variant?: ProgressStepperVariant;
  /** Percentage of the current stage, when known. Used by the progress variant. */
  currentProgress?: number;
  currentStatus?: ProgressStepperCurrentStatus;
  /** Defaults to icon-and-text. None keeps the status available to assistive technology. */
  statusDisplay?: ProgressStepperStatusDisplay;
  /** Placement relative to each stage's progress bar. Defaults to above. */
  statusPlacement?: ProgressStepperStatusPlacement;
  /** Defaults to fa-IR. Override status labels for other languages. */
  locale?: string;
  statusLabels?: Record<StepStatus, string>;
}

const defaultStatusLabels = {
  fa: { success: 'تکمیل شد', info: 'در حال انجام', warning: 'نیاز به بررسی', error: 'ناموفق', neutral: 'در انتظار' },
  en: { success: 'Completed', info: 'In progress', warning: 'Needs review', error: 'Failed', neutral: 'Upcoming' },
};

export function ProgressStepper({
  label, steps, currentStep, currentProgress, currentStatus = 'info', variant = 'progress', statusDisplay = 'icon-and-text',
  statusPlacement = 'above', locale = 'fa-IR', statusLabels, className, ...props
}: ProgressStepperProps) {
  const index = Number.isFinite(currentStep) ? Math.min(steps.length, Math.max(0, Math.trunc(currentStep))) : 0;
  const labels = statusLabels ?? defaultStatusLabels[locale.toLowerCase().startsWith('fa') ? 'fa' : 'en'];

  return (
    <ol {...props} aria-label={label} role="list" className={clsx('rds-progress-stepper', className)}
      data-status-display={statusDisplay} data-status-placement={statusPlacement}>
      {steps.map((step, position) => {
        const current = position === index;
        const completed = position < index;
        const status = current ? currentStatus : completed ? 'success' : 'neutral';
        const progress = completed ? 100 : current ? currentProgress : undefined;
        const indicator = statusDisplay === 'none' ? <span className="sr-only">{labels[status]}</span> : (
          <span className="rds-progress-stepper__status rds-type-caption-sm">
            {statusDisplay !== 'text' && (
              <ProgressState size="sm" status={status === 'neutral' ? 'unidentified' : status} variant="fill"
                tone={variant === 'solid' ? (completed ? 'brand' : 'neutral') : undefined}
                label={statusDisplay === 'icon' ? labels[status] : undefined} />
            )}
            {statusDisplay !== 'icon' && <span>{labels[status]}</span>}
          </span>
        );

        return (
          <li key={step.id} className="rds-progress-stepper__step" aria-current={current ? 'step' : undefined}>
            <span className="rds-type-label-sm">{step.title}</span>
            {statusPlacement === 'above' && indicator}
            {variant === 'solid' ? (
              <LinearStepProgress state={completed ? 'completed' : current ? 'active' : 'upcoming'} />
            ) : (
              <div aria-hidden={!current || progress === undefined ? true : undefined}>
                <LinearProgress label={step.title} value={progress ?? 0} status={status} />
              </div>
            )}
            {statusPlacement === 'below' && indicator}
          </li>
        );
      })}
    </ol>
  );
}
