import { clsx } from 'clsx';
import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type MouseEvent } from 'react';

import { SPACING } from '../foundations/metrics';
import { DataEmptyState, DataErrorState, DataLoadingState } from './DataState';
import ToggleButton from './ToggleButton';
import { TooltipPopup } from './Tooltip';
import { SpotlightGradient } from './SpotlightGradient';
import { GRID_INTERVALS, chartDomain, chartValue, seriesPath, seriesSegments, xPosition, yPosition,
  type ChartCurve, type ChartDomain, type ChartPoint } from './chartGeometry';
import './chart.css';

export type { ChartCurve, ChartDomain, ChartPoint } from './chartGeometry';

export type ChartColorSlot = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
export type ChartLegend = 'toggle' | 'static' | 'none';
export type ChartPalette = 'categorical' | 'monochrome' | 'brand';

export interface ChartSeries {
  id: string;
  label: string;
  /** Stable series slot for color and line pattern. Defaults to the configured series order. */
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
  /** Opt in to a point-centered glow on line charts. */
  hoverEffect?: 'spotlight';
  spotlightIntensity?: 'soft' | 'standard';
  /** Defaults to categorical for lines and monochrome for areas. */
  palette?: ChartPalette;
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
type ChartSelection = { pointId: string; seriesId?: string };
type SpotlightTarget = { x: number; y: number; slot: ChartColorSlot };

const monochromeShades = [5, 1, 2, 3, 4] as const;

function seriesColor(slot: ChartColorSlot, palette: ChartPalette) {
  const colorSlot = palette === 'monochrome' ? monochromeShades[(slot - 1) % monochromeShades.length] : slot;
  return { '--recipe-chart-series-color': `var(--rds-color-data-${palette}-0${colorSlot})` } as CSSProperties;
}

function Swatch({ slot, palette }: { slot: ChartColorSlot; palette: ChartPalette }) {
  return <svg viewBox="0 0 1 1" className="rds-chart__swatch" aria-hidden="true" style={seriesColor(slot, palette)}>
    <path d="M 0 .5 H 1" className="rds-chart__stroke" data-slot={slot} vectorEffect="non-scaling-stroke" />
  </svg>;
}

function ChartSpotlight({ target, palette, intensity }: {
  target?: SpotlightTarget;
  palette: ChartPalette;
  intensity: NonNullable<ChartProps['spotlightIntensity']>;
}) {
  const id = useId();
  const gradientId = `${id}-gradient`;
  const clipId = `${id}-clip`;
  const [frame, setFrame] = useState<{ point?: SpotlightTarget; moving: boolean }>({ moving: false });
  const { point, moving } = frame;
  if (target && (target.x !== point?.x || target.y !== point?.y || target.slot !== point?.slot)) {
    setFrame({ point: target, moving: point !== undefined });
  }
  const x = `${(point?.x ?? 0) * 100}%`;
  const y = `${(point?.y ?? 0) * 100}%`;
  const fill = `url(#${gradientId})`;

  return (
    <svg className="rds-chart__spotlight" aria-hidden="true" focusable="false" data-tracking={moving || undefined}
      style={point && seriesColor(point.slot, palette)}>
      <defs>
        <SpotlightGradient id={gradientId} />
        <clipPath id={clipId}><rect width="100%" height="100%" /></clipPath>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <g className="rds-chart__spotlight-light" data-active={target !== undefined || undefined} data-intensity={intensity}
          onTransitionEnd={event => {
            if (event.target === event.currentTarget && event.propertyName === 'opacity' && !target) {
              setFrame({ moving: false });
            }
          }}>
          <g className="rds-chart__spotlight-position" data-moving={moving || undefined} style={{ transform: `translate(${x}, ${y})` }}>
            <circle className="rds-chart__spotlight-beam" fill={fill} />
          </g>
          <circle className="rds-chart__spotlight-halo" cx={x} cy={y} fill={fill} />
        </g>
      </g>
    </svg>
  );
}

/** Review candidate for comparing trends and magnitudes across ordered categories. */
export function Chart({
  label, description, data, series, variant = 'line', hoverEffect, spotlightIntensity = 'standard',
  palette = variant === 'area' ? 'monochrome' : 'categorical',
  curve = 'monotone', size = 'md', embedded = false,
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
              iconStart={<Swatch slot={entry.slot} palette={palette} />} onPressedChange={show => toggle(entry, show)}>
              {entry.label}
            </ToggleButton>
          ) : visible.includes(entry) && (
            <span className="rds-chart__legend-item" key={entry.id}><Swatch slot={entry.slot} palette={palette} />{entry.label}</span>
          ))}
        </div>
      )}
      {content ? <div className="rds-chart__state">{content}</div> : (
        <ChartPlot data={data} series={visible} bounds={bounds} curve={curve} variant={variant} palette={palette}
          spotlight={variant === 'line' && hoverEffect === 'spotlight' ? spotlightIntensity : undefined}
          showGrid={showGrid} showXAxis={showXAxis} showYAxis={showYAxis}
          label={`${label} — ${copy.point}`} missingValue={copy.missingValue}
          formatValue={formatValue ?? number.format} formatYAxis={formatYAxis ?? axisNumber.format} />
      )}
    </figure>
  );
}

function ChartPlot({
  data, series, bounds, curve, variant, palette, spotlight, showGrid, showXAxis, showYAxis, label, missingValue, formatValue, formatYAxis,
}: {
  data: readonly ChartPoint[];
  series: readonly ResolvedSeries[];
  bounds: ChartDomain;
  curve: ChartCurve;
  variant: 'line' | 'area';
  palette: ChartPalette;
  spotlight?: ChartProps['spotlightIntensity'];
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
  const pointer = useRef<{ x: number; y: number }>(undefined);
  const dismissedHover = useRef<string>(undefined);
  const [width, setWidth] = useState(0);
  const [hovered, setHovered] = useState<ChartSelection>();
  const [pinned, setPinned] = useState<ChartSelection>();
  const [current, setCurrent] = useState<string>();
  const [keyboard, setKeyboard] = useState(false);
  const count = data.length;
  const index = Math.max(0, data.findIndex(point => point.id === current));
  const selection = keyboard ? undefined : pinned ?? hovered;
  const hoveredId = hovered?.pointId;
  const activeId = keyboard ? data[index].id : selection?.pointId;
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
    const container = viewport.current;
    const node = popup.current;
    if (!popupOpen || !container || !node) return;

    function place(container: HTMLDivElement, node: HTMLSpanElement) {
      const box = container.getBoundingClientRect();
      const inlineSize = container.clientWidth;
      const gap = parseFloat(SPACING[300]);
      const anchor = xPosition(readoutIndex, count) * inlineSize;
      const rtl = container.matches(':dir(rtl)');
      const inlineScale = box.width / inlineSize || 1;
      const blockScale = box.height / container.clientHeight || 1;
      const position = pointer.current;
      const x = position ? (rtl ? box.right - position.x : position.x - box.left) / inlineScale : anchor;
      const y = position ? (position.y - box.top) / blockScale : container.clientHeight / 2;
      const end = Math.max(anchor, x) + gap;
      const start = Math.min(anchor, x) - gap - node.offsetWidth;
      let inline: number;
      let block = parseFloat(SPACING[100]);

      if (x < -gap || x > inlineSize + gap) {
        inline = Math.max(0, Math.min(anchor + gap, inlineSize - node.offsetWidth));
      } else if (end + node.offsetWidth <= inlineSize) inline = end;
      else if (start >= 0) inline = start;
      else {
        inline = Math.max(0, Math.min(anchor - node.offsetWidth / 2, inlineSize - node.offsetWidth));
        const above = y - gap - node.offsetHeight;
        const below = y + gap;
        const roomAbove = box.top / blockScale + y;
        const roomBelow = (window.innerHeight - box.top) / blockScale - y;
        if (y >= block - gap && y <= block + node.offsetHeight + gap) {
          block = below + node.offsetHeight <= container.clientHeight || (above < 0 && roomBelow >= roomAbove)
            ? below : above;
        }
      }

      node.style.setProperty('--recipe-chart-popup-inline', `${inline}px`);
      node.style.setProperty('--recipe-chart-popup-block', `${block}px`);
    }

    const update = () => place(container, node);
    const followPointer = (event: PointerEvent) => {
      pointer.current = { x: event.clientX, y: event.clientY };
      update();
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(node);
    observer.observe(container);
    document.addEventListener('pointermove', followPointer, { passive: true });
    document.addEventListener('scroll', update, { capture: true, passive: true });
    window.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('pointermove', followPointer);
      document.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
    };
  }, [count, popupOpen, readoutIndex]);

  useEffect(() => {
    if (!popupOpen) return;
    const dismiss = () => { setHovered(undefined); setPinned(undefined); setKeyboard(false); };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      dismissedHover.current = hoveredId;
      dismiss();
    };
    const onPointer = (event: PointerEvent) => { if (!viewport.current?.contains(event.target as Node)) dismiss(); };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [hoveredId, popupOpen]);

  function selectionAt(event: MouseEvent<HTMLDivElement>): ChartSelection {
    const node = event.currentTarget;
    const { left, right, top, height, width: inlineSize } = node.getBoundingClientRect();
    const offset = node.matches(':dir(rtl)') ? right - event.clientX : event.clientX - left;
    const point = data[Math.max(0, Math.min(count - 1, Math.floor(offset / (inlineSize || 1) * count)))];
    if (!spotlight) return { pointId: point.id };

    const pointerY = (event.clientY - top) / (height || 1);
    let seriesId: string | undefined;
    let nearest = Infinity;
    for (const entry of series) {
      const value = chartValue(point, entry.id);
      if (value === undefined || value < bounds[0] || value > bounds[1]) continue;
      const distance = Math.abs(yPosition(value, bounds) - pointerY);
      if (distance < nearest) {
        nearest = distance;
        seriesId = entry.id;
      }
    }
    return { pointId: point.id, seriesId };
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
  const activeX = xPosition(activeIndex, count);
  const activeMarks = active ? series.flatMap(entry => {
    const value = chartValue(active, entry.id);
    return value === undefined || value < bounds[0] || value > bounds[1] ? [] : [{ entry, y: yPosition(value, bounds) }];
  }) : [];
  const spotlightMark = spotlight && (activeMarks.find(({ entry }) => entry.id === selection?.seriesId) ?? activeMarks[0]);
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
            pointer.current = { x: event.clientX, y: event.clientY };
            const next = selectionAt(event);
            if (next.pointId === dismissedHover.current) return;
            dismissedHover.current = undefined;
            setKeyboard(false);
            setHovered(previous => previous?.pointId === next.pointId && previous.seriesId === next.seriesId ? previous : next);
          }}
          onClick={event => {
            pointer.current = { x: event.clientX, y: event.clientY };
            const next = selectionAt(event);
            setKeyboard(false);
            setHovered(undefined);
            setPinned(previous => previous?.pointId === next.pointId ? undefined : next);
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
          {spotlight && <ChartSpotlight palette={palette} intensity={spotlight}
            target={spotlightMark ? { x: activeX, y: spotlightMark.y, slot: spotlightMark.entry.slot } : undefined} />}
          <div className="rds-chart__guides" aria-hidden="true">
            {ticks.map(({ ratio }, tick) => <span key={ratio} data-axis={tick === GRID_INTERVALS || undefined}
              data-grid={showGrid || undefined} />)}
          </div>
          <svg className="rds-chart__paths" viewBox="0 0 1 1" preserveAspectRatio="none" aria-hidden="true">
            {variant === 'area' && <defs>
              {marks.map(({ entry, gradientId }) => <linearGradient key={entry.id} id={gradientId}
                x2="0%" y2="100%" className="rds-chart__area-gradient" style={seriesColor(entry.slot, palette)}>
                <stop offset="0%" className="rds-chart__area-stop-start" />
                <stop offset="100%" className="rds-chart__area-stop-end" />
              </linearGradient>)}
            </defs>}
            {variant === 'area' && marks.map(({ entry, gradientId, paths }) => <g key={entry.id}>
              {paths.map(({ start, area }) => <path key={start} className="rds-chart__area" fill={`url(#${gradientId})`} d={area} />)}
            </g>)}
            {marks.map(({ entry, paths }) => <g key={entry.id} style={seriesColor(entry.slot, palette)}>
              {paths.map(({ start, line }) => <path key={start} className="rds-chart__stroke" data-slot={entry.slot}
                d={line} vectorEffect="non-scaling-stroke" />)}
            </g>)}
          </svg>
          <div className="rds-chart__marks" aria-hidden="true">
            {marks.flatMap(({ entry, points }) => points.filter(point => point.y >= 0 && point.y <= 1).map(({ x, y }) => (
              <span className="rds-chart__dot" key={`${entry.id}-${x}`} style={{ ...seriesColor(entry.slot, palette),
                insetInlineStart: `${x * 100}%`, top: `${y * 100}%` }} />
            )))}
            {active && <div className="rds-chart__cursor" style={{ insetInlineStart: `${activeX * 100}%` }}>
              {activeMarks.map(({ entry, y }) => <span className="rds-chart__dot" data-active="true" key={entry.id}
                style={{ ...seriesColor(entry.slot, palette), top: `${y * 100}%` }} />)}
            </div>}
          </div>
        </div>
        {readout && <TooltipPopup popupRef={popup} open={popupOpen} className="rds-chart__popup" aria-hidden="true">
          <span className="rds-chart__popup-content">
            <strong>{readout.label}</strong>
            {series.map(entry => <span key={entry.id} className="rds-chart__readout">
              <Swatch slot={entry.slot} palette={palette} /><span>{entry.label}</span><bdi>{formatted(readout, entry)}</bdi>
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
