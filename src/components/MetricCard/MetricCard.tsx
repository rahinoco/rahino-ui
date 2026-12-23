/**
 * @fileoverview MetricCard — unified KPI / stat card with rich layout variants.
 */
import { clsx } from 'clsx';
import { TrendingDown, TrendingUp } from 'lucide-react';
import { isValidElement, type ReactNode } from 'react';

import { ProgressState } from '../ProgressState';
import { LinearProgress, type ProgressStatus } from '../Progress';
import { CardSurface, type CardSpotlightProps } from '@/components/Card/Card';
import Select from '@/components/Select';
import {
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

export interface MetricCardProps extends CardSpotlightProps {
  /** All layouts support spotlight. Only decorative enables it by default. */
  layout?: MetricLayout;
  /** Density of the card. */
  size?: MetricCardSize;
  /** Surface treatment for the card. */
  surface?: 'solid' | 'veil' | 'bare';
  /** Enable translucency only over a known, contrast-checked backdrop. */
  veilBackdrop?: 'controlled' | 'unknown';
  /** Legacy defaults. Explicit visibility flags take precedence. */
  header?: MetricCardHeader;
  /** Short context for the displayed value. */
  headerNote?: string;
  /** Controlled reporting period for a dropdown header. Defaults to weekly when uncontrolled. */
  period?: MetricCardPeriod;
  onPeriodChange?: (period: MetricCardPeriod) => void;
  tone?: MetricTone | string;
  label: string;
  value?: ReactNode;
  suffix?: string;
  unit?: string;
  icon?: UiIcon | ReactNode;
  trend?: number;
  /** Pulse alert dot when value > 0 */
  alert?: boolean;
  /** Explicit visibility for formatted or non-numeric readings. */
  showAlert?: boolean;
  alertColor?: ProgressStatus;
  alertLabel?: string;
  /** Supporting content shown below the metric. */
  details?: ReactNode;
  /** Chart or image shown inside the card. */
  media?: ReactNode;
  /** Override individual layout defaults without changing the content. */
  badge?: ReactNode;
  chart?: ReactNode;
  chartPosition?: 'above' | 'below' | 'beside';
  iconSize?: 'sm' | 'lg';
  iconPosition?: 'start' | 'end' | 'above' | 'beside';
  showChart?: boolean;
  showLabel?: boolean;
  showValue?: boolean;
  showUnit?: boolean;
  showSuffix?: boolean;
  showBadge?: boolean;
  showPeriod?: boolean;
  showHeaderNote?: boolean;
  showProgress?: boolean;
  showPercentage?: boolean;
  showProgressHint?: boolean;
  showIcon?: boolean;
  showTrend?: boolean;
  showTrendIcon?: boolean;
  showTrendValue?: boolean;
  showDetails?: boolean;
  showMedia?: boolean;
  onClick?: () => void;
  className?: string;
  loading?: boolean;
  /** Format numeric value as money */
  formatAsMoney?: boolean;
  /** Progress bar 0–100 */
  progress?: number;
  progressHint?: string;
  /** Trend direction when no percentage is supplied */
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

function renderIcon(icon: UiIcon | ReactNode) {
  if (isValidElement(icon) || typeof icon !== 'function' && !(icon && typeof icon === 'object' && '$$typeof' in icon)) return icon as ReactNode;
  const Icon = icon as UiIcon;
  return <Icon />;
}

function present(node: ReactNode) {
  return node != null && typeof node !== 'boolean' && node !== '';
}

export function MetricCard({
  layout = 'stat', size = 'md', surface, veilBackdrop = 'unknown',
  spotlight = layout === 'decorative', spotlightColor, spotlightIntensity, spotlightRadius, spotlightSpeed,
  tone: toneProp = 'primary', label, value, unit, suffix, formatAsMoney, loading,
  icon, badge, header = 'icon', headerNote, period, onPeriodChange, alert,
  alertColor = 'neutral', alertLabel = 'هشدار',
  showAlert = alert && typeof value === 'number' && value > 0,
  trend, trendDirection, progress, progressHint, media, chart, details, className, onClick,
  iconSize = 'sm',
  iconPosition: requestedPosition = layout === 'stat' ? 'above'
    : layout === 'hero' || layout === 'decorative' ? 'end' : 'start',
  chartPosition = 'below', showIcon = header === 'icon', showPeriod = header === 'dropdown',
  showLabel = true, showBadge = true, showHeaderNote = true, showTrend = true,
  showTrendIcon = true, showTrendValue = true,
  showValue = layout !== 'progress', showUnit = true, showSuffix = true,
  showProgress = progress != null || layout === 'progress', showPercentage = showProgress,
  showProgressHint = Boolean(progressHint), showMedia = true, showChart = true, showDetails = true,
}: MetricCardProps) {
  const iconPosition = (layout === 'mini' && requestedPosition === 'above') ||
    (layout === 'inline' && requestedPosition === 'beside') ? 'start' : requestedPosition;
  const tone = normalizeMetricTone(toneProp);
  const status = tone === 'success' || tone === 'warning' || tone === 'error' ? tone : 'neutral';
  const pct = Number.isFinite(progress) ? Math.min(100, Math.max(0, progress!)) : 0;
  const hasTrend = trend != null && Number.isFinite(trend) && trend !== 0;
  const TrendIcon = (hasTrend ? trend < 0 : trendDirection === 'down') ? TrendingDown : TrendingUp;
  // Keep a supplied icon's footprint stable across visibility changes.
  const symbol = icon != null && (showIcon || header === 'icon') && (
    <span className="rds-metric-card__icon" data-size={iconSize} aria-hidden="true" data-hidden={!showIcon || undefined}>{showIcon && renderIcon(icon)}</span>
  );
  const headerIcon = symbol && (iconPosition === 'start' || iconPosition === 'end');
  const hasHeader = headerIcon || showLabel || (showBadge && present(badge)) || showAlert
    || (showHeaderNote && headerNote) || showPeriod;
  const heading = Boolean(hasHeader) && (
    <div className="rds-metric-card__header">
      {iconPosition === 'start' && symbol}
      {showLabel && <span className="rds-metric-card__label">{label}</span>}
      {showBadge && present(badge) && badge}
      {showAlert && (
        <ProgressState variant="pulse" size="sm" label={alertLabel}
          status={alertColor === 'neutral' ? 'unidentified' : alertColor} />
      )}
      {showHeaderNote && headerNote && <span className="rds-metric-card__note">{headerNote}</span>}
      {iconPosition === 'end' && symbol}
      {showPeriod && (
        <div className="rds-metric-card__period">
          <Select aria-label={`بازه زمانی ${label}`} controlSize="sm" searchable={false} width="fit"
            options={metricPeriods} value={period} defaultValue="weekly" onChange={next => {
              const selected = metricPeriods.find(option => option.value === next);
              if (selected) onPeriodChange?.(selected.value);
            }} />
        </div>
      )}
    </div>
  );
  const hasAmount = (showValue && (loading || present(value))) || (!loading && ((showUnit && unit) || (showSuffix && suffix)));
  const showDirection = showTrendIcon && (hasTrend || trendDirection);
  const showChange = showTrendValue && hasTrend;
  const withTrend = !loading && showTrend && (showDirection || showChange);
  const reading = Boolean(hasAmount || withTrend || (!loading && showPercentage)) && (
    <div className="rds-metric-card__reading">
      {hasAmount && <div className="rds-metric-card__amount">
        {showValue && (loading || present(value)) && (
          <bdi className="rds-metric-card__value">{loading ? '...' : formatValue(value, formatAsMoney)}</bdi>
        )}
        {!loading && showUnit && unit && <span className="rds-metric-card__unit">{unit}</span>}
        {!loading && showSuffix && suffix && <span className="rds-metric-card__unit">{suffix}</span>}
      </div>}
      {withTrend && (
        <span className="rds-metric-card__trend">
          {showDirection && <TrendIcon aria-hidden="true" focusable="false" />}
          {showChange ? <bdi dir="ltr">{trendFormat.format(trend / 100)}</bdi>
            : <span className="sr-only">{TrendIcon === TrendingDown ? 'نزولی' : 'صعودی'}</span>}
        </span>
      )}
      {!loading && showPercentage && <bdi className="rds-metric-card__unit">{toPersianDigits(Math.round(pct))}٪</bdi>}
    </div>
  );
  const plot = !loading && showChart && present(chart) && <div className="rds-metric-card__chart">{chart}</div>;

  return (
    <CardSurface className={clsx('rds-metric-card', className)} data-layout={layout}
      data-tone={tone} data-size={size} data-surface={surface ?? (layout === 'bare' ? 'bare' : 'solid')}
      data-veil-backdrop={surface === 'veil' ? veilBackdrop : undefined}
      spotlight={spotlight} spotlightColor={spotlightColor} spotlightIntensity={spotlightIntensity}
      spotlightRadius={spotlightRadius} spotlightSpeed={spotlightSpeed} aria-busy={loading || undefined}
      data-clickable={onClick ? true : undefined}
      onClick={onClick && (event => {
        const target = event.target;
        if (!(target instanceof Element) || !event.currentTarget.contains(target)) return;
        const control = target.closest('button,a,input,select,textarea,[tabindex],[role="button"],.rds-metric-card__period,.rds-metric-card__chart');
        if (control && control !== event.currentTarget && event.currentTarget.contains(control)) return;
        onClick();
      })}>
      {onClick && <button type="button" className="sr-only rds-metric-card__action" aria-label={label} onClick={onClick} />}
      {chartPosition === 'above' && plot}
      <div className="rds-metric-card__summary">
        {iconPosition === 'beside' && symbol}
        <div className="rds-metric-card__body">
          {iconPosition === 'above' && symbol}
          {layout === 'mini' ? reading : heading}
          {layout === 'mini' ? heading : reading}
        </div>
        {chartPosition === 'beside' && plot}
      </div>
      {!loading && showProgress && <LinearProgress label={label} size="sm" status={status} value={pct} />}
      {!loading && showProgressHint && progressHint && <span className="rds-metric-card__note">{progressHint}</span>}
      {chartPosition === 'below' && plot}
      {!loading && showMedia && present(media) && <div className="rds-metric-card__media">{media}</div>}
      {!loading && showDetails && present(details) && <div className="rds-metric-card__details">{details}</div>}
    </CardSurface>
  );
}

export default MetricCard;
