import type { InventoryItem } from '../../../registry/types';

export const composedChartMetadata = {
  id: 'charts-composed-chart',
  name: 'ComposedChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'ComposedChart',
  extractedPath: 'src/charts/components/ComposedChart/ComposedChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'mixed series', 'axis alignment'],
} satisfies InventoryItem;
