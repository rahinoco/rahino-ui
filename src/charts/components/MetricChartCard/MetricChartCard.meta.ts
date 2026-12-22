import type { InventoryItem } from '../../../registry/types';

export const metricChartCardMetadata = {
  id: 'charts-metric-chart-card',
  name: 'MetricChartCard',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'MetricChartCard',
  extractedPath: 'src/charts/components/MetricChartCard/MetricChartCard.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'negative change', 'long value'],
} satisfies InventoryItem;
