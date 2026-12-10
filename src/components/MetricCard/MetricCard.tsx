/**
 * @fileoverview MetricCard — unified KPI / stat card with rich layout variants.
 */
import { clsx } from 'clsx';
import { motion } from 'framer-motion';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { isValidElement, type ReactNode } from 'react';
import { twMerge } from 'tailwind-merge';

import Card from '@/components/Card';
import Select from '@/components/Select';
import {
  METRIC_CARD_HOVER,
  METRIC_CARD_SHELL,
  METRIC_TONE,
  type MetricLayout,
  type MetricTone,
  normalizeMetricTone,
} from '@/components/MetricCard/themes';
import type { UiIcon } from '@/types/icon';
import { formatMoney } from '@/utils/currency';
import { toPersianDigits } from '@/utils/persianDigits';

import './metric-card.css';

const trendFormat = new Intl.NumberFormat('fa-IR', {
  style: 'percent',
  signDisplay: 'exceptZero',
  maximumFractionDigits: 2,
});

export type MetricCardSize = 'sm' | 'md' | 'lg';
export type MetricCardHeader = 'icon' | 'dropdown' | 'none';

const metricPeriods = [
  { value: 'weekly', label: 'هفتگی' },
  { value: 'monthly', label: 'ماهانه' },
  { value: 'daily', label: 'روزانه' },
  { value: 'yearly', label: 'سالانه' },
] as const;

export type MetricCardPeriod = (typeof metricPeriods)[number]['value'];

export interface MetricCardProps {
  layout?: MetricLayout;
  /** Density of the hero layout. */
  size?: MetricCardSize;
  /** Surface treatment for the hero layout. */
  surface?: 'solid' | 'veil';
  /** Enable translucency only over a known, contrast-checked backdrop. */
  veilBackdrop?: 'controlled' | 'unknown';
  /** Hero header control. Defaults to icon, or none when showIcon is false. */
  header?: MetricCardHeader;
  /** Controlled reporting period for a dropdown header. Defaults to weekly when uncontrolled. */
  period?: MetricCardPeriod;
  onPeriodChange?: (period: MetricCardPeriod) => void;
  tone?: MetricTone | string;
  label: string;
  value: ReactNode;
  suffix?: string;
  unit?: string;
  icon?: UiIcon | ReactNode;
  trend?: number;
  /** Pulse alert dot when value > 0 */
  alert?: boolean;
  /** Supporting content shown below the hero metric. */
  details?: ReactNode;
  /** Chart or image shown inside the hero card. */
  media?: ReactNode;
  /** Hero visibility flags. Each defaults to true when its content is supplied. */
  showIcon?: boolean;
  showTrend?: boolean;
  showDetails?: boolean;
  showMedia?: boolean;
  onClick?: () => void;
  className?: string;
  loading?: boolean;
  /** Format numeric value as money */
  formatAsMoney?: boolean;
  /** Progress bar 0–100 (layout=progress) */
  progress?: number;
  progressHint?: string;
  /** Trend direction for bare layout */
  trendDirection?: 'up' | 'down';
}

function formatValue(value: ReactNode, formatAsMoney?: boolean): ReactNode {
  if (loadingPlaceholder(value)) return value;
  if (formatAsMoney && typeof value === 'number') {
    return toPersianDigits(formatMoney(value));
  }
  if (typeof value === 'number') return toPersianDigits(value);
  if (typeof value === 'string' && /^\d/.test(value.trim())) {
    return toPersianDigits(value);
  }
  return value;
}

function loadingPlaceholder(value: ReactNode) {
  return value === '...' || value === '—';
}

function renderIcon(icon: UiIcon | ReactNode | undefined, iconClass: string, size = 20) {
  if (!icon) return null;
  if (isValidElement(icon)) return icon;
  const Icon = icon as UiIcon;
  return <Icon size={size} strokeWidth={2.25} className={iconClass} />;
}

export function MetricCard({
  layout = 'stat',
  size = 'md',
  surface = 'solid',
  veilBackdrop = 'unknown',
  period,
  onPeriodChange,
  tone: toneProp = 'primary',
  label,
  value,
  suffix,
  unit,
  icon,
  trend,
  alert,
  details,
  media,
  showIcon = true,
  header = showIcon ? 'icon' : 'none',
  showTrend = true,
  showDetails = true,
  showMedia = true,
  onClick,
  className,
  loading,
  formatAsMoney,
  progress,
  progressHint,
  trendDirection,
}: MetricCardProps) {
  const tone = normalizeMetricTone(toneProp);
  const theme = METRIC_TONE[tone];
  const displayValue = loading ? '...' : formatValue(value, formatAsMoney);
  const numericAlert = alert && typeof value === 'number' && value > 0;

  const shellClass = twMerge(
    'relative overflow-hidden transition-all duration-300',
    onClick && 'cursor-pointer',
    className
  );

  if (layout === 'bare') {
    const TrendIcon = trendDirection === 'down' ? TrendingDown : TrendingUp;
    const trendUp = trendDirection !== 'down';
    return (
      <div className={shellClass}>
        <div className="flex items-center gap-2 mb-1.5">
          <span className="text-[11px] font-semibold text-slate-400">{label}</span>
          {trendDirection ? (
            <TrendIcon
              size={14}
              className={clsx(trendUp ? 'text-slate-400' : 'text-slate-500')}
              strokeWidth={2}
            />
          ) : null}
        </div>
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className="text-3xl sm:text-4xl font-bold text-slate-800 tracking-tight tabular-nums">
            {displayValue}
          </span>
          {suffix ? <span className="text-xs font-semibold text-slate-400">{suffix}</span> : null}
        </div>
      </div>
    );
  }

  if (layout === 'mini') {
    return (
      <div
        className={twMerge(
          shellClass,
          METRIC_CARD_SHELL,
          METRIC_CARD_HOVER,
          'flex flex-col items-center gap-2 p-4'
        )}
        onClick={onClick}
      >
        <div className={clsx('p-2 rounded-xl', theme.iconSoft)}>{renderIcon(icon, '', 16)}</div>
        <span className="text-xl font-bold text-slate-800 tabular-nums text-center">
          {displayValue}
        </span>
        <span className="text-[10px] font-semibold text-slate-400 text-center leading-snug">
          {label}
        </span>
      </div>
    );
  }

  if (layout === 'inline') {
    return (
      <div
        className={twMerge(
          shellClass,
          METRIC_CARD_SHELL,
          METRIC_CARD_HOVER,
          theme.border,
          'flex items-center gap-3 sm:gap-4 p-4 sm:p-5'
        )}
        onClick={onClick}
      >
        <div
          className={clsx(
            'w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center shrink-0',
            theme.iconSoft
          )}
        >
          {renderIcon(icon, '', 20)}
        </div>
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-[10px] font-semibold text-slate-400 mb-0.5 truncate">{label}</span>
          <span className="text-lg sm:text-xl font-bold text-slate-800 tabular-nums leading-none">
            {displayValue}
          </span>
        </div>
        {numericAlert ? <AlertPulse /> : null}
      </div>
    );
  }

  if (layout === 'split') {
    return (
      <div
        className={twMerge(
          shellClass,
          METRIC_CARD_SHELL,
          METRIC_CARD_HOVER,
          theme.border,
          'flex items-center justify-between gap-3 p-4 sm:p-5'
        )}
        onClick={onClick}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={clsx(
              'w-9 h-9 rounded-xl flex items-center justify-center shrink-0',
              theme.iconSoft
            )}
          >
            {renderIcon(icon, '', 17)}
          </div>
          <span className="text-xs font-semibold text-slate-500 truncate">{label}</span>
        </div>
        <span className="text-xl sm:text-2xl font-bold text-slate-800 tabular-nums shrink-0">
          {displayValue}
        </span>
      </div>
    );
  }

  if (layout === 'progress') {
    const pct = Math.min(100, Math.max(0, progress ?? 0));
    return (
      <div
        className={twMerge(
          shellClass,
          METRIC_CARD_SHELL,
          theme.border,
          'flex flex-col justify-center p-4 sm:p-5'
        )}
      >
        <div className="flex items-center justify-between mb-3 gap-2">
          <span className="text-[10px] font-semibold text-slate-400">{label}</span>
          <span className={clsx('text-sm font-bold tabular-nums text-slate-700')}>
            {toPersianDigits(Math.round(pct))}٪
          </span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className={clsx('h-full rounded-full', theme.signal)}
          />
        </div>
        {progressHint ? (
          <span className="text-[10px] font-medium text-slate-400 mt-2">{progressHint}</span>
        ) : null}
      </div>
    );
  }

  if (layout === 'radar') {
    return (
      <div
        className={twMerge(
          shellClass,
          METRIC_CARD_SHELL,
          METRIC_CARD_HOVER,
          theme.border,
          'p-5 sm:p-6'
        )}
        onClick={onClick}
      >
        <div className="flex items-center gap-3 mb-4">
          <div className={clsx('p-2.5 rounded-xl shrink-0', theme.iconSoft)}>
            {renderIcon(icon, '', 18)}
          </div>
          <span className="text-xs font-semibold text-slate-500 leading-snug">{label}</span>
        </div>

        <div className="flex items-baseline gap-1.5 flex-wrap">
          <span className="text-2xl sm:text-3xl font-bold text-slate-800 tabular-nums tracking-tight">
            {displayValue}
          </span>
          {unit ? <span className="text-[10px] font-medium text-slate-400">{unit}</span> : null}
          {suffix ? <span className="text-[10px] font-medium text-slate-400">{suffix}</span> : null}
        </div>
        {numericAlert ? (
          <div className="absolute top-4 left-4">
            <AlertPulse />
          </div>
        ) : null}
      </div>
    );
  }

  if (layout === 'hero') {
    const hasTrend = showTrend && !loading && trend !== undefined && Number.isFinite(trend) && trend !== 0;
    const TrendIcon = (trend ?? 0) < 0 ? TrendingDown : TrendingUp;
    const activate = header === 'dropdown' ? undefined : onClick;

    return (
      <Card
        padding={false}
        className={clsx('rds-metric-card', className)}
        data-tone={tone}
        data-size={size}
        data-surface={surface}
        data-veil-backdrop={surface === 'veil' ? veilBackdrop : undefined}
        aria-busy={loading || undefined}
        onClick={activate}
        role={activate ? 'button' : undefined}
        tabIndex={activate ? 0 : undefined}
        onKeyDown={activate && (event => {
          if (event.target !== event.currentTarget) return;
          if (event.key === ' ') event.preventDefault();
          if (event.key === 'Enter' && !event.repeat) activate();
        })}
        onKeyUp={activate && (event => {
          if (event.target === event.currentTarget && event.key === ' ') activate();
        })}
      >
        <div className="rds-metric-card__header">
          <span className="rds-metric-card__label">{label}</span>
          {header === 'icon' && icon && <span className="rds-metric-card__icon" aria-hidden="true">{renderIcon(icon, '')}</span>}
          {header === 'dropdown' && (
            <div className="rds-metric-card__period">
              <Select
                aria-label={`بازه زمانی ${label}`}
                controlSize="sm"
                searchable={false}
                width="fit"
                options={metricPeriods}
                value={period}
                defaultValue="weekly"
                onChange={value => {
                  const selected = metricPeriods.find(option => option.value === value);
                  if (selected) onPeriodChange?.(selected.value);
                }}
              />
            </div>
          )}
        </div>
        <div className="rds-metric-card__reading">
          <div className="rds-metric-card__amount">
            <bdi className="rds-metric-card__value">{displayValue}</bdi>
            {!loading && (unit || suffix) && (
              <span className="rds-metric-card__unit">{[unit, suffix].filter(Boolean).join(' ')}</span>
            )}
          </div>
          {hasTrend && (
            <span className="rds-metric-card__trend">
              <TrendIcon aria-hidden="true" focusable="false" />
              <bdi dir="ltr">{trendFormat.format(trend / 100)}</bdi>
            </span>
          )}
        </div>
        {!loading && showMedia && media != null && typeof media !== 'boolean' && (
          <div className="rds-metric-card__media">{media}</div>
        )}
        {!loading && showDetails && details != null && typeof details !== 'boolean' && (
          <div className="rds-metric-card__details">{details}</div>
        )}
      </Card>
    );
  }

  // layout === 'stat' (default)
  return (
    <div
      className={twMerge(
        shellClass,
        METRIC_CARD_SHELL,
        METRIC_CARD_HOVER,
        theme.border,
        'p-5 sm:p-6'
      )}
      onClick={onClick}
    >
      <div className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <div
            className={clsx(
              'w-10 h-10 sm:w-11 sm:h-11 rounded-xl flex items-center justify-center',
              theme.iconSoft
            )}
          >
            {renderIcon(icon, '', 18)}
          </div>
          {numericAlert ? <AlertPulse /> : null}
        </div>
        <div className="flex flex-col gap-1">
          <span className="text-[11px] font-semibold text-slate-400">{label}</span>
          <span className="text-2xl sm:text-3xl font-bold text-slate-800 tabular-nums">
            {displayValue}
          </span>
        </div>
      </div>
    </div>
  );
}

function AlertPulse() {
  return (
    <span className="flex h-2.5 w-2.5 relative shrink-0">
      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-slate-300 opacity-60" />
      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-slate-500" />
    </span>
  );
}

export default MetricCard;
