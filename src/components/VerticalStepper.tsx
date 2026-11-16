import { clsx } from 'clsx';
import { Clock } from 'lucide-react';
import { useId, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { VerticalAnimatedChevron } from './AnimatedChevron';
import IconButton from './IconButton';
import { CircularProgress, CircularProgressStatus } from './Progress';

export type VerticalStepperStatus = 'completed' | 'active' | 'upcoming';

interface StepContent {
  id: string;
  title: string;
  description?: string;
  /** Optional content revealed below the step summary. */
  expandedContent?: ReactNode;
  /** Opens this step on mount when it has expandable content. Defaults to false. */
  defaultExpanded?: boolean;
}

export type VerticalStepperStep = StepContent & (
  | { status: 'active'; progress?: number } // Percentage from 0 to 100, when known.
  | { status: 'completed' | 'upcoming'; progress?: never }
);

export interface VerticalStepperProps extends Omit<ComponentPropsWithoutRef<'ol'>, 'children'> {
  steps: readonly VerticalStepperStep[];
  /** Locale for progress values and default status labels. Defaults to fa-IR. */
  locale?: string;
  /** Overrides the visible status text for each state. */
  statusLabels?: Record<VerticalStepperStatus, string>;
}

const defaultStatusLabels = {
  fa: { completed: 'تکمیل شد', active: 'در حال انجام', upcoming: 'در انتظار' },
  en: { completed: 'Completed', active: 'In progress', upcoming: 'Upcoming' },
};

function StepIndicator({ step, locale }: { step: VerticalStepperStep; locale: string }) {
  const progress = step.status === 'active' ? step.progress : undefined;
  if (progress !== undefined) {
    return (
      <div className="rds-stepper__indicator">
        <CircularProgress size="sm" status="info" label={step.title} locale={locale} value={progress} showLabel />
      </div>
    );
  }

  // The visible status already provides the meaning of these indicators.
  return (
    <div className="rds-stepper__indicator" aria-hidden="true">
      {step.status === 'completed' ? (
        <CircularProgressStatus size="sm" status="success" label={step.title} />
      ) : step.status === 'active' ? (
        <CircularProgress size="sm" status="info" label={step.title} value={0} centerIcon={Clock} />
      ) : (
        <CircularProgress size="sm" label={step.title} value={0} />
      )}
    </div>
  );
}

function StepRow({ step, statusLabel, locale, language }: {
  step: VerticalStepperStep;
  statusLabel: string;
  locale: string;
  language: keyof typeof defaultStatusLabels;
}) {
  const detailsId = useId();
  const [expanded, setExpanded] = useState(step.defaultExpanded ?? false);
  const { expandedContent } = step;
  const expandable = expandedContent != null && typeof expandedContent !== 'boolean' && expandedContent !== '';

  return (
    <li className="rds-stepper__step" data-status={step.status} data-expandable={expandable || undefined}
      aria-current={step.status === 'active' ? 'step' : undefined}>
      <div className="rds-stepper__content">
        <div className="rds-type-label-md">{step.title}</div>
        <div className="rds-type-caption-sm rds-stepper__secondary">{statusLabel}</div>
        {step.description && <div className="rds-type-body-sm rds-stepper__secondary">{step.description}</div>}
      </div>
      <StepIndicator step={step} locale={locale} />
      {expandable && (
        <>
          <IconButton
            appearance="ghost"
            size="sm"
            className="rds-stepper__disclosure"
            aria-label={language === 'fa' ? `جزئیات ${step.title}` : `Details for ${step.title}`}
            aria-expanded={expanded}
            aria-controls={detailsId}
            onClick={() => setExpanded(open => !open)}
          >
            <VerticalAnimatedChevron expanded={expanded} size="sm" />
          </IconButton>
          <div id={detailsId} hidden={!expanded} className="rds-stepper__details rds-type-body-sm rds-stepper__secondary">
            {expandedContent}
          </div>
        </>
      )}
    </li>
  );
}

export function VerticalStepper({
  steps, locale = 'fa-IR', statusLabels, className, ...props
}: VerticalStepperProps) {
  const language = locale.toLowerCase().startsWith('fa') ? 'fa' : 'en';
  const labels = statusLabels ?? defaultStatusLabels[language];

  return (
    <ol {...props} role="list" className={clsx('rds-stepper', className)}>
      {steps.map(step => (
        <StepRow key={step.id} step={step} statusLabel={labels[step.status]} locale={locale} language={language} />
      ))}
    </ol>
  );
}
