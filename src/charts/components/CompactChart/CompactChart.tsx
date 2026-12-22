"use client";

import { useReducedMotion } from 'framer-motion';
import { AreaSparkline, BarSparkline, LineSparkline } from '../../primitives/sparkline';
import { useRef, useState, type PointerEvent } from 'react';
import { RADIUS, SPACING } from '../../../foundations/metrics';
import { chartPalettes } from '../../palettes';
import { useElementSize } from '../../primitives/chart-parent-size';
import { PieSlice } from '../../primitives/pie-slice';
import { Ring } from '../../primitives/ring';
import { PieChart } from '../PieChart';
import { RingChart } from '../RingChart';

type Point = { label: string; value: number };
export type CompactChartProps = {
  label: string;
  onHoverChange?: (point: Point | null) => void;
  reduceMotion?: boolean;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
} & (
  | { variant: 'line' | 'area' | 'bar' | 'signed' | 'positive' | 'negative' | 'donut'; data: readonly Point[] }
  | { variant: 'progress'; data: readonly [Point]; max: number }
);

const inset = parseFloat(SPACING[75]);
const gap = parseFloat(SPACING[50]);
const radius = parseFloat(RADIUS[4]);
const turn = Math.PI * 2;

export function CompactChart(props: CompactChartProps) {
  const { variant, label, formatValue = String } = props;
  const host = useRef<HTMLDivElement>(null);
  const { width, height } = useElementSize(host);
  const systemStill = useReducedMotion();
  const still = Boolean(props.reduceMotion || systemStill);
  const [index, updateIndex] = useState<number | null>(null);
  const polar = variant === 'donut' || variant === 'progress';
  const bars = variant === 'bar' || variant === 'signed';
  const data = props.data.filter(p => Number.isFinite(p.value) && (variant !== 'donut' || p.value > 0));
  const count = data.length;
  if (!count || (props.variant === 'progress' && !(props.max > 0 && Number.isFinite(props.max)))) {
    return <span role="img" aria-label={label}>{props.emptyLabel ?? '—'}</span>;
  }

  function setIndex(next: number | null) {
    updateIndex(next);
    props.onHoverChange?.(next === null ? null : data[next] ?? null);
  }
  const interactive = Boolean(props.onHoverChange);
  const active = interactive && index !== null ? data[index] : undefined;
  const values = data.map(p => p.value);
  const ink = variant === 'positive' ? 'var(--chart-positive)' : variant === 'negative' ? 'var(--chart-negative)'
    : variant === 'bar' ? 'var(--chart-1)' : chartPalettes.brand[7];
  const describe = (p: Point) => p.label + ' · ' + formatValue(p.value);

  function inspect(event: PointerEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - rect.left;
    if (polar) {
      const angle = Math.atan2(px - rect.width / 2, rect.height / 2 - (event.clientY - rect.top));
      let remaining = ((angle + turn) % turn) / turn * values.reduce((a, b) => a + b, 0);
      setIndex(variant === 'progress' ? 0 : values.findIndex(v => (remaining -= v) <= 0));
    }
  }

  function plot() {
    const common = { geometryScrubbing: still, hoveredIndex: active ? index : null };
    if (props.variant === 'progress') {
      return <RingChart {...common} padding={gap} startAngle={0} endAngle={turn}
        baseInnerRadius={parseFloat(SPACING[400])} strokeWidth={parseFloat(SPACING[100])}
        data={[{ ...data[0], maxValue: props.max, color: chartPalettes.brand[2] }]}>
        <Ring index={0} animate={!still} showGlow={false} />
      </RingChart>;
    }
    if (variant === 'donut') {
      return <PieChart {...common} data={data} startAngle={0} endAngle={turn}
        hoverOffset={gap} innerRadius={height / 2 - parseFloat(SPACING[200])} cornerRadius={gap} padAngle={0.04}>
        {data.map((_, i) => <PieSlice key={i} index={i} animate={!still} showGlow={false} />)}
      </PieChart>;
    }
    const Sparkline = bars ? BarSparkline : variant === 'area' ? AreaSparkline : LineSparkline;
    return <Sparkline data={data} dataKey="value" width={width} height={height}
      color={variant === 'signed' ? 'var(--chart-positive)' : ink}
      signed={variant === 'signed'} barGap={gap} barRadius={radius} animate={!still} hoverTransition={!still}
      interactive={interactive} hoverIndex={active ? index : null} onHoverChange={setIndex} />;
  }

  return <div ref={host} className="rds-charts-v2 rds-compact-chart" data-polar={polar}
    role="img" aria-label={label + ' — ' + data.map(describe).join(', ')}
    tabIndex={interactive ? 0 : undefined} onPointerMove={interactive && polar ? inspect : undefined}
    onPointerDown={interactive && polar ? inspect : undefined}
    onPointerLeave={e => { if (e.pointerType !== 'touch') setIndex(null); }}
    onPointerCancel={() => setIndex(null)} onBlur={() => setIndex(null)}
    onFocus={e => { if (interactive && e.currentTarget.matches(':focus-visible')) setIndex(count - 1); }}
    onKeyDown={e => {
      if (!interactive) return;
      const current = active ? index! : count - 1;
      switch (e.key) {
        case 'Escape': setIndex(null); break;
        case 'Home': setIndex(0); break;
        case 'End': setIndex(count - 1); break;
        case 'ArrowRight': setIndex(Math.min(count - 1, current + 1)); break;
        case 'ArrowLeft': setIndex(Math.max(0, current - 1)); break;
        default: return;
      }
      e.preventDefault();
    }}>
    <div aria-hidden="true" className="rds-compact-chart__plot">{width > 2 * inset && height > 2 * inset && plot()}</div>
  </div>;
}
