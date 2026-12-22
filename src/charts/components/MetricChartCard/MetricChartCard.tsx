"use client";

import { useInView } from 'framer-motion';
import { TooltipPopup } from '../../../components/Tooltip';
import { useId, useEffect, useRef, useState } from 'react';
import { MetricCard, type MetricCardProps } from '../../../components/MetricCard';
import { CompactChart, type CompactChartProps } from '../CompactChart';

type Point = CompactChartProps['data'][number];
export type MetricChartCardProps = Omit<MetricCardProps, 'chart'> & {
  chart: CompactChartProps;
  showPointLabel?: boolean;
  inspectValue?: boolean;
};

function PolarPlot({ chart, tooltip }: { chart: CompactChartProps; tooltip?: string }) {
  const id = useId();
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true });
  return <div ref={ref} className="rds-metric-card__polar">
    {visible && <div className="rds-tooltip">
      <CompactChart {...chart} />
      <TooltipPopup surfaceId={id} placement="block-start" open={Boolean(tooltip)}>{tooltip}</TooltipPopup>
    </div>}
  </div>;
}

/** Keep the charts-v2 dependency out of dashboards that only need MetricCard. */
export function MetricChartCard({
  chart, showPointLabel, inspectValue, ...card
}: MetricChartCardProps) {
  const polar = chart.variant === 'progress' || chart.variant === 'donut';
  const [point, setPoint] = useState<Point | null>(null);
  const hidden = card.loading || card.showChart === false;
  useEffect(() => { setPoint(null); }, [hidden, chart.variant]);
  const active = !hidden && point && chart.data.find(item => item.label === point.label && item.value === point.value);
  const interactive = {
    ...chart,
    onHoverChange(next: Point | null) {
      setPoint(next);
      chart.onHoverChange?.(next);
    },
  };
  const current = active || chart.data[chart.data.length - 1];
  const format = chart.formatValue ?? String;
  return <MetricCard {...card}
    value={(inspectValue ?? !polar) && active ? format(active.value) : card.value}
    headerNote={!polar && showPointLabel && current && !hidden ? current.label : card.headerNote}
    chart={polar ? <PolarPlot chart={interactive}
      tooltip={showPointLabel !== false && active ? active.label + ' · ' + format(active.value) : undefined} /> : <CompactChart {...interactive} />} />;
}
