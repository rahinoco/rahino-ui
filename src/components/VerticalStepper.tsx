import { clsx } from 'clsx';
import { useId, useState, type ComponentPropsWithoutRef, type ReactNode } from 'react';

import { VerticalAnimatedChevron } from './AnimatedChevron';
import Checkbox from './Checkbox';
import IconButton from './IconButton';
import {
  CircularProgress, CircularProgressStatus,
  type CircularProgressProps, type CircularProgressStatusProps, type ProgressSize,
} from './Progress';
import { ProgressState, type ProgressStateStatus } from './ProgressState';

export type VerticalStepperStatus = 'completed' | 'active' | 'upcoming';

export type VerticalStepperSubstepStatus = VerticalStepperStatus | 'needs-review' | 'failed';

interface SubstepContent {
  id: string;
  title: string;
}

export interface VerticalStepperSubstep extends SubstepContent {
  /** Defaults to upcoming when the substep has not started. */
  status?: VerticalStepperSubstepStatus;
}

export interface VerticalStepperChecklistSubstep extends SubstepContent {
  checked: boolean;
}

export type VerticalStepperIndicator =
  | ({ kind: 'progress' } & CircularProgressProps)
  | ({ kind: 'status' } & CircularProgressStatusProps);

interface StepContent {
  id: string;
  title: string;
  description?: string;
  /** Optional content revealed below the step summary. */
  expandedContent?: ReactNode;
  /** Overrides the initial disclosure state. Checklist stages start open by default. */
  defaultExpanded?: boolean;
  /** Size of the built-in indicator. Defaults to sm. */
  indicatorSize?: ProgressSize;
  /** Overrides the built-in indicator with any circular progress or outcome configuration. */
  indicator?: VerticalStepperIndicator;
}

export type VerticalStepperStep = StepContent & {
  substeps?: readonly VerticalStepperSubstep[];
} & (
  | { status: 'active'; progress?: number } // Percentage from 0 to 100, when known.
  | { status: 'completed' | 'upcoming'; progress?: never }
);

export interface VerticalStepperChecklistStep extends StepContent {
  /** An empty checklist is considered complete. */
  substeps: readonly VerticalStepperChecklistSubstep[];
}

interface StepperListProps extends Omit<ComponentPropsWithoutRef<'ol'>, 'children'> {
  /** Locale for progress values and default status labels. Defaults to fa-IR. */
  locale?: string;
  /** Overrides the visible status text for each state. */
  statusLabels?: Record<VerticalStepperStatus, string>;
}

export type VerticalStepperProps = StepperListProps & (
  | { variant?: 'display'; steps: readonly VerticalStepperStep[]; onSubstepCheckedChange?: never }
  | {
    variant: 'checklist';
    steps: readonly VerticalStepperChecklistStep[];
    onSubstepCheckedChange: (stepId: string, substepId: string, checked: boolean) => void;
  }
);

const defaultStatusLabels = {
  fa: { completed: 'تکمیل شد', active: 'در حال انجام', upcoming: 'در انتظار' },
  en: { completed: 'Completed', active: 'In progress', upcoming: 'Upcoming' },
};

type StepperLanguage = keyof typeof defaultStatusLabels;

const substepStatusLabels = {
  fa: { ...defaultStatusLabels.fa, upcoming: 'شروع نشده', 'needs-review': 'نیاز به بررسی', failed: 'ناموفق' },
  en: { ...defaultStatusLabels.en, upcoming: 'Not started', 'needs-review': 'Needs review', failed: 'Failed' },
} satisfies Record<StepperLanguage, Record<VerticalStepperSubstepStatus, string>>;

const substepIndicators = {
  active: 'info',
  completed: 'success',
  'needs-review': 'warning',
  failed: 'error',
  upcoming: 'unidentified',
} satisfies Record<VerticalStepperSubstepStatus, ProgressStateStatus>;

const stepProgressStatuses = { upcoming: 'neutral', active: 'info', completed: 'success' } as const;

function SubstepList({ substeps, language }: {
  substeps: readonly VerticalStepperSubstep[];
  language: StepperLanguage;
}) {
  return (
    <ol className="rds-stepper__substeps rds-type-body-sm" role="list">
      {substeps.map(({ id, title, status = 'upcoming' }) => {
        const label = substepStatusLabels[language][status];
        return (
          <li key={id} className="rds-stepper__substep">
            <ProgressState status={substepIndicators[status]} size="sm" variant="fill" label={label} />
            <span>{title}</span>
          </li>
        );
      })}
    </ol>
  );
}

function ChecklistSubstepList({ substeps, onCheckedChange }: {
  substeps: readonly VerticalStepperChecklistSubstep[];
  onCheckedChange: (id: string, checked: boolean) => void;
}) {
  return (
    <ol className="rds-stepper__substeps" data-checklist role="list">
      {substeps.map(({ id, title, checked }) => (
        <li key={id} className="rds-stepper__substep">
          <Checkbox label={title} checked={checked}
            onChange={nextChecked => onCheckedChange(id, nextChecked)} />
        </li>
      ))}
    </ol>
  );
}

function StepIndicator({ step, status, progress, locale }: {
  step: StepContent;
  status: VerticalStepperStatus;
  progress?: number;
  locale: string;
}) {
  const { title, indicator, indicatorSize = 'sm' } = step;
  if (indicator) {
    if (indicator.kind === 'progress') {
      const { kind, ...progressProps } = indicator;
      return <div className="rds-stepper__indicator"><CircularProgress locale={locale} {...progressProps} /></div>;
    }

    const { kind, ...statusProps } = indicator;
    return <div className="rds-stepper__indicator"><CircularProgressStatus {...statusProps} /></div>;
  }

  const hasProgress = status === 'active' && progress !== undefined;

  // The visible status already provides the meaning of these indicators.
  return (
    <div className="rds-stepper__indicator" aria-hidden={hasProgress ? undefined : true}>
      <CircularProgress size={indicatorSize} status={stepProgressStatuses[status]} label={title}
        locale={locale} value={status === 'completed' ? 100 : progress ?? 0}
        showLabel={hasProgress} showStatusIcon={!hasProgress} />
    </div>
  );
}

function StepRow({ step, status, progress, statusLabel, locale, language, substepList, checklist = false, current = status === 'active' }: {
  step: StepContent;
  status: VerticalStepperStatus;
  progress?: number;
  statusLabel: string;
  locale: string;
  language: StepperLanguage;
  substepList?: ReactNode;
  checklist?: boolean;
  current?: boolean;
}) {
  const detailsId = useId();
  const [expanded, setExpanded] = useState(step.defaultExpanded ?? checklist);
  const { expandedContent } = step;
  const hasExpandedContent = expandedContent != null && typeof expandedContent !== 'boolean' && expandedContent !== '';
  const expandable = Boolean(substepList) || hasExpandedContent;

  return (
    <li className="rds-stepper__step" data-status={status} data-expandable={expandable || undefined}
      aria-current={current ? 'step' : undefined}>
      <div className="rds-stepper__content">
        <div className="rds-type-label-md">{step.title}</div>
        <div className="rds-type-caption-sm rds-stepper__secondary" aria-live={checklist ? 'polite' : undefined}>{statusLabel}</div>
        {step.description && <div className="rds-type-body-sm rds-stepper__secondary">{step.description}</div>}
      </div>
      <StepIndicator step={step} status={status} progress={progress} locale={locale} />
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
          <div id={detailsId} data-expanded={expanded} aria-hidden={!expanded} inert={!expanded}
            className="rds-stepper__details rds-type-body-sm rds-stepper__secondary">
            <div className="rds-stepper__details-clip">
              <div className="rds-stepper__details-body">
                {substepList}
                {hasExpandedContent && <div className="rds-stepper__note">{expandedContent}</div>}
              </div>
            </div>
          </div>
        </>
      )}
    </li>
  );
}

export function VerticalStepper({
  locale = 'fa-IR', statusLabels, className, variant, steps, onSubstepCheckedChange, ...props
}: VerticalStepperProps) {
  const language = locale.toLowerCase().startsWith('fa') ? 'fa' : 'en';
  const labels = statusLabels ?? defaultStatusLabels[language];
  const currentIndex = variant === 'checklist'
    ? steps.findIndex(step => step.substeps.some(substep => !substep.checked))
    : -1;

  return (
    <ol {...props} role="list" className={clsx('rds-stepper', className)}>
      {variant === 'checklist' ? steps.map((step, index) => {
        const checkedCount = step.substeps.filter(substep => substep.checked).length;
        const current = index === currentIndex;
        const status = checkedCount === step.substeps.length ? 'completed' : current || checkedCount > 0 ? 'active' : 'upcoming';
        const progress = status === 'active' ? 100 * checkedCount / step.substeps.length : undefined;
        return (
          <StepRow key={step.id} step={step} status={status} statusLabel={labels[status]} locale={locale} language={language}
            checklist current={current} progress={progress}
            substepList={step.substeps.length ? (
              <ChecklistSubstepList substeps={step.substeps}
                onCheckedChange={(id, checked) => onSubstepCheckedChange(step.id, id, checked)} />
            ) : undefined} />
        );
      }) : steps.map(step => (
        <StepRow key={step.id} step={step} status={step.status} statusLabel={labels[step.status]} locale={locale} language={language}
          progress={step.progress} substepList={step.substeps?.length ? <SubstepList substeps={step.substeps} language={language} /> : undefined} />
      ))}
    </ol>
  );
}
