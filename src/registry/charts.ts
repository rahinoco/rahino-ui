import type { InventoryItem } from './types';
import { areaChartMetadata } from '../charts/components/AreaChart/AreaChart.meta';
import { barChartMetadata } from '../charts/components/BarChart/BarChart.meta';
import { lineChartMetadata } from '../charts/components/LineChart/LineChart.meta';
import { pieChartMetadata } from '../charts/components/PieChart/PieChart.meta';
import { gaugeMetadata } from '../charts/components/Gauge/Gauge.meta';
import { ringChartMetadata } from '../charts/components/RingChart/RingChart.meta';
import { radarChartMetadata } from '../charts/components/RadarChart/RadarChart.meta';
import { ganttChartMetadata } from '../charts/components/GanttChart/GanttChart.meta';
import { scatterChartMetadata } from '../charts/components/ScatterChart/ScatterChart.meta';
import { composedChartMetadata } from '../charts/components/ComposedChart/ComposedChart.meta';
import { chartCardMetadata } from '../charts/components/ChartCard/ChartCard.meta';
import { metricChartCardMetadata } from '../charts/components/MetricChartCard/MetricChartCard.meta';
import { compactChartMetadata } from '../charts/components/CompactChart/CompactChart.meta';

export const CHART_INVENTORY: InventoryItem[] = [
  areaChartMetadata,
  barChartMetadata,
  lineChartMetadata,
  pieChartMetadata,
  gaugeMetadata,
  ringChartMetadata,
  radarChartMetadata,
  ganttChartMetadata,
  scatterChartMetadata,
  composedChartMetadata,
  chartCardMetadata,
  metricChartCardMetadata,
  compactChartMetadata,
];
