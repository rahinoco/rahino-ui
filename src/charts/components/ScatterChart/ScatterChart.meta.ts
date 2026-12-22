import type { InventoryItem } from '../../../registry/types';

export const scatterChartMetadata = {
  id: 'charts-scatter-chart',
  name: 'ScatterChart',
  category: 'data-display',
  status: 'needs-review',
  exportName: 'ScatterChart',
  extractedPath: 'src/charts/components/ScatterChart/ScatterChart.tsx',
  states: ['default', 'empty', 'rtl', 'reduced motion', 'coincident points', 'outlier'],
} satisfies InventoryItem;
