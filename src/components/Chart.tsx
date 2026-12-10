import { clsx } from 'clsx';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';

import { SPACING } from '../foundations/metrics';
import { DataEmptyState, DataErrorState, DataLoadingState } from './DataState';
import ToggleButton from './ToggleButton';
import { TooltipPopup } from './Tooltip';
import { GRID_INTERVALS, chartDomain, chartValue, seriesPath, seriesSegments, xPosition, yPosition,
  type ChartCurve, type ChartDomain, type ChartPoint } from './chartGeometry';
import './chart.css';

export type { ChartCurve, ChartDomain, ChartPoint } from './chartGeometry';

export type ChartColorSlot = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type ChartLegend = 'toggle' | 'static' | 'none';

export interface ChartSeries {
  id: string;
  label: string;
  /** Stable RDS categorical slot. Defaults to the series' order in the configuration. */
  colorSlot?: ChartColorSlot;
}

export interface ChartLabels {
  series: string;
  point: string;
  loading: string;
  empty: string;
  noVisibleSeries: string;
  missingValue: string;
  retry: string;
}

const faLabels: ChartLabels = {
  series: 'سری‌های داده', point: 'نقطه نمودار', loading: 'در حال بارگذاری نمودار…',
  empty: 'داده‌ای برای نمایش وجود ندارد', noVisibleSeries: 'برای نمایش نمودار یک سری را فعال کنید', missingValue: 'بدون داده', retry: 'تلاش مجدد',
};

const enLabels: ChartLabels = {
  series: 'Data series', point: 'Chart point', loading: 'Loading chart…',
  empty: 'No data to display', noVisibleSeries: 'Turn on a series to display the chart', missingValue: 'No data', retry: 'Retry',
};

export interface ChartProps {
  label: string;
  description?: string;
  data: readonly ChartPoint[];
  series: readonly ChartSeries[];
  variant?: 'line' | 'area';
  curve?: ChartCurve;
  size?: 'sm' | 'md';
  /** Use the surface of the enclosing card. */
  embedded?: boolean;
  /** Control the visible series. Undefined displays all series until toggled. */
  visibleSeries?: readonly string[];
  onVisibleSeriesChange?: (seriesIds: string[]) => void;
  legend?: ChartLegend;
  domain?: ChartDomain;
  showGrid?: boolean;
  showXAxis?: boolean;
  showYAxis?: boolean;
  locale?: string;
  dir?: 'rtl' | 'ltr';
  formatValue?: (value: number, series: ChartSeries) => string;
  formatYAxis?: (value: number) => string;
  labels?: Partial<ChartLabels>;
  loading?: boolean;
  error?: string;
  onRetry?: () => void;
  className?: string;
}

type ResolvedSeries = ChartSeries & { slot: ChartColorSlot };

function seriesColor(slot: ChartColorSlot) {
  return { '--recipe-chart-series-color': `var(--rds-color-data-categorical-0${slot})` } as CSSProperties;
}

function Swatch({ slot }: { slot: ChartColorSlot }) {
  return <svg viewBox="0 0 1 1" className="rds-chart__swatch" aria-hidden="true" style={seriesColor(slot)}>
    <path d="M 0 .5 H 1" className="rds-chart__stroke" data-slot={slot} vectorEffect="non-scaling-stroke" />
  </svg>;
}

/** Review candidate for comparing trends and magnitudes across ordered categories. */
export function Chart({
  label, description, data, series, variant = 'line', curve = 'monotone', size = 'md', embedded = false,
  visibleSeries, onVisibleSeriesChange, legend = size === 'sm' ? 'static' : 'toggle',
  domain, showGrid = size !== 'sm', showXAxis = true, showYAxis = size !== 'sm',
  locale = 'fa-IR', dir, formatValue, formatYAxis, labels, loading = false, error, onRetry, className,
}: ChartProps) {
  const id = useId();
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  const copy = { ...(locale.startsWith('fa') ? faLabels : enLabels), ...labels };
  const number = useMemo(() => new Intl.NumberFormat(locale, { maximumFractionDigits: 20 }), [locale]);
  const axisNumber = useMemo(() => new Intl.NumberFormat(locale, { maximumSignificantDigits: 6 }), [locale]);
  const resolved = useMemo(() => series.map((entry, index): ResolvedSeries => ({
    ...entry, slot: entry.colorSlot ?? (index % 8 + 1) as ChartColorSlot,
  })), [series]);
  const visible = useMemo(() => resolved.filter(entry => visibleSeries !== undefined ? visibleSeries.includes(entry.id) : !hidden.has(entry.id)),
    [resolved, visibleSeries, hidden]);
  const bounds = useMemo(() => chartDomain(data, resolved.map(entry => entry.id), domain), [data, resolved, domain]);
  const available = useMemo(() => resolved.filter(entry => data.some(point => chartValue(point, entry.id) !== undefined)), [data, resolved]);

  function toggle(entry: ResolvedSeries, show: boolean) {
    if (visibleSeries === undefined) {
      setHidden(previous => {
        const next = new Set(previous);
        if (show) next.delete(entry.id);
        else next.add(entry.id);
        return next;
      });
    }
    onVisibleSeriesChange?.(resolved.filter(item => item === entry ? show : visible.includes(item)).map(item => item.id));
  }

  let content;
  if (loading) content = <DataLoadingState label={copy.loading} compact />;
  else if (error) content = <DataErrorState message={error} onRetry={onRetry} retryLabel={copy.retry} compact />;
  else if (!available.length) content = <DataEmptyState title={copy.empty} compact />;
  else if (!visible.length) content = <DataEmptyState title={copy.noVisibleSeries} compact />;
  else if (!visible.some(entry => available.includes(entry))) content = <DataEmptyState title={copy.empty} compact />;

  return (
    <figure className={clsx('rds-chart', className)} dir={dir} lang={locale} aria-labelledby={`${id}-label`}
      data-size={size} data-embedded={embedded || undefined}
      data-rds-script={locale.startsWith('fa') ? 'fa' : locale.startsWith('en') ? 'latin' : undefined}
      aria-describedby={description ? `${id}-description` : undefined}
      style={{ '--recipe-chart-grid-intervals': GRID_INTERVALS } as CSSProperties}>
      <figcaption className="sr-only" id={`${id}-label`}>{label}</figcaption>
      {description && <span className="sr-only" id={`${id}-description`}>{description}</span>}
      {legend !== 'none' && available.length > 0 && !loading && !error && (
        <div className="rds-chart__legend" role="group" aria-label={copy.series}>
          {resolved.map(entry => legend === 'toggle' ? (
            <ToggleButton key={entry.id} size="sm" appearance="soft" pressed={visible.includes(entry)}
              iconStart={<Swatch slot={entry.slot} />} onPressedChange={show => toggle(entry, show)}>
              {entry.label}
            </ToggleButton>
          ) : visible.includes(entry) && (
            <span className="rds-chart__legend-item" key={entry.id}><Swatch slot={entry.slot} />{entry.label}</span>
          ))}
        </div>
      )}
      {content ? <div className="rds-chart__state">{content}</div> : (
        <ChartPlot data={data} series={visible} bounds={bounds} curve={curve} variant={variant}
          showGrid={showGrid} showXAxis={showXAxis} showYAxis={showYAxis}
          label={`${label} — ${copy.point}`} missingValue={copy.missingValue}
          formatValue={formatValue ?? number.format} formatYAxis={formatYAxis ?? axisNumber.format} />
      )}
    </figure>
  );
}

function ChartPlot({
  data, series, bounds, curve, variant, showGrid, showXAxis, showYAxis, label, missingValue, formatValue, formatYAxis,
}: {
  data: readonly ChartPoint[];
  series: readonly ResolvedSeries[];
  bounds: ChartDomain;
  curve: ChartCurve;
  variant: 'line' | 'area';
  showGrid: boolean;
  showXAxis: boolean;
  showYAxis: boolean;
  label: string;
  missingValue: string;
  formatValue: NonNullable<ChartProps['formatValue']>;
  formatYAxis: NonNullable<ChartProps['formatYAxis']>;
}) {
  const areaGradientId = useId();
  const viewport = useRef<HTMLDivElement>(null);
  const plot = useRef<HTMLDivElement>(null);
  const popup = useRef<HTMLSpanElement>(null);
  const dismissedHover = useRef<string>(undefined);
  const [width, setWidth] = useState(0);
  const [popupWidth, setPopupWidth] = useState(0);
  const [hovered, setHovered] = useState<string>();
  const [pinned, setPinned] = useState<string>();
  const [current, setCurrent] = useState<string>();
  const [keyboard, setKeyboard] = useState(false);
  const count = data.length;
  const index = Math.max(0, data.findIndex(point => point.id === current));
  const activeId = keyboard ? data[index].id : pinned ?? hovered;
  const activeIndex = activeId !== undefined ? data.findIndex(point => point.id === activeId) : -1;
  const active = data[activeIndex];
  const popupOpen = active !== undefined;
  const [lastActiveIndex, setLastActiveIndex] = useState(-1);
  if (popupOpen && lastActiveIndex !== activeIndex) setLastActiveIndex(activeIndex);
  // Keep the last point in place while the shared tooltip closes.
  const readoutIndex = popupOpen ? activeIndex : lastActiveIndex;
  const readout = data[readoutIndex];
  const baseline = yPosition(Math.min(bounds[1], Math.max(0, bounds[0])), bounds);
  const marks = useMemo(() => series.map((entry, seriesIndex) => {
    const segments = seriesSegments(data, entry.id, bounds);
    return {
      entry,
      gradientId: `${areaGradientId}-${seriesIndex}`,
      points: segments.filter(segment => segment.length === 1).map(([point]) => point),
      paths: segments.filter(segment => segment.length > 1).map(segment => {
        const start = segment[0].x;
        const end = segment[segment.length - 1].x;
        const line = seriesPath(segment, curve);
        return { start, line, area: `${line} L ${end} ${baseline} H ${start} Z` };
      }),
    };
  }), [areaGradientId, baseline, bounds, curve, data, series]);

  useLayoutEffect(() => {
    const node = plot.current;
    if (!node) return;
    const measure = () => setWidth(node.clientWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    const node = popup.current;
    if (!node) return;
    const measure = () => setPopupWidth(node.offsetWidth);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [popupOpen]);

  useEffect(() => {
    if (!popupOpen) return;
    const dismiss = () => { setHovered(undefined); setPinned(undefined); setKeyboard(false); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      dismissedHover.current = hovered;
      dismiss();
    };
    const onPointer = (event: PointerEvent) => { if (!viewport.current?.contains(event.target as Node)) dismiss(); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [hovered, popupOpen]);

  function pointAt(event: MouseEvent<HTMLDivElement>) {
    const node = event.currentTarget;
    const { left, right, width: inlineSize } = node.getBoundingClientRect();
    const offset = node.matches(':dir(rtl)') ? right - event.clientX : event.clientX - left;
    return data[Math.max(0, Math.min(count - 1, Math.floor(offset / inlineSize * count)))];
  }

  function formatted(point: ChartPoint, entry: ResolvedSeries) {
    const value = chartValue(point, entry.id);
    return value === undefined ? missingValue : formatValue(value, entry);
  }

  const accessibleValues = [data[index].label, ...series.map(entry => `${entry.label}: ${formatted(data[index], entry)}`)].join('; ');
  const ticks = Array.from({ length: GRID_INTERVALS + 1 }, (_, step) => {
    const ratio = step / GRID_INTERVALS;
    return { ratio, label: formatYAxis(bounds[1] * (1 - ratio) + bounds[0] * ratio) };
  });
  const tickStep = Math.min(count, Math.max(1, Math.ceil(count * parseFloat(SPACING[800]) / (width || 1))));
  const tickOffset = Math.floor((tickStep - 1) / 2);
  return (
    <div className="rds-chart__layout" data-y-axis={showYAxis || undefined}>
      {showYAxis && <div className="rds-chart__y-axis" aria-hidden="true">
        {ticks.map(({ label: tickLabel, ratio }) => <span key={ratio}>{tickLabel}</span>)}
      </div>}
      <div ref={viewport} className="rds-chart__viewport" onPointerLeave={() => {
        dismissedHover.current = undefined;
        setHovered(undefined);
      }}>
        <div ref={plot} className="rds-chart__plot"
          onPointerMove={event => {
            if (event.pointerType === 'touch') return;
            const point = pointAt(event);
            if (point?.id === dismissedHover.current) return;
            dismissedHover.current = undefined;
            setKeyboard(false);
            setHovered(point?.id);
          }}
          onClick={event => {
            const point = pointAt(event);
            if (!point) return;
            setKeyboard(false);
            setHovered(undefined);
            setPinned(previous => previous === point.id ? undefined : point.id);
          }}>
          <input type="range" className="sr-only rds-chart__navigator" aria-label={label} aria-valuetext={accessibleValues}
            min={0} max={count - 1} value={index} onChange={event => {
              setCurrent(data[event.currentTarget.valueAsNumber]?.id);
              setKeyboard(true);
            }}
            onFocus={() => setKeyboard(true)} onBlur={() => setKeyboard(false)}
            onKeyDown={event => {
              if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'PageUp', 'PageDown'].includes(event.key)) {
                setPinned(undefined);
                setHovered(undefined);
                setKeyboard(true);
              }
            }} />
          {/* Some browsers expose the native slider index even with aria-valuetext. */}
          <span className="sr-only" role="status">{keyboard ? accessibleValues : ''}</span>
          <div className="rds-chart__guides" aria-hidden="true">
            {ticks.map(({ ratio }, tick) => <span key={ratio} data-axis={tick === GRID_INTERVALS || undefined}
              data-grid={showGrid || undefined} />)}
          </div>
          <svg className="rds-chart__paths" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
            {variant === 'area' && <defs>
              {marks.map(({ entry, gradientId }) => <linearGradient key={entry.id} id={gradientId}
                x2="0%" y2="100%" className="rds-chart__area-gradient" style={seriesColor(entry.slot)}>
                <stop offset="0%" className="rds-chart__area-stop-start" />
                <stop offset="100%" className="rds-chart__area-stop-end" />
              </linearGradient>)}
            </defs>}
            {variant === 'area' && marks.map(({ entry, gradientId, paths }) => <g key={entry.id}>
              {paths.map(({ start, area }) => <path key={start} className="rds-chart__area" fill={`url(#${gradientId})`} d={area} />)}
            </g>)}
            {marks.map(({ entry, paths }) => <g key={entry.id} style={seriesColor(entry.slot)}>
              {paths.map(({ start, line }) => <path key={start} className="rds-chart__stroke" data-slot={entry.slot}
                d={line} vectorEffect="non-scaling-stroke" />)}
            </g>)}
          </svg>
          <div className="rds-chart__marks" aria-hidden="true">
            {marks.flatMap(({ entry, points }) => points.filter(point => point.y >= 0 && point.y <= 1).map(({ x, y }) => (
              <span className="rds-chart__dot" key={`${entry.id}-${x}`} style={{ ...seriesColor(entry.slot),
                insetInlineStart: `${x * 100}%`, top: `${y * 100}%` }} />
            )))}
            {active && <div className="rds-chart__cursor" style={{ insetInlineStart: `${xPosition(activeIndex, count) * 100}%` }}>
              {series.map(entry => {
                const value = chartValue(active, entry.id);
                if (value === undefined || value < bounds[0] || value > bounds[1]) return null;
                return <span className="rds-chart__dot" data-active="true" key={entry.id}
                  style={{ ...seriesColor(entry.slot), top: `${yPosition(value, bounds) * 100}%` }} />;
              })}
            </div>}
          </div>
        </div>
        {readout && <TooltipPopup popupRef={popup} open={popupOpen} className="rds-chart__popup" aria-hidden="true"
          style={{ '--recipe-chart-active-x': `${xPosition(readoutIndex, count) * 100}%`,
            '--recipe-chart-popup-width': `${popupWidth}px` } as CSSProperties}>
          <span className="rds-chart__popup-content">
            <strong>{readout.label}</strong>
            {series.map(entry => <span key={entry.id} className="rds-chart__readout">
              <Swatch slot={entry.slot} /><span>{entry.label}</span><bdi>{formatted(readout, entry)}</bdi>
            </span>)}
          </span>
        </TooltipPopup>}
      </div>
      {showXAxis && <div className="rds-chart__x-axis" aria-hidden="true">
        {data.map((point, pointIndex) => pointIndex % tickStep === tickOffset && <span key={point.id}
          style={{ '--recipe-chart-tick-x': `${xPosition(pointIndex, count) * 100}%`,
            '--recipe-chart-tick-width': `${tickStep / count * 100}%` } as CSSProperties}>{point.label}</span>)}
      </div>}
    </div>
  );
}
